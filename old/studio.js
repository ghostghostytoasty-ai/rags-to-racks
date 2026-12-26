// Hand-inked UI symbols at a common 48-unit size.
const SYMBOLS={
  design:'<path d="M17 6 5 13 2 24 12 28 14 24 12 43 36 43 34 24 36 28 46 24 43 13 31 6Q24 14 17 6Z" fill="#64dad6"/><path d="M17 6Q24 21 31 6 M13 38H35 M6 19l8 4 M42 19l-8 4" fill="none" stroke-width="2"/><path d="M25 16 18 27H23L21 34 31 22H25L29 16Z" fill="#ffe38a" stroke-width="1.6"/>',
  workshop:'<path d="M5 39q19 11 27 -4t11 4" stroke="#ff7959" fill="none"/><g transform="rotate(17 24 24)"><rect x="12" y="7" width="24" height="34" rx="3" fill="#ff7961"/><path d="M14 14l20 4m-20 2 20 4m-20 2 20 4" stroke="#aa383c" stroke-width="2"/><rect x="8" y="4" width="32" height="7" rx="3" fill="#ffdfa0"/><rect x="8" y="35" width="32" height="7" rx="3" fill="#ffdfa0"/></g><path d="M20 31 38 6q7 -7 5 2Z" fill="#fff" stroke-width="2"/>',
  shop:'<path d="M6 17H42V43H6Z" fill="#fff1c5"/><path d="M12 26h10v17H12ZM27 26H36V35H27Z" fill="#66cdcf"/><path d="M8 6H40L46 18Q45 25 35 21Q29 26 24 21Q18 26 13 21Q3 25 2 18Z" fill="#ff7853"/><path d="M15 8 11 19q5 4 9 0l1 -11 M27 8l1 11q4 4 9 0L33 8" fill="#fff0c1" stroke="none"/>',
  storage:'<path d="M4 14 24 4 44 14V35L24 45 4 35Z" fill="#eaa15b"/><path d="M4 14 24 24 44 14 24 4Z" fill="#ffdc88"/><path d="M24 24V45 M4 14V35L24 45" fill="#ffbb64"/><path d="M13 10 32 20V29L38 26V17L19 7Z" fill="#fff2bd" stroke-width="1.8"/><path d="M8 30l10 5" fill="none"/>',
  upgrades:'<path d="M5 24 24 3 43 24 34 23V34H14V23Z" fill="#ba97ff"/><path d="M13 38H35V44H13Z" fill="#ffbd43"/><path d="M16 18l8 -9M20 22v6" stroke="#fff3de" stroke-width="3"/>',
  cash:'<g transform="rotate(-10 24 24)"><rect x="3" y="13" width="42" height="26" rx="3" fill="#2cae73"/><rect x="3" y="8" width="42" height="25" rx="3" fill="#79e188"/><path d="M8 21h4M36 21h4" stroke="#198765"/><circle cx="24" cy="21" r="9" stroke="#198765" fill="#bafa9d" stroke-width="2"/><path d="M27 17h-5q-5 3 1 4t2 4h-5m4 -10v12" fill="none" stroke="#146040" stroke-width="2"/></g>',
  fans:'<path d="M24 42 6 24Q-4 9 10 6Q17 3 24 13Q32 2 40 7Q52 14 40 27Z" fill="#ff6e92"/><path d="M10 17q1 -6 6 -5" fill="none" stroke="#ffd8e6" stroke-width="4"/>',
  day:'<path d="M24 2 30 11 40 8 38 18 47 24 38 30 40 40 30 38 24 47 18 38 7 40 10 30 1 24 10 18 7 8 18 11Z" fill="#ff9c36"/><circle cx="24" cy="24" r="12" fill="#ffe271" stroke-width="2"/>',
  goal:'<path d="M4 12H12V25Q3 24 4 12 M44 12H36V25Q45 24 44 12 M11 6H37Q39 26 27 30V36H35V42H13V36H21V30Q9 26 11 6" fill="#ffc237"/><path d="M24 10L27 16L33 17L28 21L29 26L24 23L19 26L20 21L15 17L21 16Z" fill="#fff9cd" stroke="none"/>',
  dice:'<g transform="rotate(13 24 24)"><rect x="6" y="6" width="36" height="36" rx="8" fill="#fff9d5"/><path d="M16 16h.1 M32 16h.1 M24 24h.1 M16 32h.1 M32 32h.1" stroke-width="6"/></g>',
  bolt:'<path d="M24 3H42L28 19H42L8 46 18 27H6Z" fill="#ffcc45"/>',
  next:'<path d="M7 18H26L24 7 43 24 24 41 26 30H7Z" fill="#fff6ce"/>'
};
const symbol=k=>`<svg viewBox="0 0 48 48" class="symbol" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${SYMBOLS[k]}</g></svg>`;
function wordmark() {
  const word=(t,x,y,size,color)=>`<g transform="translate(${x} ${y}) skewX(-9)" font-family="Lilita, sans-serif" font-size="${size}" letter-spacing="-3" text-anchor="middle" stroke-linejoin="round" paint-order="stroke">
   <text stroke="${INK}" stroke-width="22" fill="${INK}" y="10">${t}</text>
   <text stroke="${INK}" stroke-width="19" fill="#ce5037" y="4">${t}</text>
   <text fill="${color}">${t}</text></g>`;
  return `<svg role="img" aria-label="Rags to Racks" viewBox="0 0 410 231" class="wordmark">
    <g transform="rotate(-6 205 115)">
    <path d="M319 101L367 36L360 74L398 67L344 133L355 99Z M68 91L28 50L36 87L8 84L58 133L45 101Z" fill="#ffbc38" stroke="#24182d" stroke-width="6" stroke-linejoin="round"/>
    ${word('RAGS',200,100,112,'#fff6dc')}${word('RACKS',210,191,108,'#ffca3b')}
    <g transform="rotate(-12 70 114)"><path d="M49 80H105L95 128H39Z" fill="#f86449" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <text x="72" y="115" text-anchor="middle" fill="#fff6dc" font-family="Lilita" font-size="34">TO</text></g>
    ${sparkle(78,43,20)}${sparkle(346,176,21)}${sparkle(371,150,10)}${sparkle(42,154,12)}</g></svg>`;
}
const labels=['Loose Thread','Side Street','After Hours','Offcut','Good Chaos','Local Legend','High Voltage','Fresh Ink','Night Shift','Odd Stitch','Sun Damage','Wild Type'];
function intro(){
  closeSheet();
  openPlay('title',`<div class="titleScreen"><div class="sky">${wordmark()}<div class="portrait">${avatarSVG({lv:0})}</div></div>
    <div class="tBot"><button class="mega" data-p="begin">Play</button><button class="plain" data-p="skip">Skip the story</button></div></div>`);
}
// Old effect names used around the shop, played by sound.js.
function cue(type='tap'){if(!quiet)SFX.play({clean:'whoosh',start:'levelup',miss:'angry',hit:'deal'}[type]||type)}
document.addEventListener('click',e=>{
  if(e.target.closest('button:not(.mess,.stitchBtn,.launchBtn)'))cue();
},true);
function burst(target,txt) {
  if(quiet||!target)return;
  const {left,width,top,height}=target.getBoundingClientRect();
  const pop=document.createElement('div');
  pop.className=target===$('hCash')?'reward cashReward':'reward';
  pop.style.left=clamp(left+width/2,72,innerWidth-72)+'px';
  pop.style.top=Math.max(80,top+height*.35)+'px';
  pop.textContent=txt;
  pop.insertAdjacentHTML('beforeend',Array.from({length:7},(_,i)=>`<i style="--spin:${i*51}deg;--c:${['#f95348','#fff6ca','#67dcd3','#ffbc32'][i%4]}"></i>`).join(''));
  document.body.appendChild(pop);setTimeout(()=>pop.remove(),900);
}
function clean(m){
  if(!m||!S.mess.includes(m.dataset.m))return;
  S.mess=S.mess.filter(x=>x!==m.dataset.m);
  cue(!S.mess.length?'win':'clean');
  const f=S.mess.length===5||Math.random()<.75?rnd(FINDS):null;
  if(f){const c=fxApply({cash:f.cash,fol:f.fol,stock:f.stock,gold:f.gold});toast(f.t)}
  burst(m,'+4% speed');
  m.remove(); _pose=poseKey(); save(true);hud();
}
function tutorial(){
  popup(`<button class="px" data-close aria-label="Close">${UI_IC.x}</button><h2>How it works</h2>
   <ol class="instructions"><li><b>Sew.</b> Trace the seam, then stamp the logo. Neat work makes buyers pay more.</li>
    <li><b>Drop.</b> Give people what they ask for. Hold the piece to raise the price and let go before they walk away.</li>
    <li><b>Read the face.</b> Sweating means the price is nearly too high. That is the best moment to sell.</li>
    <li><b>Sell out</b> for a bonus, and pick a new card every night.</li>
    <li><b>Every 5th day</b> somebody wants a fight. Be ready.</li></ol>
    <button class="btn go big" data-close>Got it</button>`);
}

// Orders are separate from the one-time goal ladder. Each brief only asks for an
// unlocked garment. Credit comes from completed sales, never from listings.
function startOrder(){
  const choice=S.unl.filter(k=>k!==S.order?.garment);
  const garment=rnd(choice.length?choice:S.unl), count=Math.min(5,1+S.loc+S.orders%2);
  S.order={garment,count,made:0,customer:rnd(['Nico','Mina','Jax','Sky','Riley','Sam']),bonus:Math.max(12,Math.round(G[garment].val*.55*count))};
}
function orderSale(d){
  if(!S.order){startOrder();if(S.tab==='brand')panelDirty=true;return}
  if(S.order.garment===d.garment&&S.order.made<S.order.count){
    S.order.made++;
    if(S.order.made===S.order.count){cue('win');toast('Order complete! Collect your bonus.')}
  }
  if(S.tab==='brand')panelDirty=true;
}
const orderReady=()=>S.order&&S.order.made>=S.order.count;
const orderText=()=>`${S.order.customer} · ${S.order.count} × ${G[S.order.garment].n}`;
function orderCard(){
  const o=S.order;
  if(!o)return '';
  return `<div class="card orderCard"><small>Customer order · ${o.made}/${o.count} sold</small>
  <h3>${orderText()}</h3><p>Sell this style at any price for a ${money(o.bonus)} bonus and ${o.count*3} fans.</p>
  <button class="btn go big" data-a="order">${orderReady()?'Collect '+money(o.bonus):'Start order'}</button></div>`;
}
function doOrder(){
  const o=S.order;if(!o)return;
  if(orderReady()){
    uiAt=performance.now()+300;S.cash+=o.bonus;S.fol+=o.count*3;S.orders++;
    cue('win');burst($('hCash'),'+'+money(o.bonus));startOrder();save(true);render();hud();
    return;
  }
  const d=S.designs.find(x=>x.garment===o.garment);
  if(d){
    selMake=d.id;makeQty=1;
    return S.done.includes(d.id)||S.inv[d.id]?openDrop():openSew(d.id);
  }
  if(editId||draft.garment!==o.garment){editId=null;draft=newDraft(o.garment)}
  designPage='piece';go('design');
}
function openBrand(){openSheet('brand')}
function promo(){
  const l=S.selling[0];
  if(l)postPick=l.id;
  sellSub='social';go('shop');
}
function showTrend(){
  popup(`<button class="px" data-close aria-label="Close">${UI_IC.x}</button>
    <h2>Hot right now</h2><p><b>${esc(S.trend.label)}.</b> Matching pieces attract more fans on Fitly and have a higher fair price.</p>
    <button class="btn go big" data-a="tab" data-v="design">Open studio</button>`);
}
function initHUD(){
  $('hCash').before(iconNode('cash'));$('hFol').before(iconNode('fans'));$('hDay').before(iconNode('day'));
  $('brandInfo').onclick=openBrand;$('hFol').parentElement.onclick=promo;
  $('trend').onclick=showTrend;
  $('hDay').parentElement.onclick=openBrand;
  $('hCash').parentElement.onclick=()=>$('gemBtn').click();
}
function iconNode(key){const template=document.createElement('template');template.innerHTML=symbol(key);return template.content.firstChild}
function hud(){
  if(_lastCash!==null&&S.cash>_lastCash+.5){
    const e=$('hCash');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')
  }
  _lastCash=S.cash;
  const balance=money(S.cash).replace('.0k','k').replace('.0M','M');
  $('hCash').textContent=balance;$('hFol').textContent=num(S.fol);
  $('hCash').classList.toggle('compact',balance.length>5);
  $('hFol').classList.toggle('compact',num(S.fol).length>4);
  $('hDay').textContent='Day '+S.day;
  $('hDayBar').style.width=((S.day-1)%5+1)*20+'%';
  $('hBrand').textContent=S.brand||'Rags to Racks';$('hLoc').textContent=roomName();
  const g=GOALS[S.goal],goal=g?g.t+(g.r?' · +'+money(g.r):''):'All goals complete';
  if($('hGoal').textContent!==goal)$('hGoal').textContent=goal;
  $('trend').hidden=!S.trend;
  const t=S.trend?.label||'';
  if($('trend').title!==t){$('trend').title=t;$('trend').setAttribute('aria-label',t)}
  updReady();
}
