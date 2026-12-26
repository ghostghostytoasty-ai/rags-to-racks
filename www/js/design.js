// DESIGN STUDIO and WARDROBE. Exposes RR.openDesign(i,{unlock,first,done}) and RR.openWardrobe(tab).
// The studio edits a clone E.d; nothing touches S before the player presses the big button.
(()=>{
const el=(c,h='')=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;return e};
const q=(s,r)=>(r||E.el).querySelector(s);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let E=null,W=null;                                   // the open studio, the open wardrobe

/* ---------- the paint shelf ---------- */
const PAINT=[['Midnight','#1d1d1f'],['Snowy','#f3f1ec'],['Cherry','#c8262c'],['Tangerine','#e2631f'],['Banana','#f2c230'],['Slime','#8ed63a'],['Jungle','#3ca35a'],['Minty','#8fe0c0'],['Lagoon','#1fa59d'],['Sky','#6fc3f2'],['Royal','#2747a8'],['Deep Sea','#1f2a44'],
 ['Grape','#6d4bb0'],['Lilac','#b79cf0'],['Bubblegum','#ff8ac0'],['Blush','#e8a7b8'],['Neon','#ff3d8b'],['Burgundy','#6d1f2b'],['Cocoa','#5b4031'],['Caramel','#c98c5b'],['Desert','#e6d0a2'],['Swamp','#5d6133'],['Foggy','#a3a5a8'],['Shadow','#3b3c3f']];
const paintsFor=d=>fabOf(d)==='denim'?DENIM.concat(PAINT):PAINT;
const near=(list,c)=>list.reduce((b,p)=>cdist(p[1],c)<b[0]?[cdist(p[1],c),p]:b,[1e9,list[0]])[1];
const trendCol=c=>S.trend&&near(TREND_COL,c)[0]===S.trend.col;
// Fun ones first, with a few premium ones in between.
const ICO='ghost cat flame skull mushroom alien hotskull bolt frog cherry eyeball bat dragon teddy planet dice heart smile shark donut pizza controller duck barbed axolotl butterfly crown cactus dino ufo disco storm sneaker ramen star bee robot rocket palm paw boombox eightball capybara sun bomb fangs diamond moon rose snake spark unicorn arrow'.split(' ').filter(k=>PICART[k]);
const ALLIC=REAL.concat(ICO);
// Letter styles in shelf order. The names live in FONTS (garment.js); fx is the edge that suits the letters.
const LETTERS=[['UnifrakturMaguntia','line'],['Archivo Black',''],['Permanent Marker','pop'],['Anton','pop'],['Pacifico','line'],['Bebas Neue','line'],['Rubik Mono One','pop'],['Playfair Display',''],['Rock Salt',''],['Monoton','']],fontName=f=>(FONTS.find(x=>x[0]===f)||FONTS[0])[1];
const PATS='flames checker camo tiedye stars leopard stripes cow daisy drip dip hearts galaxy waves splat zebra plaid bolts mine'.split(' ').filter(k=>PAT[k]);
const FIRSTCOL=['#c8262c','#f2c230','#3ca35a','#2747a8','#6d4bb0','#ff8ac0','#1d1d1f','#f3f1ec'], FIRSTIC=['r_star','r_bolt','r_skull','r_flame','r_crown','r_wingheart','ghost','cat','mushroom','alien'];
// Dice recipes: [garment, partner color, text]. Every row was picked by eye, so a random roll always looks planned.
const RECIPE=[['#1d1d1f','#f95348','#fff3d9'],['#1d1d1f','#8ed63a','#8ed63a'],['#1d1d1f','#ff3d8b','#ff8ac0'],['#1d1d1f','#f2c230','#f2c230'],['#f3f1ec','#c8262c','#c8262c'],['#f3f1ec','#2747a8','#2747a8'],['#f3f1ec','#1d1d1f','#1d1d1f'],['#f3f1ec','#3ca35a','#3ca35a'],['#c8262c','#1d1d1f','#fff3d9'],['#c8262c','#f2c230','#f2c230'],['#2747a8','#f2c230','#fff3d9'],['#2747a8','#ff8ac0','#ff8ac0'],['#6d4bb0','#8ed63a','#8ed63a'],['#6d4bb0','#ff8ac0','#fff3d9'],['#3ca35a','#f3f1ec','#fff3d9'],['#ff8ac0','#c8262c','#fff3d9'],['#ff8ac0','#6d4bb0','#6d4bb0'],['#f2c230','#1d1d1f','#1d1d1f'],['#f2c230','#6d4bb0','#6d4bb0'],['#e2631f','#1f2a44','#fff3d9'],['#8fe0c0','#ff3d8b','#1f2a44'],['#6fc3f2','#f3f1ec','#fff3d9'],['#1f2a44','#e2631f','#ffc531'],['#b79cf0','#1f2a44','#1f2a44'],['#e6d0a2','#5b4031','#5b4031'],['#1fa59d','#e2631f','#fff3d9'],['#6d1f2b','#e8a7b8','#fff3d9']];
const NAMES=['Night Shift','Lucky Ghost','No Naps','Extra Fries','Loud Moon','Moon Milk','Toast Club','Big Pigeon','Odd Socks','Soft Riot','Late Again','Hot Soup','Wild Snail','Zero Chill','Nice Mess','Cold Pizza','Bad Haircut','Third Nap','Tiny Giants','Free Snacks','Oops Studio','Secret Frog','Rude Cloud','Lost Remote','Good Trouble','Brain Freeze','Sleepy Wolf','Plan B','Not Homework','Socks First'];
const COOL=['Looks sick!','So fresh!','Pure fire!','That slaps!','Iconic!','Too good!'];

/* ---------- words: 18 letters, and a small filter ---------- */
// The list is stored shifted by 13 letters so nobody has to read it here. First list matches anywhere, second only whole words.
const un=s=>s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' ');
const BADIN=un('shpx fuvg ovgpu phag avttn avttre snttbg cbea uvgyre chffl juber fyhg').map(w=>new RegExp([...w].join('+')+'+')),BADW=un('nff frk encr qvpx pbpx anmv xxx phz');
const nice=t=>{let s=String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[013457@$!|]/g,c=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t','@':'a',$:'s','!':'i','|':'i'}[c])).replace(/[^a-z ]/g,'');
 s=s.replace(/\b([a-z]) (?=[a-z]\b)/g,'$1');return !BADIN.some(r=>r.test(s))&&!s.split(/ +/).some(w=>BADW.includes(w)||BADW.includes(w.replace(/s$/,'')))};
const clean=t=>String(t||'').replace(/[<>"\n\r]/g,'').replace(/\s+/g,' ').slice(0,18);
RR.niceText=nice;

/* ---------- premium: one fixed price, shown on the tile, bought once, yours on every piece ---------- */
const owns=(k,p)=>!p||S.owned.includes(k);
function buy(key,name,price,pic,then,note='Yours forever, on everything you make.'){
 const poor=S.gems<price;
 const w=UI.modal({id:'dzBuy',cls:'dzBuy',close:true,back:true,html:`<div class="pic">${pic}</div><h2>${esc(name)}</h2><p>${note}</p><button class="btn big wide ${poor?'violet':'blue'}" data-act="dzBuyGo">${icon('gem')}${poor?`Need ${price-S.gems} more`:price}</button><small class="bal">You have ${icon('gem')} ${short(S.gems)}</small>`});
 RR.act.dzBuyGo=()=>{if(poor){UI.close(w);return RR.openStore?.()}if(!RR.spendGems(price))return;S.owned=[...S.owned,key];RR.save(true);UI.close(w);SFX.play('fever');SFX.buzz(30);UI.confetti(40);then()}}

// All letter styles load early, so names are measured with their real width.
if(document.fonts)FONTS.forEach(f=>document.fonts.load(`30px '${f[0]}'`).catch(()=>0));

/* ---------- small pictures ---------- */
const _pic={},picIcon=(k,col)=>_pic[k+(col||'')]||(_pic[k+(col||'')]=`<svg viewBox="-7 -7 114 114">${artSVG(k,col)}</svg>`);
const mini=(d,o)=>garmentSVG(d,{lite:true,...o});
const BOX={hoodie:18,zip:18,puffer:28,vest:28};
// The part of the 400x440 drawing that the garment really fills, so it can be shown as large as possible.
function frameOf(d){const s=shapeOf(d),y=(BOX[d.garment]??(s.top===50?44:s.top))-4;return{x:s.bx[0]-6-(d.garment==='cap'?8:0),y,w:s.bx[1]-s.bx[0]+12+(d.garment==='cap'?16:0),h:(d.garment==='beanie'?378:s.hem+6)-y}}
const crop=(svg,d,pad=8)=>{const b=frameOf(d);return svg.replace('viewBox="0 0 400 440"',`viewBox="${b.x-pad} ${b.y-pad} ${b.w+pad*2} ${b.h+pad*2}"`)};
const thumb=d=>crop(mini(d),d);
// A pattern color that shows up on this cloth.
const patCol=(k,d)=>cdist(PAT[k].c,d.color)>70?PAT[k].c:lum(d.color)>.5?shade(d.color,-.6):'#f3f1ec';
function patTile(k,d){const A=PAT[k],u='pp'+k;return `<svg viewBox="${A.w?'0 0 130 130':'90 60 220 220'}" preserveAspectRatio="xMidYMid slice"><defs>${patDefs({...d,pat:k,pc:d.pat===k?d.pc:patCol(k,d),garment:'tee'},u,{hem:285,top:60,mid:170})}</defs><rect width="400" height="440" fill="${d.color}"/><rect width="400" height="440" fill="url(#${u}pt)"/></svg>`}
const ink=(b,vb='0 0 48 48')=>`<svg viewBox="${vb}"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${b}</g></svg>`;
const PIC={
 color:()=>ink(`<path d="M24 5c12 0 20 8 20 18 0 7-5 10-11 9-5-1-7 2-5 5 2 4 0 7-5 6C11 42 4 34 4 24 4 13 13 5 24 5Z" fill="#fff3da"/><circle cx="15" cy="17" r="4" fill="#f95348"/><circle cx="26" cy="12" r="4" fill="#ffc531"/><circle cx="35" cy="20" r="4" fill="#46b4ff"/><circle cx="13" cy="28" r="4" fill="#63d07f"/>`),
 art:()=>picIcon('ghost'),
 text:()=>ink(`<path d="M5 38L16 9h6l11 29h-7l-2-7H14l-2 7ZM16 25h6l-3-9Z" fill="#46b4ff" stroke-width="2.6"/><path d="M44 21v17h-5v-2c-6 5-13 1-12-5 0-6 7-7 12-5 0-4-5-4-10-2l-1-4c8-4 16-3 16 1Z" fill="#ffc531" stroke-width="2.6"/>`),
 pat:()=>ink(`<rect x="5" y="5" width="38" height="38" rx="8" fill="#fff3da"/><path d="M5 17.5V13q0-8 8-8h4.500v12.500ZM17.500 17.500H30V30H17.500ZM30 5h5q8 0 8 8v4.500H30ZM5 30h12.500v13H13q-8 0-8-8ZM30 30h13v5q0 8-8 8h-5Z" fill="#ff5d7a" stroke-width="2"/>`),
 fit:()=>ink(`<path d="M17 7q7 6 14 0l12 6-4 12-6-2v18H15V23l-6 2-4-12Z" fill="#46c5bd"/><path d="M19 32h10M22 29l-3 3 3 3M26 29l3 3-3 3" stroke-width="2.600"/>`),
 more:()=>ink(`<path d="M8 5h32q3 0 3 3v20L28 43H8q-3 0-3-3V8q0-3 3-3Z" fill="#a06bff"/><path d="M43 28H31q-3 0-3 3v12Z" fill="#d9c4ff"/><path d="M22 11l3.500 7.500 8 1-6 5.500 1.500 8-7-4-7 4 1.500-8-6-5.500 8-1Z" fill="#ffc531" stroke-width="2.400"/>`),
 draw:()=>ink(`<path d="M32 5l11 11-25 25-13 3 3-13Z" fill="#ffc531"/><path d="M32 5l11 11-5 5-11-11Z" fill="#ff8aa0"/><path d="M8 31l9 9-12 4Z" fill="#ffe6c4"/>`),
 none:()=>ink(`<circle cx="24" cy="24" r="17" stroke="#b9a68f" stroke-width="5"/><path d="M12 36L36 12" stroke="#b9a68f" stroke-width="5"/>`),
 dice:()=>picIcon('dice'),
 gift:()=>icon('gift'),
 undo:()=>ink(`<path d="M18 9L7 19l11 10M8 19h19q13 0 13 11T27 41h-8" stroke-width="5"/>`),
 eraser:()=>ink(`<path d="M28 7l14 13-20 21H12l-6-6Z" fill="#ff8aa0"/><path d="M17 18l15 13L22 41H12l-6-6Z" fill="#fff"/>`),
 mirror:()=>ink(`<path d="M24 4v40" stroke-dasharray="4 5"/><path d="M18 12v24H4Z" fill="#46c5bd"/><path d="M30 12v24h14Z" fill="#fff"/>`),
 bin:()=>ink(`<path d="M10 14h28l-3 29H13Z" fill="#dfe6f2"/><path d="M6 13h36M19 12V6h10v6M20 21v14M28 21v14"/>`),
 edge:()=>ink(`<path d="M24 6l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z" fill="#ffc531" stroke-width="6"/>`),
 turn:()=>ink(`<path d="M38 24a14 14 0 1 1-5-11M33 4v10h-10" stroke-width="5" stroke="#fff"/>`),
 pencil:()=>PIC.draw()};
// The hero wearing the design. hero.js is another module: fall back to the plain garment if it is not there.
function heroIn(d,o={}){const k=d&&G[d.garment].k,slot=k==='pants'?'pants':k==='top'?'top':'hat';try{if(typeof heroSVG==='function')return heroSVG({...S.hero,...(d?{[slot]:d}:{}),mood:'happy',...o})}catch(e){console.error('hero',e)}return ''}
const canWear=()=>typeof heroSVG==='function';

/* ================= THE STUDIO ================= */
const secondName=d=>({tee:'Sleeves',crew:'Sleeves',hoodie:'Sleeves',zip:'Sleeves',denimj:'Sleeves',bomber:'Sleeves',puffer:'Sleeves',vest:'Bottom',cap:'Brim',beanie:'Cuff'}[d.garment]||'One leg');
const trimName=d=>['hoodie','zip','sweats','shorts'].includes(d.garment)&&d.fit!=='Jorts'?'Strings':d.garment==='bomber'?'Cuffs':d.garment==='beanie'?'Patch':'';
const TABS=[['color','Color'],['art','Picture'],['text','Words'],['pat','Pattern'],['fit','Fit'],['more','Stickers'],['draw','Draw']];
const tabsFor=d=>TABS.filter(t=>t[0]!=='fit'||G[d.garment].fits);
function subsFor(){const d=E.d,L=d.logo;return{color:[['main','Main'],['two',secondName(d)],...(trimName(d)?[['trim',trimName(d)]]:[])],art:[['real','Real'],['pick','Cartoon'],['col','Color'],['look','Look'],['spot','Spot']],text:[['words','Words'],['font','Letters'],['col','Color'],['look','Look']],pat:[['pick','Pattern'],['col','Color'],['fin','Finish']],fit:[],more:[['real','Real'],['stk','Cartoon'],['col','Color'],...(ripsOK(d)?[['rip','Rips']]:[])],draw:[]}[E.tab]}

RR.openDesign=(i=0,o={})=>{
 if(E||W)return;UI.closeSheet();const g=FLOORS[i]?.g||'tee',saved=S.floors[i]?.design;
 const old=saved&&upgradeOld(clone(saved)),d=o.first?firstDraft():o.look?clone(o.look):o.unlock||!saved?freshFor(g):old;
 E={i,g,o,d,undo:o.look&&old?[JSON.stringify(old)]:[],tab:o.first?'first':'color',sub:'main',sel:null,start:JSON.stringify(o.look&&old||d),prev:document.body.dataset.full,rolls:0};
 document.body.dataset.full='design';E.el=el('dz'+(o.first?' first':''),o.first?firstHTML():studioHTML());$('full').appendChild(E.el);E.el.classList.toggle('calm',calmMode());
 bindStage();E.ro=new ResizeObserver(()=>E&&place());E.ro.observe(q('.dzStage'));stageColor();draw();if(!o.first)tray();SFX.play('whoosh');
 Promise.all(FONTS.map(f=>document.fonts.load(`30px '${f[0]}'`).catch(()=>0))).then(()=>{if(E?.d===d){fitWords(d);draw()}});
 const rig=q('.dzRig');if(!calmMode())rig.animate([{transform:'translateY(-110%) rotate(-8deg)'},{transform:'translateY(0) rotate(5deg)',offset:.6},{transform:'rotate(-3deg)',offset:.8},{transform:'none'}],{duration:620,easing:'ease-out'})};
// Designs from v2 open fine; a missing design gets a good starting point.
const upgradeOld=d=>({...newDraft(d.garment),...d,logo:{...newDraft(d.garment).logo,...(d.logo||{}),art:d.logo?.art??1}});
function freshFor(g){const d=newDraft(g),r=rnd(RECIPE.filter(r=>S.floors.every(f=>f.design?.color!==r[0])))||rnd(RECIPE);d.color=G[g].fab==='denim'?rnd(DENIM)[1]:r[0];d.logo.art??=1;
 const p=Object.keys(PAT).filter(k=>!PAT[k].$);if(g!=='denimj'&&g!=='jeans')d.sc=r[1];else if(Math.random()<.5){d.pat=rnd(p);d.pc=r[1]}
 d.accent=r[1];fixText(d,r[2]);if(d.logo.icon==='none')d.logoOn=true;return d}
const fixText=(d,c)=>{const L=d.logo;if(cdist(L.tc||'#ffffff',d.color)<120)L.tc=c&&cdist(c,d.color)>120?c:lum(d.color)>.55?'#1d1d1f':'#fff3d9'};
function firstDraft(){const d=newDraft('tee');d.color=rnd(['#c8262c','#2747a8','#6d4bb0','#1d1d1f']);const k=rnd(FIRSTIC.slice(0,8).filter(k=>cdist(PICART[k].c,d.color)>110));Object.assign(d.logo,{text:rnd(NAMES),icon:k,ic:PICART[k].c,tc:'#fff3d9',fx:'pop',art:1,layout:'stacked'});nameFont(d.logo);d.place='big';d.size=1.12;return loose(d)}
const nameFont=L=>{L.font=rnd(['Archivo Black','Permanent Marker','Permanent Marker']);L.fx='pop'};
// Words and picture come off their fixed spot, looking the same, so a finger can move them.
const loose=d=>{if(d.place!=='free'){Object.assign(d,freed(d));d.place='free'}return fitWords(d)};
// Loose words shrink when a longer name or wider letters would run off the cloth, and grow back up to the size the player chose.
function fitWords(d){const t=d.lt;if(d.place!=='free'||!t||!d.logo.text)return d;const a=Math.abs(Math.sin((t.r||0)*Math.PI/180)),k=G[d.garment].k,max=k==='top'?a>.7?290:186:k==='pants'?a>.7?280:120:150;t.w0??=t.s||1;t.s=clamp(Math.min(t.w0,max/(textBox(d.logo)[0]-10)),.2,4);return d}

const stageHTML=`<div class="dzStage"><i class="dzRays"></i><i class="dzDots"></i><i class="dzFloor"></i><div class="dzRig"><div class="dzG"></div></div><div class="dzSel" hidden><button class="d" data-act="dzDel" aria-label="Remove">${icon('close')}</button><button class="g" aria-label="Turn and resize">${PIC.turn()}</button><em>Drag me!</em></div><div class="dzFx"></div></div>`;
const surBtn=()=>`<button class="btn violet dzSurp${S.flags?.sur?'':' new'}" data-act="dzSur">${PIC.gift()}<span>Surprise<br>Me</span></button>`;
const studioHTML=()=>`${stageHTML}
 <header class="dzTop"><button class="x" data-act="dzClose" aria-label="Close">${icon('close')}</button><div class="dzTag"><b></b><small></small></div>${S.trend?`<button class="dzTrend" data-act="dzTrend" aria-label="Trend match"><i style="background:${S.trend.hex}"></i>${`<span>${picIcon(S.trend.icon)}</span>`}<em>${icon('star')}${icon('star')}</em><b></b></button>`:''}</header>
 <div class="dzSide">${canWear()?`<button data-act="dzWear" aria-label="Try it on">${heroHead({...S.hero,hat:null})}<small>Try on</small></button>`:''}</div>
 <div class="dzSide mix"><button class="dzDice" data-act="dzRoll" data-fast="1" data-quiet="1" aria-label="Mix it up">${PIC.dice()}<small>Mix it</small></button></div>
 <section class="dzTray"><div class="dzSubs"></div><div class="dzBody"></div><nav class="dzTabs"></nav>
 <footer>${surBtn()}<button class="btn grey dzUn" data-act="dzUndo" data-fast="1" data-quiet="1" aria-label="Undo">${PIC.undo()}</button><button class="btn green big dzDone${E.o.unlock?' two':''}" data-act="dzDone">${E.o.unlock?`Open floor <small>${money(FLOORS[E.i].unlock)}</small>`:'Done!'}</button></footer></section>`;

/* ---------- drawing the garment ---------- */
let fullT=0;
function draw(kind){if(!E)return;const h=q('.dzG'),d=E.d;clearTimeout(fullT);
 if(E.worn){h.innerHTML=heroIn(d);h.classList.add('hero')}
 else{h.classList.remove('hero');const old=h.querySelector('svg:last-child');if(kind==='color'&&old&&!calmMode()){ // new paint washes over the old one
   h.querySelectorAll('.old').forEach(x=>x.remove());old.classList.add('old');h.insertAdjacentHTML('beforeend',mini(d));const n=h.lastElementChild;n.animate([{clipPath:'circle(0% at 50% 62%)'},{clipPath:'circle(75% at 50% 62%)'}],{duration:330,easing:'ease-in'}).onfinish=()=>old.remove()}
  else h.innerHTML=mini(d);
  fullT=setTimeout(()=>{if(E&&!E.worn&&!E.drag)h.innerHTML=garmentSVG(E.d)},520)}
 place();info();if(kind)react(kind)}
function place(){const st=q('.dzStage'),W=st.clientWidth,H=st.clientHeight,b=frameOf(E.d),top=E.o.first?6:parseFloat(getComputedStyle(st).getPropertyValue('--top'))||60,room=H-top-26,k=Math.min((W-(E.o.first?40:28))/b.w,room/b.h,1.45);
 E.k=k;E.x=W/2-(b.x+b.w/2)*k;E.y=top+(room-b.h*k)/2-b.y*k;const h=q('.dzG');Object.assign(h.style,{width:400*k+'px',height:440*k+'px',left:E.x+'px',top:E.y+'px'});
 if(E.worn){const s=h.querySelector('svg');if(s){Object.assign(h.style,{left:'0px',top:top+'px',width:W+'px',height:room+2+'px'})}}
 E.el.style.setProperty('--tray',q('.dzTray').offsetHeight+6+'px');E.el.style.setProperty('--tray',q('.dzTray').offsetHeight+6+'px');st.style.setProperty('--foot',E.y+(b.y+b.h)*k+'px');showSel()}
const nameOf=d=>{const c=near(paintsFor(d),d.color)[0],L=d.logo;return c+' '+(d.logoOn&&L.icon==='image'?'Doodle':d.pat&&PAT[d.pat]&&Math.abs(L.icon?.length||0)%2?PAT[d.pat].n:d.logoOn&&PICART[L.icon]?PICART[L.icon].n:d.pat&&PAT[d.pat]?PAT[d.pat].n:G[d.garment].n)};
function info(){if(E.o.first)return;const d=E.d;d.name=nameOf(d);q('.dzTag b').textContent=d.name;q('.dzTag small').textContent=(d.fit&&d.fit!=='Regular'?d.fit+' ':'')+G[d.garment].n;q('[data-act=dzUndo]').classList.toggle('off',!E.undo.length);
 const t=q('.dzTrend');if(!t)return;const a=trendCol(d.color)?1:0,b=d.logoOn!==false&&looksLike(d.logo.icon)===S.trend.icon?1:0,n=a+b;t.children[0].classList.toggle('on',!!a);t.children[1].classList.toggle('on',!!b);
 const stars=t.querySelectorAll('.ic');stars.forEach((s,j)=>s.classList.toggle('on',j<n));t.lastElementChild.textContent=n?'x'+trendMult(d).toFixed(2).replace(/0$/,'').replace(/\.0?$/,''):'Trend';t.classList.toggle('hot',n===2);
 if(E.tn!=null&&n>E.tn){SFX.play(n===2?'perfect':'trend');t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');const s=stars[n-1];if(!calmMode())s.animate([{transform:'scale(3) rotate(-90deg)'},{transform:'scale(.8)'},{transform:'none'}],{duration:480});if(n===2){UI.toast('On trend! This floor earns more.','star');spray('#ffc531',14)}}E.tn=n}

/* ---------- the garment reacts ---------- */
function react(kind){if(calmMode()||!E)return;const h=q('.dzG'),K={
  color:[{transform:'none'},{transform:'scale(1.05,.93)'},{transform:'scale(.96,1.05)'},{transform:'scale(1.015,.99)'},{transform:'none'}],
  stamp:[{transform:'scale(.94)'},{transform:'scale(1.06)'},{transform:'scale(.985)'},{transform:'none'}],
  swish:[{transform:'none'},{transform:'skewX(-7deg) rotate(-3deg)'},{transform:'skewX(6deg) rotate(2.500deg)'},{transform:'skewX(-3deg)'},{transform:'none'}],
  poke:[{transform:'none'},{transform:'scale(.95,1.03) rotate(2deg)'},{transform:'scale(1.03,.98) rotate(-1.500deg)'},{transform:'none'}]}[kind]||[];
 E.anim?.cancel();E.anim=h.animate(K,{duration:kind==='swish'?520:400,easing:'ease-out'});
 if(kind==='color')spray(E.splash||E.d.color,12);
 if(kind==='stamp'){const L=E.d.logo;spray(L.ic,8,1)}}
// Paint drops, or little stars, thrown out from the middle of the garment.
function spray(col,n,star){if(calmMode()||!E)return;const fx=q('.dzFx'),st=q('.dzStage'),x=st.clientWidth/2,y=E.y+220*E.k;for(let i=0;i<n;i++){const e=document.createElement('i');e.className=star?'st':'dr';e.style.background=col;fx.appendChild(e);const a=Math.random()*6.283,v=90+Math.random()*120,s=.5+Math.random()*1.1;
  e.animate([{transform:`translate(${x+Math.cos(a)*40}px,${y+Math.sin(a)*40}px) scale(${s*.3})`,opacity:1},{transform:`translate(${x+Math.cos(a)*v}px,${y+Math.sin(a)*v}px) scale(${s})`,opacity:1,offset:.5},{transform:`translate(${x+Math.cos(a)*v*1.15}px,${y+Math.sin(a)*v+70}px) scale(${s*.2})`,opacity:.8}],{duration:560+Math.random()*260,easing:'ease-out'}).onfinish=()=>e.remove()}}
function stageColor(){const c=E.d.color,[r,g,b]=rgb(c),mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;let h=0;if(mx>mn){const f=mx-mn;h=mx===r?(g-b)/f%6:mx===g?(b-r)/f+2:(r-g)/f+4;h=(h*60+360)%360}
 // The backdrop is the opposite color of the cloth, so any choice pops.
 const H=s<.18?(lum(c)>.5?262:28):(h+172)%360,L=lum(c)>.6?40:62;E.el.style.setProperty('--bg',`hsl(${H} ${s<.18?70:52}% ${L}%)`);E.el.style.setProperty('--bg2',`hsl(${(H+14)%360} 50% ${L-24}%)`)}

/* ---------- change = undo step + redraw + reaction ---------- */
function change(fn,kind,o={}){E.undo.push(JSON.stringify(E.d));if(E.undo.length>60)E.undo.shift();fn(E.d);sync(E.d);if(kind==='color')stageColor();draw(kind);if(!o.keep)tray(1);
 if(o.sfx!==0)SFX.play(o.sfx||{color:'bubble',stamp:'stamp',swish:'whoosh'}[kind]||'pop');SFX.buzz(8)}
// designKey() in ui.js decides when the world redraws a print. It reads the logo, so pattern and second color ride along there.
const sync=d=>{d.logo.v=[d.pat||0,d.pc||0,d.sc||0].join()};

/* ---------- the tray ---------- */
const swatch=(act,c,cur,n='',extra='')=>`<button class="sw${cur===c?' on':''}" data-act="${act}" data-fast="1" data-quiet="1" data-v="${c}" aria-label="${n||c}"><i style="background:${c}"></i>${extra}</button>`;
const tile=(act,v,on,pic,label='',o={})=>`<button class="tl${on?' on':''} ${o.cls||''}" data-act="${act}" data-fast="1" data-quiet="1" data-v="${v}" aria-label="${esc(o.aria||label||v)}">${pic}${label?`<small>${esc(label)}</small>`:''}${o.price?`<b class="gem">${icon('gem')}${o.price}</b>`:''}${o.star?`<u>${icon('star')}</u>`:''}</button>`;
const colors=(act,cur,o={})=>(o.none?tile(act,'',!okHex(cur),PIC.none(),o.none,{cls:'rnd'}):'')+(o.list||PAINT).map(([n,c])=>swatch(act,c,cur,n,o.trend&&trendCol(c)?`<u>${icon('star')}</u>`:'')).join('');
const TRAY={
 color(d){return E.sub==='main'?colors('dzColor',d.color,{list:paintsFor(d),trend:1}):E.sub==='two'?colors('dzTwo',d.sc,{none:'Same'}):colors('dzTrim',d.accent)},
 art(d){const L=d.logo;
  if(E.sub==='col')return tile('dzIc','natural',isArt(L.icon,L.art)&&L.ic===PICART[L.icon]?.c,PICART[L.icon]?picIcon(L.icon):PIC.none(),'Original')+colors('dzIc',L.ic);
  if(E.sub==='look')return [[1,'print','Cartoon'],[0,'print','One color'],[1,'puff','Puffy'],[1,'embroid','Stitched']].map(([a,s,n])=>tile('dzLook',a+s,!!L.art===!!a&&L.style===s,sample(d,{art:a,style:s,layout:'icon'}),n,{cls:'wide'})).join('');
  if(E.sub==='spot')return spots(d).map(([p,z,n])=>tile('dzSpot',p+'|'+z,d.place===p&&Math.abs((d.size||1)-z)<.06,thumb({...d,place:p,size:z}),n,{cls:'tall'})).join('');
  const hot=k=>S.trend&&looksLike(k)===S.trend.icon,list=[...(E.sub==='real'?REAL:ICO)].sort((a,b)=>hot(b)-hot(a));
  return tile('dzIcon','none',!d.logoOn||L.icon==='none',PIC.none(),'',{aria:'No picture'})+(imgOf({...L,icon:'image'})?tile('dzIcon','image',d.logoOn&&L.icon==='image',`<img src="${L.img}" alt="">`,'',{aria:'My drawing'}):'')+list.map(k=>tile('dzIcon',k,d.logoOn&&L.icon===k,picIcon(k),'',{aria:PICART[k].n,price:owns('ic_'+k,PICART[k].$)?0:PICART[k].$,star:hot(k)})).join('')},
 text(d){const L=d.logo;
  if(E.sub==='font')return LETTERS.map(([f])=>tile('dzFont',f,L.font===f,`<span class="ft" style="font-family:'${f}'">${esc((L.text||'Abc').split(' ')[0].slice(0,8))}</span>`,fontName(f),{cls:'wide'})).join('');
  if(E.sub==='col')return colors('dzTc',L.tc);
  if(E.sub==='look')return [['','Flat'],['line','Outline'],['pop','3D']].map(([v,n])=>tile('dzFx',v,(L.fx||'')===v,`<svg viewBox="0 0 200 110" style="background:${d.color}">${logoInner({...L,fx:v,one:1,layout:'text',icon:'none',text:(L.text||'Abc').split(' ')[0].slice(0,8)},'fx'+v).replace(/ y="/g,' dy="-45" y="')}</svg>`,n,{cls:'wide',aria:n})).join('');
  return `<div class="dzWords"><label class="dzIn"><input id="dzText" maxlength="18" value="${esc(L.text||'')}" placeholder="Your words" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done">${PIC.draw()}</label><div class="lay">${[['stacked','Stack'],['inline','Side'],['text','Words'],['icon','Picture'],['badge','Badge'],...(S.logo?.pos?[['free','Mine']]:[])].map(([v,n])=>tile('dzLay',v,L.layout===v&&d.place!=='free',`<svg viewBox="-4 -4 208 208">${logoInner({...L,layout:v,one:0,pos:S.logo?.pos,fx:'',tc:INK,icon:L.icon==='none'?'star':L.icon},'ly'+v)}</svg>`,n)).join('')}</div></div>`},
 pat(d){
  if(E.sub==='col')return d.pat?colors('dzPc',d.pc||PAT[d.pat]?.c):'<p class="hint">Pick a pattern first</p>';
  if(E.sub==='fin'){const nyl=fabOf(d)==='nylon',L=[['','Normal'],...(nyl?[['matte','Matte']]:[]),...Object.keys(FIN).map(k=>[k,FIN[k].n,FIN[k].$])];return L.map(([k,n,p])=>tile('dzFin',k,(d.finish||'')===k,thumb({...d,finish:k}),n,{cls:'tall',price:owns('fin_'+k,p)?0:p})).join('')}
  return tile('dzPat','',!d.pat,PIC.none(),'',{aria:'No pattern'})+PATS.map(k=>tile('dzPat',k,d.pat===k,patTile(k,d),'',{cls:'pt',aria:PAT[k].n,price:owns('pat_'+k,PAT[k].$)?0:PAT[k].$})).join('')},
 fit(d){return G[d.garment].fits.map(f=>tile('dzFit',f,d.fit===f,thumb({...d,fit:f}),f,{cls:'tall big'})).join('')},
 more(d){
  if(E.sub==='col'){const s=E.sel&&/^s/.test(E.sel)&&d.stk?.[+E.sel.slice(1)];return s?tile('dzStkC','natural',s.a!==0&&s.c===PICART[s.i]?.c,picIcon(s.i),'Original')+colors('dzStkC',s.c):'<p class="hint">Tap a sticker on your piece first</p>'}
  if(E.sub==='rip')return [['threads','Ripped'],['hole','Hole'],['scuff','Scuffed']].map(([v,n])=>tile('dzRip',v,false,`<svg viewBox="-44 -26 88 52"><rect x="-50" y="-30" width="100" height="60" fill="${d.color}"/>${ripSVG({...d,rips:[{t:v,x:.01,y:.01,s:1.150,n:6}]},'rp'+v)}</svg>`,n,{cls:'wide'})).join('');
  return (E.sub==='real'?REAL:ICO).map(k=>tile('dzStk',k,false,picIcon(k),'',{cls:'stk',aria:'Sticker '+PICART[k].n,price:owns('ic_'+k,PICART[k].$)?0:PICART[k].$})).join('')},
 draw(){return `<div class="dzPens"><div class="cols">${PENS.map(c=>swatch('dzPen',c,P.tool==='pen'?P.col:'')).join('')}</div><div class="tools">${[6,14,28].map(z=>`<button class="tl${P.size===z?' on':''}" data-act="dzSize" data-fast="1" data-v="${z}" aria-label="Brush ${z}"><s style="width:${z*.9+4}px;height:${z*.9+4}px"></s></button>`).join('')}${tile('dzTool','eraser',P.tool==='eraser',PIC.eraser(),'',{aria:'Eraser'})}${tile('dzTool','mirror',P.mirror,PIC.mirror(),'',{aria:'Mirror'})}${tile('dzTool','edge',P.edge,PIC.edge(),'',{aria:'Sticker edge'})}${tile('dzTool','undo',false,PIC.undo(),'',{aria:'Undo line'})}${tile('dzTool','bin',false,PIC.bin(),'',{aria:'Clear'})}</div></div>`}
};
const sample=(d,o)=>{const x={...d,logoOn:true,place:'big',size:1.350,stk:[],pat:null,sc:null,garment:'tee',fit:'Regular',logo:{...d.logo,...o,icon:d.logo.icon==='none'?'star':d.logo.icon,ic:o.art?PICART[d.logo.icon]?.c||d.logo.ic:d.logo.tc}};return garmentSVG(x).replace('viewBox="0 0 400 440"','viewBox="105 118 190 170"')};
function spots(d){const s=shapeOf(d),out=[];for(const [k,n] of s.places)out.push(...({big:[[k,.85,'Big'],[k,1.120,'Huge']],center:[[k,1,'Middle']],left:s.places.length>2||!s.places.some(p=>p[0]==='right')?[[k,1,'Small']]:[[k,1.4,'Right side']],right:[[k,1.4,'Left side']],front:[[k,1.15,'Front'],[k,1.5,'Big']],patch:[[k,1,'Patch']],thigh:[[k,1.4,'Thigh']],knee:[[k,1.4,'Knee'],[k,1.9,'Big knee']]}[k]||[[k,1,n]]));return out}
function tray(soft){if(E.o.first)return firstSync();const d=E.d,subs=subsFor(),b=q('.dzBody'),x=soft?b.scrollLeft:0;if(subs.length&&!subs.some(s=>s[0]===E.sub))E.sub=subs[0][0];
 q('.dzSubs').innerHTML=E.tab==='draw'?'<p>Draw your own logo with your finger</p>':subs.length?subs.map(([k,n])=>`<button class="${E.sub===k?'on':''}" data-act="dzSub" data-v="${k}">${esc(n)}</button>`).join(''):'<p>How should it fit?</p>';
 q('.dzTabs').innerHTML=tabsFor(d).map(([k,n])=>`<button class="${E.tab===k?'on':''}" data-act="dzTab" data-v="${k}">${PIC[k]()}<small>${n}</small></button>`).join('');
 b.className='dzBody '+E.tab+' '+E.sub;b.innerHTML=TRAY[E.tab](d);b.scrollLeft=x;if(!soft){b.querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'});if(!calmMode())b.animate([{transform:'translateX(26px)',opacity:.3},{transform:'none',opacity:1}],{duration:170,easing:'ease-out'})}
 const inp=$('dzText');if(inp)textField(inp,t=>{d.logo.text=t;d.logoOn=true;if(d.logo.layout==='icon'&&t)d.logo.layout=d.logo.icon==='none'?'text':'stacked';fitWords(d)})}
// Live typing, with the filter applied when the field is left.
function textField(inp,set,fallback){let before=JSON.stringify(E.d);
 inp.oninput=()=>{const v=clean(inp.value);if(v!==inp.value.slice(0,18))inp.value=v;if(!nice(v))return;set(v);sync(E.d);draw()};
 inp.onkeydown=e=>{if(e.key==='Enter')inp.blur()};
 inp.onfocus=()=>{before=JSON.stringify(E.d);E.el.classList.add('typing')};
 inp.onblur=()=>{if(!E)return;E.el.classList.remove('typing');const v=clean(inp.value).trim();if(!nice(v)){UI.toast('Let\'s pick a friendlier name','heart');SFX.play('nope');set(fallback?fallback():S.brand||'Oops');inp.value=E.d.logo.text;draw()}else if(!v&&fallback){set(fallback());inp.value=E.d.logo.text;draw()}
  if(JSON.stringify(E.d)!==before){E.undo.push(before);react('stamp');SFX.play('stamp');if(!E.o.first)setTimeout(()=>E&&E.tab==='text'&&tray(1),60)}}}

/* ---------- actions ---------- */
const A=RR.act;
A.dzTab=v=>{if(E.tab===v)return;const was=E.tab;E.tab=v;E.sub='';if(was==='draw')padClose();if(v!=='more')select(null);if(v==='draw')padOpen();tray()};
A.dzSub=v=>{E.sub=v;tray()};
A.dzColor=v=>change(d=>{E.splash=d.color=v;fixText(d);if(isBlack(d.logo.ic)&&lum(v)<.2&&!isArt(d.logo.icon,d.logo.art))d.logo.ic='#fff3d9'},'color');
const isBlack=c=>okHex(c)&&lum(c)<.2;
A.dzTwo=v=>change(d=>{if(v){E.splash=d.sc=v}else delete d.sc},v?'color':'swish');
A.dzTrim=v=>change(d=>{E.splash=d.accent=v},'color');
A.dzIcon=(k,b)=>{const p=PICART[k]?.$;const go=()=>change(d=>{const L=d.logo;d.logoOn=true;L.icon=k;if(PICART[k]&&k!=='none'){L.art??=1;L.ic=L.art?PICART[k].c:L.ic}if(k!=='none'&&L.layout==='text')L.layout='stacked';if(k==='none'&&L.layout==='icon')L.layout='text'},'stamp');
 owns('ic_'+k,p)?go():buy('ic_'+k,PICART[k].n,p,thumb({...E.d,logoOn:true,logo:{...E.d.logo,icon:k,ic:PICART[k].c,art:1,layout:'icon'}}),go)};
A.dzIc=v=>change(d=>{const L=d.logo;L.ic=v==='natural'?PICART[L.icon]?.c||'#ffc531':v;if(v==='natural')L.art=1},'stamp');
A.dzLook=v=>change(d=>{const a=+v[0];d.logo.art=a;d.logo.style=v.slice(1);if(PICART[d.logo.icon])d.logo.ic=a?PICART[d.logo.icon].c:d.logo.tc;d.logoOn=true},'stamp');
A.dzSpot=v=>change(d=>{const[p,z]=v.split('|');d.place=p;d.size=+z;d.logoOn=true},'stamp');
A.dzFont=v=>change(d=>{d.logo.font=v;d.logoOn=true;fitWords(d)},'stamp');
A.dzTc=v=>change(d=>{d.logo.tc=v},'stamp');
A.dzFx=v=>change(d=>{d.logo.fx=v},'stamp');
A.dzLay=v=>change(d=>{d.logo.layout=v;delete d.logo.one;if(v==='free')d.logo.pos=clone(S.logo.pos);d.logoOn=true;if(d.place==='free')d.place=newDraft(d.garment).place;if(v!=='text'&&d.logo.icon==='none'){d.logo.icon='star';d.logo.ic=PICART.star.c}},'stamp');
A.dzPat=k=>{const p=PAT[k]?.$,go=()=>change(d=>{if(!k){delete d.pat;delete d.pc}else{d.pat=k;d.pc=patCol(k,d)}},'swish');owns('pat_'+k,p)?go():buy('pat_'+k,PAT[k].n,p,thumb({...E.d,pat:k,pc:patCol(k,E.d)}),go)};
A.dzPc=v=>change(d=>{E.splash=d.pc=v},'color');
A.dzFin=k=>{const p=FIN[k]?.$,go=()=>change(d=>{d.finish=k},'swish',{sfx:'rare'});owns('fin_'+k,p)?go():buy('fin_'+k,FIN[k].n,p,thumb({...E.d,finish:k}),go)};
A.dzFit=v=>change(d=>{d.fit=v},'swish');
const SPOTS={top:[[248,282],[150,282],[88,150],[312,150],[200,310],[150,130],[250,130]],pants:[[150,130],[250,220],[150,260],[250,340],[150,360]],cap:[[150,190],[250,190],[200,300],[200,150]],beanie:[[160,200],[240,200],[200,150],[130,320],[270,320]]};
A.dzStk=k=>{const p=PICART[k].$;const go=()=>{if((E.d.stk||[]).length>=12)return UI.toast('12 stickers is the limit','star');change(d=>{d.stk=d.stk||[];const sp=SPOTS[G[d.garment].k],[x,y]=sp[d.stk.length%sp.length];d.stk.push({i:k,c:PICART[k].c,a:1,x,y,s:.75,r:Math.round(Math.random()*36-18)})},'poke',{sfx:'pop',keep:1});select('s'+(E.d.stk.length-1))};
 owns('ic_'+k,p)?go():buy('ic_'+k,PICART[k].n,p,picIcon(k),go)};
A.dzStkC=v=>change(d=>{const s=d.stk[+E.sel.slice(1)];s.c=v==='natural'?PICART[s.i].c:v},'poke',{sfx:'bubble'});
const RIPS={pants:[[150,262],[252,292],[146,186],[256,206],[152,340],[248,352]],top:[[150,280],[252,240],[200,310],[140,200],[262,300]]};
A.dzRip=v=>{if((E.d.rips||[]).length>=8)return UI.toast('That is a lot of holes','needle');change(d=>{d.rips=d.rips||[];const sp=RIPS[G[d.garment].k],[x,y]=sp[d.rips.length%sp.length],y1=d.garment==='shorts'?Math.min(y,200):y;d.rips.push({t:v,n:6,x,y:y1,s:1,r:Math.round(Math.random()*16-8)})},'swish',{sfx:'thief',keep:1});select('r'+(E.d.rips.length-1))};
A.dzUndo=()=>{if(!E.undo.length)return SFX.play('nope');E.d=JSON.parse(E.undo.pop());select(null);stageColor();draw('poke');if(E.tab==='draw'){P.clear();P.load(E.d.logo.img)}tray(1)};
A.dzWear=(v,b)=>{E.worn=!E.worn;b.classList.toggle('on',E.worn);select(null);draw();if(!calmMode())q('.dzG').animate([{transform:'rotateY(90deg)'},{transform:'none'}],{duration:240,easing:'ease-out'});SFX.play('whoosh')};
A.dzTrend=()=>{const t=S.trend,d=E.d;if(!t)return;const need=trendCol(d.color)?(looksLike(d.logo.icon)===t.icon?null:'art'):'color';UI.toast(need?`Wear ${t.col} and the ${PICART[t.icon]?.n||t.icon} for more money`:'Perfect match!','star');if(need&&need!==E.tab){const w=E.tab;E.tab=need;E.sub='';if(w==='draw')padClose();tray();q('.dzBody u')?.closest('button').scrollIntoView({inline:'center',block:'nearest'})}};

// The dice: three quick flickers, then a planned look lands.
A.dzRoll=()=>{if(E.rolling)return;E.rolling=1;const before=JSON.stringify(E.d);SFX.play('tick');const spin=k=>{if(!E)return;E.d=randomLook2(E.d);if(k){draw();SFX.play('tick');setTimeout(()=>spin(k-1),80)}else{E.rolling=0;E.undo.push(before);sync(E.d);stageColor();E.splash=E.d.color;draw('color');tray(1);SFX.play('stamp');SFX.buzz(18)}};select(null);spin(calmMode()?0:3);
 const b=q('.dzSide .dzDice svg');if(b&&!calmMode())b.animate([{transform:'rotate(0) scale(1)'},{transform:'rotate(400deg) scale(1.3)'},{transform:'rotate(360deg)'}],{duration:480,easing:'ease-out'})};
function randomLook2(old){const g=old.garment,d=newDraft(g),L=d.logo,R=Math.random,r=rnd(RECIPE);const ics=ALLIC.filter(k=>owns('ic_'+k,PICART[k].$)&&k!==old.logo.icon&&!/arrow$/.test(k)),pats=Object.keys(PAT).filter(k=>owns('pat_'+k,PAT[k].$)&&k!=='mine');
 L.text=old.logo.text;L.img=old.logo.img;L.art=1;L.tc=r[2];L.style=rnd(['print','print','print','puff']);d.color=fabOf(d)==='denim'&&R()<.6?rnd(DENIM)[1]:r[0];d.accent=r[1];fixText(d,r[2]);L.icon=rnd(ics.filter(k=>cdist(PICART[k].c,d.color)>110));L.ic=PICART[L.icon].c;
 L.font=L.text.length>11?rnd(['Anton','Bebas Neue','Permanent Marker','Pacifico']):rnd(FONTS)[0];L.fx=rnd(['','line','pop','pop']);L.layout=rnd(['stacked','stacked','stacked','icon','badge']);if(L.layout==='badge')L.fx='';if(G[g].fits)d.fit=rnd(G[g].fits);
 if(['zip','bomber','puffer','vest','denimj'].includes(g)||G[g].k==='pants')L.layout=rnd(['icon','stacked']);
 const x=R();if(x<.42){d.pat=rnd(pats);d.pc=cdist(r[1],d.color)>90?r[1]:PAT[d.pat].c;if(d.pat==='camo')d.pc=shade(d.color,lum(d.color)>.4?-.35:.3);if(d.pat==='tiedye')d.pc=PAT.tiedye.c}
 if(x>.5&&x<.86||x<.1)d.sc=r[1];
 if(R()<.14&&!d.pat&&!/^(r_)?(bolt|eightball)$/.test(L.icon)){const k=L.icon,top=G[g].k==='top',n=top?2:3;d.stk=[];const sp=SPOTS[G[g].k];for(let i=0;i<n;i++){const[a,b]=sp[(i+(top?2:1))%sp.length];d.stk.push({i:k,c:PICART[k].c,a:1,x:a,y:b,s:.5,r:Math.round(R()*50-25)})}}
 const s=spots(d);[d.place,d.size]=rnd(s.length>3?s.slice(2):s.length>2?s.slice(1):s);return d}

/* ---------- stickers, rips and prints can be dragged, turned and resized right on the piece ---------- */
const itemOf=k=>{const d=E.d,L=d.logo;if(!k)return null;if(k==='art')return d.place==='free'&&d.la&&d.logoOn&&L.icon!=='none'?{o:d.la,w:80,h:80}:null;if(k==='text'){if(d.place!=='free'||!d.logoOn||!L.text)return null;const[w,h]=textBox(L);return{o:d.lt,w,h}}
 const o=(k[0]==='s'?d.stk:d.rips)?.[+k.slice(1)];return o?{o,w:k[0]==='s'?80:62,h:k[0]==='s'?80:34}:null};
function hit(x,y){const d=E.d,keys=[...(d.rips||[]).map((r,i)=>'r'+i).reverse(),...(d.stk||[]).map((r,i)=>'s'+i).reverse()];let test=d;
 if(d.logoOn&&(d.place==='free'||d.logo.layout!=='badge')){if(d.place!=='free'){const f=freed(d);test={...d,...f,place:'free'}}keys.push('text','art')}
 const keep=E.d;E.d=test;let r=null;for(const k of keys){const it=itemOf(k);if(!it)continue;const a=-(it.o.r||0)*Math.PI/180,s=it.o.s||1,dx=x-it.o.x,dy=y-it.o.y,X=(dx*Math.cos(a)-dy*Math.sin(a))/s,Y=(dx*Math.sin(a)+dy*Math.cos(a))/s,m=Math.max(0,(22/E.k/s-Math.min(it.w,it.h)/2));if(Math.abs(X)<it.w/2+m&&Math.abs(Y)<it.h/2+m){r=k;break}}E.d=keep;return r}
// Turns a print that sits in a fixed spot into free pieces at the same place, so it can be dragged.
function freed(d){const L=d.logo,sh=shapeOf(d),b=sh.boxes[d.place]||sh.boxes[sh.places[0][0]],z=d.size||1,w=b.w*z,h=b.h*z,k=Math.min(w,h)/200,x0=b.x+b.w/2-100*k,y0=b.y+b.h/2-100*k,at=(x,y,s)=>({x:x0+x*k,y:y0+y*k,s:clamp(s*k,.2,4),r:0}),two=twoLine(L),f=FONTS.find(f=>f[0]===L.font)||FONTS[0];
 const n=(L.text||'').length,fit=(sz,max)=>Math.min(sz,two?max/(Math.max(two[0].length,two[1].length)*f[2]):max/(Math.max(1,n)*f[2]));
 if(L.layout==='free'&&L.pos){const p=o=>({...at(+o.x||100,+o.y||100,+o.s||1),r:+o.r||0});return{la:p(L.pos.a),lt:p(L.pos.t)}}
 if(L.layout==='inline'){const sz=fit(40,132);return{la:at(30,100,.75),lt:at(68+Math.min(132,n*sz*f[2])/2,100,sz/30)}}
 if(L.layout==='icon')return{la:at(100,100,170/80),lt:at(100,240,1.2)};if(L.layout==='text')return{la:at(100,-20,1),lt:at(100,100,fit(62,200)/30)};
 return{la:at(100,two?36:44,1.17),lt:two?at(100,138,fit(50,200)/30):at(100,144,fit(56,200)/30)}}
function select(k){E.sel=k;selKind='';showSel()}
function showSel(){const b=q('.dzSel'),it=E.sel&&!E.worn&&itemOf(E.sel);if(!b)return;b.hidden=!it;if(!it)return;b.dataset.k=E.sel;const s=(it.o.s||1)*E.k,w=Math.max(34,it.w*s),h=Math.max(30,it.h*s);b.style.width=w+'px';b.style.height=h+'px';b.style.transform=`translate(${E.x+it.o.x*E.k-w/2}px,${E.y+it.o.y*E.k-h/2}px) rotate(${it.o.r||0}deg)`}
A.dzDel=()=>{const k=E.sel;change(d=>{if(k==='art')d.logo.icon='none';else if(k==='text')d.logo.text='';else (k[0]==='s'?d.stk:d.rips).splice(+k.slice(1),1)},'poke',{sfx:'snip'});select(null)};
function bindStage(){const st=q('.dzStage'),pt=e=>{const r=st.getBoundingClientRect();return[(e.clientX-r.left-E.x)/E.k,(e.clientY-r.top-E.y)/E.k]};let g=null;
 st.addEventListener('pointerdown',e=>{if(!E||E.worn||E.tab==='draw')return;const grip=e.target.closest('.dzSel .g');if(e.target.closest('.dzSel .d'))return;const[x,y]=pt(e);
  if(grip){const it=itemOf(E.sel);g={mode:'turn',it,before:JSON.stringify(E.d),d0:Math.hypot(x-it.o.x,y-it.o.y),a0:Math.atan2(y-it.o.y,x-it.o.x),s0:it.o.s||1,r0:it.o.r||0}}
  else{const k=hit(x,y),f=frameOf(E.d);if(!k){select(null);if(x>f.x&&x<f.x+f.w&&y>f.y&&y<f.y+f.h){react('poke');SFX.play('tap');SFX.buzz(6)}return}
   const before=JSON.stringify(E.d);if((k==='art'||k==='text')&&E.d.place!=='free'){Object.assign(E.d,freed(E.d));g={mode:'move',k,free:1,before,x,y,moved:0}}else g={mode:'move',k,before,x,y,moved:0};}
  try{st.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
 st.addEventListener('pointermove',e=>{if(!g)return;const[x,y]=pt(e);
  if(g.mode==='move'){if(!g.moved&&Math.hypot(x-g.x,y-g.y)<5)return;if(!g.moved){g.moved=1;E.drag=1;E.d.place=g.free?'free':E.d.place;E.d.la??={x:200,y:150,s:1};E.d.lt??={x:200,y:215,s:1};if(g.free)draw();g.it=itemOf(g.k);if(!g.it){g=null;E.drag=0;return}E.el.classList.add('moved');g.ox=g.it.o.x-g.x;g.oy=g.it.o.y-g.y;select(g.k)}
   const f=frameOf(E.d);g.it.o.x=clamp(x+g.ox,f.x+8,f.x+f.w-8);g.it.o.y=clamp(y+g.oy,f.y+8,f.y+f.h-8);if(Math.abs(g.it.o.x-200)<5)g.it.o.x=200}
  else{E.drag=1;E.el.classList.add('moved');const o=g.it.o;o.s=clamp(g.s0*Math.hypot(x-o.x,y-o.y)/Math.max(8,g.d0),.25,3.500);let r=g.r0+(Math.atan2(y-o.y,x-o.x)-g.a0)*180/Math.PI;r=((r+540)%360)-180;if(Math.abs(r)<5)r=0;o.r=Math.round(r)}
  const k=g.mode==='turn'?E.sel:g.k;st.querySelectorAll(`.dzG [data-drag="${k}"]`).forEach(n=>n.setAttribute('transform',tf(g.it.o)));showSel()});
 const end=()=>{if(!g)return;const h=g;g=null;E.drag=0;if(h.mode==='move'&&!h.moved){if(E.o.first){select(h.k);SFX.play('tap');react('poke');return}if(h.free){E.d=JSON.parse(h.before);jumpTo(h.k)}else{select(h.k);if(h.k[0]==='s'&&E.tab!=='more'){E.tab='more';E.sub='col';tray()}else if(h.k[0]==='s'&&E.sub==='col')tray(1)}SFX.play('tap');react('poke');return}
  if(h.mode==='turn'&&E.sel==='text')E.d.lt.w0=E.d.lt.s;
  E.undo.push(h.before);SFX.play('stamp');draw()};
 st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end)}
// Tapping the print opens the drawer that changes it.
function jumpTo(k){const t=k==='art'?'art':'text';if(E.tab!==t){E.tab=t;E.sub='';tray()}}

/* ---------- finger drawing: becomes the logo picture ---------- */
const PENS=['#1d1d1f','#ffffff','#f95348','#ff8a3c','#ffc531','#63d07f','#46c5bd','#46b4ff','#6d4bb0','#ff8ac0','#5b4031','#ffd9b0','#8ed63a','#2747a8','#c8262c','#a3a5a8'];
const P=(()=>{const N=360,mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c},c=mk(),x=c.getContext('2d',{willReadFrequently:true});let hist=[],on=null,empty=true;c.className='dzPad';
 const o={col:'#f95348',size:14,tool:'pen',mirror:false,edge:true,c,get empty(){return empty},hist:()=>hist.length,
  clear(){x.clearRect(0,0,N,N);empty=true;hist=[]},snap(){hist.push([x.getImageData(0,0,N,N),empty]);if(hist.length>20)hist.shift()},
  undo(){const h=hist.pop();if(!h)return false;x.putImageData(h[0],0,0);empty=h[1];return true},
  load(u){if(!okImg(u))return;const im=new Image();im.onload=()=>{x.clearRect(0,0,N,N);x.drawImage(im,30,30,N-60,N-60);empty=false};im.src=u},
  // Crop to the drawing, add the ink edge that every picture in the game has, export small.
  out(){if(empty)return'';const a=x.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=0,y1=0;for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2)if(a[(j*N+i)*4+3]>20){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}if(x1<=x0)return'';
   const s=Math.max(x1-x0,y1-y0)+26,cx=(x0+x1)/2,cy=(y0+y1)/2,M=220,k=M/s,out=mk();out.width=out.height=M;const g=out.getContext('2d'),dx=M/2-cx*k,dy=M/2-cy*k;
   if(o.edge){const t=mk(),tg=t.getContext('2d');tg.drawImage(c,0,0);tg.globalCompositeOperation='source-in';tg.fillStyle=INK;tg.fillRect(0,0,N,N);for(let i=0;i<20;i++){const q=i/20*6.283;g.drawImage(t,dx+Math.cos(q)*6,dy+Math.sin(q)*6,N*k,N*k)}}
   g.drawImage(c,dx,dy,N*k,N*k);let u=out.toDataURL('image/webp',.86);return u.startsWith('data:image/webp')?u:out.toDataURL('image/png')}};
 const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*N/r.width,(e.clientY-r.top)*N/r.height]};
 const line=(a,m,b)=>{x.globalCompositeOperation=o.tool==='eraser'?'destination-out':'source-over';x.strokeStyle=o.col;x.lineWidth=o.size*1.25;x.lineCap=x.lineJoin='round';for(const f of o.mirror?[v=>v,v=>N-v]:[v=>v]){x.beginPath();x.moveTo(f(a[0]),a[1]);x.quadraticCurveTo(f(m[0]),m[1],f(b[0]),b[1]);x.stroke()}};
 c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{c.setPointerCapture(e.pointerId)}catch(_){}o.snap();const p=pt(e);on={p,m:p};line(p,p,[p[0]+.1,p[1]]);if(o.tool==='pen')empty=false;c.parentElement?.classList.add('go')});
 c.addEventListener('pointermove',e=>{if(!on)return;for(const v of e.getCoalescedEvents?.()||[e]){const p=pt(v),m=[(on.p[0]+p[0])/2,(on.p[1]+p[1])/2];line(on.m,on.p,m);on={p,m}}});
 const up=()=>{if(!on)return;line(on.m,on.p,on.p);on=null;padCommit()};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);return o})();
function padOpen(){P.clear();if(E.d.logo.img)P.load(E.d.logo.img);E.worn=false;q('[data-act=dzWear]')?.classList.remove('on');E.el.classList.add('drawing');const w=el('dzPadBox'+(E.d.logo.img?' go':''),'<span>Draw here!</span>');w.style.setProperty('--c',E.d.color);w.prepend(P.c);q('.dzStage').appendChild(w);E.padBefore=JSON.stringify(E.d);draw();
 if(!calmMode())w.animate([{transform:'translate(-50%,-50%) scale(.5) rotate(-10deg)',opacity:0},{transform:'translate(-50%,-50%)',opacity:1}],{duration:240,easing:'cubic-bezier(.2,1.5,.5,1)'})}
function padCommit(){const u=P.out(),d=E.d;if(u){d.logo.img=u;d.logo.icon='image';d.logoOn=true;if(d.logo.layout==='text')d.logo.layout='stacked'}else if(d.logo.icon==='image'){d.logo.icon='none';delete d.logo.img}draw();SFX.play('tick')}
function padClose(){E.el.classList.remove('drawing');q('.dzPadBox')?.remove();if(E.padBefore&&E.padBefore!==JSON.stringify(E.d)){E.undo.push(E.padBefore);draw('stamp');SFX.play('stamp')}else draw();E.padBefore=null}
A.dzPen=v=>{P.col=v;P.tool='pen';tray(1);SFX.play('bubble')};A.dzSize=v=>{P.size=+v;tray(1)};
A.dzTool=v=>{if(v==='eraser')P.tool=P.tool==='eraser'?'pen':'eraser';if(v==='mirror')P.mirror=!P.mirror;if(v==='edge'){P.edge=!P.edge;padCommit()}if(v==='undo'){if(P.undo())padCommit();else SFX.play('nope')}if(v==='bin'){P.snap();const c=P.c.getContext('2d');c.clearRect(0,0,360,360);E.d.logo.icon==='image'&&(E.d.logo.icon='none',delete E.d.logo.img);draw();SFX.play('snip')}else SFX.play('tap');P.c.parentElement?.classList.toggle('mir',P.mirror);tray(1)};

/* ================= FIRST SCREEN: brand, color, picture, go ================= */
const firstHTML=()=>`<div class="dzSign"><small>Your brand</small><label class="dzIn"><input id="dzBrand" maxlength="18" value="${esc(E.d.logo.text)}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Brand name">${PIC.draw()}</label><button class="btn violet dzDice" data-act="dzName" data-fast="1" data-quiet="1" aria-label="Another name">${PIC.dice()}</button></div>${stageHTML}
 <section class="dzTray"><div class="row f" aria-label="Letters">${LETTERS.map(([f])=>tile('dzFf',f,false,`<span class="ft" style="font-family:'${f}'">${fontName(f)}</span>`,'',{aria:fontName(f)+' letters'})).join('')}</div>
 <div class="row i" aria-label="Picture">${FIRSTIC.concat(ALLIC.filter(k=>!FIRSTIC.includes(k)&&!PICART[k].$)).map(k=>tile('dzFi',k,false,picIcon(k),'',{aria:PICART[k].n})).join('')}${tile('dzFi','none',false,PIC.none(),'',{aria:'No picture'})}</div>
 <div class="row c" aria-label="Color">${FIRSTCOL.concat(PAINT.map(p=>p[1]).filter(c=>!FIRSTCOL.includes(c))).map(c=>swatch('dzFc',c,'',near(PAINT,c)[0])).join('')}</div>
 <footer>${surBtn()}<button class="btn green big dzDone go" data-act="dzDone">Make it!</button></footer></section>`;
// Marks what is chosen in the three rows. show scrolls the chosen tiles into view.
function firstSync(show){const L=E.d.logo;for(const[r,v]of[['f',L.font],['i',L.icon],['c',E.d.color]])for(const b of q('.row.'+r).children){const on=b.dataset.v===v;b.classList.toggle('on',on);if(on&&show)b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.clientWidth/2+b.offsetWidth/2,behavior:calmMode()?'auto':'smooth'})}
 const i=$('dzBrand');if(document.activeElement!==i)i.value=L.text}
A.dzFf=v=>{change(d=>{d.logo.font=v;d.logo.fx=LETTERS.find(l=>l[0]===v)[1];delete d.logo.one;fitWords(d)},'stamp',{keep:1});firstSync()};
A.dzFc=v=>{change(d=>{E.splash=d.color=v;delete d.pat;delete d.pc;delete d.sc;fixText(d,'#fff3d9')},'color',{keep:1});firstSync()};
A.dzFi=k=>{change(d=>{const L=d.logo;L.icon=k;L.art=1;if(PICART[k])L.ic=PICART[k].c},'stamp',{keep:1});if(k==='none'&&E.sel==='art')select('text');firstSync()};
A.dzName=()=>{let n;do n=rnd(NAMES);while(n===E.d.logo.text);change(d=>{d.logo.text=n;fitWords(d)},'stamp',{keep:1,sfx:'flip'});firstSync();const b=q('.dzDice svg');if(!calmMode())b.animate([{transform:'rotate(0) scale(1)'},{transform:'rotate(380deg) scale(1.3)'},{transform:'rotate(360deg)'}],{duration:380})};

/* ================= SURPRISE ME: ready outfits for every garment ================= */
const STYLE={thug:['Thug','#25192e','#ffdf79'],clean:['Clean','#fff'],sport:['Sport','#46b4ff'],luxe:['Rich','#ffc531'],retro:['Retro','#ff9b52'],cute:['Cute','#ffb3d1'],dark:['Dark','#6b2a45','#fff'],street:['Street','#63d07f'],mix:['Wild mix','#a06bff','#fff']};
let X=null;   // the open gallery: {g garment, list, i floor}
const surUsed=()=>{if(!S.flags)S.flags={};S.flags.sur=1;document.querySelectorAll('.dzSurp.new').forEach(b=>b.classList.remove('new'))};
// Four planned outfits and two wild mixes, in a new order every time.
function surDeal(g){const l=surpriseHand(g,4);for(let i=0;i<2;i++){const d=randomLook2(l[i]?.d||newDraft(g));d.logo.text=S.brand||d.logo.text;l.push({n:nameOf(d),v:'mix',d})}return l.sort(()=>Math.random()-.5)}
const surCards=()=>X.list.map(({n,v,d},i)=>{const t=STYLE[v]||STYLE.clean;return `<button class="srCard" data-act="srPick" data-v="${i}" style="--i:${i}"><span>${thumb(d)}</span><b>${esc(n)}</b><small style="background:${t[1]};color:${t[2]||INK}">${t[0]}</small></button>`}).join('');
const floorOf=g=>FLOORS.findIndex(f=>f.g===g);
function surOpen(g,row){X={g,row,list:surDeal(g)};const w=UI.sheet('srSheet','Surprise Me',`${row?`<div class="srRow">${FLOORS.map((f,i)=>`<button class="tl${f.g===g?' on':''}${S.floors[i]?'':' no'}" data-act="srG" data-v="${f.g}" aria-label="${G[f.g].n}">${thumb({...newDraft(f.g),logoOn:false,color:'#8fb4e8'})}</button>`).join('')}</div>`:''}<p class="srNote"></p><div class="srGrid"></div><button class="btn violet big wide srMore" data-act="srMore">${PIC.dice()} More ideas</button>`);X.w=w;w._close=()=>{X=null};surShow();SFX.play('card');return w}
function surShow(){const w=X.w,open=!!S.floors[floorOf(X.g)]||E&&!X.row,g=w.querySelector('.srGrid');w.querySelector('.srNote').innerHTML=open?`Tap a look to wear it on your <b>${G[X.g].n}</b>`:`${icon('lock')} Open the <b>${FLOORS[floorOf(X.g)].n}</b> floor to make these`;g.classList.toggle('no',!open);g.innerHTML=surCards();w.querySelector('.body').scrollTop=0;w.querySelector('.srRow .on')?.scrollIntoView({inline:'center',block:'nearest'})}
A.dzSur=()=>{if(!E||E.rolling)return;surUsed();if(E.o.first)return surFirst();if(E.tab==='draw'){padClose();E.tab='color';E.sub='';tray()}select(null);surOpen(E.g)};
A.srMore=()=>{X.list=surDeal(X.g);surShow();SFX.play('flip')};
A.srG=g=>{X.g=g;X.w.querySelectorAll('.srRow .tl').forEach(b=>b.classList.toggle('on',b.dataset.v===g));X.list=surDeal(g);surShow()};
A.srPick=(v,b)=>{const x=X,l=x.list[+v],i=floorOf(x.g);if(!E&&!S.floors[i]){SFX.play('nope');UI.toast(`Open the ${FLOORS[i].n} floor first`,'lock');return}
 UI.close(x.w);if(E)return wear(l.d);wClose();RR.openDesign(i,{back:'line',look:l.d});UI.confetti(24)};
// Puts a ready look on the open piece. One tap on Undo brings the old one back.
function wear(look){E.undo.push(JSON.stringify(E.d));const img=E.d.logo.img;E.d=clone(look);if(img)E.d.logo.img=img;E.worn=false;q('[data-act=dzWear]')?.classList.remove('on');select(null);sync(E.d);E.splash=E.d.color;stageColor();draw('color');SFX.play('stamp');SFX.buzz(18);if(E.o.first){firstSync(1)}else{tray(1);UI.confetti(24)}}
// First screen: three quick flickers, then a whole new look with the player's own name on it.
function surFirst(){const before=JSON.stringify(E.d),name=clean($('dzBrand').value).trim(),text=name&&nice(name)?name:E.d.logo.text;E.rolling=1;select(null);SFX.play('tick');
 const spin=k=>{if(!E)return;const d=surpriseLook('tee',text,true).d;d.stk=(d.stk||[]).slice(0,4);E.d=d;if(k){stageColor();draw();SFX.play('tick');setTimeout(()=>spin(k-1),90);return}
  E.d=JSON.parse(before);E.rolling=0;wear(d);setTimeout(()=>E&&!E.sel&&!E.ending&&select('text'),420)};spin(calmMode()?0:3);
 const b=q('.dzSurp .ic');if(!calmMode())b.animate([{transform:'none'},{transform:'rotate(-18deg) scale(1.25)'},{transform:'rotate(16deg) scale(1.3)'},{transform:'none'}],{duration:480})}

/* ---------- leaving ---------- */
const orig=RR.openDesign;RR.openDesign=(i,o)=>{if(E||W)return;orig(i,o);if(E?.o.first){firstSync();textField($('dzBrand'),t=>{E.d.logo.text=t;fitWords(E.d)},()=>rnd(NAMES));setTimeout(()=>E?.o.first&&!E.sel&&!E.ending&&select('text'),calmMode()?0:700)}};
A.dzClose=()=>{if(E.tab==='draw')padClose();if(E.o.unlock||!E.undo.length||JSON.stringify(E.d)===E.start)return back(leave());
 UI.modal({id:'dzKeep',cls:'dzKeep',close:true,back:true,html:`<div class="pic">${thumb(E.d)}</div><h2>Keep this look?</h2><button class="btn green big wide" data-act="dzKeepYes">Keep it</button><button class="btn grey wide" data-act="dzKeepNo">Throw away</button>`})};
A.dzKeepYes=(v,b)=>{UI.close(b.closest('.modal'));A.dzDone()};A.dzKeepNo=(v,b)=>{UI.close(b.closest('.modal'));back(leave())};
const back=e=>{if(e?.o.back)RR.openWardrobe(e.o.back)};
function leave(){if(!E)return;const e=E;clearTimeout(fullT);e.ro.disconnect();E=null;if(e.prev)document.body.dataset.full=e.prev;else delete document.body.dataset.full;e.el.classList.add('bye');setTimeout(()=>e.el.remove(),calmMode()?0:170);setTimeout(FLOW.next,300);return e}
A.dzDone=async()=>{const e=E;if(!e||e.ending||e.rolling)return;document.activeElement?.blur?.();select(null);if(e.tab==='draw')padClose();const d=e.d;
 if(!nice(d.logo.text||''))d.logo.text=S.brand||'Oops';d.logo.text=(d.logo.text||'').trim();sync(d);if(e.o.first){d.name=nameOf(d);S.brand=d.logo.text||rnd(NAMES);d.logo.text=S.brand;S.logo=packLogo(d)}else d.name=nameOf(d);
 e.ending=1;await finale(e,d);const slot=G[d.garment].k==='pants'?'pants':G[d.garment].k==='top'?'top':'hat';
 // The hero keeps wearing the newest version of the piece he already has on.
 if(S.hero[slot]?.garment===d.garment)S.hero[slot]=d;
 const same=JSON.stringify(d)===e.start;leave();
 if(!e.o.first&&!e.o.unlock&&!same)RR.setDesign(e.i,d);e.o.done?.(d);back(e)};
// Photo moment: lights down, flashes, a stamp. Any tap skips it.
function finale(e,d){return new Promise(ok=>{const pic=heroIn(d,{pose:'cheer',mood:'love'}),w=el('dzShow',`<i class="beam"></i><i class="beam b"></i><div class="who${pic?' h':''}">${pic||crop(garmentSVG(d),d,14)}</div><h2>${rnd(COOL)}</h2>${[0,1,2,3].map(i=>`<i class="fl" style="left:${[12,74,30,82][i]}%;top:${[22,16,64,56][i]}%;animation-delay:${.14+i*.21}s"></i>`).join('')}`);
  E.el.appendChild(w);SFX.play('card');SFX.play('crowd');SFX.buzz([20,60,20]);[220,430,640].forEach(t=>setTimeout(()=>E===e&&SFX.play('snip'),t));setTimeout(()=>UI.confetti(36),260);let done=0;const go=()=>{if(!done){done=1;ok()}};setTimeout(()=>w.addEventListener('pointerdown',go),150);setTimeout(go,calmMode()?900:e.o.first?1350:1700)})}

/* ================= WARDROBE: the hero, his closet, and the whole line ================= */
const WT=[['me','Me'],['hair','Hair'],['wear','Clothes'],['extra','Extras'],['line','My line']];
const WSUB={hair:[['style','Style'],['col','Color']],wear:[['top','Tops'],['pants','Pants'],['hat','Hats']]};
const slotOf=g=>({top:'top',pants:'pants',cap:'hat',beanie:'hat'})[G[g].k];
const WPIC={me:()=>heroHead({...S.hero,hat:null}),hair:()=>ink(`<path d="M9 30c-3-18 6-25 16-25 12 0 17 10 14 25-3-6-4-10-5-14-7 3-14 3-19 1-3 3-5 8-6 13Z" fill="#7a4a2c"/><path d="M12 38h24M16 38v6M22 38v6M28 38v6M34 38v6" stroke-width="3.500"/>`),wear:()=>PIC.fit(),extra:()=>ink(`<path d="M3 18h42l-3 14q-2 4-7 4-7 0-9-10h-4q-2 10-9 10-5 0-7-4Z" fill="#6d4bb0"/><path d="M10 24l4-3M31 24l4-3" stroke="#fff"/>`),line:()=>ink(`<path d="M4 9h40" stroke-width="5"/><path d="M14 9v5M33 9v5"/><path d="M9 16l5-3 5 3 3 7-4 2v17H10V25l-4-2Z" fill="#f95348"/><path d="M28 16l5-3 5 3 3 7-4 2v17h-8V25l-4-2Z" fill="#46b4ff"/>`)};
RR.openWardrobe=(tab='me')=>{
 if(E||W)return;UI.closeSheet();if(!WT.some(t=>t[0]===tab))tab='me';W={tab,sub:'',prev:document.body.dataset.full};document.body.dataset.full='design';S.hero.extra=S.hero.extra||[];
 W.el=el('dz ward',`<div class="dzStage"><i class="dzRays"></i><i class="dzDots"></i><i class="cone"></i><i class="dzFloor"></i><div class="dzHero"></div></div><div class="dzLine"></div>
 <header class="dzTop"><button class="x" data-act="wdClose" aria-label="Close">${icon('close')}</button><div class="dzTag"><b>${esc(S.brand||'Me')}</b><small></small></div><span class="wdGems">${icon('gem')}<b></b></span></header>
 <section class="dzTray"><div class="dzSubs"></div><div class="dzBody"></div><nav class="dzTabs"></nav><footer><button class="btn violet dzDice" data-act="wdRoll" data-fast="1" data-quiet="1" aria-label="New outfit">${PIC.dice()}</button>${surBtn().replace('dzSur"','wdSur"')}<button class="btn green big dzDone" data-act="wdClose">Done!</button></footer></section>`);
 W.el.style.setProperty('--bg','#7b57b8');W.el.style.setProperty('--bg2','#4b3079');$('full').appendChild(W.el);W.el.classList.toggle('calm',calmMode());wHero();wTray();SFX.play('whoosh')};
const wq=s=>W.el.querySelector(s);
function wHero(kind,mood){const h=wq('.dzHero');h.innerHTML=heroIn(null,{mood:mood||'happy',pose:kind==='cheer'?'cheer':'idle'});wq('.wdGems b').textContent=short(S.gems);wq('.dzTag small').textContent=S.floors.length?S.floors.length+(S.floors.length>1?' pieces in your line':' piece in your line'):'';
 if(kind&&!calmMode()){W.an?.cancel();W.an=h.animate([{transform:'none'},{transform:'scale(1.07,.92)'},{transform:'scale(.96,1.06)'},{transform:'none'}],{duration:340,easing:'ease-out'})}
 clearTimeout(W.t);if(kind==='cheer')W.t=setTimeout(()=>W&&wHero(),900)}
const headTile=o=>heroHead({...S.hero,hat:null,...o});
// Gold Rush comes with the Starter Pack (S.owned has 'starter').
const goldRush=()=>{const d=newDraft('bomber');Object.assign(d,{color:'#6d4bb0',accent:'#ffc531',sc:'#ffc531',name:'Gold Rush'});d.logo={...d.logo,icon:'crown',tc:'#fff3d9',ic:'#ffc531',art:1};sync(d);return d};
function closet(slot){const l=Object.values(S.designs).filter(d=>d&&G[d.garment]&&slotOf(d.garment)===slot);S.floors.forEach(f=>{if(f.design&&slotOf(f.design.garment)===slot&&!l.some(d=>d.garment===f.design.garment))l.push(f.design)});if(slot==='top'&&S.owned.includes('starter'))l.push(goldRush());return l}
const WTRAY={
 me(){return HERO.bases.map(b=>tile('wdBase',b.id,S.hero.base===b.id,headTile({base:b.id,extra:[]}),b.n)).join('')+HERO.skins.map(c=>swatch('wdSkin',c,S.hero.skin,'Skin')).join('')},
 hair(){return W.sub==='col'?HERO.hairColors.map(c=>swatch('wdHc',c,S.hero.hc,'Hair color')).join(''):HERO.hairs.map(h=>tile('wdHair',h.id,S.hero.hair===h.id,headTile({hair:h.id,extra:[]}),'',{aria:h.n})).join('')},
 wear(){const s=W.sub,cur=S.hero[s],l=W.list=closet(s);return tile('wdWear','',!cur,PIC.none(),s==='hat'?'No hat':'Plain')+l.map((d,i)=>tile('wdWear',i,!!cur&&JSON.stringify(cur)===JSON.stringify(d),thumb(d),d.name==='Gold Rush'?'Gold Rush':G[d.garment].n,{cls:'tall'})).join('')+(l.length?'':`<p class="hint">Open more floors to design ${s==='hat'?'hats':s==='pants'?'pants':'tops'}</p>`)},
 extra(){return HERO.extras.map(e=>tile('wdExtra',e.id,S.hero.extra.includes(e.id),extraPic(e),e.n,{cls:'xt',price:owns('ex_'+e.id,e.gems)?0:e.gems})).join('')},
 line(){return ''}};
const extraPic=e=>{const vb={chest:'-34 -112 68 68',neck:'-34 -128 68 68',bag:'-46 -118 92 92',shoes:'-48 -52 96 60',shoulder:'-14 -176 84 90'}[e.slot];return vb?heroSVG({...S.hero,hat:null,extra:[e.id],mood:'happy',shadow:false,vb}):headTile({extra:[e.id]})};
function wTray(soft){const subs=WSUB[W.tab]||[],b=wq('.dzBody'),x=soft?b.scrollLeft:0;if(subs.length&&!subs.some(s=>s[0]===W.sub))W.sub=subs[0][0];W.el.classList.toggle('line',W.tab==='line');
 wq('.dzSubs').innerHTML=subs.length?subs.map(([k,n])=>`<button class="${W.sub===k?'on':''}" data-act="wdSub" data-v="${k}">${n}</button>`).join(''):`<p>${W.tab==='me'?'This is you':'Show off a little'}</p>`;
 wq('.dzTabs').innerHTML=WT.map(([k,n])=>`<button class="${W.tab===k?'on':''}" data-act="wdTab" data-v="${k}">${WPIC[k]()}<small>${n}</small></button>`).join('');
 b.className='dzBody w-'+W.tab+' '+W.sub;b.innerHTML=WTRAY[W.tab]();b.scrollLeft=x;if(!soft)b.querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'});if(W.tab==='line')wq('.dzLine').innerHTML=lineHTML()}
// Every floor's piece on a rail. Pieces of floors that are not built yet hang there as shadows.
function lineHTML(){let s='';const n=Math.max(S.floors.length+(S.floors.length%2?1:2),4);for(let i=0;i<Math.min(FLOORS.length,n);i++){const f=S.floors[i],g=FLOORS[i].g;
  if(f&&f.design){const p=trendParts(f.design);s+=`<button class="pc" data-act="wdEdit" data-v="${i}"><b class="hook"></b><span class="g">${thumb(f.design)}</span><strong>${esc(f.design.name||G[g].n)}</strong><small>${esc(FLOORS[i].n)}</small>${p?`<em>${icon('star')}${p>1?icon('star'):''}On trend</em>`:''}<i class="ed">${PIC.draw()}</i></button>`}
  else{const d=newDraft(g);d.logoOn=false;s+=`<div class="pc no"><b class="hook"></b><span class="g">${thumb(d)}</span><strong>${G[g].n}</strong><small>${esc(FLOORS[i].n)}: not open yet</small></div>`}}
 return `<div class="rail">${s}</div>`}
A.wdTab=v=>{if(W.tab===v)return;W.tab=v;W.sub='';wTray()};A.wdSub=v=>{W.sub=v;wTray()};
const dress=(fn,sfx='pop',kind='bump')=>{fn(S.hero);wHero(kind,kind==='cheer'?'love':'happy');wTray(1);SFX.play(sfx);SFX.buzz(8);RR.emit('hero',{});RR.save()};
A.wdBase=v=>dress(h=>{h.base=v;if(v==='b'&&h.hair==='fade')h.hair='puffs'},'flip');A.wdSkin=v=>dress(h=>{h.skin=v},'bubble');A.wdHair=v=>dress(h=>{h.hair=v},'snip');A.wdHc=v=>dress(h=>{h.hc=v},'bubble');
A.wdWear=v=>dress(h=>{h[W.sub]=v===''?null:W.list[+v]},'whoosh','cheer');
A.wdExtra=id=>{const e=HERO.extras.find(x=>x.id===id),swap=()=>[...S.hero.extra.filter(x=>HERO.slot(x)!==e.slot),id],on=S.hero.extra.includes(id),go=()=>dress(h=>{h.extra=on?h.extra.filter(x=>x!==id):swap()},'flip',on?'bump':'cheer');
 owns('ex_'+id,e.gems)?go():buy('ex_'+id,e.n,e.gems,heroSVG({...S.hero,extra:swap(),mood:'love'}),go,'Yours forever.')};
A.wdRoll=()=>{if(W.rolling)return;W.rolling=1;const own=HERO.extras.filter(e=>owns('ex_'+e.id,e.gems));let k=calmMode()?0:3;const spin=()=>{if(!W)return;const h=S.hero;h.hair=rnd(HERO.hairs).id;h.hc=rnd(HERO.hairColors);h.extra=own.length&&Math.random()<.7?[rnd(own).id]:[];const t=closet('top'),p=closet('pants'),c=closet('hat');if(t.length)h.top=rnd(t);h.pants=p.length&&Math.random()<.8?rnd(p):null;h.hat=c.length&&Math.random()<.5?rnd(c):null;
  if(k--){wHero('bump');SFX.play('tick');setTimeout(spin,90)}else{W.rolling=0;dress(()=>{},'stamp','cheer')}};spin();const b=wq('.dzDice svg');if(!calmMode())b.animate([{transform:'rotate(0)'},{transform:'rotate(400deg) scale(1.3)'},{transform:'rotate(360deg)'}],{duration:480})};
A.wdSur=()=>{surUsed();surOpen(FLOORS[Math.max(0,S.floors.length-1)].g,1)};
A.wdEdit=v=>{wClose();RR.openDesign(+v,{back:'line'})};
function wClose(){if(!W)return;const w=W;clearTimeout(w.t);W=null;if(w.prev)document.body.dataset.full=w.prev;else delete document.body.dataset.full;w.el.classList.add('bye');setTimeout(()=>w.el.remove(),calmMode()?0:170);setTimeout(FLOW.next,300);RR.save(true)}
A.wdClose=wClose;
})();
