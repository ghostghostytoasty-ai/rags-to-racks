// THE DROP: a live street sale. Press and hold a piece to raise its price, watch the
// customer's face, and let go before they walk.
let D=null;
const MOODS=['love','happy','meh','sweat','mad'];
// chance = weight in the crowd, pay = how much they can take, tell = how early the face gives it away
const KIND={
 any:{pay:1,tell:0},nana:{pay:.95,tell:-.04,day:2},toby:{pay:.62,tell:-.08,day:3},mika:{pay:1.1,tell:0,day:3,fans:6},
 zed:{pay:1.35,tell:.08,day:4,gold:1},rex:{pay:.78,tell:.04,day:2,fast:1},coach:{pay:1.1,tell:0,day:4},prof:{pay:1.15,tell:-.06,day:5},
 dj:{pay:1.2,tell:.02,day:6},chef:{pay:1.05,tell:-.03,day:5},goth:{pay:1.1,tell:.07,day:7},biker:{pay:1.25,tell:-.02,day:6},
 twin:{pay:1.05,tell:0,day:7,twice:1},critic:{pay:1.4,tell:.06,day:8,fans:4},star:{pay:2.8,tell:.03,day:9,fans:10}};
const crowdSize=()=>Math.max(1,Math.round(slots()/4));
const unitSale=()=>(S.designs.length?Math.max(...S.designs.map(fair)):18)*crowdSize();
const talk=(kind,mood)=>{const own=TALK[kind]?.[mood],all=TALK.any[mood]||[''];return rnd(own?.length&&Math.random()<.75?own:all)};

function openDrop(){
  if(D&&!D.over)return;
  if(!stockAll())return S.designs.length?openSew():go('design');
  closeSheet();closeModal();
  const rack={};for(const d of S.designs)if(S.inv[d.id]>0)rack[d.id]=S.inv[d.id];
  for(const id of S.done)if(designById(id))rack[id]=(rack[id]||0)+1;
  // The stock moves onto the stall. It is saved separately so closing the app never loses it.
  S.inv={};S.done=[];S.rack=rack;for(const id in S.gold)trimGold(id,rack);paused=false;save(true);
  const tut=!S.dropN,boss=bossToday(),m=S.mod||{};
  const T=tut?999:40+6*perk('queue')+(m.time||0);
  D={rack,ids:Object.keys(rack),T,t:T,tut,boss,rev:0,sold:0,left:0,best:0,bestD:null,combo:0,maxCombo:0,hype:clamp((m.hype||0)*15,0,80),fever:0,walk:0,perfect:0,
   fans:0,n:0,Q:crowdSize(),cust:null,hold:null,phase:'wait',guests:[...(m.guest||[])],pay:1+(m.limit||0)/100,saves:perk('second'),start:Object.values(rack).reduce((a,b)=>a+b,0),
   log:[],goal:boss?.kind==='race'?raceTarget():0,rival:0,last:performance.now(),run:false,events:[],thiefAt:!tut&&S.dropN>3&&Math.random()<.5?rndR(T*.3,T*.75):0};
  if(!tut&&Object.keys(S.gold).some(id=>rack[id]>0)&&Math.random()<.7)D.guests.push('zed');
  if(m.guest)D.guests=D.guests.filter(g=>LOOKS[g]);
  openPlay('drop v'+S.loc+(tut?' tut':''),`<div class="venueBox">${venueSVG(S.loc)}<div class="party"></div></div>
   <div class="dHud"><button class="pX" data-p="pack" aria-label="Close the stall early">${UI_IC.x}</button><div class="clock"><i id="dClock"></i><b id="dT"></b></div>
     <div class="take"><small>${VENUES[S.loc]}</small><b id="dRev">$0</b></div><div class="combo" id="dCombo"></div></div>
   ${D.goal?`<div class="race"><div class="rv"><span>${personHead(LOOKS[boss.id])}</span><i id="rBar"></i><b>${esc(boss.brand||boss.n)}</b></div><div class="me"><i id="mBar"></i><b>${esc(S.brand)}</b></div></div>`:''}
   <div class="line" id="dLine"></div>
   <div class="guest" id="dGuest"></div>
   <div class="say" id="dSay"></div>
   <div class="tagP" id="dTag"><b></b><small></small></div>
   <div class="stallBox">${stallSVG(S.loc,S.brand,designById(D.ids[0]).color)}</div>
   <div class="fx" id="dFx"></div>
   <div class="hypeBar"><i id="dHype"></i><span>${esc(S.brand)} HYPE</span></div>
   <div class="rack" id="dRack"></div>
   <div class="coach" id="dCoach"></div>`);
  drawRack();drawLine();
  SFX.beat.start(boss?.kind==='race'?'boss':'drop');SFX.beat.level(1);
  countIn();
}
const trimGold=(id,r=D.rack)=>{const n=r[id]||0;if(!(n>0))delete S.gold[id];else if(S.gold[id]>n)S.gold[id]=n};
const rndR=(a,b)=>a+Math.random()*(b-a);
function countIn(){
  const c=$('dCoach');let n=3;
  const step=()=>{if(!D)return;if(!n){c.className='coach';c.innerHTML='';SFX.play('bell');D.run=true;D.last=performance.now();requestAnimationFrame(dropLoop);nextCustomer();return}
    c.className='coach cnt';c.innerHTML=`<b>${n}</b>${n===3?`<span>${D.boss?.kind==='race'?'Beat '+esc(D.boss.brand)+' to '+money(D.goal):esc(VENUES[S.loc])+' is open'}</span>`:''}`;SFX.play('tick');n--;setTimeout(step,400)};
  step();
}
function drawRack(){
  const el=$('dRack');if(!el)return;const ids=D.ids.filter(id=>D.rack[id]>0).slice(0,6);
  el.dataset.n=ids.length;
  el.innerHTML=ids.map(id=>{const d=designById(id);return `<button data-id="${id}" aria-label="Sell ${esc(d.name)}. Press and hold to raise the price.">${S.gold[id]?`<em class="au">${S.gold[id]} GOLD</em>`:trendMult(d)>1?'<em>HOT</em>':''}${garmentSVG(d,{lite:true})}<b>×${D.rack[id]}</b></button>`}).join('');
}
function drawLine(){const el=$('dLine');if(!el)return;D.next=D.next||[0,1,2].map(()=>rollGuest());el.innerHTML=D.next.map(g=>personSVG(g.look,{})).join('');el.querySelectorAll('.person').forEach(e=>e.dataset.mood='happy')}
const leftOver=()=>Object.values(D.rack).reduce((a,b)=>a+b,0);

function rollGuest(){
  let kind='any';
  if(D.guests.length)kind=D.guests.shift();
  else if(!D.tut&&Math.random()<.34+.06*perk('vip')){
    const pool=Object.keys(KIND).filter(k=>k!=='any'&&KIND[k].day<=S.day&&!D.log.includes(k)&&(k!=='star'||Math.random()<.35+.2*perk('vip')));
    if(pool.length)kind=rnd(pool)}
  if(!KIND[kind])kind='any';
  if(D.tut&&D.log.length===3)kind='zed';
  D.log.push(kind);
  return {kind,look:kind==='any'?randomLook(Math.floor(Math.random()*1e6)):LOOKS[kind]};
}
function nextCustomer(){
  if(!D||!D.run)return;
  if(!leftOver())return endDrop(D.robbed?'time':'soldout');
  if(D.t<=0)return endDrop('time');
  if(D.tut&&D.n>=9)return endDrop('time');
  if(D.thiefAt&&D.T-D.t>D.thiefAt){D.thiefAt=0;return thief()}
  const g=D.next.shift();D.next.push(rollGuest());drawLine();D.n++;
  const k=KIND[g.kind],have=D.ids.filter(id=>D.rack[id]>0).slice(0,6),w={},pick=designById(rnd(have));
  const others=S.unl.filter(x=>!have.some(id=>designById(id).garment===x));
  if(g.kind==='zed'&&Object.keys(S.gold).some(id=>S.gold[id]>0&&D.rack[id]>0))w.gold=1;
  else if(D.tut||Math.random()<.68||have.length<2){w.g=pick.garment;if(have.filter(id=>designById(id).garment===w.g).length>1&&Math.random()<.7)w.c=pick.color}
  else if(Math.random()<.4&&others.length&&S.day>4)w.g=rnd(others);
  else if(Math.random()<.5)w.c=pick.color;else w.any=1;
  const c=D.cust={...g,w,face:'happy',qty:D.Q*(k.twice?2:1)*(1+perk('double')),greed:D.tut?(g.kind==='zed'?1.2:1.5):rndR(.96,1.62)*(Math.random()<.07?1.35:1)};
  const mine=have.map(designById).find(d=>(!w.g||d.garment===w.g)&&(!w.c||cdist(w.c,d.color)<60)&&!w.gold);
  const nm=w.gold?'gold piece':w.g?((w.c?colorName(w.c)+' ':'')+G[w.g].n.toLowerCase()):w.c?colorName(w.c)+' piece':'surprise';
  c.T=D.tut?(g.kind==='zed'?3:2.5):rndR(1.5,2.6)*(k.fast?.8:1);
  $('dGuest').innerHTML=personSVG(g.look,{cls:'in'});setMood('happy');
  $('dGuest').classList.toggle('left',D.n%2===0);
  say(w.any?rnd(['Surprise me.','You pick. Impress me.','What is good today?']):talk(g.kind,'want').replace('{w}',nm),`<span class="wish">${w.gold?`<svg viewBox="0 0 100 100">${sparkle(50,50,44)}</svg>`:w.any?'<b>?</b>':garmentSVG(mine||(w.g?{...newDraft(w.g),logoOn:false,color:w.c||'#cfc4b4'}:{...newDraft('tee'),logoOn:false,color:w.c}),{lite:true})}</span>`,
   g.kind!=='any'?CAST[g.kind].n:'');
  SFX.play('whoosh');D.phase='ready';D.wait=performance.now();
  if(D.tut)coach(D.n===1?'Press and <b>hold</b> your shirt to raise the price. <b>Let go</b> to sell.':D.n===2?'Watch the face. Sweating means <b>let go now</b>.':D.n===3?'Sell at the last second for a <b>perfect price</b>.':D.n===4?'He wants <b>gold</b>. Hold it as long as you dare!':'');
}
const COLN=()=>[...BASIC,...DYE,...DENIM,['Pitch black','#050506']];
const colorName=c=>{let b='',bd=1e9;for(const[n,h]of COLN()){const x=cdist(h,c);if(x<bd){bd=x;b=n}}return b.toLowerCase()};
function say(t,extra='',name=''){const s=$('dSay');if(!s)return;s.innerHTML=`${extra}<p>${name?`<small>${esc(name)}</small>`:''}${esc(t.replace(/\{b\}/g,S.brand))}</p>`;s.classList.remove('bub');void s.offsetWidth;s.classList.add('bub','on')}
function coach(h,now){const c=$('dCoach');if(!c)return;c.className='coach'+(h?' tip':'')+(now?' now':'');c.innerHTML=h?`<div>${h}</div>`:''}
function setMood(m){const c=D.cust;if(!c||c.mood===m)return;c.mood=m;const el=$('dGuest').querySelector('.person');if(el)el.dataset.mood=m;$('dGuest').dataset.mood=m}

/* --- hold to raise, let go to sell --- */
function dropDown(e){
  if(!D||!D.run||performance.now()<(D.noTap||0))return;
  const th=e.target.closest('.thief');if(th)return catchThief();
  const b=e.target.closest('#dRack button');
  if(D.fever>0&&!e.target.closest('.pX')){e.preventDefault();const x=b||$('dRack').querySelector('button:not(.empty)')||$('dRack').querySelector('button');return x&&feverSale(x.dataset.id,x)}
  if(!b)return;e.preventDefault();
  const id=b.dataset.id;
  if(D.hold?.toggle){if(performance.now()-D.hold.t0>350)releasePrice();return}
  if(D.phase!=='ready'||D.hold||!(D.rack[id]>0))return;
  const c=D.cust,d=designById(id),k=KIND[c.kind],f=fair(d);
  const gold=(S.gold[id]||0)>0&&(c.w.gold||c.kind==='zed'||c.kind==='star');
  const match=c.w.any||c.w.gold&&gold||(!c.w.gold&&(!c.w.g||c.w.g===d.garment)&&(!c.w.c||cdist(c.w.c,d.color)<60));
  c.match=match;c.gold=gold;c.d=d;
  const wishBonus=match?1:.66;
  c.L=f*k.pay*c.greed*wishBonus*(S.craft||1)*D.pay*(1+.07*perk('tongue'))*(gold?4*(1+.5*perk('gold')):1)*(trendMult(d)>1&&match?1.1:1)*(1+Math.min(.2,D.combo*.015));
  c.p0=Math.max(1,f*.45*(gold?2:1));if(c.L<c.p0*1.25)c.L=c.p0*1.25;
  c.tell=k.tell;
  D.hold={id,t0:performance.now(),b,pid:e.pointerId};D.phase='price';D.price=c.p0;
  b.classList.add('held');$('dGuest').classList.add('look');
  $('dTag').classList.add('on');SFX.rise.start();say(talk(c.kind,match?'love':'meh'),'','');setMood(match?'love':'meh');
  if(D.tut&&D.n<=2)coach('');
}
function dropUp(e){
  const h=D?.hold;if(!h||D.phase!=='price'||(e&&e.pointerId!==h.pid))return;
  if(performance.now()-h.t0<170&&!h.toggle){h.toggle=true;return}   // a quick tap starts a hands-free price; tap again to sell
  if(!h.toggle)releasePrice();
}
const priceAt=(c,s)=>c.p0+(c.L-c.p0)*Math.pow(Math.min(1,s/c.T),1.2);
function priceStep(now){
  const c=D.cust,h=D.hold;if(!h)return;const s=(now-h.t0)/1000;D.price=priceAt(c,s);const r=D.price/c.L,t=c.tell;
  const m=r>=.79+t||s>=c.T-.6?'sweat':r<.45?'love':r<.62+t/2?'happy':'meh';   // always at least .6 s of warning
  if(c.match||m!=='love')setMood(c.match?m:m==='happy'?'meh':m);
  const tag=$('dTag');tag.firstElementChild.textContent=money(D.price*1);tag.style.setProperty('--r',Math.min(1,r));tag.dataset.m=m;
  tag.lastElementChild.textContent=D.Q>1?`each · buying ${Math.min(c.qty,D.rack[h.id])}`:'';
  if(perk('reader')&&r>.8-.0){tag.dataset.edge=r>(.97-.05*perk('reader'))?'1':''}else tag.dataset.edge='';
  if(m==='meh'&&!h.meh&&c.match){h.meh=1;say(talk(c.kind,'meh'))}
  if(m==='sweat'){if(!h.warn){h.warn=1;say(talk(c.kind,'sweat'));SFX.play('heartbeat');if(D.tut&&D.n<=3)coach('Now! <b>Let go!</b>',1)}if(Math.floor(s*9)!==h.bz){h.bz=Math.floor(s*9);SFX.buzz(12)}}
  SFX.rise.set(r);
  if(s>=c.T+.14)walkOut();   // a small grace after the top price
}
function endHold(){SFX.rise.stop();D.hold?.b.classList.remove('held');D.hold=null;$('dTag').classList.remove('on');$('dGuest').classList.remove('look')}
function sellNow(id,n,each,d){
  n=Math.min(n,D.rack[id]);const got=each*n;D.rack[id]-=n;S.rack=D.rack;D.rev+=got;D.sold+=n;S.cash+=got;
  S.stats.sold+=n;S.stats.rev+=got;S.stats.best[id]=(S.stats.best[id]||0)+n;for(let i=0;i<Math.min(n,6);i++)orderSale(d);
  if(each>D.best){D.best=each;D.bestD=d.id}
  return got;
}
function releasePrice(){
  const c=D.cust,id=D.hold.id,d=c.d,r=D.price/c.L,each=Math.max(1,Math.round(D.price*(1+.05*perk('tips')*(r>.9?1:0))));
  endHold();D.phase='out';
  const perfect=r>=.9,great=r>=.76,k=KIND[c.kind];
  const n=c.gold?1:c.qty,got=sellNow(id,n,each,d);
  if(c.gold){S.gold[id]--;if(!S.gold[id])delete S.gold[id];D.goldSold=1}
  trimGold(id);
  D.left+=Math.max(0,(c.L-each)*n);
  D.combo++;D.maxCombo=Math.max(D.maxCombo,D.combo);if(perfect)D.perfect++;
  D.hype+=(perfect?20:great?13:8)*(1+.15*perk('loud'));
  const fans=Math.ceil(Math.max(1,quality(d)/4*(1+Math.sqrt(S.fol)/60))*(perfect?1.6:1)*(k.fans||1)*Math.sqrt(D.Q)*(1+.25*perk('fan')));S.fol+=fans;D.fans+=fans;
  setMood(perfect||great?'happy':'love');say(talk(c.kind,perfect?'perfect':'deal'));
  $('dGuest').classList.add('bought');
  pop(c.gold?'GOLD SALE':perfect?'PERFECT PRICE':great?'GREAT DEAL':'SOLD',c.gold||perfect?'p':great?'g':'');cashFly(got,perfect?14:great?9:6);
  SFX.play(perfect?'perfect':'deal');SFX.play('cash',clamp(got/(unitSale()*2),.2,1));SFX.buzz(perfect?[20,30,40]:15);
  if(perk('viral')&&perfect&&!D.viral){D.viral=1;const v=Math.ceil(D.fans*2+10);S.fol+=v;D.fans+=v;setTimeout(()=>pop('VIRAL +'+num(v)+' FANS','v'),500)}
  if(c.kind==='star')setTimeout(()=>pop('CELEBRITY SALE','v'),450);
  save();drawRack();hudDrop();
  if(D.hype>=100&&!D.tut&&leftOver()>0)setTimeout(startFever,620);else leave(620);
}
function walkOut(){
  const c=D.cust;endHold();D.phase='out';setMood('mad');SFX.buzz([60,40,60]);
  if(D.saves>0){D.saves--;const each=Math.round(c.L*.8),id=c.d.id,n=Math.min(D.rack[id],c.gold?1:c.qty);sellNow(id,n,each,c.d);if(c.gold)S.gold[id]--;trimGold(id);pop('SECOND CHANCE','g');say('Fine. But only because I like you.');cashFly(each*n,6);SFX.play('deal');save();drawRack();hudDrop();return leave(800)}
  D.walk++;D.combo=0;D.hype=Math.max(0,D.hype-34);const lost=c.L*(c.gold?1:c.qty);D.left+=lost;
  say(talk(c.kind,'mad'));pop('TOO GREEDY','bad');cashFly(-lost,0);SFX.play('angry');$('dFx').insertAdjacentHTML('beforeend','<div class="ouch"></div>');setTimeout(()=>$('dFx')?.querySelector('.ouch')?.remove(),320);playEl().classList.add('shake');setTimeout(()=>playEl().classList.remove('shake'),400);
  $('dGuest').classList.add('storm');hudDrop();leave(820);
}
function leave(ms){const my=D;setTimeout(()=>{if(D!==my||D.over)return;$('dSay')?.classList.remove('on');const g=$('dGuest');g?.classList.add('gone');setTimeout(()=>{if(D!==my||D.over)return;g.className='guest';g.innerHTML='';if(D.fever<=0)nextCustomer()},170)},ms)}

/* --- fever: the whole street rushes the stall --- */
function startFever(){
  if(!D||D.over||!leftOver())return D&&!D.over&&leave(0);
  D.fever=D.feverT=4.5+perk('fever');D.feverN=0;D.feverMax=8+2*perk('fever');D.tipN=0;D.phase='fever';D.hype=100;$('dSay').classList.remove('on');coach('');
  playEl().classList.add('fever');$('dGuest').className='guest mob';
  $('dGuest').innerHTML=[0,1,2,3,4].map(i=>`<div style="--i:${i}">${personSVG(randomLook(Math.floor(Math.random()*1e6)),{cls:''})}</div>`).join('');
  $('dGuest').querySelectorAll('.person').forEach(e=>e.dataset.mood='love');
  pop('SELL OUT FEVER','f');{const my=D;setTimeout(()=>{if(D===my&&D.fever>0&&!D.tipN)coach('<b>Tap, tap, tap!</b>',1)},900)}SFX.play('fever');SFX.play('crowd');SFX.beat.fever(true);SFX.buzz([40,30,40,30,80]);
}
function feverSale(id,b){const now=performance.now();if(now-(D.lastF||0)<70)return;D.lastF=now;const d=designById(id);
  if(!(D.rack[id]>0)||D.feverN>=D.feverMax)return feverTip(d,b);
  const each=Math.round(fair(d)*1.4*(S.craft||1)*D.pay);
  const got=sellNow(id,D.Q,each,d);D.feverN++;trimGold(id);D.fans++;S.fol++;cashFly(got,3);SFX.play('coin');SFX.buzz(8);b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');
  b.querySelector('b').textContent='×'+D.rack[id];if(!D.rack[id])b.classList.add('empty');hudDrop();if((!leftOver()||D.feverN>=D.feverMax)&&!D.tipN){D.tipN=1;coach('<b>Now they throw tips! Keep tapping!</b>',1)}}
// Out of pieces (or enough sold)? The crowd is so wild it throws money instead.
function feverTip(d,b){const got=Math.max(1,Math.round(fair(d)*.16*D.Q));D.tips=(D.tips||0)+got;S.cash+=got;D.rev+=got;cashFly(got,1);SFX.play('coin');SFX.buzz(6);b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');hudDrop()}
function endFever(){D.fever=0;D.noTap=performance.now()+600;D.hype=0;SFX.beat.fever(false);playEl().classList.remove('fever');$('dGuest').className='guest';$('dGuest').innerHTML='';coach('');save();if(!D.over){drawRack();nextCustomer()}}

/* --- somebody grabs a piece and runs --- */
const raccoonSVG=()=>`<svg viewBox="0 0 400 520"><g stroke="${INK}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"><path d="M118 380Q20 400 22 290Q26 226 74 232Q60 300 132 330Z" fill="#8d8794"/><path d="M24 300l52 -10M40 356l44 -36M36 250l34 14" stroke="#3b3245" stroke-width="17"/><path d="M146 436L112 500H168L190 448ZM238 444L270 500H322L280 420Z" fill="#3b3245"/><path d="M118 288Q204 248 288 290L300 440Q206 476 108 438Z" fill="#fff2d8"/><path d="M114 330Q204 304 292 330M110 372Q204 348 298 372M108 412Q204 392 300 412" stroke-width="17" fill="none"/><path d="M112 84L84 14L166 50ZM290 84L322 14L238 50Z" fill="#8d8794"/><path d="M200 38Q306 40 330 150Q344 214 292 254Q204 312 110 254Q56 214 72 150Q96 40 200 38Z" fill="#a59fae"/><path d="M76 152Q132 112 190 156Q202 204 156 214Q92 226 76 152ZM326 152Q270 112 212 156Q200 204 246 214Q310 226 326 152Z" fill="#3b3245"/><path d="M200 158Q250 196 246 236Q202 280 156 236Q152 196 200 158Z" fill="#fff2d8" stroke-width="7"/><ellipse cx="200" cy="206" rx="19" ry="13" fill="${INK}"/><path d="M172 236Q200 262 232 232" fill="none" stroke-width="8"/><circle cx="144" cy="170" r="19" fill="#fff" stroke-width="6"/><circle cx="262" cy="170" r="19" fill="#fff" stroke-width="6"/><circle cx="151" cy="171" r="8" fill="${INK}" stroke="none"/><circle cx="269" cy="171" r="8" fill="${INK}" stroke="none"/><path d="M280 306Q360 280 372 216" fill="none" stroke-width="44"/><path d="M280 306Q360 280 372 216" fill="none" stroke="#8d8794" stroke-width="24"/></g></svg>`;
function thief(){
  const ids=D.ids.filter(id=>D.rack[id]>0),id=rnd(ids),d=designById(id);D.phase='thief';D.stolen=id;D.rack[id]--;drawRack();
  const f=$('dFx');f.insertAdjacentHTML('beforeend',`<button class="thief" aria-label="Catch the thief">${raccoonSVG()}<span>${garmentSVG(d,{lite:true})}</span></button>`);
  say('Hey! Stop!','','You');SFX.play('thief');pop('THIEF! TAP!','bad');
  if(perk('dog')){D.tq=setTimeout(catchThief,500);return}
  D.tq=setTimeout(()=>{if(!D||D.phase!=='thief')return;f.querySelector('.thief')?.remove();S.rack=D.rack;trimGold(D.stolen);if(!leftOver())D.robbed=1;pop('GOT AWAY','bad');SFX.play('lose');D.phase='out';leave(400)},1900);
}
function catchThief(){if(!D||D.phase!=='thief')return;clearTimeout(D.tq);D.phase='out';D.rack[D.stolen]++;const r=Math.round(unitSale()*.6);S.cash+=r;D.rev+=r;$('dFx').querySelector('.thief')?.classList.add('caught');setTimeout(()=>$('dFx')?.querySelector('.thief')?.remove(),420);D.hype+=20;pop(perk('dog')?'GOOD DOG':'CAUGHT!','g');cashFly(r,8);SFX.play('slam');SFX.play('crowd');SFX.buzz(50);drawRack();hudDrop();leave(650)}

/* --- loop, HUD, effects --- */
function dropLoop(now){
  if(!D||D.over||!$('dClock'))return;const raw=now-D.last,dt=Math.min(.05,raw/1000);D.last=now;
  if(raw>400){if(D.hold)D.hold.t0+=raw;D.wait+=raw}   // the app was asleep: the customer waited too
  if(document.hidden)return requestAnimationFrame(dropLoop);
  if(!D.tut){const was=Math.ceil(D.t);if(D.phase!=='out'||D.t>0)D.t-=dt;const nowT=Math.ceil(D.t);if(nowT!==was&&nowT<=5&&nowT>0){SFX.play('tock');$('dT').classList.add('hot')}
    if(D.goal){const x=clamp(1-D.t/D.T,0,1);D.rival=D.goal*clamp(x+Math.sin(x*21)*.025*(1-x),0,1);const tn=Math.floor(x*4);if(tn>(D.taunts||0)&&tn<4){D.taunts=tn;taunt()}}}
  if(D.phase==='price')priceStep(now);
  if(D.phase==='ready'){const w=(now-D.wait)/1000;if(w>7&&!D.tut){say(rnd(['Hello? Anybody?','I have a bus to catch.','Nice shirt. Can I buy it?']));D.wait=now}
    if(D.t<=0)return endDrop('time')}
  if(D.fever>0){D.fever-=dt;D.hype=100*clamp(D.fever/D.feverT,0,1);if(D.fever<=0)endFever()}
  hudDrop();if(!D.over)requestAnimationFrame(dropLoop);
}
function hudDrop(){if(!D||!$('dRev'))return;
  const r=money(D.rev);if($('dRev').textContent!==r)$('dRev').textContent=r;
  $('dClock').style.setProperty('--k',D.tut?1:clamp(D.t/D.T,0,1));$('dT').textContent=D.tut?'':Math.max(0,Math.ceil(D.t));
  $('dHype').style.width=clamp(D.hype,0,100)+'%';const c=D.combo>1?`×${D.combo}`:'';if($('dCombo').textContent!==c){$('dCombo').textContent=c;$('dCombo').classList.toggle('on',!!c)}
  const lv=D.fever>0?3:D.hype>66?3:D.hype>30?2:1;if(lv!==D.lv){D.lv=lv;SFX.beat.level(lv)}
  if(D.goal){const m=Math.max(D.goal,D.rev)*1.02;$('rBar').style.width=D.rival/m*100+'%';$('mBar').style.width=D.rev/m*100+'%';playEl().classList.toggle('behind',D.rev<D.rival)}
}
function taunt(){const rv=playEl().querySelector('.rv b');if(!rv)return;rv.textContent=rnd(D.boss.taunt||['Too slow.']);rv.parentNode.classList.add('talks');SFX.play('phone');setTimeout(()=>{rv.textContent=D.boss?.brand||D.boss?.n||'';rv.parentNode.classList.remove('talks')},2300)}
function pop(t,c=''){const f=$('dFx');if(!f)return;f.querySelectorAll('.shout').forEach(e=>e.remove());const e=document.createElement('div');e.className='shout '+c;e.textContent=t;f.appendChild(e);setTimeout(()=>e.remove(),1000)}
function cashFly(n,k){const f=$('dFx');if(!f)return;const e=document.createElement('div');e.className='plus'+(n<0?' neg':'');e.textContent=(n<0?'−':'+')+money(Math.abs(n));f.appendChild(e);setTimeout(()=>e.remove(),900);
  if(calmMode())return;for(let i=0;i<k&&f.childElementCount<60;i++){const b=document.createElement('i');b.className='bill';b.style.cssText=`--x:${rndR(-46,46)}vw;--y:${rndR(-46,-16)}vh;--r:${rndR(-400,400)}deg;--d:${i*22}ms`;f.appendChild(b);setTimeout(()=>b.remove(),1100+i*22)}}

function endDrop(why){
  if(!D||D.over)return;D.over=true;D.run=false;if(D.hold)endHold();clearTimeout(D.tq);SFX.beat.fever(false);SFX.beat.stop(1.2);coach('');playEl().classList.remove('fever');$('dSay')?.classList.remove('on');playEl().classList.add('closed');
  if(D.phase==='thief')D.rack[D.stolen]++;
  D.soldout=why==='soldout';
  if(D.soldout){D.bonus=Math.round(D.rev*(.15+.07*perk('soldout')));S.cash+=D.bonus;D.rev+=D.bonus;const f=Math.ceil(D.fans*.3+2);S.fol+=f;D.fans+=f;$('dFx').insertAdjacentHTML('beforeend','<div class="soldout">SOLD<br>OUT</div>');SFX.play('soldout');SFX.play('crowd');SFX.buzz([80,40,120]);cashFly(D.bonus,16)}
  else{pop('CLOSING TIME','');SFX.play('bell')}
  for(const[id,n]of Object.entries(D.rack))if(n>0)S.inv[id]=(S.inv[id]||0)+n;S.rack=null;S.mod=null;
  S.dropN=(S.dropN||0)+1;S.recent=[...(S.recent||[]),D.rev].slice(-4);S.night=true;settle();
  save(true);setTimeout(nightReport,D.soldout?1700:1000);
}
