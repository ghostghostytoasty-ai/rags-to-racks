// Rules of the game, checked without a browser. npm test   (a few seconds)
const assert=require('node:assert/strict'),{describe,test}=require('node:test'),fs=require('fs'),vm=require('vm'),path=require('path');
const dir=path.join(__dirname,'../www/js/'),read=f=>fs.readFileSync(dir+f,'utf8'),{many}=require('./sim.cjs');
const script=new vm.Script(read('data.js')+'\n'+read('core.js')+`
;globalThis.G={get S(){return S},RR,FLOORS,CITIES,CREW,CREWUP,STEPS,GOALS,DAILY,OFFERS,GEMPACKS,RAR,NIGHTCOST,DROPSEC,OFFRATE,MISSION,RECRUIT,CATNIGHTS,upCost,shopCost,lvMult,floorInc,shopCap,autoInc,income,steady,stockMax,globalMult,bulkFor,nextFloor,bossReady,offCap,offRate,whereIs,crewLv,short,odds,trendParts,newFloor}`);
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
test('background tab: saving while the player is gone never eats the time away',()=>{
 const g=game().start(2,{hired:true,lv:10});g.RR.save(true);g.RR.away=g.env.t;g.RR.save(true);for(let i=0;i<120;i++){g.env.t+=5000;g.RR.save(i%7===0)}
 const o=g.RR.offline();assert.ok(o,'nothing paid');near(o.secs,600);near(plain(o).cash,g.steady()*600*g.offRate());
 const closed=game(g.env.store);closed.env.t=g.env.t;closed.RR.load();near(closed.RR.offline().secs,600,'closing the tab later keeps it too');
 g.RR.away=0;g.RR.save(true);assert.equal(g.RR.offline(),null,'paid only once');g.env.t+=3e4;g.RR.save(true);assert.equal(g.RR.offline(),null)});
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
 while(g.S.packs){const o=g.RR.openPack();assert.equal(o.length,3);if(g.S.stats.packs%8===0)assert.ok(o.some(x=>'els'.includes(rar(x.id))));for(const x of o){assert.ok(!g.CREW.find(c=>c.id===x.id).boss);n++;if(rar(x.id)!=='c')rare++}}assert.ok(rare/n>.3&&rare/n<.75);
 near(Object.values(g.odds()).reduce((a,b)=>a+b,0),1);const b=JSON.stringify(g.RR.board());g.env.t+=6*36e5;assert.equal(JSON.stringify(g.RR.board()),b);const days=new Set();for(let i=0;i<60;i++){g.env.t+=864e5;const x=g.RR.board();assert.equal(new Set(x.map(y=>y.id)).size,4);days.add(x.map(y=>y.id).join())}assert.ok(days.size>50);
 g.S.crew={toby:{lv:1,n:g.CREWUP[1]}};assert.equal(g.RR.levelCrew('toby'),true);assert.equal(g.RR.levelCrew('toby'),false)});
test('secret rank: about 1 card in 1,000, far rarer than a legendary, and it does show up',()=>{
 const g=game().start(1),o=g.odds(),rar=id=>g.CREW.find(c=>c.id===id).r;near(Object.values(o).reduce((a,b)=>a+b,0),1);assert.deepEqual(Object.keys(o).sort(),['c','e','l','r','s']);assert.ok(o.s>.0009&&o.s<.0011,'secret '+o.s);near(o.l/o.s,10);
 assert.ok(g.RAR.s.mult>g.RAR.l.mult);assert.deepEqual(plain(g.CREW.filter(c=>c.r==='s').map(c=>c.id)),['aida']);
 const N=2e5,n={c:0,r:0,e:0,l:0,s:0};for(let i=0;i<N;i++)n[rar(g.RR.rollCrew())]++;for(const k in n){const want=N*o[k];assert.ok(Math.abs(n[k]-want)<5*Math.sqrt(want),`${k}: ${n[k]} cards, expected ${want.toFixed(0)}`)}
 for(const min of['r','e'])for(let i=0;i<3000;i++)assert.ok('crels'.indexOf(rar(g.RR.rollCrew(min)))>='crels'.indexOf(min));
 g.S.crew.human={lv:5,n:0};const p=g.odds();near(Object.values(p).reduce((a,b)=>a+b,0),1);assert.ok(p.s>o.s&&p.l>p.s*9.99)});
test('secret rank: never for hire, has no price, and people who already had Aida keep her',()=>{
 const g=game().start(1);assert.ok(!('s' in g.RECRUIT));for(let i=0;i<200;i++){for(const b of g.RR.board()){assert.notEqual(g.CREW.find(c=>c.id===b.id).r,'s');assert.ok(b.cost>0)}g.env.t+=864e5}g.S.gems=1e6;assert.equal(g.RR.recruit('aida'),false);assert.equal(g.crewLv('aida'),0);
 const store={},a=game(store).start(2,{hired:true});a.S.crew={aida:{lv:4,n:7},nana:{lv:2,n:1}};a.RR.assign('aida',1);a.RR.save(true);const b=game(store);assert.equal(b.RR.load(),'v3');assert.deepEqual(plain(b.S.crew),{aida:{lv:4,n:7},nana:{lv:2,n:1}});assert.equal(b.whereIs('aida'),1);healthy(b,'old Aida')});
// The clock of a test game starts at noon on 5 January 2027.
test('shadow cat: only at night, once a night, and 5 different nights bring Aida exactly once',()=>{
 const H=36e5,g=game().start(1),day0=g.env.t,go=(d,h)=>{g.env.t=day0+d*24*H+(h-12)*H},out=[],off=[];for(let d=0;d<730;d++){go(d,22);(g.RR.catOut()?out:off).push(d)}
 assert.ok(out.length>730/5&&out.length<730/3,out.length+' cat nights in two years');assert.ok(Math.max(...out.slice(1).map((d,i)=>d-out[i]))<=10,'never a long wait');
 const at=(k,h)=>go(out[k],h);let got=[];g.RR.on('cat',e=>got.push(plain(e)));
 at(0,22);assert.equal(g.RR.catNight(),false,'not before the first drop');g.S.drops=1;
 for(const h of[5,8,12,17,20.99]){at(0,h);assert.equal(g.RR.catNight(),false,h+' h is day');assert.equal(g.RR.catchCat(),null)}for(const h of[21,23.5,24,26,28.9]){at(0,h);assert.equal(g.RR.catNight(),true,h+' h is night')}
 for(const d of off.slice(0,40)){go(d,23);assert.equal(g.RR.catNight(),false,'she stays home');assert.equal(g.RR.catchCat(),null)}assert.equal(got.length,0);assert.equal(g.RR.catCount(),0);
 for(let d=0;d<g.CATNIGHTS;d++){at(d,d%2?26:21.5);const last=d===g.CATNIGHTS-1;assert.equal(g.crewLv('aida'),0);assert.deepEqual(plain(g.RR.catchCat()),{n:d+1,done:last});assert.equal(g.RR.catCount(),d+1);
  for(const h of[23,28.5]){at(d,h);assert.equal(g.RR.catNight(),false,'same night');assert.equal(g.RR.catchCat(),null)}}
 assert.equal(g.CATNIGHTS,5);assert.deepEqual(got.map(e=>e.n),[1,2,3,4,5]);assert.deepEqual(got.filter(e=>e.done).length,1);assert.deepEqual(plain(g.S.crew.aida),{lv:1,n:0});
 for(let d=6;d<12;d++){at(d,23);assert.equal(g.RR.catNight(),false);assert.equal(g.RR.catchCat(),null);assert.equal(g.RR.catchCat(true),null)}assert.deepEqual(plain(g.S.crew.aida),{lv:1,n:0});assert.equal(got.length,5);healthy(g,'cat')});
test('shadow cat: progress is saved, broken progress is harmless, testers can force it',()=>{
 const H=36e5,store={},g=game(store).start(1),next=x=>{do x.env.t+=24*H;while(!x.RR.catOut())};g.S.drops=1;g.env.t+=10*H;next(g);g.RR.catchCat();next(g);assert.equal(g.RR.catchCat().n,2);
 const b=game(store);b.env.t=g.env.t+H;assert.equal(b.RR.load(),'v3');assert.equal(b.RR.catCount(),2);assert.equal(b.RR.catNight(),false,'same night after a reload');next(b);assert.equal(b.RR.catchCat().n,3);
 for(const cat of[null,7,'x',[],[1,2],{},{n:'9',d:5},{n:-3},{n:NaN},{n:1e9},{n:2.7,d:null},{n:null}]){const st={},w=game(st).start(1);w.S.drops=1;w.S.flags.cat=cat;w.RR.save(true);const x=game(st);x.env.t+=10*H;next(x);assert.equal(x.RR.load(),'v3');const n=x.RR.catCount(),why=JSON.stringify(cat);
  assert.ok(Number.isInteger(n)&&n>=0&&n<=x.CATNIGHTS,why+' gives '+n);assert.equal(x.RR.catNight(),true,why);const c=x.RR.catchCat();assert.ok(c.n>=1&&c.n<=x.CATNIGHTS&&c.done===(c.n===x.CATNIGHTS),why);assert.equal(!!x.crewLv('aida'),c.done,why);healthy(x,why)}
 const t=game().start(1);let r;for(let i=1;i<=t.CATNIGHTS;i++){r=t.RR.catchCat(true);assert.equal(r.n,i)}assert.equal(r.done,true);assert.equal(t.crewLv('aida'),1);assert.equal(t.RR.catchCat(true),null)});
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

// Pictures and outfits: the drawing files run in a second copy of the game. No document there on purpose: they must only build text.
const ART=['garment','logos','ideas','ideas-tops','ideas-outer','ideas-bottoms'];let _art;
const art=()=>{if(_art)return _art;const c=vm.createContext({console});for(const f of[...ART,'data','core'])vm.runInContext(read(f+'.js'),c,{filename:f+'.js'});
 vm.runInContext(`globalThis.A={get S(){return S},G,FONTS,ICONS,PICART,PAT,FIN,REAL,IDEAS,TREND_IC,surpriseLook,surpriseHand,looksLike,trendParts,logoInner,packLogo,garmentSVG,textBox,shapeOf,clamp,cdist,okHex,noDoc:typeof document}`,c);return _art=c.A};
const JUNK=/undefined|NaN|\bnull\b|\[object/,all=(bad,m)=>assert.ok(!bad.length,`${bad.length} ${m}:\n`+bad.join('\n')),NUM=/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi,ARGS={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};
// A path is fine when it starts with M, holds only commands and numbers, and every command has the right amount of numbers.
const goodPath=d=>typeof d==='string'&&/^\s*M/.test(d)&&!d.replace(NUM,'').replace(/[MLHVCSQTAZ\s,]/gi,'')&&[...d.matchAll(/([a-z])([^a-z]*)/gi)].every(([,k,v])=>{const n=(v.match(NUM)||[]).length,w=ARGS[k.toUpperCase()];return w?n>0&&n%w===0:!n});
const closed=s=>{const st=[];for(const[,end,tag,self]of s.matchAll(/<(\/?)([\w]+)[^>]*?(\/?)>/g))if(end){if(st.pop()!==tag)return false}else if(!self)st.push(tag);return !st.length};
// Is a point inside a garment part? Curves become short lines. Garment paths only use big M L H V C Q Z.
const _in=new Map(),lines=d=>{if(_in.has(d))return _in.get(d);const out=[];let p=[0,0],a;for(const[,k,v]of d.matchAll(/([A-Z])([^A-Z]*)/g)){const n=(v.match(NUM)||[]).map(Number);if(k==='M'){out.push(a=[]);a.push(p=[n[0],n[1]]);n.splice(0,2)}const w={H:1,V:1,C:6,Q:4}[k]||2;
 for(let i=0;i+w<=n.length;i+=w){const q=[p,...(k==='H'?[[n[i],p[1]]]:k==='V'?[[p[0],n[i]]]:Array.from({length:w/2},(_,j)=>[n[i+j*2],n[i+j*2+1]]))];for(let t=1;t<=8;t++){let b=q;while(b.length>1)b=b.slice(1).map((e,j)=>[b[j][0]+(e[0]-b[j][0])*t/8,b[j][1]+(e[1]-b[j][1])*t/8]);a.push(b[0])}p=q[q.length-1]}}_in.set(d,out);return out};
const inside=(d,x,y)=>{let r=false;for(const a of lines(d))for(let i=0,j=a.length-1;i<a.length;j=i++)if(a[i][1]>y!==a[j][1]>y&&x<(a[j][0]-a[i][0])*(y-a[i][1])/(a[j][1]-a[i][1])+a[i][0])r=!r;return r};
// The color of the cloth at a point: pockets, bands and patches lie on top of the second color, that lies on the main color.
const cloth=(A,d,sh,x,y)=>[...sh.bands,...sh.over].reverse().find(p=>inside(p.d,x,y))?.fill||(A.okHex(d.sc)&&sh.sleeve&&inside(sh.sleeve,x,y)?d.sc:d.color);
const spot=(d,sh)=>{const b=sh.boxes[d.place]||sh.boxes[sh.places[0][0]];return{x:b.x+b.w/2,y:b.y+b.h/2,w:b.w*(d.size||1)}};
const wordDots=(A,d,sh)=>{const f=d.place==='free',b=f?d.lt:spot(d,sh),w=f?(A.textBox(d.logo)[0]-16)*A.clamp(b.s||1,.2,4):b.w*.7,a=(b.r||0)*Math.PI/180;return[-.45,-.3,-.15,0,.15,.3,.45].map(k=>[b.x+Math.cos(a)*w*k,b.y+Math.sin(a)*w*k])};

describe('pictures and outfits',()=>{
test('index.html: every script and style exists, once, and the drawing files load in order',()=>{
 const www=path.join(dir,'..'),html=fs.readFileSync(path.join(www,'index.html'),'utf8'),js=[...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(m=>m[1]),css=[...html.matchAll(/<link[^>]*\shref="([^"]+)"/g)].map(m=>m[1]);
 assert.ok(js.length>10);for(const f of[...js,...css])assert.ok(fs.existsSync(path.join(www,f)),f+' is missing');assert.equal(new Set(js).size,js.length,'a script loads twice');
 const at=f=>{const i=js.indexOf(`js/${f}.js`);assert.ok(i>=0,f+'.js has no script tag');return i};assert.ok(at('garment')<at('logos')&&at('logos')<at('ideas'));for(const f of fs.readdirSync(dir).filter(f=>/^ideas-.*\.js$/.test(f)))assert.ok(at('ideas')<at(f.slice(0,-3)),f+' before ideas.js');for(const f of['garment','data','core'])assert.ok(at(f)<at('main'))});
test('the secret date: nothing gives the secret away, every sound exists, every line can be read',()=>{
 const c=vm.createContext({RR:{},INK:'#000',DATE:{prop:()=>''}});vm.runInContext(read('date.js'),c);const B=c.RR.dateLab.BEATS,snd=read('sound.js');assert.equal(B.length,6);let total=0;
 for(const b of B){total+=b.d;b.lines.forEach(([at,who,text],i)=>{const until=b.lines[i+1]?.[0]??b.d;assert.ok('acg'.includes(who));assert.ok(!/aida|\bcats?\b|kitty|secret/i.test(text),text);assert.ok(until-at>=1.2,`"${text}" is gone after ${until-at} s`)});
  for(const[at,name]of b.sfx){assert.ok(at>=0&&at<=b.d,name+' never plays');assert.ok(new RegExp(`^ {4}${name}(?:\\(|:)`,'m').test(snd),`no sound called ${name}`)}
  for(let t=0;t<=b.d;t+=.1){const x={sweater:1,calm:false};b.draw(t,x);for(const k in x)if(typeof x[k]==='number')assert.ok(Number.isFinite(x[k]),k)}}
 assert.ok(total>25&&total<40,total+' s')});
test('the intro story: every place, thing and sound exists, every line can be read, every number is a number',()=>{
 const c=vm.createContext({RR:{},INK:'#000'});vm.runInContext(read('intro-art.js')+';this.INTRO=INTRO',c);vm.runInContext(read('intro.js'),c);const B=c.RR.introLab.BEATS,snd=read('sound.js'),names=c.INTRO.names;assert.equal(B.length,8);let total=0;
 for(const k of names){const[svg,w,h]=c.INTRO.prop(k);assert.ok(w>0&&h>0&&!/NaN|undefined/.test(svg),k)}for(const svg of[c.INTRO.room(),c.INTRO.city(false),c.INTRO.city(true),c.INTRO.street(),c.INTRO.broken()])assert.ok(svg.length>2000&&!/NaN|undefined/.test(svg));
 for(const[i,b]of B.entries()){total+=b.d;assert.ok(['room','day','eve','rain','broken'].includes(b.place));if(!i||B[i-1].place!==b.place&&b.place!=='eve')assert.ok(b.note,'a new place says when it is');
  b.lines.forEach(([at,who,text],j)=>{const until=b.lines[j+1]?.[0]??b.d;assert.ok(['hero','dex','nana','grub'].includes(who));assert.ok(until-at>=Math.max(1.2,text.length*.055),`"${text}" is gone after ${until-at} s`)});
  for(const[at,name]of b.sfx||[]){assert.ok(at>=0&&at<=b.d,name+' never plays');assert.ok(new RegExp(`^ {4}${name}(?:\\(|:)`,'m').test(snd),`no sound called ${name}`)}
  if(b.music)assert.ok(new RegExp(`^ {4}${b.music}: \\{ bpm`,'m').test(snd),`no music called ${b.music}`);
  for(const calm of[false,true])for(const h of[430,711,800,980]){const v={w:400,h,y:400,top:170,end:160,calm};for(let t=0;t<=b.d;t+=.1){const seen=new Set(),num=(x,w)=>{if(typeof x==='number')assert.ok(Number.isFinite(x),`${b.place} ${w} at ${t}`);else if(x&&typeof x==='object')for(const k in x)num(x[k],w+'.'+k)};
   for(const x of b.cam(t,v))assert.ok(Number.isFinite(x));const g=new Proxy({calm,wave:calm?0:1,T:t,v,shake:()=>0},{get:(o,k)=>k in o?o[k]:(...a)=>{a.forEach((x,n)=>num(x,k+n));if(k==='prop')assert.ok(names.includes(a[0])||a[0]==='tee','no picture of '+a[0]);if(k==='person')seen.add(a[0])}});b.draw(t,g);
   const l=b.lines.filter(l=>t>=l[0]).pop();if(l)assert.ok(seen.has(l[1]),l[1]+' talks but is not there')}}}
 assert.ok(total>30&&total<52,total+' s')});
test('publishing: every file gets the version in its address, the phone app version gets none',()=>{
 const {stamp}=require('./stamp.cjs'),src=fs.readFileSync(path.join(dir,'../index.html'),'utf8'),tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'rr-stamp-')),v='a1b2c3d4e5f6';
 try{assert.ok(src.includes('<meta name="build" content="">')&&!src.includes('?v='),'index.html in the project must stay unstamped');fs.writeFileSync(path.join(tmp,'index.html'),src);const n=stamp(tmp,v),out=fs.readFileSync(path.join(tmp,'index.html'),'utf8');
  const all=[...out.matchAll(/<(?:script|link)[^>]*\s(?:src|href)="([^"]+)"/g)].map(m=>m[1]);assert.equal(all.length,n);for(const u of all)assert.ok(u.endsWith('?v='+v),u);
  assert.ok(out.includes(`<meta name="build" content="${v}">`));assert.equal(fs.readFileSync(path.join(tmp,'version.txt'),'utf8').trim(),v);assert.equal(out.replaceAll('?v='+v,'').replace(`content="${v}"`,'content=""'),src,'nothing else changes');assert.throws(()=>stamp(tmp,'"><b>'))}finally{fs.rmSync(tmp,{recursive:true,force:true})}});
test('realistic pictures: many colors, clean markup, own ids, a valid flat shape',()=>{
 const A=art(),bad=[];assert.equal(A.noDoc,'undefined');assert.ok(A.REAL.length>=50);assert.equal(new Set(A.REAL).size,A.REAL.length);
 for(const k of A.REAL){const P=A.PICART[k],no=m=>bad.push(k+' '+m);if(!P?.n||!A.okHex(P.c)){no('has no name or color');continue}if(!goodPath(P.b)||A.ICONS[k]!==P.b)no('flat shape');
  for(const c of[P.c,'#000000','#ffffff','#1d1d1f','#f3f1ec','#c8262c']){const s=P.draw(c,'zq7_'),ids=[...s.matchAll(/\sid="([^"]*)"/g)].map(m=>m[1]),used=[...s.matchAll(/(?:url\(#|href="#)([^)"]*)/g)].map(m=>m[1]);
   if(JUNK.test(s))no(`${c}: ${s.match(JUNK)[0]} in the markup`);if(!closed(s))no(c+': tags do not match');if(new Set(s.match(/#[0-9a-f]{6}\b/gi)).size<(c===P.c?5:3))no(c+': too few colors');
   if(ids.some(i=>!i.startsWith('zq7_'))||new Set(ids).size!==ids.length)no('ids '+ids);if(used.some(i=>!ids.includes(i)))no('uses a missing id '+used);for(const[,d]of s.matchAll(/\sd="([^"]*)"/g))if(!goodPath(d)){no(c+': path '+d.slice(0,60));break}}}
 all(bad,'picture problems')});
test('Surprise Me: at least 8 outfits for each of the 14 garments, all free, readable and drawable',()=>{
 const A=art(),bad=[],nasty='<b>"Q&\'</b>';assert.equal(Object.keys(A.G).length,14);
 for(const g in A.G){const list=A.IDEAS[g]||[],by=new Map(list.map(o=>[o.n,o]));if(list.length<8)bad.push(`${g}: only ${list.length} outfits`);if(by.size!==list.length)bad.push(g+': two outfits share a name');
  const pic=k=>A.PICART['r_'+k]||A.PICART[k];
  for(const o of list){const no=m=>bad.push(`${g} "${o.n}": ${m}`),l=o.logo||{};for(const k of[l.icon,...(o.stk||[]).map(s=>s.i)])if(k&&k!=='none'){if(!pic(k))no('no picture '+k);else if(pic(k).$)no(k+' costs gems')}
   if(o.pat&&(!A.PAT[o.pat]||A.PAT[o.pat].$))no('pattern '+o.pat);if(o.finish&&!['matte','shiny'].includes(o.finish))no('finish '+o.finish);if(l.font&&!A.FONTS.some(f=>f[0]===l.font))no('font '+l.font);if(o.fit&&!A.G[g].fits?.includes(o.fit))no('fit '+o.fit);
   for(const c of[o.col,o.acc,o.sc,o.pc,l.tc,l.ic,...(o.stk||[]).map(s=>s.c),...(o.rips||[]).map(s=>s.c)])if(c!=null&&!A.okHex(c))no('color '+c)}
  // The deck shows every outfit once before it repeats.
  for(const name of['Night Shift',nasty]){const seen=new Set();for(let i=0;i<list.length;i++){const x=A.surpriseLook(g,name),d=x.d,no=m=>bad.push(`${g} "${x.n}": ${m}`);seen.add(x.n);assert.equal(d.garment,g);
   for(const lite of[true,false]){const s=A.garmentSVG(d,{lite});if(JUNK.test(s))no(`${s.match(JUNK)[0]} in the ${lite?'lite':'full'} drawing`);if(s.includes('<b>'))no('brand name is not escaped');if(!closed(s))no('tags do not match')}
   if(name===nasty)continue;const sh=A.shapeOf(d),L=d.logo;if(d.pat&&A.PAT[d.pat]?.$||d.finish&&A.FIN[d.finish]?.$)no('uses a locked print or finish');
   if(d.logoOn&&L.text&&L.layout!=='icon'){const [m,c]=wordDots(A,d,sh).map(p=>{const c=cloth(A,d,sh,...p);return[A.cdist(L.tc,c),c]}).sort((a,b)=>a[0]-b[0])[0];if(m<60)no(`words ${L.tc} on ${c}, contrast ${m.toFixed(0)}`)}
   const p=[...(d.logoOn&&L.icon!=='none'&&L.layout!=='text'?[{i:L.icon,...(d.place==='free'?d.la:spot(d,sh))}]:[]),...(d.stk||[])].map(q=>({...q,i:q.i.replace(/^r_/,'')})).filter(q=>['bolt','eightball'].includes(q.i));
   p.forEach((a,j)=>p.slice(0,j).forEach(b=>{if(a.i===b.i&&Math.abs(a.y-b.y)<40&&Math.hypot(a.x-b.x,a.y-b.y)<=90)no(`two ${a.i} pictures side by side`)}))}
   if(seen.size!==by.size)bad.push(`${g}: ${by.size-seen.size} outfits never came up`)}
  const hand=A.surpriseHand(g,6);if(new Set(hand.map(h=>h.n)).size!==6)bad.push(g+': a hand of six repeats')}
 all(bad,'outfit problems')});
test('a dragged logo keeps its arrangement on signs and other garments',()=>{
 const A=art(),bad=[];let sd=42;const R=(a,b)=>a+(b-a)*((sd=(sd*1664525+1013904223)>>>0)/4294967296),of=a=>a[Math.floor(R(0,a.length))];
 const box=(o,w,h)=>{const a=o.r*Math.PI/180,s=A.clamp(o.s,.2,4),c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[o.x+(i*w*Math.cos(a)-j*h*Math.sin(a))*s/2,o.y+(i*w*Math.sin(a)+j*h*Math.cos(a))*s/2]);return c.flat()};
 for(let k=0;k<3000;k++){const text=of(['X','Drip','Night Shift','Good Boy Society','MMMMMMMMMMMMMMMMMM']),d={garment:'tee',place:'free',logo:{text,font:of(A.FONTS)[0],icon:of(['r_star','bolt','r_skull']),layout:'stacked',tc:'#ffffff',ic:'#ffb532',art:1},la:{x:R(80,320),y:R(80,400),s:R(.4,2.5),r:R(-180,180)},lt:{x:R(80,320),y:R(80,400),s:1,r:R(-180,180)}};if(k%2)d.logo.one=1;
  const tb=A.textBox(d.logo);d.lt.s=Math.min(R(.5,3),300/tb[0]);const was=JSON.stringify(d),L=A.packLogo(d),no=m=>bad.push(`${m} from ${was}`),{a,t}=L.pos||{};if(JSON.stringify(d)!==was)no('changed the design');if(L.layout!=='free'||!a||!t){no('no free layout');continue}
  const pts=[...box(a,80,80),...box(t,...tb)];if(Math.min(...pts)<-2||Math.max(...pts)>202)no(`leaves the box (${Math.min(...pts).toFixed(1)} to ${Math.max(...pts).toFixed(1)})`);
  const z=a.s/d.la.s,dy=(t.y-a.y)/z,DY=d.lt.y-d.la.y;if(Math.abs(t.s/d.lt.s/z-1)>.03||a.r!==d.la.r||t.r!==d.lt.r||Math.abs((t.x-a.x)/z-(d.lt.x-d.la.x))>2||dy*DY<-1||Math.abs(dy)>Math.abs(DY)+2)no('moved the parts');
  if(k%10===0){const s=A.logoInner(L,'u');if(typeof s!=='string'||JUNK.test(s)||!closed(s)||!s.includes('<text'))no('does not draw');A.S.logo=L;for(const g of['cap','beanie','hoodie'])if(JUNK.test(A.garmentSVG({...JSON.parse(was),garment:g,color:'#1d1d1f',accent:'#f3f1ec',logoOn:true,place:'',logo:L},{lite:true})))no(g+' does not draw')}}
 A.S.logo=null;all(bad.slice(0,8),'logo problems (first 8)')});
test('edited saves cannot put markup into a logo',()=>{
 const A=art(),bad=[],evil=['"/><script>x</script>','1) "><img onerror=x>','abc','',NaN,null,true,[],['<script>'],{x:'<script>'},-1e9],base={x:120,y:90,s:1,r:10},logo={text:'Hi',font:'Anton',icon:'r_bolt',layout:'free',tc:'#ffffff',ic:'#ffb532',art:1},say=v=>JSON.stringify(v);
 const see=(why,f)=>{let s;try{s=f()}catch(e){bad.push(why+' throws '+e.message);return}if(typeof s!=='string'||/<script|<img|onerror/.test(s)||JUNK.test(s)||!closed(s))bad.push(`${why} draws ${String(s).match(/<script|<img|undefined|NaN/)?.[0]||'broken markup'}`)};
 const saved=o=>JSON.parse(JSON.stringify(o)),both=(why,a,t,pos)=>{const L=saved({...logo,pos});see('pos '+why,()=>A.logoInner(L,'u'));const d=saved({garment:'tee',fit:'Regular',color:'#1d1d1f',accent:'#f3f1ec',logoOn:true,place:'free',size:1,logo:{...logo,layout:'stacked'},la:a,lt:t,stk:[{i:'r_star',c:'#ffffff',...(a&&typeof a==='object'?a:{})}]});
  see('la/lt '+why,()=>A.garmentSVG(d,{lite:true}));see('packed '+why,()=>A.logoInner(A.packLogo(d),'u'))};
 for(const v of evil){both('is '+say(v),v,v,v);both('parts are '+say(v),v,v,{a:v,t:v});for(const k of['x','y','s','r']){const o={...base,[k]:v};both(`${k}=${say(v)}`,o,o,{a:o,t:o})}}
 all([...new Set(bad)],'ways to break a logo')});
test('realistic pictures count for the trend like their cartoon cousins',()=>{
 const A=art(),want={star:'star chromestar nautical shooting gothstar starcluster orbitstar dripstar barbstar firestar wingstar crackstar',bolt:'bolt forked boltring starbolt shatter rainbolt wingbolt firebolt',skull:'skull fireskull boltskull',heart:'heart brokenheart wingheart',flame:'flame',crown:'crown',smile:'smile'},of={};assert.deepEqual(Object.keys(want).sort(),[...A.TREND_IC].sort());
 for(const t in want)for(const k of want[t].split(' ')){assert.ok(A.REAL.includes('r_'+k),'no picture r_'+k);of['r_'+k]=t}
 for(const k of A.REAL){const t=of[k],d=o=>({color:'#c8262c',logoOn:true,logo:{icon:k},...o}),hint=/star|bolt|lightning|skull|heart|flam|crown|smil/i.test(k+A.PICART[k].n);assert.equal(!!t,hint,k+' looks like a trend picture, add it here and to LIKE in data.js');
  for(const icon of A.TREND_IC){A.S.trend={col:'Red',icon,until:9e15};const n=icon===t?1:0;assert.equal(A.looksLike(k)===icon,!!n,`${k} as ${icon}`);assert.equal(A.trendParts(d()),1+n,k);assert.equal(A.trendParts(d({color:'#2747a8'})),n,k);assert.equal(A.trendParts(d({logoOn:false})),1,k)}}A.S.trend=null});
});
