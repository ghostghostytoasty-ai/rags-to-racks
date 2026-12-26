// Balance simulator. node tools/sim.cjs [days] [seeds]   prints pacing, gaps, income by floor, spending, and what videos or Double change.
// play(opts) plays the real core.js with a made-up average human: slow thumbs, noisy choices, 25 min on day one, then 4 x 8 min a day.
const fs=require('fs'),vm=require('vm'),path=require('path'),{Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const dir=path.join(__dirname,'../www/js/'),DAY0=Date.UTC(2027,0,1,0);
const SRC=fs.readFileSync(dir+'data.js','utf8')+'\n'+fs.readFileSync(dir+'core.js','utf8')+`
;globalThis.api={RR,get S(){return S},FLOORS,CITIES,SHOP,UPG,GOALS,DAILY,floorInc,shopCap,autoInc,income,upCost,shopCost,nextFloor,bossReady,steady,money,fanLv,nextStep,lvMult,towerSteps,globalMult,bossMult,crewLv}`;
const scripts=new Map(),script=(cfg={})=>{const k=JSON.stringify(cfg);if(!scripts.has(k)){let src=SRC;for(const n in cfg){const r=new RegExp('const '+n+'=[^;]*;');if(!r.test(src))throw Error('no const '+n);src=src.replace(r,`const ${n}=${cfg[n]};`)}scripts.set(k,new vm.Script(src))}return scripts.get(k)}; // cfg replaces constants, for tuning
// Three kinds of player: first session minutes, later sessions [hours], minutes each, live-drop units at drop 1 and 14, speed of the thumbs, seconds between looks.
const WHO={normal:{first:25,at:[8,12.5,17,21],min:8,units:[14,25],slow:1},casual:{first:15,at:[12.5,20],min:7,units:[10,19],slow:1.6},heavy:{first:45,at:[8,11,14,17,20,22.5],min:15,units:[18,35],slow:.75}};
// o = {seed, who, days, floors:[{unlock,..}] overrides, stopFloor, stopCity, video, double, tz}
function play(o={}){const P=WHO[o.who||'normal'];
 let sd=(o.seed||1)*7919,clock=DAY0+17*36e5,t=0,sess=0;
 const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=rnd;
 const FD=class extends Date{constructor(...a){a.length?super(...a):super(clock)}static now(){return clock}};
 const c=vm.createContext({console,Math:M,Date:FD});script(o.cfg).runInContext(c);const A=c.api,{RR,FLOORS}=A;
 (o.floors||[]).forEach((f,i)=>f&&Object.assign(FLOORS[i],f));
 RR.reset();const S=()=>A.S,des=()=>({garment:'x',color:'#777777',logoOn:true,logo:{icon:'none'}});
 S().started=true;S().brand='Sim';S().floors.push({lv:1,hired:false,boss:null,design:des(),p:0});if(o.double)S().buys.double=1;
 const R={log:[],goals:[],buys:[],spend:{floor:0,unlock:0,hire:0,shop:0},spendF:[0,0,0,0,0],earn:{sale:0,drop:0,offline:0,daily:0,card:0},gems:0,gemDays:{},share:[],gap:[0,0,0,0,0],dry:[0,0,0,0,0],dropSec:[],play:0,days:0,cityPlay:[0]};
 const day=()=>1+Math.floor((clock-DAY0)/864e5),mark=(k,n)=>R.log.push({k,n,t,day:day(),mins:A.nextFloor()!=null?FLOORS[A.nextFloor()].unlock/(A.steady()*60):0});
 let spent=0;R.snap=[];RR.on('unlock',e=>{mark('floor',e.i+1);R.snap.push([S().city+1,e.i+1,spent,A.autoInc()/A.globalMult(),S().shop.lv])});RR.on('hire',e=>S().city===0&&mark('hire',e.i+1));
 RR.on('cash',e=>{const w=e.why==='sale'?'sale':e.why;R.earn[w]=(R.earn[w]||0)+e.n/A.steady()});       // counted in seconds of income, so late money does not drown early money
 let lastGems=S().gems;const gemWatch=()=>{const g=S().gems;if(g>lastGems){R.gems+=g-lastGems;const d=day();R.gemDays[d]=(R.gemDays[d]||0)+g-lastGems}lastGems=g};
 let nextAct=2,lastRich=0,nextLook=0,lastBuy=0,cityT=0,mood=1;
 const options=()=>{const s=S(),out=[],auto=A.autoInc(),cap=A.shopCap(),base=Math.max(.01,Math.min(auto,cap)),nf=A.nextFloor();
  s.floors.forEach((f,i)=>{const inc=A.floorInc(i);if(!f.hired){out.push({k:'hire',i,cost:FLOORS[i].hire,score:FLOORS[i].hire/inc*.3,go:()=>RR.hire(i)});if(i>0&&f.lv>4)return}
   const m=A.lvMult(f.lv),v=n=>inc*(A.lvMult(f.lv+n)/m-1),cost=A.upCost(i);let sc=cost/v(1);const ns=A.nextStep(f.lv);if(ns&&ns-f.lv<=8)sc=Math.min(sc,A.upCost(i,ns-f.lv)/v(ns-f.lv));
   if(f.hired&&auto>cap*1.1)sc*=1+4*(auto/cap-1.1);out.push({k:'floor',i,cost,score:sc,go:()=>{const n=buyN(f.lv,k=>A.upCost(i,k));s.bulk=n;const ok=RR.upgrade(i);s.bulk=1;return ok}})});
  if(auto>cap*.92||s.shop.lv<5&&s.goal>=9)out.push({k:'shop',cost:A.shopCost(),score:auto>cap?1:30,go:()=>{const n=buyN(s.shop.lv,A.shopCost);s.bulk=n;const ok=RR.upgradeShop();s.bulk=1;return ok}});
  if(nf!=null)out.push({k:'unlock',i:nf,cost:FLOORS[nf].unlock,score:(FLOORS[nf].unlock+FLOORS[nf].hire)/(FLOORS[nf].inc*A.globalMult())*.12,go:()=>RR.unlock(des())});
  return out};
 // After the first minutes people use the "next milestone" button, but never spend everything on one floor.
 const buyN=(lv,cost)=>{if(t<240)return 1;const ns=(A.nextStep(lv)||lv+1)-lv;let n=1;while(n<ns&&cost(n+1)<=S().cash*.6)n++;return n};
 const spendK={floor:'floor',shop:'shop',hire:'hire',unlock:'unlock'};
 const act=()=>{const s=S(),l=options(),at=RR.goal().at;for(const x of l)if(at===x.k+(x.k==='unlock'||x.k==='shop'?'':':'+x.i))x.score*=.12;                  // people do what the goal bar says
  for(const x of l)x.score*=Math.exp((rnd()-.5)*1.2);l.sort((a,b)=>a.score-b.score);const want=l[0];
  let b=want&&want.cost<=s.cash?want:l.find(x=>x.cost<=s.cash&&(x.score<want.score*3||x.cost<want.cost*.12));if(!b)return false;
  const c0=s.cash;if(!b.go())return false;if(b.k==='unlock')R.pause=8+rnd()*12;const paid=c0-s.cash;spent+=paid;R.spend[b.k]+=paid/A.steady();R.spendF[Math.min(4,s.city)]+=1;const g=t-lastBuy,ct=Math.min(4,s.city);R.gap[ct]=Math.max(R.gap[ct],g);R.buys.push(t,g);lastBuy=t;return true};
 const step=dt=>{RR.step(dt);t+=dt;clock+=dt*1000};
 const drop=()=>{const s=S(),boss=A.bossReady(),grade=rnd()<.2?'S':rnd()<.5?'A':'B',u=RR.dropUnit(),sec=A.steady(),t0=t,len=37+rnd()*15;while(t-t0<len)step(1);                                  // 25 to 40 s of drop, then the card pick
  const sold=8+Math.floor(rnd()*5),lo=P.units[0],hi=P.units[1],cash=u*(lo+(hi-lo)*Math.min(1,s.drops/13))*(.8+rnd()*.4);R.dropSec.push(cash/sec);RR.dropDone({cash,sold,perfects:Math.floor(rnd()*5),boss,win:boss&&rnd()<.8});if(s.drops===1)mark('drop',1);
  const cs=RR.dropCards(grade),pick=rnd();RR.takeCard(pick<.65?cs[0]:pick<.8?cs[1]:cs[2]);lastBuy+=t-t0};
 const busy=sec=>{const t0=t;while(t-t0<sec)step(.5);lastBuy+=t-t0;nextAct=Math.max(nextAct,t+1)};   // designing, opening packs: money comes in, nothing is bought
 const chores=()=>{const s=S();RR.missions().forEach((m,j)=>RR.claimMission(j));s.stats.vips+=rnd()<.15?1:0;gemWatch();
  for(const b of RR.board())if(!b.sold&&(b.cost>=110||s.gems<90)&&s.gems>=b.cost)RR.recruit(b.id);lastGems=s.gems;while(s.packs){RR.openPack();busy(6)}Object.keys(s.crew).forEach(id=>RR.levelCrew(id));if(Object.keys(s.crew).length&&rnd()<.5)RR.autoAssign();
  if(s.trend&&rnd()<(RR.goal().at.startsWith('design')?.4:.04)){const i=s.floors.length-1-(rnd()<.4&&s.floors.length>1?1:0);RR.setDesign(i,{...des(),color:s.trend.hex,logo:{icon:rnd()<.6?s.trend.icon:'none'}});busy(12)}};
 const done=()=>{const s=S();return o.stopFloor&&s.floors.length>=o.stopFloor||o.stopCity&&s.city>=o.stopCity||s.flags.fin};
 function session(min){const end=t+min*60,s0=S();lastBuy=lastRich=t;nextAct=t+1.5;if(sess){const f=RR.offline();if(f)RR.earn(f.cash*(o.video?2:1),'offline');RR.claimDaily()}sess++;let hypeAt=0,nextChore=t+5;
  while(t<end&&!done()){const s=S(),dt=t<1800?.25:.5;if(o.video)s.boost.x2=clock+6e4;step(dt);
   const idle=s.floors.findIndex(f=>!f.hired),rate=idle>=0?3.2:t<1500?.8:.25;if(rnd()<rate/P.slow*dt)RR.tap(idle>=0?idle:s.floors.length-1);
   if(s.hype>=1){hypeAt=hypeAt||t+3+rnd()*12;if(t>=hypeAt){hypeAt=0;drop();nextAct=t+1}}
   if(t>=nextAct){nextAct=t+P.slow*(act()?.8+rnd()*1.1:1.2+rnd()*1.5);if(rnd()<.06)nextAct+=rnd()*8;if(R.pause){busy(R.pause);R.pause=0}}
   if(t>=nextLook){nextLook=t+1;const l=options(),m=Math.min(...l.map(x=>x.score)),ct=Math.min(4,s.city);if(l.some(x=>x.cost<=s.cash&&x.score<m*8)){lastRich=t}else if(t-lastRich>R.dry[ct])R.dry[ct]=t-lastRich}
   if(RR.goalReady()&&rnd()<.3*dt*2){R.goals.push([t,RR.goal().t,S().city]);RR.claimGoal();gemWatch()}
   if(t>=nextChore){nextChore=t+20;chores();if(s.floors.length)R.share.push([s.city,s.floors.map((f,i)=>f.hired?A.floorInc(i):0),A.autoInc()/A.shopCap()])}
   if(s.won){if(s.city>=4){mark('city',6);s.flags.fin=1}else{const pk=A.floorInc(s.floors.length-1);R['lv'+(s.city+1)]=s.floors.map(f=>f.lv).join(' ')+' shop '+s.shop.lv+' x'+A.globalMult().toFixed(1)+' boss '+s.floors.map(f=>A.bossMult(f.boss).toFixed(1)).join(' ');RR.moveCity();spent=0;mark('city',s.city+1);R.cityPlay.push(t)}}}
  if(!done())S().savedAt=clock}
 const at=h=>{const d=new Date(clock);let x=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())+h*36e5;if(x<=clock)x+=864e5;clock=x};
 session(P.first);if(!done()){at(21);session(P.min)}
 for(let d=0;d<(o.days||70)&&!done();d++)for(const h of P.at){if(done())break;at(h+rnd()*.6);session(P.min)}
 R.play=t;R.day=day();R.fin=done();const s=S();R.end={city:s.city,floors:s.floors.map(f=>f.lv),shop:s.shop.lv,crew:Object.keys(s.crew).length,crewLv:Object.values(s.crew).map(c=>c.lv),fans:A.fanLv(),drops:s.drops,fame:s.fame,gems:s.gems,cash:s.cash,global:A.globalMult()};
 return R}
module.exports={play,SRC};

// Runs many games at the same time, one per processor core.
function many(jobs){const out=[],n=Math.max(2,Math.min(jobs.length,require('os').availableParallelism()));let k=0;
 return Promise.all(Array.from({length:n},()=>new Promise((ok,no)=>{const w=new Worker(__filename,{workerData:{sim:1}});const next=()=>{if(k>=jobs.length){w.postMessage(null);return ok()}const i=k++;w.once('message',r=>{out[i]=r;next()});w.postMessage(jobs[i])};w.on('error',no);next()}))).then(()=>out)}
module.exports.many=many;
if(!isMainThread&&workerData?.sim)parentPort.on('message',j=>j?parentPort.postMessage(play(j)):process.exit(0));
if(isMainThread&&require.main===module)(async()=>{
 const days=+process.argv[2]||70,seeds=+process.argv[3]||5,t0=Date.now(),E=process.env,base=Array.from({length:seeds},(_,i)=>({seed:i+1,days,...(E.CFG?{cfg:JSON.parse(E.CFG)}:{}),...(E.FLOORS?{floors:JSON.parse(fs.readFileSync(E.FLOORS,'utf8'))}:{})}));
 const people=['casual','heavy'].flatMap(who=>base.slice(0,3).map(j=>({...j,who,days:200})));
 const all=await many([...base,...base.slice(0,3).map(j=>({...j,video:1})),...base.slice(0,3).map(j=>({...j,double:1})),...base.slice(0,3).map(j=>({...j,video:1,double:1})),...people]);
 const N=all.slice(0,seeds),med=a=>{a=a.filter(x=>x!=null&&!Number.isNaN(x)).sort((x,y)=>x-y);return a.length?a[a.length>>1]:null},f=x=>x==null?'-':x<3600?Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0'):(x/3600).toFixed(1)+'h',pct=x=>(100*x).toFixed(0)+'%';
 const find=(r,k,n)=>r.log.find(l=>l.k===k&&l.n===n),row=(name,k,n)=>{const h=N.map(r=>find(r,k,n)).filter(Boolean);if(h.length)console.log(name.padEnd(22),f(med(h.map(x=>x.t))).padStart(7),('day '+med(h.map(x=>x.day))).padStart(8),`  (${f(Math.min(...h.map(x=>x.t)))} to ${f(Math.max(...h.map(x=>x.t)))})`+(h[0].mins?`  next floor = ${med(h.map(x=>x.mins)).toFixed(0)} min of income`:'')+(h.length<seeds?`  only ${h.length}/${seeds}`:''))};
 console.log('MOMENT                   PLAY   CALENDAR (fastest to slowest of '+seeds+')');row('hire 1','hire',1);row('floor 2','floor',2);row('first drop over','drop',1);for(let i=3;i<=14;i++)row('floor '+i,'floor',i);for(let i=2;i<=5;i++)row('city '+(i-1)+' beaten','city',i);row('city 5 beaten','city',6);
 const rate=(a,b)=>med(N.map(r=>{let n=0;for(let i=0;i<r.buys.length;i+=2)if(r.buys[i]>=a&&r.buys[i]<b)n++;return(b-a)/n}));
 console.log(`\nseconds per purchase: first 3 min ${rate(0,180).toFixed(1)}, 3-10 min ${rate(180,600).toFixed(1)}, 10-25 min ${rate(600,1500).toFixed(1)}, 25-60 min ${rate(1500,3600).toFixed(1)}, 1-2.5 h ${rate(3600,9000).toFixed(1)}`);
 console.log('longest time with nothing worth buying, by city:',[0,1,2,3,4].map(c=>Math.round(med(N.map(r=>r.dry[c])))+'s').join('  '),'  worst game:',[0,1,2,3,4].map(c=>Math.round(Math.max(...N.map(r=>r.dry[c])))+'s').join('  '));
 console.log('longest gap between two purchases, by city:',[0,1,2,3,4].map(c=>Math.round(med(N.map(r=>r.gap[c])))+'s').join('  '),'  worst game:',[0,1,2,3,4].map(c=>Math.round(Math.max(...N.map(r=>r.gap[c])))+'s').join('  '));
 console.log('\nshare of income   newest   2nd   older   auto/shop cap');for(let c=0;c<5;c++){const v=N.flatMap(r=>r.share.filter(x=>x[0]===c&&x[1].length>=[3,5,7,9,11][c]).map(x=>{const a=[...x[1]],t=a.reduce((p,q)=>p+q,0)||1,l=a.length;return[a[l-1]/t,a[l-2]/t,1-(a[l-1]+a[l-2])/t,x[2]]}));const avg=k=>v.reduce((p,q)=>p+q[k],0)/v.length;if(v.length)console.log('  city '+(c+1)+'          ',pct(avg(0)).padStart(5),pct(avg(1)).padStart(5),pct(avg(2)).padStart(7),avg(3).toFixed(2).padStart(9))}
 const sum=(k)=>{const o={};for(const r of N)for(const x in r[k])o[x]=(o[x]||0)+r[k][x];const t=Object.values(o).reduce((a,b)=>a+b,0);return Object.entries(o).map(([a,b])=>a+' '+pct(b/t)).join('  ')};
 console.log('\nspending:',sum('spend'));console.log('earning: ',sum('earn'));console.log('one drop is worth',med(N.flatMap(r=>r.dropSec)).toFixed(0)+'s of income');
 console.log('gems earned per day:',med(N.flatMap(r=>Object.entries(r.gemDays).filter(([d])=>d>1&&d<r.day).map(x=>x[1]))),' day 1:',med(N.map(r=>r.gemDays[1])),' crew owned at end:',med(N.map(r=>r.end.crew)),' crew levels',N[0].end.crewLv.join(','));
 const cmp=(n,a)=>console.log(n.padEnd(22),[2,3,4,5,6].map(c=>{const h=a.map(r=>find(r,'city',c)?.day).filter(Boolean);return(h.length?'day '+med(h):'-').padStart(8)}).join(''));
 console.log('\nCITY BEATEN BY            city 1  city 2  city 3  city 4  city 5');cmp('free player',N);cmp('video x2 every visit',all.slice(seeds,seeds+3));cmp('Double Money',all.slice(seeds+3,seeds+6));cmp('both',all.slice(seeds+6,seeds+9));
 const cas=all.slice(seeds+9,seeds+12),hvy=all.slice(seeds+12),cell=(a,k,n)=>{const h=a.map(r=>find(r,k,n)).filter(Boolean);return(h.length?f(med(h.map(x=>x.t)))+' day '+med(h.map(x=>x.day)):'-').padStart(16)};
 console.log('\nPLAY TIME AND DAY              normal          casual           heavy');for(const [n,k,i] of [['floor 2','floor',2],['first drop over','drop',1],['floor 3','floor',3],['floor 4','floor',4],['floor 5','floor',5],['floor 6','floor',6],...[1,2,3,4,5].map(c=>[(c===1?'first rival':'city '+c)+' beaten','city',c+1])])console.log(n.padEnd(20),cell(N,k,i),cell(cas,k,i),cell(hvy,k,i));
 console.log('\nguided goals claimed (first game):');N[0].goals.slice(0,15).forEach(([t,x])=>console.log(' ',f(t).padStart(6),x));for(let c=1;c<5;c++)N[0]['lv'+c]&&console.log(`city ${c} end levels:`,N[0]['lv'+c]);
 console.log('end',JSON.stringify(N[0].end),'\ntook',((Date.now()-t0)/1000).toFixed(1)+'s')})();
