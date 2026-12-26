// Rules of the game, checked without a browser. npm test   (a few seconds)
const assert=require('node:assert/strict'),{describe,test}=require('node:test'),fs=require('fs'),vm=require('vm'),path=require('path');
const dir=path.join(__dirname,'../www/js/'),read=f=>fs.readFileSync(dir+f,'utf8'),{many}=require('./sim.cjs');
const script=new vm.Script(read('data.js')+'\n'+read('core.js')+`
;globalThis.G={get S(){return S},RR,FLOORS,CITIES,CREW,CREWUP,STEPS,GOALS,DAILY,OFFERS,GEMPACKS,RAR,NIGHTCOST,DROPSEC,OFFRATE,MISSION,upCost,shopCost,lvMult,floorInc,shopCap,autoInc,income,steady,stockMax,globalMult,bulkFor,nextFloor,bossReady,offCap,offRate,whereIs,crewLv,short,odds,trendParts,newFloor}`);
// A fresh copy of the game with its own clock, its own dice and its own saved data.
function game(store={},seed=1){const env={t:new Date(2027,0,5,12).getTime(),store};let sd=seed*7919;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296;
 const FD=class extends Date{constructor(...a){a.length?super(...a):super(env.t)}static now(){return env.t}};
 const c=vm.createContext({console,Math:M,Date:FD,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}}});script.runInContext(c);const g=c.G;g.env=env;g.rnd=M.random;
 g.start=(n=1,o={})=>{g.RR.reset();g.S.started=true;g.S.brand='Test';for(let i=0;i<n;i++){const f=g.newFloor();f.hired=!!o.hired;f.lv=o.lv||1;g.S.floors.push(f)}if(o.cash)g.S.cash=o.cash;return g};
 g.wait=(sec,dt=.25)=>{for(let x=0;x<sec;x+=dt){env.t+=dt*1000;g.RR.step(dt)}};return g}
const near=(a,b,m)=>assert.ok(Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(a),Math.abs(b)),`${m||''} ${a} vs ${b}`),plain=x=>JSON.parse(JSON.stringify(x)),KEY='rags-to-racks-v3';
function healthy(g,why){const S=g.S,walk=(o,p)=>{for(const k in o){const v=o[k];if(typeof v==='number')assert.ok(Number.isFinite(v),`${why}: ${p}${k} is ${v}`);else if(v&&typeof v==='object')walk(v,p+k+'.')}};walk(S,'');
 for(const k of['cash','gems','stock','till','hype','packs','fans'])assert.ok(S[k]>=0,`${why}: ${k} ${S[k]}`);assert.ok(S.hype<=1);
 const b=[S.shop.boss,...S.floors.map(f=>f.boss)].filter(Boolean);assert.equal(new Set(b).size,b.length,why+': one person in two places');for(const id of b)assert.ok(g.crewLv(id));
 const x=g.RR.goal();assert.ok(x&&x.t&&x.at&&Number.isFinite(x.get())&&x.n>0,why+': goal');assert.ok(!/undefined|NaN/.test(x.t),x.t)}

describe('core',{concurrency:true},()=>{
test('prices: buying in bulk costs the same as one by one, and never more than you have',()=>{
 const g=game().start(1,{hired:true});for(const lv of[1,7,38,40,41,95]){for(const n of[1,2,10,25]){g.S.floors[0].lv=lv;const all=g.upCost(0,n);let one=0;for(let k=0;k<n;k++){one+=g.upCost(0);g.S.floors[0].lv++}near(all,one,`floor lv ${lv} x${n}`);
  g.S.shop.lv=lv;const s=g.shopCost(n);one=0;for(let k=0;k<n;k++){one+=g.shopCost();g.S.shop.lv++}near(s,one,'shop')}}
 for(const bulk of[1,10,'step','max'])for(let cash=1;cash<1e7;cash*=3){g.S.bulk=bulk;g.S.cash=cash;g.S.floors[0].lv=3;g.S.shop.lv=4;for(const f of[()=>g.RR.upgrade(0),()=>g.RR.upgradeShop()]){const c0=g.S.cash,ok=f();assert.ok(g.S.cash>=0&&(ok?g.S.cash<c0:g.S.cash===c0))}}});
test('formulas: every level pays more, milestones double, bonuses add up, prices rise at most about 20 times',()=>{
 const g=game().start(1,{hired:true});for(let l=1;l<400;l++)assert.ok(g.lvMult(l+1)>g.lvMult(l));for(const s of g.STEPS)assert.ok(g.lvMult(s)/g.lvMult(s-1)>=2);
 g.FLOORS.slice(2).forEach((f,i)=>{const r=f.unlock/g.FLOORS[i+1].unlock;assert.ok(r>=8&&r<=21,f.n+' x'+r)});
 const base=g.floorInc(0);g.S.buys.double=1;near(g.floorInc(0),base*2);g.S.boost.x2=g.env.t+1e4;near(g.floorInc(0),base*4);near(g.steady(),Math.max(1,g.income()/2));
 g.S.crew.nana={lv:2,n:0};g.RR.assign('nana',0);assert.ok(g.floorInc(0)>base*4);assert.equal(g.short(9.99),'9');assert.equal(g.short(1e6),'1M');assert.equal(g.short(NaN),'0')});
test('making and selling: checkout pays once, a boost that ends does not eat stock',()=>{
 const g=game().start(1,{hired:true,lv:5});g.S.till=50;assert.equal(g.RR.checkout(),50);assert.equal(g.RR.checkout(),0);assert.equal(g.S.cash,50);g.wait(20);assert.ok(g.S.cash>50);
 g.S.boost.rush=g.env.t+5000;g.S.stock=g.stockMax()*.99;g.env.t+=6000;const had=g.S.stock;g.RR.step(.1);assert.ok(g.S.stock>had*.95);
 const h=game().start();let v=0;for(let i=0;i<9;i++)v+=h.RR.tap(0).v;assert.ok(v>0);assert.equal(h.RR.tap(5),null)});
test('hire, unlock and bosses follow the rules',()=>{
 const g=game().start(1);assert.equal(g.RR.hire(0),false);g.S.cash=1e4;assert.equal(g.RR.hire(0),true);assert.equal(g.RR.hire(0),false);near(g.S.cash,1e4-g.FLOORS[0].hire);
 g.S.cash=g.FLOORS[1].unlock-1;assert.equal(g.RR.unlock(null),false);g.S.cash=1e60;while(g.nextFloor()!=null)assert.equal(g.RR.unlock(null),true);assert.equal(g.S.floors.length,g.CITIES[0].need);assert.equal(g.RR.unlock(null),false);
 g.RR.assign('nana',1);assert.equal(g.S.floors[1].boss,null,'not owned');g.RR.addCrew('nana');g.RR.addCrew('toby');g.RR.assign('nana',1);g.RR.assign('nana','shop');assert.equal(g.whereIs('nana'),'shop');assert.equal(g.S.floors[1].boss,null);g.RR.autoAssign();healthy(g,'auto')});
test('save and load: nothing is lost, broken saves are repaired, old saves move over',()=>{
 const g=game().start(3,{hired:true,lv:12,cash:777});g.RR.addCrew('gerald',4);g.RR.assign('gerald',2);g.S.designs.tee=g.S.floors[0].design={garment:'tee',color:'#c8262c'};g.S.goalBase={k:'lv',i:1,n:20};g.RR.save(true);const h=game(g.env.store);assert.equal(h.RR.load(),'v3');assert.deepEqual(plain(h.S),plain(g.S));
 const n=game({[KEY]:'{"started":tru'});assert.equal(n.RR.load(),null);
 const bad=game({[KEY]:JSON.stringify({started:true,cash:null,gems:-5,hype:'x',floors:[{lv:null,boss:'nana'},null,{lv:7,boss:'nana'}],crew:{nana:{lv:99},ghost:{lv:3}},shop:null,stats:[],missions:{list:[{i:77}]},goalBase:{k:'lv',i:40},trend:{col:'Mud'},bulk:-3})});assert.equal(bad.RR.load(),'v3');healthy(bad,'repaired');assert.equal(bad.S.crew.ghost,undefined);bad.wait(5);bad.RR.missions();healthy(bad,'runs');
 const old=game({'rags-to-racks-v1':JSON.stringify({started:true,brand:'Night Shift',brandLogo:{text:'N'},designs:[{garment:'tee',color:'#000000'},{garment:'sock'},null]})});assert.equal(old.RR.load(),'v2');assert.equal(old.S.brand,'Night Shift');assert.equal(old.S.gems,220);assert.equal(old.S.packs,2);assert.deepEqual(Object.keys(old.S.designs),['tee'])});
test('time away: 3 hours at most, 12 with the night shift, nothing for a clock set back',()=>{
 const g=game().start(2,{hired:true,lv:10});g.RR.save(true);const t=g.env.t,away=h=>{g.env.t=t+h*36e5;return g.RR.offline()};assert.equal(away(.01),null);assert.equal(away(-5),null);
 const a=away(3),b=away(50);assert.equal(b.secs,3*3600);near(a.cash,b.cash);near(b.cash,g.steady()*3*3600*g.OFFRATE);near(away(1).cash,b.cash/3);g.S.gems=g.NIGHTCOST;assert.equal(g.RR.buyNight(),true);assert.equal(g.RR.buyNight(),false);assert.equal(away(50).secs,12*3600);
 g.S.boost.x2=g.env.t+1e10;g.env.t+=1000;g.RR.step(.1);assert.ok(g.S.boost.x2<=g.env.t+864e5+1);const h=game().start(1);h.RR.save(true);h.env.t+=1e8;assert.equal(h.RR.offline(),null,'nobody hired')});
test('a new city keeps what it should and resets the rest',()=>{
 const g=game().start(6,{hired:true,lv:30,cash:1e9});assert.equal(g.RR.moveCity(),false);assert.ok(g.bossReady());g.RR.addCrew('mika',3);g.S.designs.tee={garment:'tee'};g.S.owned=['hat'];g.S.buys={double:1};
 g.RR.dropDone({cash:5,sold:3,perfects:1,boss:true,win:false});assert.equal(g.S.won,false);g.RR.dropDone({cash:5,sold:3,perfects:1,boss:true,win:true});assert.ok(g.S.won&&g.S.crew.grub);const k=plain(g.S);assert.equal(g.RR.moveCity(),true);const s=g.S;
 assert.deepEqual(plain([s.crew,s.designs,s.owned,s.buys,s.gems,s.fans,s.drops,s.brand,s.hero,s.stats,s.beaten]),[k.crew,k.designs,k.owned,k.buys,k.gems,k.fans,k.drops,k.brand,k.hero,k.stats,k.beaten]);
 assert.deepEqual([s.city,s.cash,s.floors.length,s.floors[0].lv,s.shop.lv,s.stock,s.won,s.packs],[1,0,1,1,1,0,false,k.packs+2]);near(s.fame,g.RR.fameGain());near(g.S.floors[0].design.garment==='tee'?1:0,1);healthy(g,'city 2')});
test('packs are only ever earned: never sold for gems or money',()=>{
 const g=game().start(6,{hired:true});g.S.gems=1e6;const p=g.S.packs;for(const b of g.RR.board()){assert.ok(b.id&&b.cost>0);assert.equal(g.RR.recruit(b.id),true);assert.equal(g.crewLv(b.id),1);assert.equal(g.RR.recruit(b.id),false,'once a day')}g.RR.buyNight();assert.equal(g.S.packs,p);assert.equal(g.RR.spendGems(-5),false);
 for(const o of[...g.GEMPACKS,...g.OFFERS]){assert.ok(!('pack' in o||'packs' in o),o.id);assert.ok(!/random|mystery|crew pack|surprise/i.test(o.n+' '+(o.d||'')),o.id)}
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='core.js'&&f!=='main.js'))assert.ok(!/addPack|rollCrew|S\.packs\s*(\+\+|\+=|=[^=])/.test(read(f)),f+' hands out packs');
 for(const fn of read('core.js').split(/\n(?=RR\.|const |function )/))if(/spendGems\(|usd/.test(fn)&&!fn.startsWith('RR.spendGems'))assert.ok(!/addPack|rollCrew|S\.packs/.test(fn),fn.slice(0,60))});
test('packs: fixed first pack, an epic at least every 8th, fair odds, board stable for the day',()=>{
 const g=game().start(1);assert.equal(g.RR.openPack(),null);g.S.packs=400;assert.deepEqual(plain(g.RR.openPack().map(x=>x.id)),['toby','nana','gerald']);let rare=0,n=0;const rar=id=>g.CREW.find(c=>c.id===id).r;
 while(g.S.packs){const o=g.RR.openPack();assert.equal(o.length,3);if(g.S.stats.packs%8===0)assert.ok(o.some(x=>'el'.includes(rar(x.id))));for(const x of o){assert.ok(!g.CREW.find(c=>c.id===x.id).boss);n++;if(rar(x.id)!=='c')rare++}}assert.ok(rare/n>.3&&rare/n<.75);
 near(Object.values(g.odds()).reduce((a,b)=>a+b,0),1);const b=JSON.stringify(g.RR.board());g.env.t+=6*36e5;assert.equal(JSON.stringify(g.RR.board()),b);const days=new Set();for(let i=0;i<60;i++){g.env.t+=864e5;const x=g.RR.board();assert.equal(new Set(x.map(y=>y.id)).size,4);days.add(x.map(y=>y.id).join())}assert.ok(days.size>50);
 g.S.crew={toby:{lv:1,n:g.CREWUP[1]}};assert.equal(g.RR.levelCrew('toby'),true);assert.equal(g.RR.levelCrew('toby'),false)});
test('daily gift and jobs across midnight',()=>{
 const g=game().start(1,{hired:true});assert.equal(g.RR.claimDaily(),null);g.S.drops=1;for(let d=0;d<9;d++){assert.ok(g.RR.claimDaily());assert.equal(g.RR.claimDaily(),null);g.env.t+=864e5*(d===4?5:1)}assert.equal(g.S.daily.n,9);
 const m=g.RR.missions();assert.equal(m.length,3);assert.equal(g.RR.claimMission(0),false);const p=g.S.packs;for(const k in g.S.stats)g.S.stats[k]+=500;g.S.drops+=50;for(const j of[0,1,2])assert.equal(g.RR.claimMission(j),true);assert.equal(g.RR.claimMission(0),false);assert.equal(g.S.packs,p+1);g.env.t+=864e5;assert.ok(g.RR.missions().every(x=>!x.done&&x.have===0))});
test('every goal can be reached and claimed, in order, through two cities',()=>{
 const g=game().start(1);let n=0,seen=new Set();for(let k=0;k<4000&&g.S.city<2;k++){g.S.cash=1e40;const q=g.RR.goal(),[w,i]=q.at.split(':');g.S.bulk=1;
  if(g.RR.goalReady()){const c=g.RR.claimGoal();assert.ok(c);seen.add(c.auto||'guided');n++;continue}
  if(w==='floor')g.S.stats.taps<9?g.RR.tap(+i):g.RR.upgrade(+i);else if(w==='hire')assert.ok(g.RR.hire(+i));else if(w==='unlock')assert.ok(g.RR.unlock(null));else if(w==='shop')g.RR.upgradeShop();else if(w==='drop')g.RR.dropDone({cash:10,sold:5,perfects:1});else if(w==='packs')assert.ok(g.RR.openPack());else if(w==='crew')g.RR.autoAssign();
  else if(w==='design'){g.wait(1);assert.ok(g.S.trend);g.RR.setDesign(0,{garment:'tee',color:g.S.trend.hex,logoOn:false})}else if(w==='boss')g.RR.dropDone({cash:10,sold:5,perfects:1,boss:true,win:true});else if(w==='city')assert.ok(g.RR.moveCity());else assert.fail('unknown goal place '+q.at)}
 assert.equal(g.S.city,2);assert.ok(g.S.goal>=g.GOALS.length);for(const k of['guided','lv','open','hire','boss'])assert.ok(seen.has(k),'claimed a '+k+' goal')});
for(let seed=1;seed<=4;seed++)test('6,000 random actions never break the game, seed '+seed,()=>{
 const g=game({},seed).start(1),{RR}=g,r=n=>Math.floor(g.rnd()*n),pick=a=>a[r(a.length)];const acts=[()=>RR.tap(r(6)),()=>RR.upgrade(r(14)),()=>RR.upgradeShop(),()=>RR.hire(r(14)),()=>RR.unlock(null),()=>RR.assign(pick(g.CREW).id,pick([null,'shop',0,1,2,9])),()=>RR.autoAssign(),()=>RR.openPack(),()=>RR.addPack(),()=>RR.recruit(pick(RR.board()).id),()=>RR.levelCrew(pick(g.CREW).id),
  ()=>{const boss=g.bossReady();RR.dropDone({cash:RR.dropUnit()*r(30),sold:r(14),perfects:r(6),boss,win:boss&&r(2)>0});RR.takeCard(pick(RR.dropCards(pick(['S','A','B']))))},()=>RR.moveCity(),()=>RR.claimGoal(),()=>RR.claimDaily(),()=>RR.claimMission(r(3)),()=>RR.x2(3),()=>{g.S.bulk=pick([1,10,'step','max'])},()=>g.wait(3,.5),()=>g.wait(3,.5),()=>g.wait(20,1),()=>{g.env.t+=r(9)*36e5;const o=RR.offline();if(o)RR.earn(o.cash)},()=>{if(!r(6))g.env.t-=r(30)*36e5},()=>{if(!r(4))g.S.cash+=g.steady()*3000},()=>{RR.save(true);assert.equal(RR.load(),'v3')}];
 for(let k=0;k<6000;k++){const a=pick(acts);a();if(k%5===0)healthy(g,'step '+k+' '+a)}assert.deepEqual(plain(g.S),JSON.parse(JSON.stringify(g.S)))});
// Pacing: a simulated person who never spends money. Wide limits, so only a real balance mistake fails.
test('pacing: free players of every kind can finish all five cities',async()=>{
 const [a,b,c,d]=await many([{seed:1},{seed:2},{seed:1,who:'casual',days:200},{seed:1,who:'heavy'}]),at=(r,k,n)=>r.log.find(l=>l.k===k&&l.n===n);
 for(const r of[a,b,c,d])assert.ok(at(r,'city',6),'finished');for(const r of[a,b]){assert.ok(at(r,'floor',2).t<130);assert.ok(at(r,'drop',1).t<180);assert.ok(at(r,'city',2).t>30*60&&at(r,'city',2).t<75*60,'first rival');assert.ok(at(r,'city',2).day<=3);assert.ok(at(r,'city',3).day<=6);assert.ok(at(r,'city',4).day<=12);assert.ok(r.gap[0]<240,'wait '+r.gap[0])}});
});
