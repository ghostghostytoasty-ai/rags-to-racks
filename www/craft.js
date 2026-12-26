// SEW: trace the seam with a finger, then stamp the logo. One run makes the whole batch.
let playing=false;                       // true while a full-screen moment owns the phone
const playEl=()=>document.getElementById('play');
let uiAt=0;                              // a quick second tap must not hit the next screen
const lockHome=on=>{$('stage').inert=$('ready').inert=on||sheetOpen;$('tabs').inert=on};
function openPlay(cls,html){playing=true;const p=playEl();if(p.className.split(' ')[1]!==cls.split(' ')[0])uiAt=performance.now();
  if(!p.contains(document.activeElement))document.activeElement?.blur?.();lockHome(true);p.className='on '+cls;p.animate?.([{opacity:.2},{opacity:1}],{duration:calmMode()?1:200,easing:'ease-out'});p.innerHTML=html;document.body.classList.add('playing');return p}
function closePlay(){playing=false;uiAt=performance.now();lockHome(false);const p=playEl();p.className='';p.innerHTML='';document.body.classList.remove('playing');sceneDirty=true;scene();render();hud()}
const stockOf=id=>(S.inv[id]||0)+S.done.filter(x=>x===id).length;
const stockAll=()=>stored()+S.done.length;
const roomLeft=()=>Math.max(0,storageCap()+tableCap()-stockAll());
const matCost=d=>unitCost(d)*(1-.1*perk('cloth'));
// How many pieces one hands-on session makes. Machines, helpers and rooms all raise it.
const batchPower=d=>Math.max(3,Math.floor(150*workers()*speed()/unitTime(d)));

const SEAMS={
 tee:'M112 92 L64 162 L104 186 L116 160 L114 358 Q200 378 286 358 L284 160 L296 186 L336 162 L288 92',
 long:'M116 92 L72 326 L108 336 L124 180 L120 362 Q200 380 280 362 L276 180 L292 336 L328 326 L284 92',
 pants:'M130 46 L108 414 L172 420 L200 186 L228 420 L292 414 L270 46',
 shorts:'M130 60 L104 300 L178 308 L200 190 L222 308 L296 300 L270 60',
 beanie:'M108 340 Q92 118 200 106 Q308 118 292 340 Q200 372 108 340',
 cap:'M108 282 Q108 140 200 126 Q292 140 292 282 Q200 236 108 282'
};
const seamOf=d=>SEAMS[d.garment]||(G[d.garment].k==='pants'?SEAMS.pants:SEAMS.long);
let sewMix=[],sewQty=0;

function sewPlan(){
  const ds=sewMix.map(designById).filter(Boolean);if(!ds.length)return {ds,max:0,n:0,cost:0};
  const avg=ds.reduce((t,d)=>t+matCost(d),0)/ds.length, power=Math.min(...ds.map(batchPower));
  const max=Math.max(0,Math.min(power,roomLeft(),Math.floor(S.cash/avg+1e-6)));
  const n=clamp(sewQty||max,0,max);
  return {ds,max,n,power,cost:avg*n};
}
function openSew(id){
  if(D&&!D.over)return;
  if(!S.designs.length)return go('design');
  closeSheet();
  if(id)sewMix=[id];
  sewMix=sewMix.filter(designById);
  if(!sewMix.length)sewMix=[S.designs.at(-1).id];
  sewQty=0;
  if(!roomLeft())return fullPop();
  drawSewPick();
}
function fullPop(){
  const x=STORE[0],can=(S.storage.box||0)<x.max[S.loc];
  popup(`<button class="px" data-close aria-label="Close">${UI_IC.x}</button><h2>No room left</h2><p>Your ${S.loc?'storage':'bed'} is full of clothes. Sell some at a drop${can?', or get a box':''}.</p>
   <button class="btn go big" data-a="openDrop">Open the drop</button>${can?`<button class="btn teal big" data-a="buyBoxSew">Buy a box · ${money(x.p)}</button>`:''}`);
}
function drawSewPick(){
  const pl=sewPlan(),at=playEl().querySelector('.sewGrid')?.scrollTop||0;
  openPlay('sewPick',`<div class="pTop"><button class="pX" data-p="close" aria-label="Back">${UI_IC.x}</button><h2>Sew what?</h2><span class="purse">${symbol('cash')}${money(S.cash)}</span></div>
   <div class="sewGrid ${S.designs.length<2?'solo':''}">${S.designs.slice().reverse().map(d=>`<button data-p="mix" data-v="${d.id}" aria-pressed="${sewMix.includes(d.id)}">${trendMult(d)>1?'<em>HOT</em>':''}${garmentSVG(d,{lite:true})}<b>${esc(d.name)}</b><small>Sells about ${money(fair(d))} · you have ${stockOf(d.id)}</small></button>`).join('')}
    <button class="newD" data-p="new"><i>${UI_IC.plus}</i><b>New design</b></button></div>
   <div class="pBot">${pl.max?`<div class="qtyRow"><button data-p="less" aria-label="Fewer">−</button><div><b>${pl.n}</b><small>${pl.n===1?'piece':'pieces'}</small></div><button data-p="more" aria-label="More">+</button></div>
    <button class="mega" data-p="sew">Sew ${pl.n} <span>${money(pl.cost)}</span></button><small class="hintS">${S.designs.length>1&&sewMix.length<2?'Tap more pieces to sew a mix':pl.n<pl.power?(roomLeft()<=pl.n?'Limited by storage space':sewQty?'':'Limited by your cash'):S.helpers?`You and ${S.helpers} ${S.helpers>1?'helpers':'helper'}`:'Better machines sew bigger batches'}</small>`
    :`<p>Not enough cash for fabric.</p><button class="mega" data-p="mend">Mend shirts for cash</button>`}</div>`);
  playEl().querySelector('.sewGrid').scrollTop=at;
}
let seam=null;
function startSeam(mode){
  const pl=sewPlan(),d=pl.ds[0]||S.designs[0];if(!d||(mode!=='mend'&&!pl.n))return;
  const first=!S.stats.made;
  openPlay('craft',`<div class="pTop"><button class="pX" data-p="close" aria-label="Back">${UI_IC.x}</button><h2>${mode==='mend'?'Mend it':'Follow the seam'}</h2><span class="ring"><i id="cTime"></i></span></div>
   <div class="mat"><svg id="cSvg" viewBox="0 0 400 440"><g class="ghost">${garmentSVG(d,{x:0,y:0,w:400,h:440,lite:true})}</g>
     <path id="cGuide" d="${seamOf(d)}"/><path id="cDone" d="${seamOf(d)}"/>
     <g id="cNeedle"><circle r="34" class="halo"/><path d="M0 0 L16 -62 Q22 -76 29 -62 L8 -2Z" fill="#fff" stroke="${INK}" stroke-width="4"/><circle r="7" fill="${INK}"/></g></svg>
     <div class="cTip" id="cTip">${first?'Put your finger on the needle and follow the line':'Go!'}</div></div>
   <div class="cBar"><b id="cAcc">100%</b><div><i id="cFill"></i></div></div>`);
  const path=$('cDone'),len=path.getTotalLength(),N=140;
  const pts=Array.from({length:N+1},(_,i)=>{const p=path.getPointAtLength(len*i/N);return[p.x,p.y]});
  path.style.strokeDasharray=len;path.style.strokeDashoffset=len;
  seam={mode,pl,d,pts,len,N,i:0,err:0,hits:0,off:0,t0:0,down:false,last:0,limit:first?16:S.dropN>2?8:10,path};
  placeNeedle();SFX.beat.level(1);
}
function placeNeedle(){const s=seam;const[x,y]=s.pts[s.i];$('cNeedle')?.setAttribute('transform',`translate(${x} ${y})`);s.path.style.strokeDashoffset=s.len*(1-s.i/s.N);const f=$('cFill');if(f)f.style.width=s.i/s.N*100+'%'}
const seamAcc=s=>s.hits?clamp(1.04-(s.err/s.hits)/28-s.off*.03,0,1):1;
function seamMove(e){
  const s=seam;if(!s||!s.down||s.i>=s.N||e.pointerId!==s.pid)return;
  const evs=e.getCoalescedEvents?.()||[];
  for(const ev of evs.length?evs:[e]){
    const p=svgPt($('cSvg'),ev);let best=-1,bd=1e9;
    for(let k=s.i;k<=Math.min(s.N,s.i+9);k++){const q=s.pts[k],m=Math.hypot(p.x-q[0],p.y-q[1]);if(m<bd){bd=m;best=k}}
    const tol=40+9*perk('magnet');
    if(bd<=tol){if(s.lost){s.lost=false}
      if(best>s.i){s.err+=Math.max(0,bd-5-5*perk('magnet'))*(best-s.i);s.hits+=best-s.i;s.i=best;s.last=performance.now();smooth(s,p)}}
    else if(!s.lost){s.lost=true;s.off++;SFX.play('snip');SFX.buzz(30);const tip=$('cTip');tip.textContent='Back to the needle!';tip.classList.add('show')}
    if(s.i>=s.N)break;
  }
  if(!s.lost)$('cTip').classList.remove('show');
  SFX.stitch.speed(.7);placeNeedle();
  const a=$('cAcc');if(a)a.textContent=Math.round(seamAcc(s)*100)+'%';
  if(s.i>=s.N)seamDone();
}
// Every quarter of the seam gets a verdict, so good stitching feels good right away.
function smooth(s,p){const q=Math.floor(s.i/s.N*4);if(q<=(s.q||0)||q>3)return;s.q=q;const a=1.04-((s.err-(s.qe||0))/Math.max(1,s.hits-(s.qh||0)))/28;s.qe=s.err;s.qh=s.hits;
  const t=a>.93?'SMOOTH!':a>.7?'Good':'Wobbly',m=$('cSvg')?.parentNode;if(!m)return;const e=document.createElement('div');e.className='smo '+(a>.93?'a':a>.7?'':'c');e.textContent=t;m.appendChild(e);setTimeout(()=>e.remove(),700);if(a>.93)SFX.play('pop');SFX.buzz(a>.93?10:25)}
function seamDown(e){const s=seam;if(!s||s.i>=s.N||s.down)return;
  if(calmMode()){s.t0=s.t0||performance.now();s.hits+=1;s.i=Math.min(s.N,s.i+Math.ceil(s.N/7));SFX.play('snip');placeNeedle();$('cTip').textContent='Tap to stitch';if(s.i>=s.N)seamDone();return}
  const p=svgPt($('cSvg'),e),q=s.pts[s.i];if(Math.hypot(p.x-q[0],p.y-q[1])>84){const t=$('cTip');t.textContent='Start at the needle';t.classList.add('show');return}
  s.down=true;s.pid=e.pointerId;if(!s.t0){s.t0=performance.now();seamClock()}SFX.stitch.start();$('cTip').classList.remove('show');$('cNeedle').classList.add('go')}
function seamUp(e){const s=seam;if(!s||!s.down||(e&&e.pointerId!==s.pid))return;s.down=false;SFX.stitch.stop();$('cNeedle')?.classList.remove('go')}
function seamClock(){const s=seam;if(!s||s.i>=s.N||!$('cTime'))return;const k=clamp(1-(performance.now()-s.t0)/1000/s.limit,0,1);$('cTime').style.setProperty('--k',k);if(performance.now()-s.last>90)SFX.stitch.speed(.05);requestAnimationFrame(seamClock)}
function seamDone(){
  const s=seam;s.down=false;SFX.stitch.stop();s.time=(performance.now()-s.t0)/1000;
  s.score=clamp(seamAcc(s)-(s.time>s.limit?.12:0)+(s.time<s.limit*.45?.04:0),0,calmMode()?.86:1);
  SFX.play('perfect');SFX.buzz(20);$('cSvg').classList.add('sewn');
  if(s.mode==='mend')return setTimeout(()=>{if(seam!==s)return;const c=Math.round(14+s.score*12+fair(s.d)*.25);S.cash+=c;save(true);seam=null;closePlay();SFX.play('cash',.4);burst($('hCash'),'+'+money(c))},650);
  setTimeout(s.d.logoOn&&!calmMode()?startStamp:()=>{s.press=.8;sewResult()},620);
}
// The ring closes on the logo. Tap when it lands.
function startStamp(){
  const s=seam;if(!s||!$('cSvg'))return;
  playEl().querySelector('.pTop h2').textContent='Stamp the logo';
  const sh=shapeOf(s.d),b=sh.boxes[s.d.place]||sh.boxes[sh.places[0][0]]||{x:140,y:130,w:120,h:120};
  const free=s.d.place==='free'?[s.d.logo.icon!=='none'&&s.d.la,s.d.logo.text&&s.d.lt].filter(Boolean):[],mid=k=>free.reduce((q,o)=>q+o[k],0)/free.length;
  const cx=free.length?mid('x'):b.x+b.w/2,cy=free.length?mid('y'):b.y+b.h/2,R=free.length?60:Math.max(44,Math.min(b.w,b.h)*.62*(s.d.size||1));
  $('cSvg').insertAdjacentHTML('beforeend',`<g id="stampG" transform="translate(${cx} ${cy})"><circle r="${R}" class="tgt"/><circle r="${R}" class="shr" id="shr"/></g>`);
  $('cNeedle').style.display=$('cGuide').style.display='none';
  $('cTip').textContent=S.stats.made?'Tap!':'Tap when the rings meet';$('cTip').classList.add('show');
  s.stamp={t0:performance.now()+250,done:false};
  const T=1050;
  const loop=t=>{if(!seam||!s.stamp||s.stamp.done||!$('shr'))return;const k=((t-s.stamp.t0)%T)/T;s.stamp.k=k<0?0:k;const v=2.5-1.9*s.stamp.k;s.stamp.v=v;$('shr').setAttribute('transform',`scale(${v})`);
    if(t-s.stamp.t0>T*4){doStamp();return}requestAnimationFrame(loop)};requestAnimationFrame(loop);
}
function doStamp(){const s=seam;if(!s?.stamp||s.stamp.done||performance.now()<s.stamp.t0)return;s.stamp.done=true;
  const miss=Math.abs((s.stamp.v||2)-1);s.press=clamp(1.08-miss*1.1,.2,1);
  $('stampG')?.remove();$('cSvg').classList.add('stamped');SFX.play('stamp');SFX.buzz([30,20,50]);playEl().classList.add('shake');
  $('cTip').textContent=s.press>.92?'Dead centre!':s.press>.7?'Nice stamp':'A bit crooked';
  setTimeout(sewResult,650)}
const GRADES=[['S',.9,1.15,'Perfect stitching'],['A',.76,1.08,'Clean work'],['B',.55,1,'It holds together'],['C',0,.93,'Your nana winced']];
const gradeOf=x=>GRADES.find(g=>x>=g[1]);
function sewResult(){
  const s=seam;if(!s)return;const tot=s.score*.75+(s.press??.8)*.25,g=gradeOf(tot),{ds,n}=s.pl;
  if(S.cash+.01<s.pl.cost){seam=null;closePlay();toast('Not enough cash for fabric.');return}
  S.cash-=s.pl.cost;
  const free=g[0]==='S'?Math.max(1,Math.round(n*.2)):g[0]==='A'?Math.round(n*.1):0,total=n+free;
  ds.forEach((d,i)=>{const k=Math.floor(total/ds.length)+(i<total%ds.length?1:0);S.inv[d.id]=(S.inv[d.id]||0)+k});
  S.stats.made+=total;
  const pre=stockAll()-total;S.craft=pre>0&&S.craft?(S.craft*pre+g[2]*total)/(pre+total):g[2];
  const chance=({S:.3,A:.12,B:.04,C:0})[g[0]]+.08*perk('gold');let gold=null;
  if(Math.random()<chance||!S.firstGold){gold=ds[0];S.firstGold=true;S.gold[gold.id]=(S.gold[gold.id]||0)+1}
  S.grades=S.grades||{};S.grades[g[0]]=(S.grades[g[0]]||0)+1;seam=null;save(true);
  SFX.play(g[0]==='S'?'win':g[0]==='C'?'pop':'levelup');
  openPlay('sewDone',`<div class="rays"></div><div class="gradeBig g${g[0]}">${g[0]}</div><h2>${g[3]}</h2>
   <div class="pile">${Array.from({length:Math.min(9,total)},(_,i)=>`<span style="--i:${i};--n:${Math.min(9,total)}">${garmentSVG(ds[i%ds.length],{lite:true})}</span>`).join('')}</div>
   <div class="gains"><b>+${total} ${total===1?'piece':'pieces'}</b>${free?`<b class="good">${free} free</b>`:''}${g[2]!==1?`<b class="${g[2]>1?'good':'bad'}">Buyers pay ${g[2]>1?'+':''}${Math.round((g[2]-1)*100)}%</b>`:''}</div>
   ${gold?`<div class="goldCard"><svg viewBox="0 0 100 100">${sparkle(50,50,46)}</svg><div><b>Golden thread!</b><small>One gold piece. Somebody will pay a crazy price for it.</small></div></div>`:''}
   <div class="pBot"><button class="mega" data-p="openDrop">Open the drop</button>${S.dropN?'<button class="plain" data-p="close">Back to my room</button>':''}</div>`);
  if(gold)setTimeout(()=>SFX.play('rare'),500);
}
