// THE CALENDAR: story cards in the morning, a boss every 5th day, a perk every night.
const perk=id=>S.perks?.[id]||0;
const PERKS=[
 ['tongue','Silver tongue','Buyers accept 7% higher prices.',5,0,'fans'],
 ['queue','Longer queue','Drops last 6 seconds longer.',4,0,'day'],
 ['loud','Loud speaker','Hype fills 15% faster.',4,0,'bolt'],
 ['cloth','Bulk fabric','Fabric costs 10% less.',4,0,'workshop'],
 ['fan','Fan service','Every sale wins 25% more fans.',5,0,'fans'],
 ['tips','Tip jar','Perfect prices pay a 5% tip.',5,0,'cash'],
 ['magnet','Steady hand','The needle forgives more.',3,0,'design'],
 ['fever','Long fever','Sell out fever lasts longer.',4,0,'bolt'],
 ['night','Night shift','Wake up with 2 finished pieces.',4,1,'storage'],
 ['second','Second chance','One angry customer per drop comes back.',3,1,'next'],
 ['soldout','Empty rack','Sold out bonus grows by 7%.',4,1,'shop'],
 ['vip','Guest list','More famous faces at your stall.',4,1,'goal'],
 ['gold','Golden needle','More gold pieces, and they sell for more.',4,1,'workshop'],
 ['reader','Mind reader','The price tag glows right before they walk.',3,1,'goal'],
 ['dog','Guard dog','Thieves never get away. Finds cash on them.',1,2,'goal'],
 ['viral','Gone viral','Your first perfect sale each drop triples your new fans.',1,2,'fans'],
 ['double','Double drop','Every customer buys twice as much.',1,2,'shop']
].map(a=>({id:a[0],n:a[1],d:a[2],max:a[3],rare:a[4],ic:a[5]}));
const RARE=['Common','Rare','Legendary'];

let homeBeat=false;
// Shown on the brand page: everything you have collected so far.
function collectionCard(){
  const own=PERKS.filter(p=>perk(p.id));
  return own.length||S.trophies.length?`<div class="card coll2"><h3 class="h">Your cards <span>${own.reduce((t,p)=>t+perk(p.id),0)}</span></h3><div class="mini">${own.map(p=>`<div class="r${p.rare}">${symbol(p.ic)}<b>${p.n}</b><small>${p.d}</small><u>Lv ${perk(p.id)}</u></div>`).join('')}</div>${S.trophies.length?`<h3 class="h">Trophies</h3><div class="troph">${S.trophies.map(t=>`<div>${symbol('goal')}<small>${esc(t)}</small></div>`).join('')}</div>`:''}</div>`:'';
}

/* --- bosses --- */
function bossOn(day){const i=Math.floor((day-1)/5);if(!i)return S.rent===0?null:BOSSES[0];const r=BOSSES.slice(1);return {...r[(i-1)%r.length],lvl:Math.floor((i-1)/r.length)}}
const bossDay=()=>Math.ceil(S.day/5)*5;
const bossToday=()=>S.day%5===0?bossOn(S.day):null;
const raceTarget=()=>{const r=S.recent?.length?S.recent:[60],a=r.reduce((x,y)=>x+y,0)/r.length;return Math.round(Math.max(60,a*(1.12+.06*Math.min(4,bossOn(S.day)?.lvl||0))))};

/* --- the home bar: one clear choice at a time --- */
let actionKey='';
const calmMode=()=>CFG.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
function updReady(){
  if(!S.started||playing)return;
  const el=$('ready'),n=stockAll(),b=bossOn(bossDay()),left=bossDay()-S.day,room=roomLeft();
  const cheap=S.designs.length?Math.min(...S.designs.map(matCost)):6,canSew=S.designs.length&&room>0;
  const few=S.designs.length&&(!n||(n<Math.min(8,storageCap()*.5)*Math.min(3,crowdSize())&&room>0&&S.cash>=cheap)),owe=S.rent>0&&S.day>5&&b?.kind!=='rent';
  const q=S.queue[0],mess=S.loc===0&&S.mess.length,gl=nextGoal(),sig=[few,owe,gl?.k,gl?.v,gl?.n,S.day,n,room>0,S.designs.length,S.cash>=cheap,!!q,b?.id,S.rent,S.dropN,mess].join('|');
  if(sig!==actionKey){actionKey=sig;
    const wk=S.day-(bossDay()-5);
    el.innerHTML=`<div class="week"><b>Day ${S.day}</b><div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<wk?'did':i===wk?'now':''}">${i===5&&b?personHead(LOOKS[b.id]):''}</i>`).join('')}</div>
      <span class="${left<2||owe?'soon':''}">${owe?`You owe Grub ${money(S.rent)}`:!b?(left?`${left} days to go`:'Free day'):b.kind==='rent'?`Rent ${money(S.rent??RENT)}${left?` in ${left} ${left>1?'days':'day'}`:' tonight'}`:left?`${esc(b.brand)} in ${left} ${left>1?'days':'day'}`:`${esc(b.brand)} is here`}</span></div>
     <div class="duo">${S.designs.length?`<button class="bigSew ${few?'lead':''}" data-a="openSew" ${canSew||S.designs.length?'':'disabled'}>${symbol('workshop')}<span><b>${S.cash<cheap&&!n?'Mend for cash':'Sew'}</b><small>${room?S.cash<cheap?'Out of fabric money':`Room for ${room}`:'Storage is full'}</small></span></button>
      <button class="bigDrop ${few?'':'lead'}" data-a="openDrop" ${n?'':'disabled'}>${symbol('shop')}<span><b>${bossToday()?.kind==='race'?'Battle':'Open drop'}</b><small>${!n?'Nothing to sell yet':few?`Only ${n} ready. Sew more`:`${n} ${n>1?'pieces':'piece'} ready`}</small></span></button>`
      :`<button class="bigDrop lead" data-a="designNow">${symbol('design')}<span><b>Design a piece</b><small>Every brand starts with one</small></span></button>`}</div>
     ${gl?`<button class="goalRow" id="goalRow" data-a="goalGo">${symbol(gl.ic)}<span><b>${esc(gl.n)}</b><small>${esc(gl.d)}</small><i><u></u></i></span><em>${gl.b||(gl.p?money(gl.p):'Clean')}</em></button>`:''}
     <div class="crewLine" id="crewLine"></div>`;
    if(typeof tabs==='function')tabs();
  }
  const gr=$('goalRow');if(gr&&gl){const k=gl.p?clamp(S.cash/gl.p,0,1):gl.f;gr.classList.toggle('can',k>=1&&(!!gl.p||!!gl.b));gr.querySelector('u').style.width=k*100+'%'}
  const c=$('crewLine');if(c){const t=mess&&!q&&gl?.k!=='clean'?'Tap the mess in your room. You might find something.':q&&designById(q.id)?`${S.helpers?'Crew':'Machine'} sewing ${esc(designById(q.id).name)} · ${q.done}/${q.qty}${paused?' · no room':''}`:'';if(c.textContent!==t)c.textContent=t;c.hidden=!t}
}
// The next thing worth buying, always in sight. The first machine comes first, then the cheapest step.
const RENT=500;
let goalAt=0,goalHit=null;
function nextGoal(){
  if(!S.designs.length||(!S.dropN&&!S.legacy))return null;
  if(performance.now()-goalAt<700&&goalHit)return goalHit;goalAt=performance.now();
  const o=[],R=ROOM[S.loc][S.rm],nx=LOC[S.loc+1],eq=e=>o.push({k:'buyEq',v:e.id,n:e.n,d:e.d.split('. ')[0].replace(/\.$/,'')+'.',p:e.p,w:e.p*(e.spd?.8:e.q?1:2),ic:'workshop'});
  if(!has('sew1'))return goalHit={k:'buyEq',v:'sew1',n:'Sewing machine',d:'Sew twice as many at once.',p:EQ[0].p,ic:'workshop'};
  const fresh2=S.unl.find(g=>!S.designs.some(d=>d.garment===g));
  if(fresh2&&S.designs.length<8)return goalHit={k:'draw',v:fresh2,n:(/s$/.test(G[fresh2].n)?'Design ':'Design a ')+G[fresh2].n.toLowerCase(),d:'You have the pattern. Make it yours.',p:0,f:1,b:'Free',ic:'design'};
  if(ME[S.me])o.push({k:'upMe',n:ME[S.me].n,d:ME[S.me].d,p:ME[S.me].p,w:ME[S.me].p*.8,ic:'fans'});
  if(R){if(S.loc===0&&S.mess.length)o.push({k:'clean',n:'Clean your room',d:'Tap the mess. Then you can fix the place up.',p:0,f:1-S.mess.length/MESS.length,w:R.p,ic:'day'});
    else o.push({k:'upRoom',n:R.n,d:R.d,p:R.p,w:R.p*.8,ic:'upgrades'})}
  else if(nx)o.push({k:'buyLoc',v:S.loc+1,n:'Move to the '+nx.n,d:'A new home, bigger drops, more space.',p:nx.p,w:nx.p*.5,ic:'goal'});
  for(const e of EQ)if(!has(e.id)&&e.l<=S.loc&&e.id!=='assistant'&&e.id!=='manager')eq(e);
  for(const c of CH)if(!S.ch.includes(c.id)&&c.l<=S.loc)o.push({k:'buyCh',v:c.id,n:c.n,d:'Bigger crowds buy more at once.',p:c.p,w:c.p,ic:'shop'});
  for(const[g,x]of Object.entries(G))if(!S.unl.includes(g))o.push({k:'unlock',v:g,n:x.n+' pattern',d:'A new piece to design and sell.',p:x.u,w:x.u,ic:'design'});
  o.sort((a,b)=>a.w-b.w);return goalHit=o[0]||null;
}
function goalGo(){
  const g=nextGoal();if(!g)return;goalAt=0;uiAt=performance.now()+100;
  if(g.k==='clean'){toast('Tap the mess on the floor.');return}
  if(g.k==='draw'){editId=null;designPage='piece';draft=newDraft(g.v);const c=S.designs[S.designs.length%2?0:S.designs.length-1].color;if(!/denim/.test(G[g.v].fab)){draft.color=c;const dk=lum(c)<.55;draft.logo.tc=dk?'#fff3d9':'#23172c'}return go('design')}
  if(S.cash<g.p){toast(`${money(g.p-S.cash)} to go. Sell a few more pieces.`);return}
  const old=S.cash;if(g.k==='unlock')buyGarment(g.v);else act(g.k,g.v);goalAt=0;actionKey='';
  if(S.cash<old){SFX.play('levelup');SFX.buzz([20,30,50]);burst($('hCash'),'−'+money(old-S.cash));const s=$('stage');s.classList.remove('grew');void s.offsetWidth;s.classList.add('grew')}
  scene();hud();updReady();
}
function doPlay(k,v,el){
  if(k==='close'){if(seam)seam=null;SFX.stitch.stop();SFX.beat.level(0);return closePlay()}
  if(k==='mix'){if(sewMix.includes(v)){if(sewMix.length>1)sewMix=sewMix.filter(x=>x!==v)}else sewMix=[...sewMix,v].slice(-4);sewQty=0;SFX.play('tap');return drawSewPick()}
  if(k==='less'||k==='more'){const p=sewPlan();sewQty=clamp(p.n+(k==='more'?1:-1)*Math.max(1,Math.round(p.max/10)),1,p.max);SFX.play('tick');return drawSewPick()}
  if(k==='sew'){SFX.play('tap');return startSeam()}
  if(k==='mend')return startSeam('mend');
  if(k==='new'){closePlay();editId=null;designPage='piece';draft=newDraft();return go('design')}
  if(k==='openDrop')return openDrop();
  if(k==='pack'){if(!D?.run||D.over)return;if(performance.now()-(D.packT||-9e9)<2500)endDrop(leftOver()?'time':'soldout');else{D.packT=performance.now();pop('TAP AGAIN TO CLOSE')}return}
  if(k==='perks')return perkPick();
  if(k==='take')return takePerk(v,el);
  if(k==='pick')return pickEvent(+v);
  if(k==='morning')return afterEvent();
  if(k==='next')return nextPanel();
  if(k==='skip')return quickDesign();
  if(k==='begin')return opening();
  if(k==='day')return dayGo?.();
  if(k==='mix2')return shuffleTee();
  if(k==='tee')return qdSet(v,el);
  if(k==='made')return firstTee();
}

/* --- night: count the money --- */
function dropGrade(){if(D.rev>(S.bestDrop||0)&&!D.tut&&S.dropN>2)D.floorB=1;const share=D.rev/(D.rev+D.left||1),s=share*.6+(D.soldout?.25:0)+Math.min(.15,D.perfect*.03)-D.walk*.03;return s>.84?'S':s>.66?'A':s>.46||D.tut||D.floorB?'B':'C'}
function countUp(el,to,ms,f=money){if(!el)return;if(calmMode()){el.textContent=f(to);return}const t0=performance.now();let last=0;const step=t=>{const k=clamp((t-t0)/ms,0,1),v=to*(1-Math.pow(1-k,3));el.textContent=f(v);if(t-last>70&&k<1){last=t;SFX.play('coin',.3)}if(k<1&&el.isConnected)requestAnimationFrame(step);else el.textContent=f(to)};requestAnimationFrame(step)}
// Bills, rent and prizes settle the moment the stall closes, in the same save as the takings.
function settle(){
  const boss=D.boss,rec=D.rev>(S.bestDrop||0)&&!D.tut,g=dropGrade(),bills=S.day>1?LOC[S.loc].rent+S.helpers*wage():0;
  // Bills never leave you without fabric money.
  const pay=Math.min(bills,Math.max(0,Math.floor(S.cash-40)));S.cash-=pay;if(D.rev>(S.bestDrop||0))S.bestDrop=D.rev;
  let bx='';
  if(boss?.kind==='rent'){const due=S.rent??RENT;
    if(S.cash>=due){S.cash-=due;S.rent=0;setFlag('rentPaid');bx=bossCard(boss,'win',boss.win,`Rent paid: ${money(due)}`)}
    else{S.rent=Math.min(RENT*1.6,due+100);bx=bossCard(boss,'lose',boss.lose,`You owe ${money(S.rent)}. He takes it the first night you have it.`)}}
  if(boss?.kind==='race'){const won=D.rev>=D.goal;if(won){const prize=Math.round(D.goal*.6),f=Math.ceil(20+S.fol*.08);S.cash+=prize;S.fol+=f;S.trophies.push(boss.trophy);S.freePerk=1;bx=bossCard(boss,'win',boss.win,`${esc(boss.trophy)} · ${money(prize)} · +${num(f)} fans · rare card`)}
    else bx=bossCard(boss,'lose',boss.lose,`${money(D.goal-D.rev)} short. Rematch later.`)}
  else if(S.rent>0&&S.day>5&&S.cash>=S.rent){const due=S.rent;S.cash-=due;S.rent=0;setFlag('rentPaid');bx+=bossCard(BOSSES[0],'win','Late, but all here. I am keeping the lamp.',`Late rent paid: ${money(due)}`)}
  D.books={g,rec,pay,bx};
}
function nightReport(){
  const {g,rec,pay,bx}=D.books;
  const p=openPlay('night',`<div class="rays"></div><div class="nTop"><small>Day ${S.day} · ${esc(VENUES[S.loc])}</small><div class="gradeBig g${g}">${g}</div><p>${esc(rnd(HEADLINES[g]).replace(/\{b\}/g,S.brand))}</p></div>
   <div class="earn"><small>You made</small><b id="nRev">$0</b>${rec&&S.dropN>1?'<em>New record!</em>':D.soldout?`<em>Sold out bonus ${money(D.bonus)}</em>`:''}</div>
   <div class="nRows"><div><span>Pieces sold</span><b>${num(D.sold)}</b></div><div><span>New fans</span><b>+${num(D.fans)}</b></div>${D.best?`<div><span>Best price</span><b>${money(D.best)}</b></div>`:''}<div><span>Perfect prices</span><b>${D.perfect}</b></div>${pay?`<div class="minus"><span>Rent and wages</span><b>−${money(pay)}</b></div>`:''}
    ${D.left>D.rev*.08?`<div class="left"><span>You could have made</span><b>${money(D.rev+D.left)}</b></div>`:''}</div>${bx}
   <div class="nAv">${bx?'':avatarSVG({mood:g==='C'?'sad':g==='B'?'ok':'glad'})}</div><div class="pBot"><button class="mega" data-p="perks">Pick a card</button></div>`);
  countUp($('nRev'),D.rev,1100);SFX.play(g==='S'||rec?'win':'levelup');SFX.beat.start('home');SFX.beat.level(0);
  if(bx)setTimeout(()=>SFX.play(bx.includes('won')?'legendary':'lose'),1200);
}
const bossCard=(b,r,t,s)=>`<div class="bossC ${r==='win'?'won':'lost'}">${personHead(LOOKS[b.id])}<div><b>${r==='win'?(b.kind==='rent'?'Rent paid':'You beat '+esc(b.brand)):(b.kind==='rent'?'Rent missed':esc(b.brand)+' won')}</b><p>${esc((t||'').replace(/\{b\}/g,S.brand))}</p><small>${s}</small></div></div>`;
function rollPerks(min=0){
  const open=PERKS.filter(p=>perk(p.id)<p.max),out=[];
  while(out.length<3&&out.length<open.length){const x=Math.random(),r=x<.07?2:x<.34?1:0;let pool=open.filter(p=>p.rare===Math.max(r,out.length?0:min)&&!out.includes(p));if(!pool.length)pool=open.filter(p=>!out.includes(p));out.push(rnd(pool))}
  while(out.length<3)out.push({id:'cash'+out.length,n:'Cash bag',d:`Worth ${money(unitSale()*4)}.`,max:99,rare:0,ic:'cash',cash:1});
  return out;
}
let perkBack=null;
function perkPick(back){
  perkBack=typeof back==='function'?back:null;
  const three=S.dropN===1&&!S.freePerk?['tongue','fan','loud'].map(i=>PERKS.find(p=>p.id===i)):rollPerks(S.freePerk?1:0);
  openPlay('perks',`<div class="rays"></div><h2>Pick one. Keep it forever.</h2><div class="cards">${three.map((p,i)=>{const l=p.cash?0:perk(p.id);return `<button class="pc r${p.rare}" style="--i:${i}" data-p="take" data-v="${p.id}"><span class="face2"><i>${symbol(p.ic)}</i><small>${RARE[p.rare]}</small><b>${p.n}</b><p>${p.d}</p>${p.max<99?`<u>${Array.from({length:p.max},(_,k)=>`<s class="${k<l?'on':k===l?'nx':''}"></s>`).join('')}</u>`:''}</span><span class="back2">${symbol('bolt')}</span></button>`}).join('')}</div><p class="tinyS">Tap a card</p>`);
  three.forEach((p,i)=>setTimeout(()=>SFX.play(p.rare===2?'legendary':p.rare?'rare':'flip'),260+i*190));
}
let took=0;
function takePerk(id,el){
  if(performance.now()-took<900||!el?.classList)return;took=performance.now();
  if(id.startsWith('cash'))S.cash+=unitSale()*4;else{S.perks[id]=(S.perks[id]||0)+1}
  if(perkBack)S.eventPerk=0;else{S.night=2;S.freePerk=0}   // 2: card taken, the new day comes next
  el.classList.add('took');el.parentNode.classList.add('picked');SFX.play('card');SFX.buzz(30);save(true);
  const b=perkBack;perkBack=null;setTimeout(b||newDay,760);
}

/* --- a new day --- */
let dayGo=null;
const setFlag=f=>{if(!S.flags.includes(f))S.flags.push(f)};
function newDay(){
  S.day++;S.night=false;S.craft=stockAll()?S.craft:1;S.today=1;
  if(S.day%3===1||!S.trend){const q=quiet;quiet=true;newTrend();quiet=q}
  if(perk('night')&&S.designs.length){const d=rnd(S.designs);S.inv[d.id]=(S.inv[d.id]||0)+Math.min(2*perk('night')*crowdSize(),Math.max(0,roomLeft()))}
  save(true);
  const b=bossToday(),new2=unlockNote();
  openPlay('dayCard',`<div class="sun"></div><button class="dayTap" data-p="day" aria-label="Start the day"></button><div class="dayIn"><small>${['Monday','Tuesday','Wednesday','Thursday','Friday'][(S.day-1)%5]}</small><h1>Day ${S.day}</h1>${b?`<p class="boss">${b.kind==='rent'?'Rent day':'Battle day: '+esc(b.brand)}</p>`:S.trend&&S.dropN>2?`<p>Hot today: ${esc(S.trend.label.replace(/ (are|clothes).*/,m=>m.startsWith(' cl')?' clothes':''))}</p>`:''}${new2?`<p class="unl">New: ${new2}</p>`:''}</div>`);
  SFX.play('bell');
  dayGo=()=>{if(!playEl().classList.contains('dayCard'))return;dayGo=null;b?bossIntro(b):showEvent()};const mine=dayGo;setTimeout(()=>{if(dayGo===mine)dayGo?.()},new2?1900:1350);
}
function unlockNote(){return S.legacy?'':S.dropN===1?'the design studio and upgrades':S.dropN===2?'storage':S.dropN===3?'the Fitly app and online sales':''}
function bossIntro(b){
  const due=S.rent??RENT;
  openPlay('story boss',`<div class="who">${personSVG(LOOKS[b.id],{cls:'in'})}</div><div class="bubble"><small>${esc(b.n||CAST[b.id].n)}${b.brand?' · '+esc(b.brand):''}</small><p>${esc((b.intro||'').replace(/\{b\}/g,S.brand))}</p>
   <div class="stake">${b.kind==='rent'?`Have <b>${money(due)}</b> after tonight's drop. You have ${money(S.cash)}.`:`Outsell ${esc(b.brand)} in one drop. Target: <b>${money(raceTarget())}</b>`}</div><button class="mega" data-p="morning">${b.kind==='rent'?'I will have it':'Bring it on'}</button></div>`);
  playEl().querySelector('.person').dataset.mood=b.kind==='rent'?'mad':'happy';SFX.play(b.kind==='rent'?'knock':'slam');
}

/* --- story cards --- */
// Pictures for the cards where nobody is at the door.
const SPOT={
 letter:'<path d="M24 62L176 50L182 148L30 160Z" fill="#fff2d8"/><path d="M24 62L108 118L176 50M30 160L86 104M182 148L128 100" fill="none"/><circle cx="106" cy="116" r="19" fill="#e4483f"/><path d="M97 124V108L106 117L115 108V124" fill="none" stroke="#fff2d8" stroke-width="5"/>',
 key:'<path d="M88 84L166 162L152 176L140 164L128 176L114 162L126 150L74 98Z" fill="#ffc541"/><circle cx="66" cy="66" r="42" fill="#ffc541"/><circle cx="58" cy="58" r="17" fill="#8a4a3a"/>',
 machine:'<path d="M20 150H182V174H20Z" fill="#c98a4b"/><path d="M34 150V132H92V104H60V120H40V70Q42 50 64 50H150Q172 52 172 74V150Z" fill="#33303d"/><path d="M48 120V138" fill="none" stroke-width="6"/><circle cx="172" cy="84" r="16" fill="#ffc541"/><path d="M76 78Q100 62 132 80Q108 92 76 78Z" fill="#ffc541" stroke-width="4"/>',
 pigeon:'<path d="M40 150Q96 176 150 146L190 128L160 118Q150 82 116 88L104 62Q100 34 74 36Q48 38 50 66Q30 104 40 150Z" fill="#a9b4cc"/><path d="M96 104Q140 98 152 128Q124 150 92 130Z" fill="#7d89a8"/><path d="M52 62L26 72L52 80Z" fill="#ffa23e"/><path d="M56 88Q78 102 106 82" fill="none" stroke="#67dcd3" stroke-width="10"/><circle cx="72" cy="60" r="11" fill="#fff"/><circle cx="70" cy="60" r="4" fill="#23172c" stroke="none"/><path d="M60 46L84 50M82 162V184H70M112 162V184H100" fill="none"/>',
 cat:'<path d="M20 150Q18 98 78 94Q170 84 184 132Q190 172 120 174H52Q22 174 20 150Z" fill="#f0903f"/><path d="M24 118L22 66L52 82Q70 76 88 82L116 62L118 116Q114 150 70 150Q28 148 24 118Z" fill="#f7a552"/><path d="M42 112Q52 122 62 112M80 112Q90 122 100 112M64 128Q71 136 78 128M132 100L126 122M154 104L148 126M66 84V98M76 84V98" fill="none"/><path d="M184 140Q190 186 130 180" fill="none" stroke-width="26"/><path d="M184 140Q190 186 130 180" fill="none" stroke="#f0903f" stroke-width="11"/><path d="M44 66L52 40L64 54L72 34L82 54L96 40L100 66Z" fill="#ffc541"/>',
 cloud:'<path d="M50 118Q14 116 18 84Q24 58 54 62Q62 26 104 32Q138 36 142 66Q182 62 184 94Q182 120 148 118Z" fill="#8d95b8"/><path d="M58 136L48 158M94 136L84 172M130 136L120 158M160 134L150 154" stroke="#67c8f0" stroke-width="12" fill="none"/>',
 trumpet:'<path d="M20 92H128L178 50V146L128 112H20Z" fill="#ffc541"/><path d="M66 112V140Q66 154 80 154H104Q118 154 118 140V112M72 92V72M92 92V72M112 92V72" fill="none" stroke-width="12"/><path d="M66 112V140Q66 154 80 154H104Q118 154 118 140V112" fill="none" stroke="#ffc541" stroke-width="4"/><path d="M34 46V20L58 14V40" fill="none" stroke="#67dcd3"/><circle cx="28" cy="48" r="8" fill="#67dcd3"/><circle cx="52" cy="42" r="8" fill="#67dcd3"/>',
 candle:'<path d="M74 88H126V174H74Z" fill="#fff2d8"/><path d="M74 100Q84 126 92 100Q100 118 108 100Q116 134 126 100" fill="none"/><path d="M100 88V72" fill="none"/><path d="M100 20Q134 54 100 76Q66 54 100 20Z" fill="#ffc541"/><path d="M50 174H150" fill="none" stroke-width="14"/>',
 box:'<path d="M28 84L100 58L172 84V152L100 180L28 152Z" fill="#d99452"/><path d="M28 84L100 112L172 84M100 112V180" fill="none"/><path d="M28 84L10 58L82 34L100 58L118 34L190 58L172 84L100 58Z" fill="#f0b46e"/><path d="M52 128L78 138" fill="none" stroke="#fff2d8" stroke-width="10"/><path d="M100 8L106 24L122 30L106 36L100 48L94 36L78 30L94 24Z" fill="#ffe58a" stroke-width="5"/>',
 coin:'<circle cx="100" cy="100" r="74" fill="#ffc541"/><circle cx="100" cy="100" r="54" fill="#ffdf7e"/><path d="M118 78Q100 62 84 78Q76 96 100 100Q126 104 116 124Q100 138 80 122M100 56V144" fill="none" stroke-width="11"/>',
 bus:'<path d="M16 52Q18 40 30 40H166Q186 42 188 66L190 142H16Z" fill="#f95348"/><path d="M28 58H64V92H28ZM74 58H110V92H74ZM120 58H156V92H120ZM166 60H180L184 100H166Z" fill="#bdeef2"/><path d="M16 112H190" fill="none" stroke="#fff2d8"/><circle cx="56" cy="144" r="20" fill="#33303d"/><circle cx="150" cy="144" r="20" fill="#33303d"/><circle cx="56" cy="144" r="6" fill="#fff"/><circle cx="150" cy="144" r="6" fill="#fff"/>',
 news:'<path d="M26 34H160V174H42Q26 172 26 158Z" fill="#fff2d8"/><path d="M160 64H180V158Q178 174 160 174Z" fill="#e2cba9"/><path d="M42 52H144V74H42Z" fill="#f95348"/><path d="M42 90H88V132H42Z" fill="#67dcd3"/><path d="M100 94H144M100 111H144M100 128H132M42 148H144" fill="none" stroke-width="6"/>'};
const SPOTS={thread1:'letter',thread2:'letter',thread3:'key',thread4:'machine',thread5:'letter',thread6:'machine',robot:'machine',garage:'machine',pigeon:'pigeon',cat:'cat',rain:'cloud',busker:'trumpet',power:'candle',typo:'box',mystery:'box',fabric:'box',coin:'coin',star4:'bus'};
const spotSVG=id=>`<svg viewBox="0 0 200 200" class="spot"><g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">${SPOT[SPOTS[id]||'news']}</g></svg>`;
let EV=null;
function chooseEvent(){
  const ok=EVENTS.filter(e=>(e.day||0)<=S.day&&(!e.maxDay||S.day<=e.maxDay)&&!(e.once!==false&&S.seen.includes(e.id))&&(!e.need||[].concat(e.need).every(f=>S.flags.includes(f)))&&(!e.not||![].concat(e.not).some(f=>S.flags.includes(f)))&&(!e.loc||(S.loc>=e.loc[0]&&S.loc<=e.loc[1]))&&!(S.seen.at(-1)===e.id));
  if(!ok.length)return null;
  // Follow-ups first, then new stories, with everyday surprises mixed in.
  const arc=ok.filter(e=>e.need&&e.once!==false),once=ok.filter(e=>e.once!==false),x=Math.random();
  const pool=arc.length&&x<.75?arc:once.length&&x<.9?once.filter(e=>e.day===Math.min(...once.map(o=>o.day))||Math.random()<.5):ok;
  if(!pool.length)return rnd(ok);
  return rnd(pool);
}
function showEvent(){
  EV=S.today?EVENTS.find(e=>e.id===S.today)||chooseEvent():chooseEvent();
  if(!EV)return afterEvent();S.today=EV.id;
  const piece=S.designs.length?rnd(S.designs).name:'shirt',txt=s=>esc(s.replace(/\{b\}/g,S.brand).replace(/\{p\}/g,piece));EV.txt=txt;
  const who=EV.from&&LOOKS[EV.from];
  openPlay('story',`${who?`<div class="who">${personSVG(who,{cls:'in'})}</div>`:`<div class="who letter">${spotSVG(EV.id)}</div>`}<div class="bubble"><small>${who?esc(CAST[EV.from].n)+' · '+esc(CAST[EV.from].tag):'This morning'}</small><p id="evT">${txt(EV.good&&S.craft>1?EV.good:EV.text)}</p><div class="opts">${EV.choices.map((c,i)=>`<button data-p="pick" data-v="${i}">${txt(c.t)}${c.p?`<em>${Math.round(c.p*100)}%</em>`:''}</button>`).join('')}</div></div>`);
  const pr=playEl().querySelector('.person');if(pr)pr.dataset.mood='happy';
  SFX.play(who?'knock':'phone');
}
function fxApply(fx={}){
  const chips=[],u=unitSale(),m=S.mod=S.mod||{};
  const add=(t,g=true)=>chips.push(`<b class="${g?'good':'bad'}">${t}</b>`);
  if(fx.cash){let c=Math.round(fx.cash*u);if(c<0)c=-Math.min(-c,Math.floor(S.cash));S.cash+=c;if(c)add((c>0?'+':'−')+money(Math.abs(c)),c>0)}
  if(fx.fol){const a=[].concat(fx.fol);let f=Math.round((a[0]||0)+S.fol*(a[1]||0)/100);f=Math.max(-S.fol,f);S.fol+=f;if(f)add((f>0?'+':'−')+num(Math.abs(f))+' fans',f>0)}
  if(fx.stock&&S.designs.length){const d=rnd(S.designs);if(fx.stock>0){const n=Math.min(fx.stock*crowdSize(),Math.max(1,roomLeft()));S.inv[d.id]=(S.inv[d.id]||0)+n;add(`+${n} ${esc(G[d.garment].n)}`)}else{let n=0;for(const x of S.designs)while(n<-fx.stock&&S.inv[x.id]>0){S.inv[x.id]--;n++}if(n)add(`−${n} ${n>1?'pieces':'piece'}`,false)}}
  if(fx.gold&&S.designs.length){const d=rnd(S.designs);S.gold[d.id]=(S.gold[d.id]||0)+fx.gold;S.inv[d.id]=(S.inv[d.id]||0)+fx.gold;add('Gold piece')}
  if(fx.hype){m.hype=(m.hype||0)+fx.hype;add(fx.hype>0?'Hyped crowd':'Less hype',fx.hype>0)}
  if(fx.limit){m.limit=(m.limit||0)+fx.limit;add(`${fx.limit>0?'+':'−'}${Math.abs(fx.limit)}% prices today`,fx.limit>0)}
  if(fx.time){m.time=(m.time||0)+fx.time;add(`${fx.time>0?'+':'−'}${Math.abs(fx.time)}s drop`,fx.time>0)}
  if(fx.guest){m.guest=[...(m.guest||[]),...[].concat(fx.guest)];add(`${esc(CAST[fx.guest]?.n||'A guest')} drops by`)}
  if(fx.flag)[].concat(fx.flag).forEach(setFlag);if(fx.unflag)S.flags=S.flags.filter(f=>![].concat(fx.unflag).includes(f));
  if(fx.perk){S.eventPerk=1;add('Free card')}
  return chips.join('');
}
function pickEvent(i){
  const c=EV?.choices[i];if(!c)return;uiAt=performance.now();let r=c,luck='';
  if(c.p){const w=Math.random()<c.p;r=w?c.win:c.lose;luck=w?'win':'lose'}
  S.seen=[...S.seen.filter(x=>x!==EV.id),EV.id];S.today=null;
  const chips=fxApply(r.fx),neg=luck==='lose'||(!luck&&/class="bad"/.test(chips)&&!/class="good"/.test(chips));save(true);
  const b=playEl().querySelector('.bubble');b.innerHTML=`<p>${EV.txt(r.out||'')}</p>${chips?`<div class="gains">${chips}</div>`:''}<button class="mega" data-p="morning">OK</button>`;b.classList.add('after');
  const pr=playEl().querySelector('.person');if(pr)pr.dataset.mood=neg?'sweat':'love';
  SFX.play(luck==='win'?'win':neg?'lose':chips?'levelup':'pop');
}
function afterEvent(){S.today=null;if(S.eventPerk){return perkPick(()=>{closePlay();SFX.beat.start('home')})}closePlay();SFX.beat.start('home');SFX.beat.level(0)}

/* --- the opening: a comic, a first shirt, a first sale --- */
let panel=0;
function opening(){panel=-1;openPlay('comic','');nextPanel()}
function nextPanel(){
  panel++;const o=OPENING[panel];if(!o)return quickDesign();
  const art=o.who==='me'||!o.who?avatarSVG({lv:0}):personSVG(LOOKS[o.who],{});
  openPlay('comic',`<button class="cSkip" data-p="skip">Skip</button><button class="cp" data-p="next" aria-label="Next"><div class="cpArt ${o.who||'none'}">${art}</div><p>${esc(o.t.replace(/\{b\}/g,S.brand||''))}</p><span>${symbol('next')}</span></button><div class="dots">${OPENING.map((_,i)=>`<i class="${i<=panel?'on':''}"></i>`).join('')}</div>`);
  const pr=playEl().querySelector('.person');if(pr)pr.dataset.mood=o.who==='grub'?'mad':'happy';
  SFX.play(o.who==='grub'?'knock':'flip');
}
const QCOL=['#1d1d1f','#f3f1ec','#c8262c','#e2631f','#f2c230','#3ca35a','#2747a8','#e8a7b8'],QIC=['bolt','skull','flame','heart','star','crown','smile','none'];
let qName='';
function quickDesign(){
  editId=null;draft=newDraft('tee');draft.color='#c8262c';draft.place='big';qName=S.brand&&S.brand!=='BRAND'?S.brand:rnd(labels);setTeeName();drawQuick();
}
function setTeeName(){S.brand=qName.trim()||'Loose Thread';draft.logo.text=S.brand;const dk=lum(draft.color)<.55;draft.logo.tc=dk?'#fff3d9':'#23172c';draft.logo.ic=cdist(draft.color,'#ffb532')<110?'#23172c':'#ffb532'}
function drawQuick(){
  const ic=QIC.filter(k=>k==='none'||ICONS[k]);
  openPlay('quick',`<h2>Your first shirt</h2><div class="qTee" id="qTee">${avatarSVG({lv:0,top:draft,vb:'40 120 320 330'})}</div>
   <div class="qPan"><label for="qN">Brand name</label><div class="nameInput"><input id="qN" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(qName)}"><button class="dice" data-p="mix2" aria-label="Shuffle everything">${symbol('dice')}</button></div>
    <div class="qRow">${QCOL.map(c=>`<button data-p="tee" data-v="c:${c}" aria-label="${colorName(c)}" aria-pressed="${draft.color===c}" style="background:${c}"></button>`).join('')}</div>
    <div class="qRow ic">${ic.map(k=>`<button data-p="tee" data-v="i:${k}" aria-label="${k==='none'?'No graphic':k}" aria-pressed="${draft.logo.icon===k}">${k==='none'?'Aa':`<svg viewBox="0 0 100 100"><path d="${ICONS[k]}" fill="currentColor" fill-rule="evenodd"/></svg>`}</button>`).join('')}</div>
    <button class="mega" data-p="made">Sew it ${symbol('next')}</button></div>`);
  $('qN').oninput=e=>{qName=e.target.value;setTeeName();teeShow()};
}
const teeShow=()=>{$('qTee').innerHTML=avatarSVG({lv:0,top:draft,vb:'40 120 320 330'})};
function qdSet(v){const[k,x]=[v[0],v.slice(2)];if(k==='c')draft.color=x;else draft.logo.icon=x;setTeeName();teeShow();document.querySelectorAll('.qRow button').forEach(b=>{const[t,y]=[b.dataset.v[0],b.dataset.v.slice(2)];b.setAttribute('aria-pressed',t==='c'?y===draft.color:y===draft.logo.icon)});SFX.play('pop')}
function shuffleTee(){draft.color=rnd(QCOL.filter(c=>c!==draft.color));draft.logo.icon=rnd(QIC.filter(k=>ICONS[k]&&k!==draft.logo.icon));draft.logo.font=rnd(FONTS.slice(0,7))[0];draft.logo.layout=rnd(['stacked','badge','stacked']);qName=rnd(labels.filter(l=>l!==qName));setTeeName();drawQuick();$('qTee').classList.add('wob');SFX.play('card')}
function firstTee(){
  setTeeName();const d=clone(draft);d.name=defName(d);d.id='d'+Date.now().toString(36);S.designs.push(d);S.listed[d.id]=true;S.price[d.id]=Math.round(fair(d));S.brandLogo=clone(d.logo);S.av.top=d.id;hudLogo();selMake=d.id;
  if(!CFG.country){CFG.country=guessCountry();saveCfg()}
  S.started=true;S.trend=S.trend||{g:'tee',label:'T-shirts are hot right now'};S.rent=RENT;save(true);sceneDirty=true;
  sewMix=[d.id];sewQty=5;startSeam();
}
// A drop or a night that was cut off by closing the app picks up where it stopped.
function resume(){
  if(S.rack){for(const[id,n]of Object.entries(S.rack))if(n>0)S.inv[id]=(S.inv[id]||0)+n;S.rack=null;save(true)}
  if(S.night===2)newDay();
  else if(S.night)perkPick();
  else if(S.eventPerk)afterEvent();
  else if(S.today)S.today===1&&bossToday()?bossIntro(bossToday()):showEvent();
  else if(S.designs.length&&!S.stats.made&&!S.dropN)openSew(S.designs[0].id);
}
