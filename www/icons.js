// Logo graphics. Each one is a small shaded drawing in a 0 0 100 100 box.
// addIcon(key, label, group, colour, silhouette, draw)
//   colour      default main colour (#rrggbb)
//   silhouette  one plain path "d" string, used where a flat shape is needed
//   draw(c,u)   returns SVG markup tinted from main colour c; prefix every id with u
const ICON_META={},ICON_ART={},ICON_FLAT={};
const ICON_GROUPS=[['stars','Stars'],['thunder','Thunder'],['street','Street'],['wild','Animals'],['nature','Nature'],['classic','Classic']];
function addIcon(key,label,group,colour,silhouette,draw){ICON_META[key]={label,group,colour};ICON_FLAT[key]=silhouette;ICON_ART[key]=draw}
const iconColour=k=>ICON_META[k]?.colour||'#ffb532';
const iconLabel=k=>ICON_META[k]?.label||k;
function iconSVG(k,c,u){c=okHex(c)?c:iconColour(k);return ICON_ART[k]?ICON_ART[k](c,u+'i'):ICONS[k]?`<path d="${ICONS[k]}" fill="${c}" fill-rule="evenodd"/>`:''}
const iconPic=(k,c)=>`<svg viewBox="0 0 100 100" aria-hidden="true">${iconSVG(k,c||iconColour(k),'n'+(++UID))}</svg>`;

// Where the graphic and the text of a logo sit, in the 200 x 200 logo box.
// Sizes match free placement: a graphic is 80 wide and text is 30 tall at s=1.
// t.m is the most room the text may take at s=1; longer words get squeezed, like in the presets.
function logoParts(L){
  const F=FONTS.find(f=>f[0]===L.font)||FONTS[0],n=Math.max(1,(L.text||'').length),art=L.icon!=='none';
  const fit=(x,y,size,max)=>({x,y,s:size/30,r:0,...(n*size*F[2]>max?{m:max*30/size}:{})});
  if(L.layout==='free'&&L.pos)return clone(L.pos);
  if(L.layout==='badge')return {a:{x:100,y:100,s:2.5},t:fit(100,180,22,150)};
  if(!art||L.layout==='text')return {t:L.layout==='inline'?fit(100,100,52,196):L.layout==='stacked'?fit(100,100,60,196):fit(100,100,62,196),a:{x:100,y:40,s:.6}};
  if(L.layout==='icon')return {a:{x:100,y:100,s:2.125},t:fit(100,180,30,196)};
  if(L.layout==='inline'){const t=fit(0,100,40,132);t.x=68+textRoom(L.text||'',L.font,t)*t.s/2;return {a:{x:30,y:100,s:.75},t}}
  return {a:{x:100,y:47,s:1.125},t:fit(100,152,46,190)};
}
// The box a preset placement uses on the garment, as origin and scale of the logo box.
function logoBox(d){const sh=shapeOf(d),b=sh.boxes[d.place]||sh.boxes[sh.places[0][0]],s=d.size||1,k=Math.min(b.w,b.h)*s/200;return {x:b.x+b.w/2-100*k,y:b.y+b.h/2-100*k,k}}
// Real width of a word at 30 px, since fonts and capitals vary a lot.
let textPen;
function textWide(t,f){textPen=textPen||document.createElement('canvas').getContext('2d');textPen.font=`30px '${f}',Impact,sans-serif`;return Math.max(12,textPen.measureText(t).width)}
const textRoom=(t,f,o)=>Math.min(+o?.m||1e4,textWide(t,f));
// Free text, squeezed when it has a limit
const textFit=(t,f,o)=>{const q=+o?.m?Math.min(1,o.m/textWide(t,f)):1;return q<1?`scale(${q.toFixed(3)} 1)`:''};
const spot=(o,x,y)=>({x:+o?.x||x,y:+o?.y||y,s:+o?.s||1,r:+o?.r||0,...(+o?.m?{m:+o.m}:{})});
// Lets go of a preset placement without anything jumping. L.only remembers that a
// layout shows just one part ('icon' or 'text') or moves as one piece ('badge').
function freeUp(d){
  if(d.place==='free')return;
  const L=d.logo,B=logoBox(d),p=logoParts(L),to=o=>({...o,x:Math.round(B.x+o.x*B.k),y:Math.round(B.y+o.y*B.k),s:+(o.s*B.k).toFixed(3)});
  delete L.only;if(L.layout==='badge'||L.layout==='text'||L.layout==='icon'&&L.icon!=='none')L.only=L.layout;
  d.la=to(p.a);d.lt=to(p.t);d.place='free';
}
// A design's logo as a stand-alone logo. Dragged layouts keep their arrangement.
function logoOf(d){
  const L=clone(d.logo);if(d.place!=='free')return L;
  if(L.only){delete L.only;return L}
  const box=[],a=spot(d.la,200,150),t=spot(d.lt,200,215);
  const add=(o,w,h)=>{const r=(o.r||0)*Math.PI/180,c=Math.abs(Math.cos(r)),q=Math.abs(Math.sin(r)),W=(w*c+h*q)*o.s/2,H=(w*q+h*c)*o.s/2;box.push([o.x-W,o.y-H,o.x+W,o.y+H])};
  if(L.icon!=='none')add(a,80,80);if(L.text)add(t,textRoom(L.text,L.font,t),36);
  if(!box.length)return L;
  const x0=Math.min(...box.map(b=>b[0])),y0=Math.min(...box.map(b=>b[1])),x1=Math.max(...box.map(b=>b[2])),y1=Math.max(...box.map(b=>b[3])),k=190/Math.max(x1-x0,y1-y0,1),cx=(x0+x1)/2,cy=(y0+y1)/2;
  const to=o=>({...o,x:+(100+(o.x-cx)*k).toFixed(1),y:+(100+(o.y-cy)*k).toFixed(1),s:+(o.s*k).toFixed(3)});
  L.layout='free';L.pos={a:to(a),t:to(t)};return L;
}
