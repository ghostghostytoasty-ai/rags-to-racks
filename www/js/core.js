// CORE: state, economy, saving, events. No DOM here, so tests can run it in Node.
// Other files talk to it through RR.*  and listen with RR.on(event,fn). See DESIGN.md for the contract.
const KEY='rags-to-racks-v3', OLDKEY='rags-to-racks-v1';
const RR={_l:{},on(e,f){(this._l[e]=this._l[e]||[]).push(f);return f},off(e,f){this._l[e]=(this._l[e]||[]).filter(x=>x!==f)},
 emit(e,d){for(const f of this._l[e]||[])try{f(d)}catch(err){console.error(e,err)}}};
const now=()=>Date.now();
const UNITS=['','K','M','B','T','aa','bb','cc','dd','ee','ff','gg','hh'];
const short=n=>{n=Math.max(0,n)||0;if(n<1000)return n<9.95&&n%1?n.toFixed(1):String(Math.floor(n));let i=0;while(n>=1000&&i<UNITS.length-1){n/=1000;i++}n=Math.floor(n*100)/100;return(n>=100?Math.floor(n):n>=10?Math.floor(n*10)/10:n)+UNITS[i]};
const money=n=>(n<0?'-$':'$')+short(Math.abs(n));
const dur=s=>{s=Math.max(0,Math.round(s));const h=s/3600|0,m=s%3600/60|0;return h?h+'h '+String(m).padStart(2,'0')+'m':m?m+'m '+String(s%60).padStart(2,'0')+'s':s+'s'};

const newFloor=design=>({lv:1,hired:false,boss:null,design:design||null,p:0});
const fresh=()=>({v:3,started:false,brand:'',logo:null,cash:0,earned:0,gems:20,fans:0,city:0,fame:1,floors:[],designs:{},shop:{lv:1,boss:null},stock:0,till:0,
 hype:0,drops:0,dropBest:0,packs:0,crew:{},beaten:[],won:false,hero:{base:'a',skin:'#eab58a',hair:'fade',hc:'#2c2230',top:null,pants:null,hat:null,extra:[]},owned:[],
 boost:{x2:0,rush:0,rushX:3},goal:0,goalBase:{},daily:{day:'',n:0,claimed:''},missions:{day:'',list:[]},trend:null,flags:{skin2:1},bulk:1,buys:{},
 stats:{taps:0,sold:0,ups:0,hires:0,vips:0,ads:0,perfects:0,packs:0,play:0},savedAt:0,born:0});
let S=fresh();
RR.reset=()=>{S=fresh();S.born=now();tillAt=0;goalDone='';lastSave=0};
let tillAt=0,goalDone='',lastSave=0;

/* ---------- formulas ---------- */
const crewLv=id=>S.crew[id]?.lv||0;
const skill=k=>CREW.reduce((t,c)=>t+(c.sk[0]===k&&crewLv(c.id)?c.sk[1]*crewLv(c.id):0),0);
const bossMult=id=>{const c=id&&crewById(id),l=id&&crewLv(id);return c&&l?RAR[c.r].mult*(1+CREWB*(l-1)):1};
const stepMult=lv=>STEPS.reduce((m,s,i)=>lv>=s?m*STEPX[i]:m,1);
const lvMult=lv=>(1+LINC*(lv-1))*stepMult(lv);
const fanLv=()=>Math.floor(Math.log(1+S.fans/20)/Math.log(1.45));
const fanNeed=l=>Math.ceil(20*(Math.pow(1.45,l)-1));
// Which trend color family a hex color belongs to. Remembered, because this runs every frame for every floor.
const _near=new Map(),colorName=h=>{let n=_near.get(h);if(!n){n=TREND_COL.map(c=>[cdistSafe(c[1],h),c[0]]).sort((a,b)=>a[0]-b[0])[0][1];if(_near.size>300)_near.clear();_near.set(h,n)}return n};
const trendParts=d=>{const t=S.trend;if(!t||!d)return 0;return(colorName(d.color)===t.col?1:0)+(d.logoOn!==false&&looksLike(d.logo?.icon)===t.icon?1:0)};
const cdistSafe=(a,b)=>{const f=h=>[1,3,5].map(i=>parseInt(String(h).slice(i,i+2),16)||0),x=f(a),y=f(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
const trendMult=d=>Math.pow(TREND_X+skill('trend')*.5,trendParts(d));
const towerSteps=()=>S.floors.reduce((t,f)=>t+STEPS.filter(s=>f.lv>=s).length,0);
// Permanent bonuses are ADDED together (milestones + fans + crew talents), so no pile of small bonuses ever explodes.
const towerSum=()=>1+TOWERB*towerSteps()+FANB*fanLv()+skill('all');
const globalMult=()=>S.fame*towerSum()*(S.buys.double?2:1)*(S.boost.x2>now()?2:1)*(S.boost.rush>now()?S.boost.rushX:1);
const floorInc=i=>{const f=S.floors[i];return f?FLOORS[i].inc*lvMult(f.lv)*bossMult(f.boss)*trendMult(f.design)*globalMult():0};
const shopCap=(lv=S.shop.lv)=>SHOP.cap*Math.pow(SHOP.capx,lv-1)*Math.pow(SHOP.stepx,Math.floor(lv/SHOP.step))*bossMult(S.shop.boss)*(1+skill('shop'))*Math.max(1,globalMult());
const autoInc=()=>S.floors.reduce((t,f,i)=>t+(f.hired?floorInc(i):0),0);
const income=()=>Math.min(autoInc(),shopCap());                       // dollars per second right now
const steady=()=>Math.max(1,income()/((S.boost.x2>now()?2:1)*(S.boost.rush>now()?S.boost.rushX:1)));  // without timed boosts, for rewards
const stockMax=()=>Math.max(60,shopCap()*45);
const lvCost=lv=>Math.pow(UPG,Math.min(lv,UPGAT)-1)*Math.pow(UPGB,Math.max(0,lv-UPGAT));      // price of the step up from this level, first step = 1
const geo=(x,n)=>(Math.pow(x,n)-1)/(x-1);                                                                          // 1 + x + x^2 ... n terms
const lvSum=lv=>geo(UPG,Math.min(lv,UPGAT)-1)+(lv>UPGAT?Math.pow(UPG,UPGAT-1)*geo(UPGB,lv-UPGAT):0);              // price of climbing from level 1 to lv
const upCost=(i,n=1)=>{const l=S.floors[i].lv;return FLOORS[i].up*(n===1?lvCost(l):lvSum(l+n)-lvSum(l))};
const shopCost=(n=1)=>SHOP.up*Math.pow(SHOP.upx,S.shop.lv-1)*geo(SHOP.upx,n);
const nextStep=lv=>STEPS.find(s=>s>lv)||null;
// How many levels one tap buys: 1, 10, or up to the next milestone.
const bulkN=lv=>S.bulk==='max'?null:S.bulk==='step'?Math.max(1,(nextStep(lv)||lv+1)-lv):S.bulk;
const bulkFor=(lv,cost)=>{const n=bulkN(lv);if(n)return n;let k=1;while(k<200&&cost(k+1)<=S.cash)k++;return k};
const city=()=>CITIES[Math.min(S.city,CITIES.length-1)];
const cityNeed=()=>city().need;
const nextFloor=()=>S.floors.length<Math.min(FLOORS.length,cityNeed())?S.floors.length:null;
const bossReady=()=>!S.won&&S.floors.length>=cityNeed()&&S.floors.every(f=>f.hired);
const hypeTime=()=>[55,130,190][S.drops]||240;                        // seconds to fill the hype meter
const shopFull=()=>autoInc()>shopCap()*1.02&&S.stock>stockMax()*.9;

/* ---------- money ---------- */
RR.earn=(n,why='')=>{n=+n;if(!(n>0&&n<1e60))return;S.cash+=n;S.earned+=n;RR.emit('cash',{n,why})};
const pay=n=>{if(S.cash+1e-6<n)return false;S.cash-=n;return true};
RR.gems=(n,why='')=>{if(!n)return;S.gems+=n;RR.emit('gems',{n,why});RR.save()};
RR.spendGems=n=>{if(!(n>0)||S.gems<n)return false;S.gems-=n;RR.emit('gems',{n:-n});RR.save();return true};
RR.fans=n=>{if(!(n>0))return;const a=fanLv();S.fans+=Math.ceil(n*(1+skill('fans')));const b=fanLv();RR.emit('fans',{n});if(b>a){RR.gems(5*(b-a),'fans');RR.emit('fanLevel',{lv:b,gems:5*(b-a)})}};
// The world calls this when a customer reaches the till. Returns what they paid.
RR.checkout=()=>{const n=S.till;if(n<=0)return 0;S.till=0;tillAt=0;RR.earn(n,'sale');S.stats.sold++;RR.emit('sale',{n});return n};

/* ---------- actions ---------- */
// The shelf stops filling at stockMax. When a boost ends the limit drops, but clothes already on the shelf stay.
const addStock=v=>{S.stock=Math.max(S.stock,Math.min(stockMax(),S.stock+v))};
RR.tap=i=>{const f=S.floors[i];if(!f)return null;S.stats.taps++;addHype(.002);
 const power=1+skill('tap');
 if(!f.hired){f.p+=.34*power;let v=0;while(f.p>=1){f.p-=1;v+=floorInc(i)*FLOORS[i].cyc*1.6}if(v){addStock(v);RR.emit('piece',{i,v,tap:1})}RR.emit('tap',{i,done:!!v});return{done:!!v,v}}
 const v=floorInc(i)*.25*power;addStock(v);RR.emit('tap',{i,v});return{done:false,v}};
RR.upgrade=i=>{const f=S.floors[i];if(!f)return false;const n=bulkFor(f.lv,k=>upCost(i,k)),c=upCost(i,n);if(!pay(c))return false;const a=f.lv;f.lv+=n;S.stats.ups+=n;addHype(.004*Math.min(n,5));
 const steps=STEPS.filter(s=>s>a&&s<=f.lv);RR.emit('upgrade',{i,lv:f.lv,n,step:steps.length?steps[steps.length-1]:0,cost:c});if(steps.length)RR.gems(steps.length*2,'step');return true};
RR.upgradeShop=()=>{const n=bulkFor(S.shop.lv,shopCost),c=shopCost(n);if(!pay(c))return false;const a=S.shop.lv;S.shop.lv+=n;S.stats.ups+=n;const step=Math.floor(S.shop.lv/SHOP.step)>Math.floor(a/SHOP.step);RR.emit('upgradeShop',{lv:S.shop.lv,n,step,cost:c});return true};
RR.hire=i=>{const f=S.floors[i];if(!f||f.hired||!pay(FLOORS[i].hire))return false;f.hired=true;S.stats.hires++;if(!f.boss)f.boss=null;RR.emit('hire',{i});RR.save();return true};
RR.unlock=design=>{const i=nextFloor();if(i==null||!pay(FLOORS[i].unlock))return false;const g=FLOORS[i].g;if(design)S.designs[g]=design;S.floors.push(newFloor(S.designs[g]||design));RR.emit('unlock',{i});RR.save(true);return true};
RR.setDesign=(i,d)=>{const f=S.floors[i];if(!f)return;f.design=d;S.designs[FLOORS[i].g]=d;RR.emit('design',{i});RR.save()};
RR.assign=(id,where)=>{if(!crewLv(id))return;for(const f of S.floors)if(f.boss===id)f.boss=null;if(S.shop.boss===id)S.shop.boss=null;if(where==='shop')S.shop.boss=id;else if(where!=null&&S.floors[where])S.floors[where].boss=id;RR.emit('assign',{id,where});RR.save()};
const whereIs=id=>S.shop.boss===id?'shop':(i=>i<0?null:i)(S.floors.findIndex(f=>f.boss===id));
// Best people on the floors that earn most. The shop gets the person for whom the whole tower earns most.
RR.autoAssign=()=>{const own=CREW.filter(c=>crewLv(c.id)).sort((a,b)=>bossMult(b.id)-bossMult(a.id)),clear=()=>{S.shop.boss=null;S.floors.forEach(f=>f.boss=null)};clear();
 const spots=S.floors.map((f,i)=>[floorInc(i)+(f.hired?1e-9:0),i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 const put=k=>{clear();const l=[...spots];l.splice(k,0,'shop');own.slice(0,l.length).forEach((c,j)=>{if(l[j]==='shop')S.shop.boss=c.id;else S.floors[l[j]].boss=c.id});return income()};
 let best=0,top=-1;for(let k=spots.length;k>=0;k--){const v=put(k);if(v>top*1.001){top=v;best=k}}put(best);RR.emit('assign',{});RR.save()};

/* ---------- crew cards ---------- */
RR.addCrew=(id,n=1)=>{if(!crewById(id)||!(n>0))return false;const c=S.crew[id];if(c)c.n+=n;else S.crew[id]={lv:1,n:n-1};RR.emit('crew',{id,n,isNew:!c});return !c};
RR.canLevel=id=>{const c=S.crew[id];return !!c&&c.lv<CREWUP.length&&c.n>=CREWUP[c.lv]};
RR.levelCrew=id=>{if(!RR.canLevel(id))return false;const c=S.crew[id];c.n-=CREWUP[c.lv];c.lv++;RR.emit('crewLevel',{id,lv:c.lv});RR.save();return true};
// Odds are the same for every pack and are shown on the pack itself. luck skill lifts rare and better.
const odds=()=>{const l=1+skill('luck'),w={c:RAR.c.w,r:RAR.r.w*l,e:RAR.e.w*l,l:RAR.l.w*l,s:RAR.s.w*l},t=w.c+w.r+w.e+w.l+w.s;for(const k in w)w[k]/=t;return w};
RR.rollCrew=(min)=>{const w=odds();let x=Math.random(),r='c';for(const k of ['s','l','e','r','c']){if(x<w[k]){r=k;break}x-=w[k]}
 if(min&&'crels'.indexOf(r)<'crels'.indexOf(min))r=min;const pool=CREW.filter(c=>c.r===r&&!c.boss);return rndOf(pool).id};
const rndOf=a=>a[Math.floor(Math.random()*a.length)];
RR.addPack=(n=1)=>{S.packs+=n;RR.emit('packs',{n});RR.save()};
// Three cards. The very first pack is fixed so everyone starts with a strong helper.
RR.openPack=()=>{if(S.packs<1)return null;S.packs--;S.stats.packs++;const first=S.stats.packs===1,pity=S.stats.packs%8===0;
 const ids=first?['toby','nana','gerald']:[RR.rollCrew(),RR.rollCrew(),RR.rollCrew(pity?'e':S.stats.packs%2?'r':null)];
 const out=ids.map(id=>({id,isNew:RR.addCrew(id)}));RR.save(true);return out};

// The board shows four named people a day at a fixed price. No chance involved.
RR.board=()=>{let h=0;for(const ch of today())h=(h*31+ch.charCodeAt(0))>>>0;const r=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296},out=[];
 for(const k of ['c','r','r','e']){const rar=k==='e'&&r()<.25?'l':k,pool=CREW.filter(c=>c.r===rar&&!c.boss&&!out.includes(c));out.push(pool[Math.floor(r()*pool.length)])}
 return out.map(c=>({id:c.id,cost:RECRUIT[c.r],sold:S.flags['bd'+c.id]===today()}))};
RR.recruit=id=>{const b=RR.board().find(x=>x.id===id);if(!b||b.sold||!RR.spendGems(b.cost))return false;S.flags['bd'+id]=today();RR.addCrew(id);RR.save(true);return true};
RR.buyNight=()=>{if(S.buys.night||!RR.spendGems(NIGHTCOST))return false;S.buys.night=1;RR.save(true);return true};

/* ---------- the shadow cat ---------- */
// On some nights, between 9 in the evening and 5 in the morning, a shadow sneaks past the shop. Catch it on CATNIGHTS different nights and Aida moves in.
const isNight=()=>{const h=new Date().getHours();return h>=21||h<5};
const nightKey=()=>{const d=new Date(now()-6*36e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};   // one evening and the morning after it are the same night
// The date decides, so she is out on the same nights for every player.
RR.catOut=()=>{let h=0x811c9dc5;for(const c of nightKey())h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return((h^h>>>15)>>>0)%CATEVERY===0};
RR.catCount=()=>Math.floor(num(obj(S.flags.cat).n,0,0,CATNIGHTS));
RR.catNight=()=>S.started&&S.drops>0&&isNight()&&RR.catOut()&&!crewLv('aida')&&obj(S.flags.cat).d!==nightKey();
RR.catchCat=force=>{if(crewLv('aida')||!force&&!RR.catNight())return null;const n=Math.min(CATNIGHTS,RR.catCount()+1),done=n>=CATNIGHTS;S.flags.cat={n,d:nightKey()};if(done)RR.addCrew('aida');RR.emit('cat',{n,done});RR.save(true);return{n,done}};

/* ---------- hype and drops ---------- */
function addHype(x){if(S.hype>=1)return;S.hype=Math.min(1,S.hype+x*(1+skill('hype')));if(S.hype>=1)RR.emit('hypeFull',{})}
// The base value of one customer in the live drop.
RR.dropUnit=()=>Math.max(10,steady()*DROPSEC)*(1+skill('drop'));
RR.dropDone=r=>{ // r={cash,sold,perfects,boss,win}
 r.cash=r.cash>0&&r.cash<1e60?+r.cash:0;S.hype=0;S.drops++;S.dropBest=Math.max(S.dropBest,r.cash);S.stats.perfects+=r.perfects||0;RR.earn(r.cash,'drop');
 RR.fans(4+(r.sold||0)*2+(r.perfects||0)*4);S.boost.rush=now()+20000;
 if(r.boss&&r.win&&!S.won){S.won=true;const b=city().boss;if(!S.beaten.includes(b))S.beaten.push(b);RR.addCrew(b);RR.gems(50,'boss')}
 RR.emit('dropDone',r);RR.save(true)};
// Three cards after a drop, keep one.
RR.dropCards=grade=>{const a=RR.rollCrew(grade==='S'?'r':null);let b=RR.rollCrew();for(let k=0;k<9&&b===a;k++)b=RR.rollCrew();
 const extra=rndOf([{k:'gems',n:8+(grade==='S'?6:0)},{k:'cash',min:2},{k:'boost',min:3}]);return[{k:'crew',id:a,n:grade==='S'?2:1},{k:'crew',id:b,n:1},extra]};
RR.takeCard=c=>{if(c.k==='crew')c.isNew=RR.addCrew(c.id,c.n);if(c.k==='gems')RR.gems(c.n);if(c.k==='cash')RR.earn(steady()*60*c.min,'card');if(c.k==='boost')RR.x2(c.min);RR.save(true)};
RR.x2=min=>{S.boost.x2=Math.max(now(),S.boost.x2)+min*60000;RR.emit('boost',{});RR.save()};

/* ---------- moving to the next city (prestige) ---------- */
RR.fameGain=()=>FAMEX;
RR.moveCity=()=>{if(!S.won)return false;S.fame*=RR.fameGain();S.city++;S.won=false;S.cash=0;S.floors=[];S.shop={lv:1,boss:null};S.stock=S.till=S.hype=0;S.boost.x2=S.boost.rush=0;S.goalBase={};
 S.floors.push(newFloor(S.designs.tee));RR.addPack(2);RR.emit('city',{});RR.save(true);return true};

/* ---------- trends ---------- */
RR.newTrend=()=>{const c=rndOf(TREND_COL),old=S.trend;let icon=rndOf(TREND_IC);if(old&&icon===old.icon)icon=TREND_IC[(TREND_IC.indexOf(icon)+1)%TREND_IC.length];S.trend={col:c[0],hex:c[1],icon,until:now()+TREND_MIN*60000};RR.emit('trend',S.trend);RR.save()};

/* ---------- time ---------- */
RR.step=dt=>{ // dt in seconds
 if(!(dt>0))return;
 const far=now()+864e5;if(S.boost.x2>far)S.boost.x2=far;if(S.boost.rush>now()+6e4)S.boost.rush=0;   // the phone clock was set back: boosts must not last for days
 S.stats.play+=dt;let made=0;
 S.floors.forEach((f,i)=>{if(f.hired)made+=floorInc(i)*dt});
 addStock(made);
 const sold=Math.min(S.stock,shopCap()*dt);S.stock-=sold;S.till+=sold;
 if(S.till>0){tillAt+=dt;if(tillAt>2.5)RR.checkout()}                   // nobody at the till on screen: pay anyway
 if(S.floors.length)addHype(dt/hypeTime()*(S.floors.some(f=>f.hired)?1:.4));
 if(S.trend?S.trend.until<now()||S.trend.until>now()+TREND_MIN*6e4+1e3:S.goal>=12||S.drops>4)RR.newTrend();   // also covers a clock that was set back
 checkGoal()};
const offCap=()=>(S.buys.night?12:3)*3600;
const offRate=()=>Math.min(1,OFFRATE*(1+skill('off')));
RR.offline=()=>{const s=Math.min(offCap(),(now()-S.savedAt)/1000);if(!S.savedAt||s<90||!S.floors.some(f=>f.hired))return null;const cash=steady()*s*offRate();return cash>1?{secs:s,cash}:null};

/* ---------- goals: one clear next thing, always ---------- */
// t = text, at = where to point (floor:i, hire:i, unlock, shop, drop, packs, crew, design:i, boss, city), get = progress, n = target
const GOALS=[
 {t:'Tap the machine to sew 3 tees',at:'floor:0',get:()=>Math.floor(S.stats.taps/3),n:3,gems:2},
 {t:'Tee Room to level 5: second machine',at:'floor:0',get:()=>S.floors[0]?.lv||0,n:5,gems:2},
 {t:'Hire a helper so it runs by itself',at:'hire:0',get:()=>S.floors[0]?.hired?1:0,n:1,gems:3},
 {t:'Tee Room to level 10: new look',at:'floor:0',get:()=>S.floors[0]?.lv||0,n:10,gems:5},
 {t:'Open the Beanie Nook',at:'unlock',get:()=>S.floors.length,n:2,gems:5},
 {t:'Hire a helper for beanies',at:'hire:1',get:()=>S.floors[1]?.hired?1:0,n:1,gems:3},
 {t:'Run your first live drop',at:'drop',get:()=>S.drops,n:1,gems:5,pack:1},
 {t:'Open your crew pack',at:'packs',get:()=>S.stats.packs,n:1,gems:3},
 {t:'Put someone in charge of a floor',at:'crew',get:()=>S.floors.filter(f=>f.boss).length+(S.shop.boss?1:0),n:1,gems:5},
 {t:'Upgrade the shop to level 5',at:'shop',get:()=>S.shop.lv,n:5,gems:5},
 {t:'Beanie Nook to level 5',at:'floor:1',get:()=>S.floors[1]?.lv||0,n:5,gems:5},
 {t:'Open the Cap Club',at:'unlock',get:()=>S.floors.length,n:3,gems:8},
 {t:'Match the trend on one floor',at:'design:0',get:()=>S.floors.some(f=>trendParts(f.design)>0)?1:0,n:1,gems:8},
 {t:'Tee Room to level 20: fancy!',at:'floor:0',get:()=>S.floors[0]?.lv||0,n:20,gems:8},
 {t:'Run 3 live drops',at:'drop',get:()=>S.drops,n:3,gems:8,pack:1}
];
// After the guided start goals are made up on the spot. S.goalBase = {k:kind, i:floor, n:target, c:city} is the current one, and it stays until it is claimed.
const AUTO={
 hire:b=>({t:'Hire for the '+FLOORS[b.i].n,at:'hire:'+b.i,get:()=>S.floors[b.i]?.hired?1:0,n:1,gems:4}),
 lv:b=>({t:`${FLOORS[b.i].n} to level ${b.n}`,at:'floor:'+b.i,get:()=>S.floors[b.i]?.lv||0,n:b.n,gems:6}),
 open:b=>({t:'Open the '+FLOORS[b.n-1].n,at:'unlock',get:()=>S.floors.length,n:b.n,gems:10}),
 shop:b=>({t:'Upgrade the shop to level '+b.n,at:'shop',get:()=>S.shop.lv,n:b.n,gems:6}),
 drop:b=>({t:'Run a live drop',at:'drop',get:()=>S.drops,n:b.n,gems:6}),
 boss:b=>({t:'Beat '+CITIES[Math.min(b.c,CITIES.length-1)].rival,at:'boss',get:()=>S.won||S.city>b.c?1:0,n:1,gems:20})
};
const isDone=g=>g.get()>=g.n;
function autoGoal(){let b=S.goalBase;const make=x=>({...AUTO[x.k](x),auto:x.k}),set=x=>{S.goalBase=b={...x,last:b.last}};
 if(AUTO[b.k]&&isDone(make(b)))return make(b);                                  // done: wait here until the gift is taken
 if(S.won&&CITIES[S.city+1])return{t:'Move to '+CITIES[S.city+1].n,at:'city',get:()=>0,n:1,gems:0};
 const h=S.floors.findIndex(f=>!f.hired),nf=nextFloor();
 if(bossReady()){if(b.k!=='boss'||b.c!==S.city)set({k:'boss',c:S.city})}
 else if(h>=0){if(b.k!=='hire'||b.i!==h)set({k:'hire',i:h})}
 else if(!(b.k==='lv'&&S.floors[b.i]||b.k==='open'&&nf!=null&&b.n===nf+1||b.k==='shop'||b.k==='drop')){
  const near=S.floors.map((f,i)=>[(nextStep(f.lv)||1e9)-f.lv,i]).sort((x,y)=>x[0]-y[0]||y[1]-x[1])[0],i=near?.[1],n=near&&nextStep(S.floors[i].lv);   // take turns: a level, the next floor, the shop
  if(b.last!=='lv'&&n)set({k:'lv',i,n});else if(b.last==='lv'&&nf!=null)set({k:'open',n:nf+1});else if(b.last!=='shop')set({k:'shop',n:(Math.floor(S.shop.lv/SHOP.step)+1)*SHOP.step});else set({k:'drop',n:S.drops+1})}
 return make(S.goalBase)}
RR.goal=()=>{const g=GOALS[S.goal];return g&&(isDone(g)||!(S.won||bossReady()))?g:autoGoal()};      // the rival is always the most important thing
function checkGoal(){const g=RR.goal(),ok=isDone(g),k=g.t+S.goal+ok;if(k!==goalDone){goalDone=k;RR.emit('goal',{g,done:ok})}}
RR.goalReady=()=>isDone(RR.goal());
RR.claimGoal=()=>{const g=RR.goal();if(!isDone(g))return null;if(g.auto)S.goalBase={last:g.auto};else S.goal++;
 if(g.gems)RR.gems(g.gems,'goal');if(g.pack)RR.addPack(g.pack);RR.emit('goalClaim',{g});RR.save(true);return g};

/* ---------- daily ---------- */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
// Missing a day never resets the calendar. You simply carry on from where you were.
RR.dailyReady=()=>S.daily.claimed!==today()&&S.drops>0;
RR.claimDaily=()=>{if(!RR.dailyReady())return null;const r=DAILY[S.daily.n%7];S.daily.n++;S.daily.claimed=today();if(r.gems)RR.gems(r.gems);if(r.cash)RR.earn(steady()*60*r.cash,'daily');if(r.pack)RR.addPack(r.pack);RR.save(true);return r};
const MISSION=[
 {k:'taps',t:'Tap machines 60 times',n:60},{k:'ups',t:'Buy 25 upgrades',n:25},{k:'drops',t:'Run 2 live drops',n:2},{k:'perfects',t:'Get 6 perfect prices',n:6},{k:'vips',t:'Catch 3 VIP guests',n:3},{k:'sold',t:'Serve 100 customers',n:100}];
const mStat=k=>k==='drops'?S.drops:S.stats[k]||0;
RR.missions=()=>{if(S.missions.day!==today()){const p=MISSION.map((m,i)=>i).sort(()=>Math.random()-.5).slice(0,3);S.missions={day:today(),list:p.map(i=>({i,from:mStat(MISSION[i].k),done:false})),bonus:false}}
 return S.missions.list.map(m=>({...MISSION[m.i],have:Math.min(MISSION[m.i].n,mStat(MISSION[m.i].k)-m.from),done:m.done}))};
RR.claimMission=j=>{const m=RR.missions()[j];if(!m||m.done||m.have<m.n)return false;S.missions.list[j].done=true;RR.gems(8);if(S.missions.list.every(x=>x.done)&&!S.missions.bonus){S.missions.bonus=true;RR.addPack(1)}RR.emit('mission',{j});RR.save(true);return true};

/* ---------- saving ---------- */
// RR.away: when the player left (0 while they are here). Saving in the background keeps that moment, so the crew is paid for all of it.
RR.away=0;
RR.save=force=>{if(!S.started||typeof localStorage==='undefined')return;const t=now();if(!force&&t-lastSave<1500)return;lastSave=t;S.savedAt=RR.away||t;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
// Repairs anything a broken or edited save could contain, so a bad number never reaches the game.
const num=(v,d=0,lo=0,hi=1e60)=>typeof v==='number'&&v>=lo&&v<=hi?v:d,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[],like=(o,f)=>{for(const k in f)if(typeof f[k]==='number')o[k]=num(o[k],f[k]);return o};
function repair(o){const f=fresh(),s=like({...f,...o},f);
 for(const k of ['shop','hero','boost','daily','missions','stats'])s[k]=like({...f[k],...obj(o[k])},f[k]);
 for(const k of ['flags','buys','designs','goalBase'])s[k]={...obj(o[k])};
 s.city=Math.floor(s.city);s.goal=Math.floor(s.goal);s.packs=Math.floor(s.packs);s.fame=Math.max(1,s.fame);s.brand=String(s.brand||'').slice(0,40);s.owned=arr(s.owned);s.beaten=arr(s.beaten);if(![1,10,'step','max'].includes(s.bulk))s.bulk=1;
 s.crew={};for(const c of CREW){const x=obj(o.crew)[c.id];if(x)s.crew[c.id]={lv:Math.floor(num(x.lv,1,1,CREWUP.length)),n:Math.floor(num(x.n))}}
 const used={},boss=id=>s.crew[id]&&!used[id]?(used[id]=1,id):null;s.shop.lv=Math.max(1,Math.floor(s.shop.lv));s.shop.boss=boss(s.shop.boss);
 s.floors=arr(o.floors).slice(0,FLOORS.length).map((x,i)=>{x=obj(x);return{lv:Math.floor(num(x.lv,1,1,1e4)),hired:!!x.hired,boss:boss(x.boss),design:x.design||s.designs[FLOORS[i].g]||null,p:num(x.p,0,0,1)}});
 if(!s.floors.length)s.floors=[newFloor(s.designs.tee)];
 s.missions.list=arr(s.missions.list).filter(m=>MISSION[m?.i]);const t=s.trend;s.trend=t&&TREND_COL.some(c=>c[0]===t.col)&&num(t.until,-1)>=0?t:null;
 if(!AUTO[s.goalBase.k]||s.goalBase.k==='open'&&!FLOORS[s.goalBase.n-1]||(s.goalBase.k==='lv'||s.goalBase.k==='hire')&&!FLOORS[s.goalBase.i])s.goalBase={};
 return s}
RR.load=()=>{const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};tillAt=0;goalDone='';
 const o=read(KEY);if(o&&o.started){S=repair(o);if(!S.flags.skin2){S.flags.skin2=1;if(S.hero.skin==='#c68e63')S.hero.skin='#eab58a'}return'v3'}   // skin2: the first look was replaced once, a later pick stays
 try{const v=read(OLDKEY);if(v&&v.started){RR.reset();S.brand=String(v.brand||'');S.logo=v.brandLogo||null;for(const d of arr(v.designs))if(d&&FLOORS.some(f=>f.g===d.garment))S.designs[d.garment]=d;S.gems+=200;S.packs=2;S.flags.old=1;return'v2'}}catch(e){}
 return null};
if(typeof module!=='undefined')module.exports={RR,get S(){return S}};
