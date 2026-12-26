// SURPRISE ME: hand-made example outfits for all 14 garments, plus the code that turns one into a design.
//   surpriseLook(garment, name) -> {n name, v style, d design}      surpriseHand(garment, 6) -> six that look different
// An idea: {n, v:'thug|clean|sport|luxe|retro|cute|dark|street', fit, col, acc, sc (second color), pat+pc (pattern), finish, logo:{font,icon,layout,tc,ic,text},
//   place:'big|left|front|patch...' or 'free' with la:{x,y,s,r} (picture) and lt:{x,y,s,r,w} (words, w = most room),
//   size, stk:[{i,c,x,y,s,r}], rips:[{t,x,y,s,r,n,c}]}. A missing logo text means the brand name, '' means no words.
const IDEAS={},addIdeas=(g,list)=>(IDEAS[g]=IDEAS[g]||[]).push(...list);
const {surpriseLook,surpriseHand}=(()=>{
const LIGHT='#f3f1ec',DARK='#1d1d1f',pic=k=>PICART['r_'+k]?'r_'+k:PICART[k]?k:'none';
function toDesign(g,o,name){
 const d=newDraft(g),l=o.logo||{},name1=(name||S.brand||'My Brand').slice(0,18);
 if(G[g].fits?.includes(o.fit))d.fit=o.fit;if(okHex(o.col))d.color=o.col;if(okHex(o.acc))d.accent=o.acc;
 if(/hoodie|sweats|shorts/.test(g)&&cdist(d.accent,d.color)<75)d.accent=lum(d.color)<.5?LIGHT:DARK;   // strings must show
 if(o.finish==='matte')d.finish='matte';
 // Words and pictures always stand out from what they sit on. A beanie logo sits on its patch, not on the knit.
 const patch=g==='beanie'&&o.place!=='free'?(cdist(d.accent,d.color)>60?d.accent:shade(d.color,lum(d.color)<.4?.6:-.55)):d.color;
 const seen=(c,on=d.color)=>cdist(okHex(c)?c:LIGHT,on)<75?(lum(on)<.5?LIGHT:DARK):okHex(c)?c:LIGHT,ic=pic(l.icon);
 d.logoOn=o.logo!==null;d.logo={text:l.text??name1,font:FONTS.some(f=>f[0]===l.font)?l.font:'Anton',icon:ic,layout:l.layout||'stacked',tc:seen(l.tc,patch),ic:seen(l.ic||PICART[ic]?.c,patch),style:'print',path:'',art:1,one:1};
 if(ic==='none'&&!d.logo.text)d.logo.text=name1;
 if(okHex(o.sc))d.sc=o.sc;if(PAT[o.pat]&&!PAT[o.pat].$){d.pat=o.pat;d.pc=okHex(o.pc)?o.pc:PAT[o.pat].c}
 const sh=shapeOf(d);d.place=o.place==='free'?'free':sh.boxes[o.place]?o.place:sh.places[0][0];d.size=clamp(o.size||1,.5,1.3);
 if(d.place==='free'){d.la={r:0,...(o.la||{x:200,y:150,s:1})};const {w=150,...t}=o.lt||{x:200,y:215,s:1};d.lt={r:0,...t};const L=d.logo,s=d.lt.s,room=()=>w/(textBox(L)[0]-16);if(room()<s){d.lt.s=room();
  // A long name with a space reads better on two lines, unless it runs down a sleeve or leg.
  if(room()<s*.75&&Math.abs(d.lt.r||0)<30&&w>80){L.one=0;const two=Math.min(s*.8,room());if(two>d.lt.s*1.2)d.lt.s=two;else L.one=1}}
  d.lt.s=Math.max(.12,d.lt.s)}
 d.stk=(o.stk||[]).filter(k=>pic(k.i)!=='none').slice(0,12).map(k=>({r:0,s:.6,...k,i:pic(k.i),a:1,c:seen(k.c||PICART[pic(k.i)].c)}));
 d.rips=ripsOK(d)?(o.rips||[]).slice(0,8).map(r=>({s:1,r:0,n:5,c:'#f1ede2',...r})):[];
 return d}
// Every garment has a shuffled deck, so nothing repeats before all of them were shown.
const deck={},mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const draw=(g,ok)=>{const D=deck[g]?.length?deck[g]:deck[g]=mix(IDEAS[g]||[]);let i=D.findIndex(ok);if(i<0)i=0;return D.splice(i,1)[0]};
const made=(g,o,name)=>({n:o.n,v:o.v,d:toDesign(g,o,name)});
// brand: only looks that show the brand name, for the first screen.
const surpriseLook=(g,name,brand)=>made(g,draw(g,o=>!brand||o.logo&&o.logo.text==null&&o.place==='free'&&pic(o.logo.icon)!=='none'),name);
const surpriseHand=(g,n)=>{const out=[];for(let i=0;i<n&&i<(IDEAS[g]||[]).length;i++)out.push(draw(g,o=>!out.some(x=>x===o||x.col===o.col||x.logo?.icon===o.logo?.icon&&o.logo)));return out.map(o=>made(g,o))};
return {surpriseLook,surpriseHand}})();
