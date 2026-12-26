// Surprise Me: example outfits for every garment.
//   openSurprise(g)   opens the gallery on garment g
//   surpriseDraft(g)  one ready design for an instant shuffle (keeps the old draft for Undo)
//   remix(g)          makes up a new idea in the ideas.js format
const SUR_TAG={thug:['Thug','#25192e','#ffdf79'],clean:['Clean','#fff','#25192e'],sport:['Sport','#1f5fbf','#fff'],luxe:['Luxe','#f2c14b','#25192e'],retro:['Retro','#ff8a4c','#25192e'],cute:['Cute','#ffb3d1','#25192e'],dark:['Dark','#5b2338','#fff'],street:['Street','#58dbaf','#25192e']};
// Each style: fonts, graphics, graphic groups, [cloth, trim, text, graphic] colours, name words.
const SUR_MIX={
 thug:{f:['UnifrakturMaguntia','Permanent Marker','Anton'],i:['skull','crown','flame','bolt'],g:['street','thunder'],c:[['#1d1d1f','#c8262c','#f3f1ec','#c8262c'],['#f3f1ec','#1d1d1f','#1d1d1f','#c8262c'],['#6d1f2b','#1d1d1f','#f3f1ec','#f2c230'],['#3b3c3f','#1d1d1f','#f3f1ec','#e2631f']],w:['Block','Concrete','Outlaw','No Mercy','Corner']},
 clean:{f:['Archivo Black','Bebas Neue','Anton'],i:['spark','moon','diamond','star'],g:['classic'],c:[['#f3f1ec','#1d1d1f','#1d1d1f','#1d1d1f'],['#cdb995','#5b4031','#5b4031','#5b4031'],['#a3a5a8','#f3f1ec','#1d1d1f','#1d1d1f'],['#1f2a44','#f3f1ec','#f3f1ec','#f3f1ec']],w:['Sunday','Simple','Quiet','Fresh','Daily']},
 sport:{f:['Bebas Neue','Rubik Mono One','Archivo Black'],i:['bolt','star','flame','arrow'],g:['thunder','stars'],c:[['#2747a8','#f3f1ec','#f3f1ec','#f2c230'],['#c8262c','#f3f1ec','#f3f1ec','#f3f1ec'],['#24402f','#f3f1ec','#f3f1ec','#f2c230'],['#1d1d1f','#e2631f','#f3f1ec','#e2631f']],w:['Overtime','Fast Lane','Final Score','Sprint','Home Team']},
 luxe:{f:['Playfair Display','Monoton'],i:['crown','diamond','spark'],g:['classic','stars'],c:[['#1d1d1f','#d9b24c','#d9b24c','#d9b24c'],['#ece2c6','#5b4031','#5b4031','#b08a35'],['#24402f','#d9b24c','#ece2c6','#d9b24c'],['#6d1f2b','#d9b24c','#ece2c6','#d9b24c']],w:['Velvet','Penthouse','Gold Hour','Grand','Champagne']},
 retro:{f:['Monoton','Pacifico','Rubik Mono One'],i:['smile','star','bolt','flame'],g:['stars','classic'],c:[['#e2631f','#ece2c6','#ece2c6','#f2c230'],['#ece2c6','#e2631f','#c8262c','#e2631f'],['#5b4031','#ece2c6','#ece2c6','#e2631f'],['#8fb4d9','#f3f1ec','#1f2a44','#e2631f']],w:['Arcade','Roller','Mixtape','Diner','Tube TV']},
 cute:{f:['Pacifico','Rubik Mono One'],i:['heart','smile','star','moon'],g:['wild','nature'],c:[['#e8a7b8','#f3f1ec','#8f2350','#c8262c'],['#a99bd0','#f3f1ec','#3b2a6b','#f2c230'],['#8fb4d9','#f3f1ec','#1f2a44','#f3f1ec'],['#f3f1ec','#e8a7b8','#d2547e','#d2547e']],w:['Bubblegum','Peachy','Sugar','Daydream','Puddle']},
 dark:{f:['UnifrakturMaguntia','Rock Salt'],i:['skull','moon','flame','spark'],g:['wild','thunder'],c:[['#1d1d1f','#3b3c3f','#a3a5a8','#f3f1ec'],['#1d1d1f','#6d1f2b','#f3f1ec','#a99bd0'],['#3b3c3f','#1d1d1f','#1d1d1f','#1d1d1f'],['#1f2a44','#1d1d1f','#8fb4d9','#f3f1ec']],w:['Midnight','Raven','Blackout','Graveyard','Eclipse']},
 street:{f:['Permanent Marker','Anton','Rock Salt'],i:['bolt','flame','smile','crown','arrow'],g:['street','thunder'],c:[['#5d6133','#1d1d1f','#f3f1ec','#e2631f'],['#a3a5a8','#1d1d1f','#1d1d1f','#c8262c'],['#1d1d1f','#58dbaf','#f3f1ec','#58dbaf'],['#e2631f','#1d1d1f','#1d1d1f','#f3f1ec']],w:['Subway','Rooftop','Spray Can','Side Street','Night Bus']}};
const SUR_W2=['Club','Riot','Season','Signal','Motion','Theory','Parade','Rush'];
let surG='tee',surHand=[],surAsk=null,surAt=0,surBack=[],surOff=0;
const surDeck={},surSeen={};
const surMix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
// The garment cropped close, so the artwork reads on a small card.
const surPic=(d,big)=>{const k=G[d.garment].k,v=k==='cap'?'60 84 280 290':k==='beanie'?'60 78 280 312':d.garment==='shorts'?'70 18 260 280':k==='pants'?'60 18 280 420':/hoodie|zip/.test(d.garment)?'14 4 372 434':/puffer|vest|bomber|denimj/.test(d.garment)?'14 22 372 416':'14 48 372 390';return garmentSVG(big?d:{...d,logoOn:false,color:'#608fb8'},{lite:true}).replace(/viewBox="[^"]*"/,`viewBox="${v}"`)};
const surSig=d=>[d.garment,d.color,d.fit,d.place,d.logoOn,d.logo.icon,d.logo.font,d.logo.layout,(d.stk||[]).map(k=>k.i+Math.round(k.x)).join()].join('|');

function remix(g){
  const v=rnd(Object.keys(SUR_MIX)),M=SUR_MIX[v],kind=G[g].k,denim=G[g].fab==='denim',P=rnd(M.c);
  const art=()=>{const p=M.g.flatMap(q=>Object.keys(ICON_META).filter(k=>ICON_META[k].group===q));return p.length&&Math.random()<.6?rnd(p):rnd(M.i)};
  const icon=art(),two=art(),font=rnd(M.f),c=P[3],o={n:rnd(M.w)+' '+rnd(SUR_W2),v,fit:G[g].fits&&rnd(G[g].fits),col:denim?rnd(DENIM)[1]:P[0],acc:P[1],logo:{font,icon,layout:'stacked',tc:P[2],ic:c},size:1,stk:[],rips:[]};
  const L=o.logo,sticker=(i,x,y,s,r=0)=>o.stk.push({i,c,x,y,s,r}),free=(la,lt)=>{o.place='free';o.la=la;o.lt=lt};
  if(kind==='cap'){o.place='front';o.size=1.15;L.layout=rnd(['stacked','icon','icon'])}
  else if(kind==='beanie'){o.place='patch';o.size=1.15;L.layout=rnd(['stacked','icon']);if(Math.random()<.5)[[158,228,-10],[200,176,0],[242,228,10]].forEach(p=>sticker(icon,p[0],p[1],.42,p[2]))}
  else if(kind==='pants'){
    const low=g==='shorts';
    ({leg(){L.layout='text';free({x:200,y:150,s:1},{x:250,y:low?150:215,s:1.1,r:90,w:low?95:170});L.icon='none';sticker(icon,152,low?150:215,.62)},
      trail(){o.place='thigh';L.layout='icon';(low?[[152,168]]:[[152,170],[150,240],[148,310]]).forEach((p,i)=>sticker(i%2?two:icon,p[0],p[1],.55,i%2?8:-8))},
      pair(){o.place='thigh';sticker(two,152,low?165:248,.8,-6)}})[rnd(['leg','trail','pair'])]();
    if((denim||g==='shorts'&&o.fit==='Jorts')&&Math.random()<.55){o.stk=[];const c2=rnd(['#f1ede2',P[3]]);surMix(low?[[152,166],[250,172]]:[[150,262],[252,292],[146,340],[248,200]]).slice(0,low?1:3).forEach((p,i)=>o.rips.push({t:i%3===2?'scuff':'threads',x:p[0],y:p[1],s:.9,r:i%2?-6:5,n:6,c:c2}))}
  }
  else if(shapeOf(newDraft(g)).boxes.big){
    const hood=g==='hoodie';
    ({big(){o.place='big';o.size=hood?.8:1},
      wide(){L.layout='text';free({x:200,y:214,s:1.3},{x:200,y:150,s:1.4,w:120});if(hood){o.la.y=205;o.la.s=.9}},
      over(){free({x:200,y:hood?168:190,s:hood?.95:1.6},{x:200,y:hood?252:276,s:1.3,w:125})},
      chest(){o.place='left';sticker(two,164,hood?160:300,hood?.5:1,-10)},
      pattern(){o.place='left';L.layout='icon';[[160,190],[240,190],[200,232],[160,274],[240,274],[200,316]].forEach((p,i)=>sticker(i%2?two:icon,p[0],p[1],.44,i%2?10:-10))}
    })[rnd(hood?['big','over','chest','wide']:['big','big','wide','over','chest','pattern'])]();
  }else{
    o.place=rnd(['left','right']);L.layout=rnd(['stacked','icon','text']);o.size=1.15;
    const x=o.place==='left'?152:248;sticker(two,x,denim?250:128,denim?.7:.5,-6);
    if(Math.random()<.5)sticker(icon,400-x,280,.75,8);
  }
  o.stk=o.stk.filter((k,i,l)=>!/^(bolt|eightball)$/.test(k.i)||!l.some((q,j)=>j<i&&q.i===k.i&&Math.abs(q.y-k.y)<40)); // no twin bolts or 88
  return o;
}

// Deals n looks: the hand-made ideas first, then a mix of those and made-up ones.
function surDeal(g,n,avoid=[]){
  const seen=surSeen[g]=surSeen[g]||[],out=[],bad=new Set(avoid);
  for(let t=0;out.length<n&&t<90;t++){
    let D=surDeck[g];const list=(typeof IDEAS!=='undefined'&&IDEAS[g])||[];
    if(!D||!D.length)D=surDeck[g]=surMix(D?[...list,...list.map(()=>null),null]:list.length?list:[null]);
    let o=D.pop()||remix(g),d;try{d=ideaDraft(g,o)}catch(e){o=remix(g);d=ideaDraft(g,o)}
    const sig=surSig(d);if(bad.has(sig)||(t<60&&seen.includes(sig)))continue;
    // a hand should not be six black shirts or six of the same graphic
    if(t<40&&n>1&&(out.filter(x=>x.d.color===d.color).length>2||out.some(x=>x.d.logo.icon===d.logo.icon&&(x.d.color===d.color||d.logo.icon!=='none')&&x.d.logo.font===d.logo.font))){if(list.includes(o))D.unshift(o);continue}
    const nm=G[g].n,last=nm.split(' ').pop().toLowerCase();
    d.name=o.n?(o.n.toLowerCase().includes(last)?o.n:`${o.n} ${nm}`).slice(0,40):'';
    bad.add(sig);seen.push(sig);out.push({o,d});
  }
  surSeen[g]=seen.slice(-18);return out;
}
function surpriseDraft(g){
  const now=draft&&draft.garment===g?[surSig(draft)]:[],x=surDeal(g,1,now)[0];
  if(sheetOpen&&S.tab==='design')surKeep();
  return x?x.d:ideaDraft(g,remix(g));
}

/* ---------- gallery ---------- */
const surOn=()=>document.querySelector('#modal.on .sur');
function openSurprise(g){
  surG=G[g]?g:'tee';surAsk=null;surAt=performance.now();
  popup(`<div class="sur"><button class="px" data-s="x" aria-label="Close">${UI_IC.x}</button><h2 id="surT">Surprise me</h2>
   <div class="surG" role="group" aria-label="Pick a garment">${Object.keys(G).map(k=>`<button data-s="g" data-v="${k}"></button>`).join('')}</div>
   <p class="surNote" id="surNote" role="status"></p><div class="surGrid" id="surGrid"></div>
   <div class="surFoot"><button class="surMore" data-s="more">${symbol('dice')}<span>More ideas</span></button></div><div id="surAsk"></div></div>`);
  $('modal').firstElementChild.classList.add('surBox');
  surRow();surShow();SFX.play('deal');
  document.querySelector('.surG [aria-pressed=true]').focus({preventScroll:true});
}
function surRow(){
  document.querySelectorAll('.surG button').forEach(b=>{
    const k=b.dataset.v,open=S.unl.includes(k),on=k===surG;
    b.classList.toggle('lock',!open);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',G[k].n+(open?'':`, locked, ${money(G[k].u)}`));
    b.innerHTML=surPic(newDraft(k))+`<b>${G[k].n}</b>`+(open?'':`<i>${UI_IC.lock}${money(G[k].u)}</i>`);
    if(on)b.parentNode.scrollLeft=b.offsetLeft-(b.parentNode.clientWidth-b.offsetWidth)/2;
  });
}
function surShow(){
  const open=S.unl.includes(surG),grid=$('surGrid');surHand=surDeal(surG,6,surHand.map(x=>surSig(x.d)));
  $('surNote').innerHTML=open?'Tap a look, then make it yours.':`${UI_IC.lock}<span>Tap a look to unlock it for ${money(G[surG].u)}.</span>`;
  $('surNote').classList.toggle('lock',!open);
  grid.innerHTML=surHand.map(({o,d},i)=>{const t=SUR_TAG[o.v]||SUR_TAG.clean;return `<button class="surCard" data-s="use" data-v="${i}" style="--i:${i};--t:${i%2?6:-6}deg"><span class="pic">${surPic(d,1)}</span><b>${esc(o.n||G[surG].n)}</b><small style="background:${t[1]};color:${t[2]}">${t[0]}</small></button>`}).join('');
  grid.scrollTop=0;
}
function surUse(i){
  const x=surHand[i];if(!x)return;
  if(!S.unl.includes(surG)){surAsk=i;return surLock()}
  surKeep();closeModal();draft=clone(x.d);editId=null;designPage='piece';
  if(sheetOpen&&S.tab==='design')render();else go('design');
  $('pv')?.classList.add('dealt');SFX.play('perfect');toast(rnd(['Nice pick! Make it yours.','That looks fire! Make it yours.','Great taste! Now make it yours.']));surChip();
}
function surLock(){
  const g=G[surG],x=surHand[surAsk],short=g.u-S.cash;
  $('surAsk').innerHTML=`<div class="surPanel" role="alertdialog" aria-labelledby="surQ"><div class="pic">${surPic(x.d,1)}</div><h3 id="surQ">${short>0?'Not enough cash yet':`Unlock the ${g.n}?`}</h3>
   <p>${short>0?`The ${g.n} costs ${money(g.u)}. You have ${money(Math.floor(S.cash))}, so you need ${money(Math.ceil(short))} more.`:`It costs ${money(g.u)}. You have ${money(S.cash)}. You keep it forever, and this look is ready to sew.`}</p>
   <div class="surBtns"><button class="btn ghost" data-s="back">Keep looking</button>${short>0?'':`<button class="btn go" data-s="buy">Unlock ${money(g.u)}</button>`}</div></div>`;
  document.querySelector('.surPanel button:last-child').focus({preventScroll:true});SFX.play(short>0?'knock':'pop');
}
function surUnask(){const i=surAsk;surAsk=null;$('surAsk').innerHTML='';document.querySelectorAll('.surCard')[i]?.focus({preventScroll:true})}
function surClose(){closeModal();document.querySelector('.surBtn')?.focus({preventScroll:true})}
document.getElementById('modal').addEventListener('click',e=>{
  if(!surOn())return;
  const b=e.target.closest('[data-s]'),k=b?.dataset.s;
  if(e.isTrusted&&performance.now()-surAt<350)return;            // second half of a double tap
  if(!b){if(e.target.id==='modal')surClose();else if(e.target.id==='surAsk')surUnask();return}
  if(k==='x')surClose();
  else if(k==='g'){if(b.dataset.v===surG)return;surG=b.dataset.v;surHand=[];document.querySelectorAll('.surG button').forEach(x=>x.setAttribute('aria-pressed',x===b));b.scrollIntoView({inline:'center',block:'nearest',behavior:calmMode()?'auto':'smooth'});surShow();SFX.play('pop')}
  else if(k==='more'){surShow();SFX.play('card')}
  else if(k==='use')surUse(+b.dataset.v);
  else if(k==='back')surUnask();
  else if(k==='buy'){const i=surAsk;if(!buyGarment(surG))return surLock();surAsk=null;SFX.play('levelup');save();hud();surUse(i)}
});
// Runs before the game's own Escape handler, which would close the studio as well.
addEventListener('keydown',e=>{
  if(!surOn())return;
  if(e.key==='Escape'){e.stopImmediatePropagation();surAsk===null?surClose():surUnask()}
  else if(e.key==='Tab'){const L=[...document.querySelectorAll(surAsk===null?'.sur button':'.surPanel button')],a=L[0],z=L[L.length-1],at=document.activeElement;if(!L.includes(at)||at===(e.shiftKey?a:z)){e.preventDefault();(e.shiftKey?z:a).focus()}}
},true);

/* ---------- undo ---------- */
// Remembers the draft that a surprise is about to replace, and drops the selection frame.
function surKeep(){if(!draft)return;selKind='';surBack.push({d:clone(draft),e:editId,p:designPage});surBack=surBack.slice(-12);surChip()}
function surChip(){
  let c=$('surUndo');if(!c){c=document.createElement('button');c.id='surUndo';c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3"/></svg>Undo';c.setAttribute('aria-label','Undo, bring back my last look');c.onclick=surUndoGo;$('sheet').appendChild(c)}
  c.classList.add('on');clearTimeout(surOff);surOff=setTimeout(surForget,9000);
}
function surForget(){clearTimeout(surOff);surBack=[];$('surUndo')?.classList.remove('on')}
function surUndoGo(){
  const b=surBack.pop();if(!b)return surForget();
  draft=b.d;editId=b.e&&designById(b.e)?b.e:null;designPage=b.p;render();$('pv')?.classList.add('dealt');SFX.play('flip');
  if(surBack.length)surChip();else surForget();
}
document.getElementById('panel').addEventListener('click',e=>{if(e.target.closest('[data-a=save],[data-a=newD],[data-a=edit]'))surForget()},true);
