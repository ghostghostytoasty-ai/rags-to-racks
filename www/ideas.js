// Ready-made outfits for Surprise Me. addIdeas(garment, [idea, ...])
// idea: {n:'Name', v:'thug|clean|sport|luxe|retro|cute|dark|street', fit, col, acc, finish,
//   logo:{font,icon,layout,tc,ic,text}   text:'' hides the brand name, missing text = brand name
//   place:'left|right|center|big|thigh|knee|front|patch' or 'free' with la:{x,y,s,r} lt:{x,y,s,r}
//   size:1, stk:[{i,c,x,y,s,r}], rips:[{t:'threads|hole|scuff',x,y,s,r,n,c}]}
const IDEAS={};
function addIdeas(g,list){(IDEAS[g]=IDEAS[g]||[]).push(...list)}
// Turns an idea into a design that respects what the player owns.
function ideaDraft(g,o){
  const d=newDraft(g),light='#f3f1ec',dark='#1d1d1f';
  if(G[g].fits?.includes(o.fit))d.fit=o.fit;
  if(okHex(o.col))d.color=snap(o.col,d);
  if(okHex(o.acc))d.accent=has('dye')?snap(o.acc,d):BASIC.map(x=>x[1]).sort((a,b)=>cdist(a,o.acc)-cdist(b,o.acc))[0];
  if(/hoodie|sweats|shorts/.test(g)&&cdist(d.accent,d.color)<75)d.accent=lum(d.color)<.5?light:dark; // cords must show
  if(o.finish)d.finish=o.finish;
  // a beanie logo sits on its patch, not on the knit
  const base=g==='beanie'&&o.place!=='free'?(okHex(d.accent)&&cdist(d.accent,d.color)>40?d.accent:shade(d.color,lum(d.color)<.4?.5:-.4)):d.color;
  const seen=(c,on=d.color)=>cdist(okHex(c)?c:light,on)<75?(lum(on)<.5?light:dark):c;
  const l=o.logo||{},sh=shapeOf(d);
  d.logoOn=o.logo!==null;
  d.logo={text:l.text??(S.brand||'BRAND').slice(0,18),font:FONTS.some(f=>f[0]===l.font)?l.font:'Anton',icon:ICONS[l.icon]?l.icon:'none',layout:l.layout||'stacked',tc:seen(l.tc||light,base),ic:seen(l.ic||iconColour(l.icon),base),style:'print',path:''};
  if(d.logo.icon==='none'&&!d.logo.text)d.logo.text=(S.brand||'BRAND').slice(0,18);
  d.place=o.place==='free'?'free':sh.boxes[o.place]?o.place:sh.places[0][0];d.size=clamp(o.size||1,.5,1.3);
  if(d.place==='free'){d.la={r:0,...(o.la||{x:200,y:150,s:1})};d.lt={r:0,...(o.lt||{x:200,y:215,s:1})};
    // long brand names shrink instead of running off the cloth
    const w=textWide(d.logo.text||' ',d.logo.font)*d.lt.s,max=o.lt?.w||150;if(w>max)d.lt.s=Math.max(.2,d.lt.s*max/w)}
  d.stk=(o.stk||[]).filter(k=>ICONS[k.i]).slice(0,12).map(k=>({r:0,s:.6,...k,c:seen(k.c||iconColour(k.i))}));
  d.rips=ripsOK(d)?(o.rips||[]).slice(0,10).map(r=>({s:1,r:0,n:5,c:'#f1ede2',...r})):[];
  return d;
}
