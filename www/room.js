// Background art stays still. The fitted SVG and interactive props share normalized positions.
const ROOMS=['bedroom','garage','loft','warehouse','factory'];
const roomName=()=>S.loc?LOC[S.loc].n:S.mess.length?'Messy Bedroom':S.rm===4?'Dream Bedroom':'Bedroom';
const plate=()=>`art/${ROOMS[S.loc]}.webp`;
const sparkle=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0 -1 Q.12 -.13 .8 0 Q.12 .13 0 1 Q-.12 .13 -.8 0 Q-.12 -.13 0 -1" fill="#fff5b1" stroke="none"/>`;

// A prop's hit area is a real button, independent of the outline of the picture.
const CLUTTER={
  laundry:[13,57,'laundry',`<path d="M13 34Q29 20 41 29Q61 10 75 28Q87 28 87 38L77 72Q52 82 23 74Z" fill="#719ddd"/><path d="M10 41Q17 17 36 23Q45 9 55 18Q70 13 79 25L87 41" fill="#ffb635"/><path d="M10 39H90V49H10Z" fill="#a8dfff"/><path d="M30 57L32 66M43 57V68M55 57V68M68 57L67 66" fill="none"/><path d="M23 28Q36 21 54 32L52 59Q37 62 25 57Z" fill="#eb6385"/>`],
  pizza:[16,76,'pizza box',`<path d="M7 48L57 31L96 46L92 61L42 76L7 63Z" fill="#e38048"/><path d="M7 48L42 61L42 76L7 63Z" fill="#f7cb89"/><path d="M4 44L57 27L98 42L42 64Z" fill="#fff1c4"/><path d="M28 44L63 36Q79 42 56 51Z" fill="#f77d38" stroke="#b0373e"/><path d="M49 39L55 47" stroke="#c13239"/>`],
  clothes:[30,91,'old clothes',`<path d="M6 68 Q7 47 24 46Q30 19 52 27L77 56L93 69Z" fill="#913c74"/><path d="M11 64Q30 53 44 58L52 50L62 55Q81 39 94 62L90 74L52 71L37 76L4 71Z" fill="#57c4d0"/><path d="M32 35Q44 19 58 25Q66 17 74 35L88 46L78 60L59 49L52 63L32 58L39 45Z" fill="#f97041"/><path d="M42 30L51 39L62 30" fill="none"/>`],
  cans:[71,91,'soda cans',`<g transform="rotate(10 32 52)"><rect x="21" y="25" width="29" height="46" rx="5" fill="#ee5353"/><path d="M21 27h29M21 68h29" stroke="#f9e8ce" stroke-width="4"/><path d="M32 35h11l-8 11 7 -1 -15 16 5 -12h-6z" fill="#fff2b8" stroke="none"/></g><g transform="rotate(61 68 59)"><rect x="54" y="39" width="27" height="42" rx="6" fill="#4ebaad"/><path d="M56 47h23M56 58h23" stroke="#fff5b5"/><ellipse cx="68" cy="79" rx="12" ry="5" fill="#aea7bb"/></g>`],
  trash:[87,77,'trash bag',`<path d="M11 72Q8 44 43 30L34 16L47 16L49 23L63 15L67 20L57 31Q87 38 86 69Q73 84 38 78Z" fill="#424263"/><path d="M40 28l18 4" stroke="#ffac35" stroke-width="7"/><path d="M27 57Q26 49 42 40" fill="none" stroke="#8984ab" stroke-width="6"/>`],
  papers:[88,56,'old patterns',`<path d="M9 38L67 24L94 53L33 75Z" fill="#ffc55f"/><path d="M25 19L82 31L71 72L16 59Z" fill="#fff3d6"/><path d="M37 32l10 -3 8 7 10 1 6 9 -8 1 -2 12 -23 -5 3 -14 -9 -1Z" fill="#ff7955" stroke-width="2"/>`]
};
function messProp(m,i) {
  const [x,y,label,art]=CLUTTER[m];
  return `<button class="mess" data-m="${m}" aria-label="Clear ${label}" style="left:${x}%;top:${y}%;--delay:${-i*.42}s">
   <svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="51" cy="73" rx="46" ry="9" fill="#271836" opacity=".48"/><g stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${art}</g>
    <g class="twinkle">${sparkle(84,22,19)}${sparkle(13,26,11)}</g></svg></button>`;
}
function sewMachine(x,y,k,dark=false) {
  return `<g transform="translate(${x} ${y}) scale(${k})" stroke="${INK}" stroke-width="4" stroke-linejoin="round">
   <path d="M91 10h20v32H91" fill="#594263"/><path d="M54 14V1h22v13" fill="#fa6243"/>
   <path d="M5 71h58V45q0-8-8-8H32v12H12V20q0-10 10-10h72q10 0 10 10v60H5Z" fill="${dark?'#5e6b90':'#ffedc3'}"/>
   <path d="M13 25h48M5 72h99" stroke="#df6c47"/><circle cx="83" cy="33" r="11" fill="#ffbc2f"/><path d="M83 23v8M20 48v17" class="ndl"/>
  </g>`;
}
function workPose(d) {
  const ma=has('sew1')||has('indus'), sk=S.av.skin;
  return `<svg viewBox="-96 -34 592 770" class="sewingPose">
    ${avatarSVG({raw:1,mood:'busy'})}
    <g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">
     <path d="M-40 510V702H-5V510M414 510V702H449V510" fill="#7a4144"/>
     <path d="M-62 501L-24 445H430L463 501V540H-62Z" fill="#af6447"/>
     <path d="M-62 501L-24 445H430L463 501Z" fill="#ffbd6f"/>
     <path d="M-45 515H102M160 515H392" stroke="#db864b" stroke-width="5"/>
     <g class="cloth"><path d="M83 468Q120 445 288 467L322 501L313 599L255 572L149 592L124 504Z" fill="${d.color}"/><path d="M120 475L275 481L308 504L299 565" fill="none" stroke="${lum(d.color)<.5?'#ffefd3':'#241633'}" stroke-width="4" stroke-dasharray="10 8"/></g>
     ${ma?sewMachine(-22,321,1.91,has('indus')):''}
     <path d="M${S.me<2?102:87} 423 Q78 473 114 479 L162 483 Q185 468 166 447 L134 449 L${S.me<2?133:120} 425" fill="${sk}"/>
     <g class="${ma?'hr':'stitch'}"><path d="M${S.me<2?298:313} 425 Q322 476 286 481L251 477Q228 459 255 446L266 447L${S.me<2?267:280} 425" fill="${sk}"/>
     ${ma?'':'<path d="M262 459L218 475" stroke="#fff" stroke-width="5"/><path d="M262 459Q226 550 197 474" fill="none" stroke="#fa594c" stroke-width="5"/>'}</g>
     <path d="M352 433h45v54h-45z" fill="#df374e"/><path d="M346 434h55 M346 486h55" stroke="#ffda8c" stroke-width="10"/>
    </g></svg>`;
}
function upgradesArt(){
  const n=S.rm;
  if(!n)return '';
  return `<svg class="decor" viewBox="0 0 800 1000" preserveAspectRatio="none">
    <path d="M0 0H800V632H0Z" fill="#359dff" style="mix-blend-mode:color" opacity=".24"/>
    <path d="M0 96 Q200 230 400 96 T800 96" fill="none" stroke="#2b2035" stroke-width="7"/>
    ${Array.from({length:18},(_,i)=>`<circle cx="${i*45+15}" cy="${101+Math.sin((i+.35)*Math.PI/9)*63}" r="10" fill="${n>=3?'#fff7ad':'#afecf3'}" stroke="#3d2837" stroke-width="3" class="${n>=3?'lit':''}"/>`).join('')}
    ${n>=2?`<ellipse cx="400" cy="824" rx="355" ry="132" fill="${['#aa4843','#344566','#127b88','#43516a','#6848af'][S.loc]}" stroke="#312338" stroke-width="7"/>
    <ellipse cx="400" cy="824" rx="327" ry="113" stroke="#ffce70" stroke-width="11" fill="none" stroke-dasharray="36 6"/>
    <ellipse cx="400" cy="824" rx="296" ry="96" stroke="#f7ac6a" stroke-width="4" fill="none"/>`:''}
    ${n>=4?`<g transform="translate(716 694) scale(.84)" stroke="#2a223b" stroke-width="6">
    ${[-56,-28,0,31,60].map((a,i)=>`<path transform="rotate(${a})" d="M0 10 Q-70 -60 0 -143 Q64 -70 0 10" fill="${i%2?'#38a581':'#81cb70'}"/>`).join('')}
    <path d="M-53 0H53L37 83H-37Z" fill="#fa8444"/><path d="M-61 -1H61V22H-61Z" fill="#ffcd80"/></g>
    <g transform="translate(25 262) scale(.8)" fill="#ffc642" stroke="#34233c" stroke-width="6"><path d="M24 13H133Q123 83 77 55Q32 86 24 13Z"/><path d="M43 4H111Q108 55 83 64V85H102V95H55V85H71V64Q45 50 43 4Z"/><path d="M5 98H160V117H5Z" fill="#b46b45"/></g>`:''}
  </svg>${n>=3?`<div class="neon">${esc(S.brand)}</div>`:''}`;
}
function productionLine(d) {
  const piece=d?garmentSVG(d,{lite:true}):'';
  return `<div class="factoryLine" data-act="workshop">${[0,1,2,3,4,5].map((_,i)=>`<div style="--i:${i}">${piece||'<b>R</b>'}</div>`).join('')}</div>`;
}
function roomLayers(preview=false){
  const q=S.queue[0], sewing=q&&!paused&&designById(q.id);
  const d=designById(S.done.at(-1))||designById(selMake)||S.designs.at(-1);
  const team=Array.from({length:Math.min(S.helpers,2)},(_,i)=>
    `<div class="worker w${i}" data-act="workshop">${FAC()?eqArt('indus'):avatarSVG({noHat:true,lv:i+1,avatar:{skin:SKIN[(i*3+1)%5],hair:['curls','bun'][i],hc:['#1a142b','#d2824d'][i]}})}</div>`).join('');
  return `<img src="${plate()}" alt="" class="plate" draggable="false"/>
    ${upgradesArt()}
    ${FAC()?productionLine(d):''}
    ${team}
    ${S.storage.box?`<button class="prop cartons" data-act="storage" aria-label="Storage">${eqArt('box')}</button>`:''}
    ${S.storage.rail||S.storage.shelf||S.storage.pallet?`<button class="prop shelfArt" data-act="storage" aria-label="Storage">${eqArt(S.storage.pallet?'pallet':S.storage.rail?'rail':'shelf')}</button>`:''}
    ${d?`<button class="prop sample" data-act="${S.done.length?'finished':'design'}" aria-label="${S.done.length?'Finished pieces':'Design studio'}">${garmentSVG(d,{lite:true})}</button>`:''}
    ${!sewing&&!(S.loc===0&&S.mess.length)&&(has('sew1')||has('indus'))?`<button class="prop motor" data-act="workshop" aria-label="Sewing machine">${eqArt(has('indus')?'indus':'sew1')}</button>`:''}
    ${S.helpers?`<button class="crewCount" data-act="workshop">${S.helpers} ${FAC()?'bots':'crew'}</button>`:''}
    <div class="ground"></div>
    <button class="player ${sewing?'busy':''}" data-act="${sewing?'workshop':'me'}" aria-label="${sewing?'Sewing queue':'Change your look'}">
      ${sewing?workPose(sewing):avatarSVG({mood:paused?'sad':'ok'})}
    </button>
    ${S.loc===0?S.mess.map(messProp).join(''):''}
    ${preview?'':Array.from({length:8},(_,i)=>`<i class="mote" style="left:${(i*37)%64}%;top:${20+(i*41)%58}%;animation-delay:-${i*1.21}s"></i>`).join('')}`;
}
let _pose='',lastScene=0;
const poseKey=()=>[paused,S.queue[0]?.id,S.designs.length,S.mess.length,S.done.length,S.done.at(-1)].join('|');
function scene(){
  $('scene').innerHTML=roomLayers();
  sceneDirty=false;
  _pose=poseKey();
  lastScene=performance.now();
}
function roomView(){return `<div class="miniRoom" inert aria-hidden="true">${roomLayers(true)}</div>`}
