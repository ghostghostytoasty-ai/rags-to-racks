// STORY: the title, the first three minutes, message bubbles, the pointing hand, rivals and the city map.
// In one sentence: Dex stole my design and got rich. I have one broken room at the bottom of an empty tower,
// and I will build it taller than his.
(()=>{
const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;if(html!=null)e.innerHTML=html;return e};
const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
const said=k=>{const f=S.flags.said=S.flags.said||{};if(f[k])return false;f[k]=1;return true};   // true only the first time
const brand=()=>S.brand||'Your brand';

/* ---------- all the words ---------- */
const BOSS={
 grub:{who:'Mr. Grub',job:'Your landlord',col:'#94753f',
  half:'{h} floors already? I only own {n}. Slow down!',full:'Floor {n}. As tall as mine. Fine! Drop battle. You and me.',
  vs:'Nobody lasts past floor 5!',win:'I lost. To a kid with one needle. ...Are you hiring?',lose:'Ha! Come back when your floors are stronger.'},
 dex:{who:'Dex',job:'He stole your design',col:'#2f2838',arrive:'You followed me? Look up. My whole tower is YOUR design. Thanks!',
  half:'Halfway? I copied that too. I mean, I invented it.',full:'That is as tall as mine. Please stop building. Please?',
  vs:'Your ideas look better on me!',win:'You won. Here is your sketch back. I am sorry. Do you need a driver?',lose:'Still my design! Bye!'},
 kloud:{who:'KLOUD',job:'Hype duo, zero chill',col:'#ff8a2a',arrive:'New kid on OUR beach. We rate your tower 2 out of 10.',
  half:'Okay. 4 out of 10. The other 6 is our fog.',full:'As tall as US? More fog! MORE FOG!',
  vs:'Nobody beats the fog!',win:'You beat the fog. We are your hype now. We need snacks.',lose:'Foggy win for KLOUD!'},
 moreau:{who:'Madame Moreau',job:'Old luxury, older grudges',col:'#8c2f55',arrive:'A hoodie. On MY street. I must sit down.',
  half:'My tea is shaking. It has never done that.',full:'As tall as Maison Moreau? Then we duel. Before tea.',
  vs:'Queens wear Moreau. Buses wear you.',win:'I lost, and my tea is cold. Teach me about hoodies, child.',lose:'Run along, child. Tea is served.'},
 mega:{who:'Mr. Mega',job:'Copies everything, fast',col:'#8b8fa3',arrive:'Welcome! I already copied your tower. It fell over.',
  half:'I build a floor in one hour. It also lasts one hour.',full:'{n} floors?! Mine are stickers. Tell nobody.',
  vs:'A million shirts! Some have arms!',win:'People KEPT your shirts? Nobody ever kept mine. Teach me.',lose:'Copied your drop! Sold it back to you!'}
};
// One line the first time each floor opens. [who, text]
const FLOOR_SAY=[null,
 ['grub','A second floor? Cute. Nobody lasts past floor 5, kid.'],
 ['dex','Nice caps! My tower in Neon Bay has a helipad. And your design.'],
 ['nana','Crewnecks! I knit one for Gerald. He is a pigeon. It fits.'],
 ['toby','Hoodies! I can finally hide my haircut.'],
 ['chef','Sweatpants with a soup pocket. You are welcome.'],
 ['yeti','Shorts! Now my knees can see the world.'],
 ['ninja','A zip is the sound of silence. ZIIIIP!'],
 ['biker','Real denim. I am not crying. My bike is.'],
 ['sock','Eleven pockets! One for every sock I lost today.'],
 ['goth','A jacket the color of a sad Tuesday. Perfect.'],
 ['turbo','A bomber! Does the plane come with it?'],
 ['human','I too have a torso. This vest covers it normally.'],
 ['baby','This is very high up. I want a nap and a raise.']];
const LEVEL_SAY={5:['nana','Two machines! Twice the work, half the crying.'],10:['toby','A rug! I have never worked near a rug.'],20:['nana','So fancy. I will wipe my feet. Maybe.'],40:['critic','Gold walls? Tasteless. I love it. Tell no one.'],100:['baby','Level 100. You may now call me average.']};
const RICH=[[1e4,'rex','You are rich? I ALWAYS believed in you. Since now.'],[1e6,'nana','A million! Can we fix the elevator music?'],[1e9,'baby','A billion. Good. Now buy me a bigger crib.'],[1e12,'zed','Money. Hmmmm. Yes.']];
const TREND_SAY=[['mika','The feed changed its mind! Now it is {c} with a {i}.'],['goth','Everyone wants {c} with a {i}. I wanted it first.'],['prof','My research says: {c}. With a {i}. My research is a poster.'],['critic','{c} and a {i}. So this is what we do now.']];
const ICON_WORD={bolt:'lightning bolt',skull:'skull',flame:'flame',heart:'heart',star:'star',crown:'crown',smile:'smiley'};
// Small talk. Only people you own speak, only when the player is just watching.
const CHAT=[['toby','I swept the floor. The floor won.'],['toby','I almost did a kickflip. Almost is a trick too.'],['nana','I bit the thread. Then I bit the button. Lunch!'],['nana','Dex called me old. I sewed his sleeves shut.'],['gerald','Coo. (He wants a raise.)'],['gerald','Coo coo. (He wants a smaller hat.)'],
 ['chef','I dropped a noodle in a hoodie. Now it is a feature.'],['coach','THAT SEAM IS STRAIGHT! I AM SO PROUD!'],['chonk','Zzz. (Chonk approved 40 shirts.)'],['aida','Mrrp. (She sat on the plans. They are her plans now.)'],['tina','I measured the elevator. It is one elevator tall.'],['rex','I am broke. Ignore the watch. And the boat.'],['prof','I have invented pants! Oh. We have those.'],
 ['dj','Battery at 2%. Me, not the phone.'],['mime','...'],['turbo','I took the stairs. On the scooter.'],['twin','It looks great. No it does not. Yes it does.'],['ninja','NOBODY HEARD ME COME IN, RIGHT?'],['wifi','I turned the sewing machine off and on. Magic.'],
 ['grub','I pay rent to YOU now. I like it. It hurts.'],['dex','I drew my own shirt today. It is bad. It is mine.'],['kloud','We hid the fog machine. We forgot where. Everywhere.'],['yeti','I am warm. I am cute. I am in the lift. It is stuck.'],['human','I enjoyed my human lunch of one battery.'],['moreau','I wore a hoodie. Alone. For research.'],['mega','I made ONE shirt today. It took all day. I love it.'],
 ['milo','Is the spool supposed to glow? It is glowing.'],['jason','Fixed the lift. Do not press 3.'],['monty','First you get the hanger. Then you get the coat.'],['tyke','I sewed with the gloves on. Do not look at it.'],['labdex','Ketchup. Left sleeve. Tuesday, around noon.'],['trevor','I AM CALM! THIS IS MY CALM VOICE!'],['walter','This purple is 99 percent pure. The rest is glitter.'],['weeknight','It is Friday. I am off the clock.'],['profzip','I made pants with infinite pockets. I lost my keys.'],['blake','This hoodie gets me. Nobody else does.']];

/* ---------- message bubbles ---------- */
// RR.say(crewId, text, {mood, name, secs, ttl, first: go to the front, now: also replace the bubble on screen}). At most one on screen and one waiting.
let q=[],cur=null,gapUntil=0;
RR.say=(id,text,o={})=>{const m={id,text,o,at:now(),ttl:(o.ttl||14)*1000};if(o.now&&cur&&now()-cur.t0>1300)hush(120);if(o.first||o.now)q.unshift(m);else q.push(m);while(q.length>2)q.splice(o.first||o.now?2:0,1);pump();return m};
const nameOf=(id,o)=>o.name||BOSS[id]?.who||crewById(id)?.n||'';
function pump(){
 if(cur||!q.length||!S.started||UI.busy()||document.hidden||now()<gapUntil)return;
 q=q.filter(m=>now()-m.at<m.ttl&&(!m.o.when||m.o.when()));const m=q.shift();if(!m)return;
 const b=el('button','sayB'+(BOSS[m.id]&&!crewLv(m.id)?' foe':''),`<span class="sayFace">${m.o.face||(LOOKS[m.id]?personHead(m.id,{mood:m.o.mood||'happy'}):'')}</span><span class="sayTx"><b>${esc(nameOf(m.id,m.o))}</b><span>${esc(m.text)}</span></span>`);
 b.setAttribute('aria-live','polite');b.onclick=()=>hush();$('app').appendChild(b);place(b);
 cur={m,b,t0:now(),end:now()+(m.o.secs?m.o.secs*1000:1700+m.text.length*48)};SFX.play('bubble')}
function place(b){const h=$('hud')?.getBoundingClientRect(),a=$('app').getBoundingClientRect(),t=document.querySelector('#toasts .toast:not(.bye)')?.getBoundingClientRect();
 const y=Math.max(h&&h.height?h.bottom-a.top:0,t?t.bottom-a.top:0)+8;b.style.top=y>8?y+'px':'calc(var(--sat) + 74px)'}
function hush(gap=350){if(!cur)return;const b=cur.b;cur=null;gapUntil=now()+gap;b.classList.add('off');setTimeout(()=>b.remove(),200)}
setInterval(()=>{
 if(cur){if(UI.busy()){const m=cur.m,short=now()-cur.t0<1200;hush();if(short&&m.o.keep!==0){m.at=now();q.unshift(m)}}else if(now()>cur.end)hush();else place(cur.b)}
 else pump()},250);

/* ---------- the pointing hand ---------- */
// RR.point('floor:0') shows it for a few seconds, RR.point(null) hides it. It never covers or blocks anything.
const HAND='<svg viewBox="0 0 64 72" aria-hidden="true"><g stroke="#23172c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M20 40V11q0-7 6.500-7T33 11v18q12-3 20 2 6 4 5 14-1 12-8 17v7H25v-6Q14 54 7 42q-3-7 3-9 5-1 10 7Z" fill="#fff"/><path d="M24 62h27v9H24Z" fill="#ffc531"/><path d="M33 30v9M42 30v8M50 33v6" fill="none" stroke-width="3"/></g></svg>';
let hand=null,pt=null,ring=null;
const resolve=at=>{if(!at)return null;if(at.nodeType)return at;const[k,v]=String(at).split(':');const f=RR.anchor[k];try{return (f&&f(v===undefined?undefined:isNaN(v)?v:+v))||null}catch(e){return null}};
const rectOf=x=>{if(!x)return null;const r=x.getBoundingClientRect?x.getBoundingClientRect():x;return r&&(r.width||r.height)?r:null};
RR.point=(at,o={})=>{if(!at){pt=null;return}pt={at,until:now()+(o.secs||6)*1000,focus:0,auto:o.auto,alt:o.alt};
 if(!hand){hand=el('div','handP',HAND);ring=el('div','handR');$('fx').append(ring,hand);requestAnimationFrame(follow)}};
function follow(){
 requestAnimationFrame(follow);
 const go=(e,v)=>{if(e._v!==v){e._v=v;e.classList.toggle('on',v)}};
 if(!pt||now()>pt.until){pt=null;go(hand,false);go(ring,false);return}
 const t=resolve(pt.at)||resolve(pt.alt),r=rectOf(t),top=UI.top(),inTop=t?.closest?.('#layers,#full');
 // A pop-up is open and the thing is not inside it: stay out of the way.
 if(!r||(UI.busy()&&!inTop)||(top&&inTop&&!top.contains(t)&&!t.closest('#full'))){if(!r&&!UI.busy()&&now()-pt.focus>1500){pt.focus=now();RR.world?.focus?.(pt.at)}go(hand,false);go(ring,false);return}
 const x=r.left+r.width*.5,y=r.top+r.height*(String(pt.at).startsWith('tap')?.45:.74);
 const hb=$('hud')?.getBoundingClientRect().bottom||60,nb=$('goal')?.getBoundingClientRect(),low=nb&&nb.height?nb.top:innerHeight-150,inHud=t.closest?.('#hud,#side,#goal,#nav');
 // Scrolled behind the bars: bring it into view first, never point at whatever lies on top of it.
 if(!inHud&&!inTop&&(y<hb+6||y>low-4)){if(now()-pt.focus>1500){pt.focus=now();pt.until+=700;RR.world?.focus?.(pt.at)}go(hand,false);go(ring,false);return}
 const flip=x>innerWidth-58,up=y>innerHeight-64;    // near an edge the hand comes from the other side
 hand.style.transform=`translate(${x}px,${y}px) scale(${flip?-1:1},${up?-1:1})`;ring.style.transform=`translate(${x}px,${y}px)`;
 go(hand,true);go(ring,true)}
// Pressing the thing we point at is the whole lesson, so the hand leaves at once.
document.addEventListener('pointerdown',e=>{if(!pt)return;const r=rectOf(resolve(pt.at));if(r&&e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8&&!pt.stay)pt=null},true);

/* ---------- the guide: what should a new player do right now? ---------- */
// Returns an anchor, or null when waiting is fine. Never points at something the player cannot afford.
function want(){
 const g=RR.goal();if(!g)return null;if(RR.goalReady())return'goal';
 const [k,v]=g.at.split(':'),i=+v||0,f=S.floors[i];
 const work=S.floors.findIndex(x=>!x.hired),tap=work>=0?'tap:'+work:null;
 if(S.stats.taps<9&&S.goal===0)return'tap:0';
 // Past the basics, a helper you can afford or a waiting crowd beats the goal of the moment.
 if(S.goal>=9){if(work>=0&&S.cash>=FLOORS[work].hire)return'hire:'+work;if(S.hype>=1)return'drop'}
 if(k==='design')return'goal';                    // the goal bar opens the right floor, the Style button does not
 if(k==='floor')return S.cash>=upCost(i)?'floor:'+i:f&&!f.hired?'tap:'+i:tap;
 if(k==='hire')return S.cash>=FLOORS[i].hire?'hire:'+i:tap||cheap();
 if(k==='unlock'){const n=nextFloor();return n!=null&&S.cash>=FLOORS[n].unlock?'unlock':tap||(n!=null&&(FLOORS[n].unlock-S.cash)/income()>60?spend():null)}   // close to the price: just save
 if(k==='shop')return S.cash>=shopCost()?'shop':tap;
 if(k==='floor'&&!f)return tap;
 if(k==='drop')return S.hype>=1?'drop':tap||spend();
 return g.at}
// While saving up, the best thing to do is a cheap upgrade.
function cheap(){const i=S.floors.map((f,j)=>[upCost(j),j]).sort((a,b)=>a[0]-b[0])[0];return i&&S.cash>=i[0]&&(nextStep(S.floors[i[1]].lv)||99)-S.floors[i[1]].lv<=3?'floor:'+i[1]:null}
// Waiting for the crowd: there is always something worth buying. A shop that is too slow comes first.
const slow=()=>autoInc()>shopCap()*1.02;
function spend(){if(slow()&&S.cash>=shopCost())return'shop';const i=S.floors.map((f,j)=>[upCost(j),j]).sort((a,b)=>a[0]-b[0])[0];return i&&S.cash>=i[0]?'floor:'+i[1]:'tap:'+(S.floors.length-1)}
const GUIDED=GOALS.length;let step='',since=0,shown=0,tapped=0,active=0;
RR.on('tap',()=>{tapped=active=now()});
['upgrade','upgradeShop','hire','unlock','assign','packs','goalClaim','dropDone','design','layer'].forEach(e=>RR.on(e,()=>{active=now()}));
function guide(){
 // The first crowd gathers as soon as the second floor stands, so the first drop comes early.
 if(S.started&&!S.drops&&S.floors.length>1&&S.hype<.98&&!UI.busy())S.hype=Math.min(.98,S.hype+.02);
 if(!S.started||UI.busy()||S.goal>=GUIDED){if(pt?.auto)pt=null;return}
 const w=want();
 if(w!==step){step=w;since=now();shown=0;if(pt?.auto)pt=null}
 if(!w||pt)return;
 if(w.startsWith('tap')){ // the machine: hold their hand for the first tee, later only when they stop tapping
  const first=S.stats.taps<3;if(!first&&now()-Math.max(tapped,since)<(S.goal<2?2200:5000))return;
  RR.point(w,{secs:5,auto:1,alt:'floor:'+w.split(':')[1]});if(first)pt.stay=1;return}
 // Something to press: show it at once, then again whenever six seconds pass without it.
 if(now()-since>300&&now()-shown>(shown?S.goal<9?6000:8000:0)){shown=now();RR.point(w,{secs:4,auto:1})}}
setInterval(guide,250);

/* ---------- beats: short lines about what just happened ---------- */
const live=()=>S.started&&!demo;
const cityKey=k=>'c'+S.city+k;
RR.on('piece',()=>live()&&S.stats.taps<8&&said('piece')&&RR.say('nana','First tee! It rides the lift down to the shop.',{secs:3,ttl:3,now:1}));
RR.on('sale',()=>{if(!live())return;if(S.goal<3&&said('sale'))RR.say('nana','A real customer! Spend it: tap the green button.',{mood:'love',secs:4,ttl:5,now:1})});
RR.on('hire',({i})=>{if(!live())return;if(said('hire'))RR.say('toby','I sew, you boss. This floor runs without you now!',{name:'Your first helper',face:personHead(randomLook(7)),now:1,ttl:8});
 else if(i===1&&said('hire2'))RR.say('nana','Now both floors sew alone. You run the live drops.',{now:1})});
RR.on('unlock',({i})=>{if(!live()||!i)return;const f=FLOOR_SAY[i],n=S.floors.length,b=BOSS[city().boss];
 if(f&&said('fl'+i))RR.say(f[0],f[1],{mood:f[0]==='grub'||f[0]==='dex'?'meh':'happy',ttl:25});
 const fill=t=>t.replace('{n}',city().need).replace('{h}',n);
 if(n===Math.ceil(city().need/2)&&said(cityKey('half')))RR.say(city().boss,fill(b.half),{mood:'sweat',ttl:30});
 if(n===city().need&&said(cityKey('full')))RR.say(city().boss,fill(b.full),{mood:'mad',ttl:40})});
RR.on('upgrade',e=>{if(!live()||!e.step)return;const l=LEVEL_SAY[e.step];if(l&&said('lv'+e.step))RR.say(...l,{mood:'love'})});
RR.on('hypeFull',()=>live()&&S.drops<1&&said('hype')&&RR.say('nana','A crowd is waiting outside! Start your live drop.',{mood:'love',secs:5,now:1}));
RR.on('dropDone',r=>{if(!live())return;if(r.boss){r.win?FLOW.add(bossWon,1):RR.say(city().boss,BOSS[city().boss].lose,{mood:'love',ttl:60});return}
 if(S.drops===1&&said('drop1'))RR.say('nana','You sold it like a pro! Now open your crew pack.',{mood:'love',ttl:40,first:1,when:()=>!S.stats.packs})});
RR.on('assign',({where})=>live()&&where!=null&&said('charge')&&RR.say('toby','A boss for the floor! Bosses multiply its money.',{mood:'love'}));
RR.on('trend',t=>{if(!live())return;SFX.play('trend');const w=s=>s.replace('{c}',t.col.toLowerCase()).replace('{i}',ICON_WORD[t.icon]||t.icon);
 if(said('trend'))RR.say('mika',w('Trend alert! Everybody wants {c} with a {i}. Match it: more money!'),{mood:'love',secs:6,ttl:30});
 else{const l=TREND_SAY[Math.floor(Math.random()*TREND_SAY.length)];RR.say(l[0],w(l[1]),{ttl:30})}});
RR.on('goalClaim',()=>{if(live()&&bossReady()&&said(cityKey('ready')))RR.say('nana',`You are as tall as ${BOSS[city().boss].who}. Time to battle!`,{ttl:40})});
let chatAt=now()+120000;
setInterval(()=>{if(!live()||document.hidden)return;
 const g=GOALS[S.goal];if(!S.trend&&(S.goal>=GOALS.length||g&&g.at.startsWith('design')))RR.newTrend();
 if(S.goal>4&&slow()&&S.cash>=shopCost()&&said(cityKey('shop')))RR.say('nana','Too many clothes, too slow a shop! Upgrade the shop.',{mood:'sweat',ttl:30});
 for(const[n,id,t]of RICH)if(S.earned>=n&&said('$'+n)){RR.say(id,t);break}
 if(S.city&&bossReady()&&said(cityKey('ready')))RR.say('nana',`You are as tall as ${BOSS[city().boss].who}. Time to battle!`,{ttl:40});
 if(S.goal>=GUIDED&&now()>chatAt&&!cur&&!q.length&&!UI.busy()&&now()-active>4000){chatAt=now()+150000+Math.random()*120000;
  const last=S.flags.chat||'',l=CHAT.filter(c=>crewLv(c[0])&&c[1]!==last);if(l.length){const c=l[Math.floor(Math.random()*l.length)];S.flags.chat=c[1];RR.say(c[0],c[1],{ttl:6})}}
},1500);

/* ---------- full-screen moments of the story ---------- */
// Own layer, so it never fights with the drop for #full.
function stage(cls,html){const w=el('div','stFull '+cls,html);$('app').appendChild(w);const had=document.body.dataset.full;if(!had)document.body.dataset.full='story';
 w.end=()=>{if(w._e)return;w._e=1;w.classList.add('bye');setTimeout(()=>w.remove(),calmMode()?0:200);if(!had&&document.body.dataset.full==='story')delete document.body.dataset.full;setTimeout(FLOW.next,250)};return w}
// Runs for ms, or until a tap (not in the first moment, so a double tap does not skip it by accident).
const orTap=(w,ms,min=350)=>new Promise(ok=>{const t0=performance.now(),d=setTimeout(done,ms);function done(){clearTimeout(d);w.removeEventListener('pointerdown',f);ok()}function f(){if(performance.now()-t0>min)done()}w.addEventListener('pointerdown',f)});

/* ---------- title: a living picture of what you will build ---------- */
const spark=(x,y,s)=>`<path d="M0 -10Q1.500 -1.500 10 0Q1.500 1.500 0 10Q-1.500 1.500 -10 0Q-1.500 -1.500 0 -10Z" transform="translate(${x} ${y}) scale(${s/10})" fill="#fff6dc" stroke="${INK}" stroke-width="2"/>`;
function wordmark(){
 const word=(t,x,y,size,color)=>`<g transform="translate(${x} ${y}) skewX(-9)" font-family="Lilita, sans-serif" font-size="${size}" letter-spacing="-3" text-anchor="middle" stroke-linejoin="round" paint-order="stroke"><text stroke="${INK}" stroke-width="22" fill="${INK}" y="10">${t}</text><text stroke="${INK}" stroke-width="19" fill="#ce5037" y="4">${t}</text><text fill="${color}">${t}</text></g>`;
 return`<svg role="img" aria-label="Rags to Racks" viewBox="0 0 410 231" class="wordmark"><g transform="rotate(-6 205 115)"><path d="M319 101L367 36L360 74L398 67L344 133L355 99Z M68 91L28 50L36 87L8 84L58 133L45 101Z" fill="#ffbc38" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${word('RAGS',200,100,112,'#fff6dc')}${word('RACKS',210,191,108,'#ffca3b')}<g transform="rotate(-12 70 114)"><path d="M49 80H105L95 128H39Z" fill="#f86449" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><text x="72" y="115" text-anchor="middle" fill="#fff6dc" font-family="Lilita" font-size="34">TO</text></g>${spark(78,43,20)}${spark(346,176,21)}${spark(371,150,10)}${spark(42,154,12)}</g></svg>`}
let demo=false;
// Behind the title runs a finished tower: the promise of the game. It is thrown away on the first tap.
function demoState(){const s=fresh();s.brand='RAGS';s.goal=99;s.drops=3;s.fans=900;s.cash=0;const cols=['#c8262c','#f2c230','#46c5bd','#6d4bb0','#e2631f','#2747a8'];
 for(let i=0;i<6;i++){const d=newDraft(FLOORS[i].g);d.color=cols[i];if(d.logo){d.logo.text='RAGS';d.logo.icon=TREND_IC[i]}s.designs[FLOORS[i].g]=d;s.floors.push({...newFloor(d),lv:[42,34,22,20,12,10][i],hired:true})}
 s.logo=s.designs.tee.logo;['nana','toby','gerald','yeti','chef','ninja','dj'].forEach((id,k)=>{s.crew[id]={lv:2,n:0};if(s.floors[k])s.floors[k].boss=id;else s.shop.boss=id});s.shop.lv=30;return s}
function title(){return new Promise(ok=>{
 const real=S;S=demoState();demo=true;document.body.classList.add('titleOn','preGame');
 const w=stage('titleS',`<div class="tLogo">${wordmark()}<p>Build it taller than his.</p></div><div class="tGo"><b>Tap to start</b></div>`);
 RR.emit('city',{demo:1});
 let last=0,run=true,t0=0,leg=-1;const spots=['shop','floor:2','floor:5','floor:3'];
 (function f(t){if(!run)return;const dt=Math.min(.1,(t-last)/1000||0);last=t;t0=t0||t;
  try{RR.step(dt);const k=Math.floor((t-t0)/4200)%4;if(k!==leg){leg=k;if(k||t-t0>4200)RR.world?.focus?.(spots[k])}RR.world?.frame?.(dt,t)}catch(e){console.error('title',e);run=false}
  requestAnimationFrame(f)})(0);
 const done=()=>{if(!run)return;run=false;removeEventListener('keydown',done);SFX.unlock();S=real;demo=false;document.body.classList.remove('titleOn');RR.emit('city',{demo:0});ok(w)};
 w.addEventListener('pointerup',done,{once:true});addEventListener('keydown',done)})}

/* ---------- the comic beat, four seconds ---------- */
const CAR=`<svg viewBox="0 0 320 150" class="cCar"><g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M18 108Q8 70 44 64L96 58 118 26Q122 20 130 20H150L138 60H250Q300 64 306 92V112H18Z" fill="#f95348"/><path d="M18 92H306" stroke="#b52d33" stroke-width="5"/><path d="M286 74h16v14h-18Z" fill="#ffe27a"/><path d="M150 82h26" stroke-width="5"/><circle cx="78" cy="114" r="27" fill="#3a2a48"/><circle cx="78" cy="114" r="11" fill="#fff3da"/><circle cx="244" cy="114" r="27" fill="#3a2a48"/><circle cx="244" cy="114" r="11" fill="#fff3da"/></g><text x="196" y="103" font-family="Lilita" font-size="22" fill="#fff3da" text-anchor="middle" stroke="${INK}" stroke-width="5" paint-order="stroke">VANTA</text></svg>`;
const KEYS=`<svg viewBox="0 0 90 60" class="cKeys"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><circle cx="24" cy="26" r="17" fill="none" stroke-width="13"/><circle cx="24" cy="26" r="17" fill="none" stroke="#ffc531" stroke-width="5"/><path d="M38 28L80 18l3 9-8 3 2 7-8 2-3-6-24 6Z" fill="#ffc531"/><path d="M34 36L62 52l-5 7-22-10Z" fill="#dfe6f2"/></g></svg>`;
function comic(sketch){
 const paper=`<div class="cSketch"><i>MY<br>DESIGN</i>${sketch||''}</div>`;
 const w=stage('comicS',`<div class="cP p1"><div class="cNight"></div><div class="cRide"><div class="cDex">${personSVG('dex',{mood:'love'})}</div>${paper}${CAR}</div><p class="cSay s1">Your design? MY design now!</p><h3>Dex stole your design.</h3></div>
 <div class="cP p2"><div class="cDoor"></div><div class="cGrub">${personSVG('grub',{mood:'meh'})}</div>${KEYS}<p class="cSay s2">Here, kid. Nobody lasts past floor 5!</p><h3>You got one broken room.</h3></div>`);
 SFX.play('whoosh');setTimeout(()=>!w._e&&SFX.play('honk'),350);setTimeout(()=>!w._e&&SFX.play('coin'),1750);
 return orTap(w,4000).then(()=>w.end())}

/* ---------- start ---------- */
const defaultTee=()=>{const d=newDraft('tee');d.color='#c8262c';return d};
RR.startGame=async how=>{
 const w=await title();SFX.beat.start('home');SFX.beat.level(0);
 if(how==='v2'){w.end();await wait(220);await greetV2();if(S.designs.tee)return enter(S.designs.tee)}
 else{const c=comic();w.end();await c}
 const go=d=>enter(d||S.designs.tee||defaultTee());
 if(!RR.openDesign)return go();
 let ok=false;const once=d=>{if(!ok){ok=true;go(d)}};
 // The studio waits for a free screen like everyone else, so give the comic a beat to leave.
 await wait(60);try{RR.openDesign(0,{first:true,done:once})}catch(e){console.error('design',e);once()}};
function greetV2(){return new Promise(ok=>{const n=Object.keys(S.designs).length;let m;
 RR.act.stV2=()=>{UI.close(m);ok()};
 m=UI.modal({id:'hello',cls:'stHello',onClose:ok,html:`<div class="stFace">${personHead('nana',{mood:'love'})}</div><h2>${esc(brand())} is moving!</h2><p>The game is new. You now build a <b>tower</b>: one floor for every piece you design.</p><ul class="stList"><li>${icon('shirt')}<span>${n?`Your brand and ${n} ${n>1?'designs':'design'} came along`:'Your brand came along'}</span></li><li>${icon('gem')}<span>200 gems for the old days</span></li><li>${icon('pack')}<span>2 crew packs, on us</span></li></ul><button class="btn big wide" data-act="stV2">Show me the tower</button>`})})}
function enter(d){
 if(!S.brand)S.brand=(d.logo?.text||'').trim()||'NIGHT SHIFT';if(!S.logo)S.logo=d.logo||null;
 S.designs.tee=d;S.floors=[newFloor(d)];if(!S.hero.top)S.hero.top=d;S.started=true;S.born=S.born||now();document.body.classList.remove('preGame');
 active=now()-9000;chatAt=now()+240000;RR.emit('city',{first:1});RR.world?.focus?.('floor:0');RR.save(true);
 SFX.play('floor');RR.say('nana','One broken room. One great design. Tap the machine!',{mood:'love',secs:5})}
RR.resume=o=>{ // back in the app
 if(o)FLOW.add(()=>RR.showOffline?RR.showOffline(o):(RR.earn(o.cash,'offline'),UI.toast(`Your crew earned ${money(o.cash)}`,'cash')));
 if(S.goal>=9&&RR.dailyReady())FLOW.add(()=>RR.dailyReady()&&RR.openDaily?.());
 // Closed the app between the win and the next step: carry on there.
 if(S.won&&S.city<CITIES.length-1&&o)FLOW.add(()=>RR.openCity())};

/* ---------- versus screen ---------- */
const heroPic=mood=>{try{const h=window.heroSVG||(typeof heroSVG==='function'&&heroSVG);if(h)return h({...S.hero,mood,pose:'cheer'})}catch(e){}return personSVG({w:80,b:74,shape:'oval',skin:S.hero.skin,hair:'curls',hc:S.hero.hc,nose:'round',top:'tee',c:S.hero.top?.color||'#c8262c'},{mood})};
RR.bossIntro=async()=>{const c=city(),b=BOSS[c.boss];
 const w=stage('vsS',`<div class="vA"><div class="vPic">${heroPic('happy')}</div><h2>${esc(brand())}</h2></div><div class="vB" style="--b:${b.col}"><div class="vPic">${personSVG(c.boss,{mood:'mad'})}</div><h2>${esc(b.who)}</h2></div><div class="vVS">VS</div><p class="cSay">${esc(b.vs)}</p><small>Sell more than ${esc(b.who)} to win!</small>`);
 SFX.play('versus');SFX.buzz([20,60,40]);await orTap(w,3000,500);w.end()};

/* ---------- the city map ---------- */
const NODE={brick:['#d9745a','M10 40V20h28v20ZM14 25h6M24 25h6M17 31h6M27 31h6M14 36h6M24 36h6'],neon:['#7a5cff','M9 40V14h11v26M22 40V22h8v18M32 40V9h8v31'],palm:['#46c5bd','M24 40Q22 28 25 18M25 18Q14 12 9 20M25 18Q34 9 41 18M25 18Q22 8 12 9M25 18Q31 7 38 9'],royal:['#ff8aa0','M8 40V22L24 9l16 13v18ZM20 40V29h8v11'],mega:['#ffc531','M7 40V24l11-7v7l11-7v7l12-7v23ZM13 33h4M23 33h4M33 33h4']};
const cityIcon=(c,k)=>`<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="${k==='lock'?'#b9aab9':NODE[c.id][0]}" stroke="${INK}" stroke-width="3"/><path d="${NODE[c.id][1]}" fill="${k==='lock'?'#d8ccd4':'#fff3da'}" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round" transform="translate(4.800 3.600) scale(.8)"/></svg>`;
const SKY={dusk:['#ffb36b','#ff7f7a'],night:['#4b2f86','#c0479d'],beach:['#7fdcef','#ffe3a6'],royal:['#f7b9c8','#ffe6c9'],future:['#3a2f7a','#46c5bd']};
function towers(){const c=city(),need=c.need,n=S.floors.length,H=150,fh=Math.min(15,(H-34)/need),y0=H-8,b=BOSS[c.boss],sk=SKY[c.sky]||SKY.dusk;
 const tower=(x,cnt,col,f)=>{let s='';for(let i=0;i<cnt;i++){const y=y0-(i+1)*fh;s+=`<rect x="${x}" y="${y}" width="78" height="${fh}" fill="${col(i)}"/>`;for(let k=0;k<5;k++)s+=`<rect x="${x+7+k*14}" y="${y+fh*.28}" width="8" height="${fh*.46}" rx="1" fill="${f(i,k)}" stroke-width="1.500"/>`}return s};
 const mine=n*fh,his=need*fh,ghost=n<need?`<rect x="48" y="${y0-his}" width="78" height="${his-mine}" fill="#ffffff40" stroke-dasharray="5 5" stroke="#fff" stroke-width="2.500"/>`:'';
 const top=Math.max(2,y0-his-32);
 return`<svg viewBox="0 0 330 ${H}" class="twS"><defs><linearGradient id="twG" x2="0" y2="1"><stop stop-color="${sk[0]}"/><stop offset="1" stop-color="${sk[1]}"/></linearGradient></defs><rect width="330" height="${H}" fill="url(#twG)"/><path d="M0 ${H}V96h22V78h26v22h30V70h20v28h34V84h26v18h30V74h22v24h36V82h28v20h32V90h24v${H-90}Z" fill="${INK}" opacity=".18"/>
 <g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${ghost}${tower(48,n,i=>S.floors[i].design?.color||'#c8262c',i=>S.floors[i].hired?'#ffe27a':'#5d4a6b')}${tower(204,need,i=>i%2?shade(b.col,.18):shade(b.col,.05),(i,k)=>(i+k)%3?'#ffd97a':'#4a3a5e')}
 <path d="M0 ${y0}H330V${H+4}H0Z" fill="#4a3a5e"/></g>
 <svg x="${70}" y="${Math.max(2,y0-mine-33)}" width="34" height="34" viewBox="0 0 48 48">${ICON.shirt.replace('#f95348',S.floors[0]?.design?.color||'#f95348')}</svg><svg x="224" y="${top-4}" width="38" height="38">${personHead(c.boss,{mood:S.won?'sweat':n>=need?'mad':n>=need/2?'sweat':'happy'})}</svg></svg>`}
function cityHTML(){const c=city(),b=BOSS[c.boss],n=S.floors.length,h=S.floors.filter(f=>f.hired).length,last=S.city>=CITIES.length-1,nx=CITIES[S.city+1];
 const row=(ok,t,v)=>`<li class="${ok?'ok':''}">${ok?icon('check'):'<i class="todo"></i>'}<span>${t}</span><b>${v}</b></li>`;
 const act=S.won?(last?`<p class="stBig">You own every street in the world!</p><p>World Tour is coming next. Until then, keep growing your tower.</p><button class="btn big wide" data-act="stMapClose">Keep building</button>`
   :`<p class="stBig">You beat ${esc(b.who)}!</p><p>Next stop: <b>${nx.n}</b>. You keep your crew and earn x${RR.fameGain()} forever.</p><button class="btn green big wide pulse" data-act="stMove">Moving day!</button>`)
  :`<ul class="stDo">${row(n>=c.need,`Build ${c.need} floors`,Math.min(n,c.need)+'/'+c.need)}${row(n>0&&h>=n&&n>=c.need,'A helper on every floor',h+'/'+c.need)}${row(false,`Win the drop battle`,'')}</ul>${bossReady()?S.hype>=1?`<button class="btn red big wide pulse" data-act="stBattle">Battle ${esc(b.who)}</button>`:`<p>${esc(b.who)} said yes! Fill the hype meter to start.</p><button class="btn big wide" data-act="stHype">Hype ${Math.floor(S.hype*100)}%</button>`:`<button class="btn big wide" data-act="stGo">Keep building</button>`}`;
 const strip=CITIES.map((x,i)=>{const k=i<S.city||i===S.city&&S.won?'done':i===S.city?'now':'lock',bo=BOSS[x.boss];
  return`<div class="cN ${k}"><div class="cIc">${cityIcon(x,k)}${k==='done'?icon('check','ck'):k==='lock'?icon('lock','ck'):''}</div><b>${x.n}</b><span>${k==='done'?esc(bo.who)+' joined':k==='now'?'You are here':x.need+' floors'}</span></div>`}).join('<i class="road"></i>');
 return`<div class="twW">${towers()}<div class="twT"><span>${esc(brand())}<b>${n} ${n===1?'floor':'floors'}</b></span><span>${esc(b.who)}<b>${c.need} floors</b></span></div></div><div class="stAct">${act}</div><h3 class="stH">Your road to the top</h3><div class="cMap">${strip}</div>`}
RR.openCity=()=>{const w=UI.sheet('cityMap',city().n,cityHTML());const m=w.querySelector('.cMap'),n=m.children[Math.max(0,S.city*2)];m.scrollLeft=n?n.offsetLeft-m.offsetLeft-m.clientWidth/2+n.offsetWidth/2:0};
RR.act.stMapClose=()=>UI.closeSheet();
RR.act.stGo=()=>{UI.closeSheet();const g=RR.goal();setTimeout(()=>RR.point(g.at.startsWith('city')||g.at==='boss'?'unlock':g.at),260)};
RR.act.stHype=()=>{UI.closeSheet();setTimeout(()=>RR.point('drop'),260)};
RR.act.stBattle=()=>{UI.closeSheet();setTimeout(()=>RR.openDrop?.({boss:true}),200)};   // the drop opens with the versus screen
// Each step opens the next in the same moment, so no waiting offer can slip in between.
RR.act.stMove=()=>{UI.closeSheet();movingDay()};

/* ---------- beating a rival and moving on ---------- */
function bossWon(){const c=city(),b=BOSS[c.boss];SFX.play('win');UI.confetti(70);
 UI.modal({id:'bossWon',cls:'stWin',html:`<div class="stRay"></div><div class="stBoss">${personSVG(c.boss,{mood:'sweat'})}</div><h2>You beat ${esc(b.who)}!</h2><p class="cSay">${esc(b.win)}</p><div class="stGot"><span>${personHead(c.boss,{mood:'love'})}<b>Joins your crew</b></span><span>${icon('gem')}<b>+50 gems</b></span></div><button class="btn green big wide" data-act="stNext">What is next?</button>`})}
RR.act.stNext=(v,e)=>{UI.close(e.closest('.modal'));RR.openCity()};
function movingDay(){const nx=CITIES[S.city+1],n=Object.keys(S.crew).length;if(!nx||!S.won)return;const d=Object.keys(S.designs).length,nb=BOSS[nx.boss];
 UI.modal({id:'moving',cls:'stMoveM',html:`<h2>Next: ${nx.n}!</h2><p>${esc(nb.who)} has a tower of ${nx.need} floors there. You can beat it.</p>
 <div class="stFame"><b>x${RR.fameGain()}</b><span>on everything you sell.<br>Forever.</span></div>
 <h3 class="stH">On the truck with you</h3><ul class="stKeep"><li>${icon('crew')}<b>${n}</b> crew</li><li>${icon('shirt')}<b>${d}</b> ${d===1?'design':'designs'}</li><li>${icon('gem')}<b>${short(S.gems)}</b> gems</li><li>${icon('fan')}<b>${short(S.fans)}</b> fans</li></ul>
 <p class="stNote">This tower stays here as your trophy. In ${nx.n} you start with one room and no cash, and you climb much faster. ${icon('pack')} 2 crew packs on arrival!</p>
 <button class="btn green big wide" data-act="stDrive">Let's go!</button><button class="stLater" data-act="uiClose">Not yet</button>`})}
RR.act.stDrive=(v,e)=>{UI.close(e.closest('.modal'));drive()};
async function drive(){const from=city(),to=CITIES[S.city+1];if(!S.won||!to)return;
 const ids=Object.keys(S.crew).filter(k=>LOOKS[k]).sort((a,b)=>bossMult(b)-bossMult(a)).slice(0,5),sk=SKY[to.sky]||SKY.dusk;
 const TRUCK=`<svg viewBox="0 0 330 170" class="tTruck"><g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M10 62H214V136H10Z" fill="#ffc531"/><path d="M10 116H214" stroke="#d98a14"/><path d="M214 74H270L306 104V136H214Z" fill="#f95348"/><path d="M230 84H264L284 104H230Z" fill="#b8f3ff"/><path d="M300 116h10v10h-10Z" fill="#ffe27a"/><circle cx="60" cy="138" r="22" fill="#3a2a48"/><circle cx="60" cy="138" r="9" fill="#fff3da"/><circle cx="160" cy="138" r="22" fill="#3a2a48"/><circle cx="160" cy="138" r="9" fill="#fff3da"/><circle cx="266" cy="138" r="22" fill="#3a2a48"/><circle cx="266" cy="138" r="9" fill="#fff3da"/></g><text x="112" y="104" text-anchor="middle" font-family="Lilita" font-size="${Math.min(34,230/Math.max(5,brand().length)*1.5)}" fill="#fff6dc" stroke="${INK}" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${esc(brand())}</text></svg>`;
 const w=stage('driveS',`<div class="dSky" style="background:linear-gradient(${sk[0]},${sk[1]})"></div><div class="dCity"></div><div class="dCity near"></div><div class="dRoad"></div><div class="dSign"><small>Welcome to</small>${esc(to.n)}</div><div class="dTruck"><div class="dCrew">${ids.map((k,i)=>`<i style="--i:${i}">${personHead(k,{mood:'love'})}</i>`).join('')}</div>${TRUCK}</div><div class="dFame"><b>x${RR.fameGain()}</b> forever</div>`);
 SFX.play('engine');setTimeout(()=>!w._e&&SFX.play('honk'),900);setTimeout(()=>!w._e&&(SFX.play('soldout'),UI.confetti(80)),2500);
 await orTap(w,4400,700);
 const old=S.city;q=[];try{RR.moveCity()}catch(e){console.error('move',e)}w.end();
 if(S.city===old)return;const c=city(),b=BOSS[c.boss];RR.world?.focus?.('floor:0');SFX.beat.start('home');
 if(said(cityKey('in')))RR.say(c.boss,b.arrive,{mood:'happy',ttl:40});RR.say('nana',`One room again, but we sell for x${short(S.fame)} now. Up we go!`,{mood:'love',ttl:40})}
})();
