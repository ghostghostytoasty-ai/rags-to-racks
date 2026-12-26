// SHARED UI: icons, layers, toasts, flying coins, the queue of pop-ups. Every module builds on these.
const $=id=>document.getElementById(id);
const INK='#23172c';
const CFG=Object.assign({sound:true,music:true,haptics:true,calm:false},(()=>{try{return JSON.parse(localStorage.getItem('rags-to-racks-settings'))||{}}catch(e){return{}}})());
const saveCfg=()=>{try{localStorage.setItem('rags-to-racks-settings',JSON.stringify(CFG))}catch(e){}};
const calmMode=()=>CFG.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;

// One icon set, drawn in a 48 box with the game's ink outline. icon('gem') -> svg string
const ICON={
 cash:'<rect x="4" y="12" width="40" height="25" rx="5" fill="#5fce86"/><circle cx="24" cy="24.5" r="7" fill="#d6ffdf"/><path d="M10 18v0M38 31v0" stroke-width="5"/>',
 coin:'<circle cx="24" cy="24" r="18" fill="#ffc531"/><circle cx="24" cy="24" r="11" fill="#ffe27a" stroke-width="2.5"/><path d="M24 18v12M20 21h6M22 27h6" stroke-width="2.5"/>',
 gem:'<path d="M14 8h20l9 12-19 21L5 20Z" fill="#46d6ff"/><path d="M14 8l5 12 5 21 5-21 5-12M5 20h38" fill="none" stroke-width="2"/><path d="M14 8h20l-5 12H19Z" fill="#b8f3ff"/>',
 fan:'<path d="M24 42C8 31 4 23 5 16 7 6 19 5 24 14 29 5 41 6 43 16c1 7-3 15-19 26Z" fill="#ff5d7a"/><path d="M12 15q2-4 6-4" stroke="#fff" fill="none"/>',
 bolt:'<path d="M28 3L9 27h12l-3 18 21-26H26Z" fill="#ffd23c"/>',
 pack:'<path d="M9 9l5 4 5-4 5 4 5-4 5 4 5-4v31l-5 4-5-4-5 4-5-4-5 4-5-4Z" fill="#a06bff"/><path d="M24 16l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" fill="#ffd23c" stroke-width="2.5"/>',
 crew:'<circle cx="17" cy="16" r="8" fill="#ffcfa1"/><path d="M3 41q1-15 14-15t14 15Z" fill="#46c5bd"/><circle cx="33" cy="19" r="6.5" fill="#c98c5b"/><path d="M27 41q0-13 8-13t10 13Z" fill="#ff8a3c"/>',
 shirt:'<path d="M17 7q7 6 14 0l12 6-4 12-6-2v18H15V23l-6 2-4-12Z" fill="#f95348"/>',
 shop:'<path d="M7 20v22h34V20" fill="#fff2d8"/><path d="M5 9h38l3 11q-4 6-9 1-4 6-9 0-4 6-8 0-5 6-9 0-5 5-9-1Z" fill="#f95348"/><path d="M27 28h9v14h-9z" fill="#46c5bd"/>',
 up:'<path d="M24 5l17 18H31v19H17V23H7Z" fill="#7ee08a"/>',
 goal:'<circle cx="24" cy="24" r="19" fill="#f95348"/><circle cx="24" cy="24" r="12" fill="#fff"/><circle cx="24" cy="24" r="5" fill="#f95348"/>',
 gift:'<path d="M6 19h36v24H6z" fill="#ff5d7a"/><path d="M4 12h40v9H4z" fill="#ff8aa0"/><path d="M20 12h8v31h-8z" fill="#ffd23c"/><path d="M24 12Q9 11 13 5t11 7Q33-1 36 5t-12 7" fill="#ffd23c"/>',
 lock:'<path d="M14 22v-7q0-10 10-10t10 10v7" fill="none" stroke-width="5"/><rect x="8" y="20" width="32" height="23" rx="6" fill="#ffc531"/><path d="M24 28v7" stroke-width="5"/>',
 star:'<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2Z" fill="#ffd23c"/>',
 cog:'<path d="M20 4h8l1 6 5 2 5-3 5 6-4 5 1 5 6 3-2 7-7 0-3 4 1 6-7 3-5-5h-5l-4 5-7-3 1-7-4-4-6-1-2-7 6-4v-4L0 16l5-6 6 3 6-3Z" transform="translate(3 1) scale(.9)" fill="#b9a8d6"/><circle cx="23.5" cy="23.5" r="7" fill="#4a3a5e"/>',
 ad:'<rect x="4" y="9" width="40" height="30" rx="7" fill="#7a5cff"/><path d="M19 17l14 7-14 8Z" fill="#fff"/>',
 clock:'<circle cx="24" cy="25" r="18" fill="#fff2d8"/><path d="M24 14v12l8 4" fill="none" stroke-width="4"/>',
 trophy:'<path d="M13 6h22v13q0 11-11 12-11-1-11-12Z" fill="#ffc531"/><path d="M13 10H4q0 12 10 12M35 10h9q0 12-10 12" fill="none"/><path d="M24 31v7M14 42h20" stroke-width="5"/>',
 trend:'<path d="M5 37l12-13 8 7 16-20" fill="none" stroke-width="6" stroke="#ff5d7a"/><path d="M30 9h13v13" fill="none" stroke-width="6" stroke="#ff5d7a"/>',
 tap:'<path d="M18 26V10q0-5 4-5t4 5v11q13 0 14 7 1 15-11 16-8 0-12-7l-8-10q3-5 9-1Z" fill="#ffe0bd"/>',
 plane:'<path d="M4 24L44 6 34 42 22 31Z" fill="#8fd8ff"/><path d="M44 6L22 31v10" fill="none"/>',
 check:'<circle cx="24" cy="24" r="19" fill="#5fce86"/><path d="M14 25l7 7 13-15" fill="none" stroke="#fff" stroke-width="6"/>',
 close:'<path d="M12 12l24 24M36 12L12 36" stroke-width="8" fill="none"/>',
 needle:'<path d="M42 5L18 31l-4-4Z" fill="#dfe6f2"/><path d="M16 29q-14 2-9 11t14 1 16 0" fill="none" stroke="#f95348"/>',
 moon:'<path d="M32 5a20 20 0 1 0 11 27A17 17 0 0 1 32 5Z" fill="#ffd97a"/>'
};
const icon=(k,c='')=>`<svg viewBox="0 0 48 48" class="ic ${c}" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICON[k]||''}</g></svg>`;

RR.act={};  // name -> fn(value, element, event). Any element with data-act="name" data-v="value" calls it.
let _tapAt=0;
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const f=RR.act[b.dataset.act];if(!f)return;
 const t=performance.now();if(!b.dataset.fast&&t-_tapAt<120)return;_tapAt=t;if(!b.dataset.quiet)SFX.play('tap');f(b.dataset.v,b,e)});

// Mouse only: hold and drag slides any row or list, the way a finger already does. The wheel slides rows sideways.
(()=>{let g=null,raf=0,mute=false;
 const slider=n=>{for(;n&&n.nodeType===1&&n!==document.body;n=n.parentElement){if(n.matches('input,textarea,select,canvas'))return null;const c=getComputedStyle(n);if(c.touchAction==='none')return null;
  const x=/auto|scroll/.test(c.overflowX)?n.scrollWidth-n.clientWidth:0,y=/auto|scroll/.test(c.overflowY)?n.scrollHeight-n.clientHeight:0; // the way with more to see wins
  if(x>1||y>1)return x>y?{n,k:'scrollLeft',p:'clientX'}:{n,k:'scrollTop',p:'clientY'}}return null};
 const onBar=(e,n)=>{if(e.target!==n)return false;const r=n.getBoundingClientRect();return e.clientX>Math.min(r.right-14,r.left+n.clientLeft+n.clientWidth)||e.clientY>r.top+n.clientTop+n.clientHeight}; // the scrollbar works by itself
 const glide=()=>{const{n,k}=g;let v=g.v,t=performance.now();const step=now=>{const dt=Math.min(40,now-t);t=now;const was=n[k];n[k]=was-v*dt;v*=Math.pow(.995,dt);if(Math.abs(v)>.03&&Math.abs(n[k]-was)>=.5)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
 const end=()=>{if(!g)return;if(g.on){document.body.classList.remove('sliding');mute=true;setTimeout(()=>mute=false,60);if(performance.now()-g.t<70&&!calmMode())glide()}g=null};
 addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);mute=false;g=null;if(e.pointerType!=='mouse'||e.button)return;const s=slider(e.target);if(s&&!onBar(e,s.n))g={...s,x0:e[s.p],from:s.n[s.k],last:e[s.p],t:performance.now(),v:0,on:false,el:e.target}},true);
 addEventListener('pointermove',e=>{if(!g||e.pointerType!=='mouse')return;if(!(e.buttons&1))return end();const x=e[g.p];
  if(!g.on){if(Math.abs(x-g.x0)<7)return;g.on=true;g.x0=g.last=x;document.body.classList.add('sliding');g.el.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:e.pointerId,pointerType:'slide'}))} // stops hold-to-buy, like a real swipe
  const now=performance.now(),dt=now-g.t;if(dt>0){g.v=g.v*.6+(x-g.last)/dt*.4;g.t=now;g.last=x}g.n[g.k]=g.from-(x-g.x0)},true);
 addEventListener('pointerup',end,true);addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')end()},true);addEventListener('blur',end);
 addEventListener('click',e=>{if(mute){mute=false;e.stopPropagation();e.preventDefault()}},true); // letting go after a drag is not a tap
 addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;const s=slider(e.target);if(!s||s.k!=='scrollLeft')return;cancelAnimationFrame(raf);const was=s.n.scrollLeft;s.n.scrollLeft=was+e.deltaY*(e.deltaMode?32:1);if(s.n.scrollLeft!==was)e.preventDefault()},{passive:false})})();

const UI=RR.ui={
 // Full or centred pop-up. {id, cls, html, close:true shows the X, back:true closes on a tap outside, onClose}. Returns the element.
 modal(o){const w=document.createElement('div');w.className='modal '+(o.cls||'');w.dataset.id=o.id||'';w.innerHTML=`<div class="box" role="dialog" aria-modal="true">${o.close?`<button class="x" data-act="uiClose" aria-label="Close">${icon('close')}</button>`:''}${o.html}</div>`;
  w._close=o.onClose;w._back=o.back;$('layers').appendChild(w);w.addEventListener('pointerdown',e=>{if(e.target===w&&w._back)UI.close(w)});RR.emit('layer',{open:true,id:o.id});return w},
 // Bottom sheet with a title. The body scrolls. Only one sheet at a time.
 sheet(id,title,html){UI.closeSheet();const w=document.createElement('div');w.className='sheet '+id;w.dataset.id=id;w.innerHTML=`<div class="sheetIn" role="dialog" aria-label="${title}"><header><h2>${title}</h2><button class="x" data-act="uiClose" aria-label="Close">${icon('close')}</button></header><div class="body">${html}</div></div>`;
  w.addEventListener('pointerdown',e=>{if(e.target===w)UI.close(w)});$('layers').appendChild(w);RR.emit('layer',{open:true,id});return w},
 sheetId(){return document.querySelector('#layers .sheet:not(.bye)')?.dataset.id||null},
 closeSheet(){const s=document.querySelector('#layers .sheet:not(.bye)');if(s)UI.close(s)},
 close(w){if(!w||w._bye)return;w._bye=1;w.classList.add('bye');setTimeout(()=>w.remove(),calmMode()?0:170);w._close?.();RR.emit('layer',{open:false,id:w.dataset.id});if(!UI.busy())setTimeout(FLOW.next,200)},
 top(){const l=[...document.querySelectorAll('#layers>:not(.bye)')];return l[l.length-1]||null},
 busy(){return !!UI.top()||!!document.body.dataset.full},      // data-full is set while a full-screen moment (drop, design, story) runs
 toast(t,ic){const e=document.createElement('div');e.className='toast';e.innerHTML=(ic?icon(ic):'')+`<span>${esc(t)}</span>`;$('toasts').replaceChildren(e);setTimeout(()=>e.classList.add('bye'),2000);setTimeout(()=>e.remove(),2300)},
 // Icons fly from a point or element to a HUD counter. kind: coin|gem|fan|pack
 fly(kind,from,n=6){if(calmMode())return;const to=$({coin:'hCash',gem:'hGems',fan:'hFans',pack:'navCrew'}[kind])?.getBoundingClientRect();if(!to)return;const r=from?.getBoundingClientRect?from.getBoundingClientRect():{left:from?.x??innerWidth/2,top:from?.y??innerHeight/2,width:0,height:0};
  const x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<Math.min(n,14);i++){const e=document.createElement('div');e.className='flyer';e.innerHTML=icon(kind);$('fx').appendChild(e);const a=Math.random()*6.28,d=24+Math.random()*46;
   e.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d}px) scale(1.1)`,offset:.35,easing:'ease-in'},{transform:`translate(${to.left+18}px,${to.top+14}px) scale(.7)`}],{duration:560+i*38,easing:'ease-out'}).onfinish=()=>{e.remove();if(i%2===0)SFX.play(kind==='gem'?'pop':'coin')}}},
 // Big celebratory burst of paper bits in the middle of the screen.
 confetti(n=60){if(calmMode())return;const c=['#f95348','#ffc531','#46c5bd','#a06bff','#ff8aa0','#7ee08a'];for(let i=0;i<n;i++){const e=document.createElement('i');e.className='bit';e.style.background=c[i%6];$('fx').appendChild(e);const a=-Math.PI/2+(Math.random()-.5)*2.6,v=180+Math.random()*320,x=innerWidth/2,y=innerHeight*.42;
  e.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x+Math.cos(a)*v}px,${y+Math.sin(a)*v}px) rotate(${Math.random()*600}deg)`,offset:.35,easing:'ease-in'},{transform:`translate(${x+Math.cos(a)*v*1.3}px,${innerHeight+30}px) rotate(${Math.random()*1400}deg)`}],{duration:1500+Math.random()*900}).onfinish=()=>e.remove()}}
};
RR.act.uiClose=(v,el)=>UI.close(el.closest('.modal,.sheet'));

// Pop-ups wait their turn here. FLOW.add(fn): fn opens something when the screen is free. Never open unasked pop-ups any other way.
const FLOW=RR.flow={q:[],add(fn,first){first?FLOW.q.unshift(fn):FLOW.q.push(fn);setTimeout(FLOW.next,60)},next(){if(FLOW.q.length&&!UI.busy()&&S.started)FLOW.q.shift()()}};
setInterval(()=>FLOW.next(),900);

/* ---------- SVG to bitmap cache, for anything drawn on the world canvas ---------- */
// sprite(key, ()=>svgString, width, height) -> canvas once ready, null before that. Bitmaps are stored at 2x-3x for sharpness.
const _sp=new Map();const SPR=Math.min(3,Math.max(2,window.devicePixelRatio||1));
const FONTFILE={Lilita:'lilita-one-latin-400-normal','Anton':'Anton-400-latin','Archivo Black':'ArchivoBlack-400-latin','Bebas Neue':'BebasNeue-400-latin','Permanent Marker':'PermanentMarker-400-latin','UnifrakturMaguntia':'UnifrakturMaguntia-400-latin','Pacifico':'Pacifico-400-latin','Rubik Mono One':'RubikMonoOne-400-latin','Rock Salt':'RockSalt-400-latin','Playfair Display':'PlayfairDisplay-900-latin','Monoton':'Monoton-400-latin'};
const _font={};
function fontData(f){return _font[f]||(_font[f]=(window.RR_FONTS?.[FONTFILE[f]]?Promise.resolve(window.RR_FONTS[FONTFILE[f]]):fetch('fonts/'+FONTFILE[f]+'.woff2').then(r=>r.blob()).then(b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.replace(/^data:[^;]*/,'data:font/woff2'));r.readAsDataURL(b)}))).catch(()=>''))}
function sprite(key,make,w,h){
 const hit=_sp.get(key);if(hit)return hit.c;
 const e={c:null};_sp.set(key,e);
 if(_sp.size>420){const k=_sp.keys().next().value;_sp.delete(k)}
 (async()=>{let svg=make();if(!/^\s*<svg/.test(svg))svg=`<svg viewBox="0 0 ${w} ${h}">${svg}</svg>`;
  svg=svg.replace(/^\s*<svg([^>]*)>/,(m,a)=>`<svg${a.replace(/\s(width|height|xmlns)="[^"]*"/g,'')} xmlns="http://www.w3.org/2000/svg" width="${w*SPR}" height="${h*SPR}">`);
  const need=Object.keys(FONTFILE).filter(f=>/<text/.test(svg)&&svg.includes(f));
  if(need.length){const css=(await Promise.all(need.map(async f=>`@font-face{font-family:'${f}';src:url(${await fontData(f)})}`))).join('');svg=svg.replace(/^(<svg[^>]*>)/,`$1<style>${css}</style>`)}
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=w*SPR;c.height=h*SPR;c.getContext('2d').drawImage(im,0,0,c.width,c.height);e.c=c;RR.emit('sprite',key)};
  im.onerror=()=>console.error('sprite failed',key);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})();
 return null}
const dropSprites=prefix=>{for(const k of [..._sp.keys()])if(k.startsWith(prefix))_sp.delete(k)};
const designKey=d=>d?[d.garment,d.fit,d.color,d.accent,d.fab,d.finish,d.pat,d.pc,d.sc,d.logoOn,d.place,d.size,JSON.stringify(d.logo||0),JSON.stringify(d.stk||0),JSON.stringify(d.rips||0)].join('~'):'none';
RR.anchor={};
