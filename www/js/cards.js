// CREW CARDS: the trading card itself, pack opening, pick 1 of 3, the album and "who runs this floor".
//   crewCard(id,{size,lv,n,isNew,locked}) -> html     size = width in px, height is 1.4x. Everything inside scales with it.
//   RR.openPacks()  RR.pickCards(list) -> Promise(card)  RR.openCrew({floor:i|'shop'})  RR.crewMoment(id,{isNew,n})
// Frames and faces are pictures (SVG drawn once, then reused), so a long album scrolls smoothly.
const {crewCard,crewFace,skillText}=(()=>{
const X=v=>'x'+(+(v+1e-6).toFixed(1));
const multAt=(c,lv)=>RAR[c.r].mult*(1+(typeof CREWB==='undefined'?.5:CREWB)*(lv-1));
const pct=(c,lv)=>Math.round(c.sk[1]*lv*100);
// kind: [icon, short line on the card, full sentence]
const SK={
 tap:['tap',p=>`Taps +${p}%`,p=>`Every tap on a machine sews ${p}% more.`],
 hype:['bolt',p=>`Hype +${p}%`,p=>`The hype meter fills ${p}% faster.`],
 drop:['plane',p=>`Drops pay +${p}%`,p=>`Live drops pay ${p}% more.`],
 off:['moon',p=>`Away cash +${p}%`,p=>`The crew earns ${p}% more while you are away.`],
 shop:['shop',p=>`Shop sells +${p}%`,p=>`The shop can sell ${p}% more.`],
 trend:['trend',p=>`Trend bonus +${p}%`,p=>`The bonus for matching the trend is ${p}% bigger.`],
 all:['cash',p=>`All money +${p}%`,p=>`Everything you own earns ${p}% more.`],
 fans:['fan',p=>`Fans +${p}%`,p=>`You win ${p}% more fans.`],
 luck:['star',p=>`Pack luck +${p}%`,p=>`Better cards show up more often in packs.`]};
const skillText=(id,lv=1)=>{const c=crewById(id);return SK[c.sk[0]][1](pct(c,lv))};
// Names that fit a small card, and a hint for people you have not met yet.
const SHORT={tina:'Tina',nana:'Nana',prof:'Prof Plume',chef:'Chef Tomo',coach:'Bruna',dj:'DJ Lowbat',twin:'Bo and Jo',ninja:'Loud Ninja',turbo:'Turbo',mime:'Pascal',wifi:'Wi-Fi Wiz',sock:'Sir Oddsock',baron:'Von Button',yeti:'Kevin',human:'Human (?)',moreau:'Moreau',walter:'Walter',monty:'Monty',jason:'Jason',weeknight:'Weeknight'};
const HINT={tina:'Knows your size before you do.',nana:'Lives next door. Hears everything.',toby:'Four wheels, zero fear.',rex:'Says he forgot his wallet.',prof:'Looking for his glasses.',chef:'Smells like soup.',coach:'You can hear her from here.',chonk:'Heavy. Furry. Judging you.',
 gerald:'He came for the crumbs.',mika:'Already posted about you.',dj:'Awake only after midnight.',goth:'Writes poems about rain.',biker:'Vroom. Then a hug.',twin:'You see two. So do they.',ninja:'You heard him coming.',turbo:'Faster than the bus.',mime:'He will not tell you.',
 critic:'She gave the sun two stars.',aida:'Only comes out at night.',zed:'Nods once a year.',wifi:'Five bars. One beard.',sock:'Left foot blue, right foot brave.',baron:'Click, click, button.',star:'Everybody knows this voice.',yeti:'Big feet. Cold hands.',baby:'The boss is teething.',human:'Totally normal. Do not check.',
 milo:'Nervous about this card.',jason:'Smells like the beach.',monty:'Big hair. Bigger lapels.',tyke:'Two red gloves. One gap.',labdex:'He saw the stain first.',trevor:'You will hear yelling.',walter:'Purple gloves. No questions.',weeknight:'Sunglasses. At night. Inside.',profzip:'Something is glowing.',blake:'He has feelings about this.'};
const MOOD={walter:'meh',trevor:'meh',goth:'meh',critic:'meh',moreau:'meh'};
const tiny=n=>n<=132;

/* ---------- pictures: faces ---------- */
// Each portrait is drawn once, trimmed so every head pops out of the frame by the same amount, and given a sticker edge.
const faces=new Map(),queue=[];let drawing=0;
const SIL='<path d="M200 60c-62 0-92 44-92 98 0 40 14 74 40 94-4 26-20 34-52 44-40 12-52 44-56 98v126h320V394c-4-54-16-86-56-98-32-10-48-18-52-44 26-20 40-54 40-94 0-54-30-98-92-98Z" fill="#4b3560"/>';
const artOf=(id,mood)=>{const L=typeof LOOKS!=='undefined'&&LOOKS[id];if(!L)return null;
 try{return personSVG(L,{mood}).replace(/(<svg[^>]*>)/,`$1<style>.face{display:none}.f-${mood}{display:inline}</style>`)}catch(e){console.error('card face',id,e);return null}};
function faceUrl(key,cb){let f=faces.get(key);if(f?.url)return f.url;if(!f){faces.set(key,f={cb:[]});queue.push(key);pump()}if(cb)f.cb.push(cb);return null}
function pump(){while(drawing<3&&queue.length){drawing++;drawFace(queue.shift()).catch(e=>console.error(e)).finally(()=>{drawing--;pump()})}}
async function drawFace(key){const [id,kind,hi]=key.split('|'),mood=kind==='sil'?'happy':kind,art=artOf(id,mood),w=hi?400:200,h=w*1.3,k2='face:'+key;
 let c=sprite(k2,()=>art||`<svg viewBox="0 0 400 520">${SIL}</svg>`,w,h);
 if(!c)c=await new Promise(ok=>{const t=setTimeout(()=>{RR.off('sprite',f);ok(null)},4000),f=RR.on('sprite',k=>{if(k===k2){clearTimeout(t);RR.off('sprite',f);ok(sprite(k2,()=>'',w,h))}})});
 if(!c)return;_sp.delete(k2);
 const s=c.width/400,d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data;
 // find where the person starts, and how wide they are
 let top=c.height,l=c.width,r=0;for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(d[(y*c.width+x)*4+3]>60){if(y<top)top=y;if(x<l)l=x;if(x>r)r=x}
 const bw=Math.max(362,Math.min(400,(r-l)/s+4)),bh=bw*.95,cx=Math.max(bw/2,Math.min(400-bw/2,(l+r)/2/s)),pad=9;
 const o=document.createElement('canvas');o.width=Math.round((bw+pad*2)*s);o.height=Math.round((bh+pad)*s);const g=o.getContext('2d'),ox=(pad-cx+bw/2)*s,oy=pad*s-top;
 const tint=(col)=>{const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const q=t.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,t.width,t.height);return t};
 if(kind==='sil'){const gl=tint('#a58bc4');for(let a=0;a<12;a++)g.drawImage(gl,ox+Math.cos(a*.5236)*4*s,oy+Math.sin(a*.5236)*4*s);g.drawImage(tint('#33214a'),ox,oy)}
 else{const e=tint('#fffaf0');for(let a=0;a<16;a++)g.drawImage(e,ox+Math.cos(a*.3927)*8*s,oy+Math.sin(a*.3927)*8*s);g.drawImage(c,ox,oy)}
 const blob=await new Promise(ok=>o.toBlob(ok));const f=faces.get(key);f.url=URL.createObjectURL(blob);
 document.querySelectorAll(`img[data-face="${key}"]`).forEach(im=>{im.src=f.url;im.removeAttribute('data-face')});f.cb.splice(0).forEach(fn=>fn(f.url))}
const crewFace=(id,o={})=>{const key=[id,o.locked?'sil':o.mood||MOOD[id]||'happy'].join('|')+(o.hi?'|hi':''),u=faceUrl(key);return `<img class="cc-face ${o.cls||''}" alt="" draggable="false" ${u?`src="${u}"`:`data-face="${key}"`}>`};

/* ---------- pictures: frames ---------- */
// Card space is 400 x 560. The frame may poke out a little on every side.
const SHAPE={
 c:'M36 6H364Q394 6 394 36V524Q394 554 364 554H36Q6 554 6 524V36Q6 6 36 6Z',
 r:'M42 4H358L396 42V518L358 556H42L4 518V42Z',
 e:'M38 6H164L200 -8L236 6H362L394 38V248L406 280L394 312V522L362 554H236L200 568L164 554H38L6 522V312L-6 280L6 248V38Z',
 l:'M46 4Q110 10 146 0Q200 -26 254 0Q290 10 354 4Q358 42 396 46Q390 140 400 280Q390 420 396 514Q358 518 354 556Q290 550 254 560Q200 586 146 560Q110 550 46 556Q42 518 4 514Q10 420 0 280Q10 140 4 46Q42 42 46 4Z',
 s:'M34 2L120 8L200 -20L280 8L366 2L398 34L392 150L407 280L392 410L398 526L366 558L280 552L200 574L120 552L34 558L2 526L8 410L-7 280L8 150L2 34Z'};
const HOLO=['#ff5f9e','#ffb13c','#ffe45c','#4dffb1','#4db8ff','#b86bff','#ff5f9e'];
const PALC={
 c:{fr:['#fff1cf','#ecd3a0','#dcbd84'],hi:'#fffbe9',sc:['#c9ecf8','#7fb7d6'],pl:'#fffaf0',rb:'#4f97bf',rd:'#2f6d92'},
 r:{fr:['#d9ffe4','#4fd58a','#1b8f56','#a8f7c3','#2fae6c','#0f6b40'],hi:'#eafff0',sc:['#c5ffd6','#1f9a62'],pl:'#0f4634',rb:'#2fb672',rd:'#0f6b40'},
 e:{fr:['#e9c7ff','#a45cf5','#4d1d9c','#c98bff','#6a2fd0','#34106f'],hi:'#f3deff',sc:['#ff9bf0','#5a1fb5'],pl:'#2a1150',rb:'#c637c9',rd:'#6f1791'},
 g:{fr:['#d8fffa','#5fd6cc','#2a9a98'],hi:'#efffff',sc:['#fff6cf','#ffc94d'],pl:'#fffaf0',rb:'#2fb0a8',rd:'#17706f'},
 l:{fr:['#fff6bf','#ffcf3d','#c97a0c','#fff0a0','#f3a91f','#a35a06'],hi:'#fffbe0',sc:['#fff3b0','#ff9d2e'],pl:'#3a1230',rb:'#e8324a',rd:'#8f1431'},
 s:{fr:HOLO,hi:'#0f0919',sc:['#6a3bb8','#0a0618'],pl:'#1a1030',rb:'#2b1a4a',rd:'#0f0820'}};
const rays=(cx,cy,n,R,f,o=1)=>{let d='';for(let i=0;i<n;i++){const a=i/n*6.283,b=a+3.1416/n;d+=`M${cx} ${cy}L${(cx+Math.cos(a)*R).toFixed(1)} ${(cy+Math.sin(a)*R).toFixed(1)}L${(cx+Math.cos(b)*R).toFixed(1)} ${(cy+Math.sin(b)*R).toFixed(1)}Z`}return `<path d="${d}" fill="${f}" stroke="none" opacity="${o}"/>`};
const star4=(x,y,s,f='#fff')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20Q3 -3 20 0Q3 3 0 20Q-3 3 -20 0Q-3 -3 0 -20Z" fill="${f}" stroke="none"/>`;
const SCENE={
 c:()=>{let d='';for(let i=0;i<9;i++)d+=`M${26+i*44} 40V350M26 ${50+i*44}H374`;return `<path d="${d}" stroke="#fff" stroke-width="14" opacity=".32"/><path d="M26 262Q120 226 210 256T374 240V350H26Z" fill="#5fa0c4" stroke="none" opacity=".45"/>`},
 r:()=>rays(200,215,14,330,'#eafff0',.34)+[[62,96],[342,120],[70,250],[336,262]].map((a,i)=>`<path transform="translate(${a}) scale(${i%2?.8:1})" d="M0 -20L17 0L0 20L-17 0Z" fill="#d9ffe4" stroke="#0f6b40" stroke-width="4"/>`).join(''),
 e:()=>rays(200,215,22,330,'#ffd0fb',.3)+`<g stroke="#2a1150" stroke-width="6" fill="#ffe45c"><path d="M74 78L44 150H66L46 214L98 134H74L94 78Z"/><path d="M340 150L310 222H332L314 286L364 206H340L360 150Z"/></g>`+[[110,70],[292,88],[56,270],[352,100],[92,300]].map((a,i)=>`<circle cx="${a[0]}" cy="${a[1]}" r="${5+i%3*3}" fill="#fff" stroke="none" opacity=".85"/>`).join(''),
 l:()=>rays(200,215,18,340,'#ff5d7a',.55)+rays(200,215,18,130,'#fff8d0',.8)+[[66,92,1.5],[336,104,1.8],[56,216,1.1],[346,236,1.3],[108,284,1]].map(a=>star4(...a)).join(''),
 s:()=>rays(200,215,16,340,'#b98bff',.2)+`<circle cx="318" cy="104" r="30" fill="#fff3c4" stroke="none"/><circle cx="331" cy="95" r="27" fill="#3b2170" stroke="none"/>`+[[70,96,1.3,'#ff9bd0'],[250,72,.8,'#9fe0ff'],[52,196,.9,'#ffe27a'],[350,206,1.2,'#9dffcf'],[96,286,1,'#d9a8ff'],[318,290,.8,'#ff9bd0']].map(a=>star4(...a)).join('')+[[118,66],[160,100],[44,140],[362,160],[70,250],[340,256],[214,60],[290,150]].map((a,i)=>`<circle cx="${a[0]}" cy="${a[1]}" r="${2.5+i%3}" fill="#fff" stroke="none" opacity=".8"/>`).join('')};
SCENE.g=()=>rays(200,195,16,330,'#fff',.5);SHAPE.g=SHAPE.c;
const BADGE={
 g:'<circle r="25" fill="#ffd23c"/><path d="M0 -13V13M-13 0H13" stroke-width="9"/>',
 c:'<circle r="25" fill="#8fd0ee"/><circle r="16" fill="#6bb4d8" stroke-width="3"/><path d="M-5 -5h0M5 -5h0M-5 5h0M5 5h0" stroke-width="6"/>',
 r:'<path d="M-15 -23H15L29 0L15 23H-15L-29 0Z" fill="#57e08f"/><path d="M-15 -23L-7 -8H7L15 -23M-29 0L-7 -8M29 0L7 -8M-7 -8L0 23L7 -8" stroke-width="3"/><path d="M-13 -19H13L7 -9H-7Z" fill="#dcffe8" stroke="none"/>',
 e:'<path d="M0 -34L10 -12L32 -14L18 4L28 26L4 18L-10 33L-14 10L-34 2L-14 -10Z" fill="#d66bff"/><path d="M0 -17L5 -5L16 -4L6 4L8 15L-1 9L-10 13L-7 2L-14 -5L-4 -6Z" fill="#fff" stroke="none"/>',
 l:'<path d="M-32 -14L-18 0L0 -28L18 0L32 -14L26 22H-26Z" fill="#ffd23c"/><path d="M-24 13H24" stroke-width="4"/><circle cy="4" r="6" fill="#ff4f6d" stroke-width="3"/>',
 s:'<circle r="27" fill="#0d0818"/><circle r="21" stroke="#ff6fd8" stroke-width="3"/><path d="M-8 -6Q-8 -15 1 -15Q10 -15 10 -7Q10 -1 1 2V5M1 13h.1" stroke="#ff6fd8" stroke-width="11" opacity=".45"/><path d="M-8 -6Q-8 -15 1 -15Q10 -15 10 -7Q10 -1 1 2V5M1 13h.1" stroke="#fff6b0"/>'};
const grad=(id,cs,x2=1,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${cs.map((c,i)=>`<stop offset="${i/(cs.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const wrapF=(defs,art)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -28 432 620" width="432" height="620"><defs>${defs}</defs><g fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`);
const WIN='M50 44H350Q376 44 376 70V350H24V70Q24 44 50 44Z';
function frameBack(r,locked){const p=PALC[r],g=locked?['#8d7ba6','#6d5a88','#574570']:p.fr,sc=locked?['#6a5487','#3f2d59']:p.sc;
 return wrapF(grad('f',g)+`<radialGradient id="s" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="${sc[0]}"/><stop offset="1" stop-color="${sc[1]}"/></radialGradient><clipPath id="w"><path d="${WIN}"/></clipPath>`,
 `<path d="${SHAPE[r]}" transform="translate(0 10)" fill="${INK}"/><path d="${SHAPE[r]}" fill="url(#f)"/><path d="${SHAPE[r]}" transform="translate(200 280) scale(.955 .968) translate(-200 -280)" stroke="${locked?'#a897bf':p.hi}" stroke-width="5" ${r==='s'?`fill="${p.hi}"`:'opacity=".9"'}/>`
 +(r==='c'&&!locked?`<path d="M36 24H364Q376 24 376 36V524Q376 536 364 536H36Q24 536 24 524V36Q24 24 36 24Z" stroke="#c79a58" stroke-width="4" stroke-dasharray="13 10"/>`:'')
 +`<g clip-path="url(#w)"><path d="${WIN}" fill="url(#s)" stroke="none"/>${locked?'<path d="M26 60L374 300M26 200L374 440M26 -80L374 160" stroke="#fff" stroke-width="40" opacity=".05"/>':SCENE[r]()}<path d="M24 70Q24 44 50 44H350Q376 44 376 70" stroke="#000" stroke-width="26" opacity=".16"/></g><path d="${WIN}" stroke-width="8"/>`)}
function frameFront(r,locked){const p=PALC[r],rb=locked?'#77618f':p.rb,rd=locked?'#4b3960':p.rd,pl=locked?'#3b2a52':p.pl;
 return wrapF(grad('p',r==='c'||r==='g'||locked?[pl,pl]:[pl,shade(pl,-.35)],0,1)+grad('b',[shade(rb,.28),rb,rb],0,1)+(r==='s'?grad('h',HOLO,1,0):''),
 `<path d="M24 340H376V514Q376 536 354 536H46Q24 536 24 514Z" fill="url(#p)" stroke-width="7"/>`
 +(r==='c'||r==='g'?'':`<path d="M34 386V512Q34 526 48 526H352Q366 526 366 512V386" stroke="${r==='s'?'url(#h)':p.fr[1]}" stroke-width="${r==='s'?4:3}" opacity="${r==='s'?.9:.55}"/>`)
 +`<path d="M-8 344L20 330V396L-8 384ZM408 344L380 330V396L408 384Z" fill="${rd}" stroke-width="7"/><path d="M-8 322Q200 306 408 322V378Q200 364 -8 378Z" fill="url(#b)" stroke-width="8"/><path d="M6 332Q200 317 394 332" stroke="${r==='s'?'url(#h)':'#fff'}" stroke-width="${r==='s'?5:4}" opacity="${r==='s'?1:.55}"/>${r==='s'?'<path d="M6 370Q200 356 394 370" stroke="url(#h)" stroke-width="5"/>':''}`
 +(r==='l'&&!locked?[[22,22],[378,22],[22,538],[378,538]].slice(2).map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="17" fill="#ff4f6d" stroke-width="6"/><circle cx="${a[0]-5}" cy="${a[1]-6}" r="5" fill="#fff" stroke="none"/>`).join(''):'')
 +(r==='e'&&!locked?[[20,20],[380,540],[20,540]].slice(1).map(a=>`<path transform="translate(${a})" d="M0 -20L15 0L0 20L-15 0Z" fill="#ff9bf0" stroke-width="6"/>`).join(''):'')
 +`<g transform="translate(${r==='c'?42:40} ${r==='c'?42:40}) scale(1.12)" stroke-width="6">${locked?'<circle r="25" fill="#6d5a88"/><path d="M-8 -5v-5q0 -8 8 -8t8 8v5" stroke-width="5"/><path d="M-12 -5H12V12H-12Z" fill="#ffc531" stroke-width="5"/>':BADGE[r]}</g>`)}
// The back: brand cloth with buttons and a crest. Same for every card, so only the glow gives the rarity away.
function backArt(){let d='';for(let y=0;y<8;y++)for(let x=0;x<6;x++)d+=`<g transform="translate(${52+x*60+(y%2)*30-14} ${58+y*64}) rotate(${(x+y)%2?-14:14}) scale(.55)">${(x+y)%2?'<path d="M-24 14L0 -6L24 14ZM0 -6V-14Q10 -16 8 -24" stroke="#7a56a8" stroke-width="7"/>':'<circle r="16" stroke="#7a56a8" stroke-width="7"/><path d="M-4 -4h0M4 -4h0M-4 4h0M4 4h0" stroke="#7a56a8" stroke-width="7"/>'}</g>`;
 return wrapF(grad('k',['#5d3a86','#3d2360'])+'<clipPath id="q"><path d="M34 26H366V534H34Z"/></clipPath>',`<path d="${SHAPE.c}" transform="translate(0 10)" fill="${INK}"/><path d="${SHAPE.c}" fill="#ffc531"/><path d="M40 22H360Q378 22 378 40V520Q378 538 360 538H40Q22 538 22 520V40Q22 22 40 22Z" fill="url(#k)" stroke-width="7"/><g clip-path="url(#q)">${d}</g><path d="M46 38H354V522H46Z" stroke="#ffc531" stroke-width="4" stroke-dasharray="14 11"/>
 <circle cx="200" cy="280" r="112" fill="${INK}"/><circle cx="200" cy="274" r="108" fill="#ffc531"/><circle cx="200" cy="274" r="86" fill="#f95348" stroke-width="7"/><path d="M130 230Q150 200 190 192" stroke="#fff" stroke-width="7" opacity=".7"/>
 <g transform="translate(200 284) scale(2.35) translate(-24 -26)" stroke-width="3.6"><path d="M17 7q7 6 14 0l12 6-4 12-6-2v18H15V23l-6 2-4-12Z" fill="#fffaf0"/><path d="M24 18l2.6 5.2 5.4.8-4 4 1 5.8-5-2.7-5 2.7 1-5.8-4-4 5.4-.8Z" fill="#ffc531" stroke-width="2"/></g>`)}
const css=document.createElement('style');css.textContent=['c','r','e','l','s','g'].map(r=>`.cc-${r}{--fb:url("${frameBack(r)}");--ff:url("${frameFront(r)}")}`).join('')+`.cc.lock:not(.cc-s){--fb:url("${frameBack('c',1)}");--ff:url("${frameFront('c',1)}")}.cc-back{--fb:url("${backArt()}")}`;document.head.appendChild(css);

/* ---------- the card ---------- */
const fit=(s,max,room)=>Math.min(max,room/Math.max(1,s.length)/.53).toFixed(2);
function bar(id,lv,n){const need=CREWUP[lv];if(!need)return'<div class="cc-n max"><b>MAX LEVEL</b></div>';const ok=n>=need;
 return `<div class="cc-n ${ok?'ok':''}" data-n="${n}" data-need="${need}"><i style="transform:scaleX(${Math.min(1,n/need)})"></i><b>${ok?'LEVEL UP!':n+' / '+need}</b></div>`}
// Somebody secret shows no face, no shape and no name. Only how many nights you caught the shadow.
const secretHint=(id,mini)=>{const n=RR.catCount();return mini?n?`${n} / ${CATNIGHTS}<br>nights`:'Only comes<br>out at night':`${esc(HINT[id])}${n?`<div class="cc-mo" aria-label="${n} of ${CATNIGHTS} nights">${Array.from({length:CATNIGHTS},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`:''}`};
function crewCard(id,o={}){const c=crewById(id);if(!c)return'';const w=o.size||160,mini=o.mini??tiny(w),lv=o.lv||crewLv(id)||1,n=o.n??S.crew[id]?.n??0,lk=!!o.locked,r=c.r,sk=SK[c.sk[0]],nm=lk?r==='s'?'SECRET':'???':mini?SHORT[id]||c.n:c.n;
 return `<div class="cc cc-${r}${mini?' mini':''}${lk?' lock':''}${o.cls?' '+o.cls:''}" data-id="${id}" style="font-size:${(w/20).toFixed(3)}px"><div class="cc-in"><div class="cc-b"></div>${r==='s'||!lk&&(r==='l'||/sway/.test(o.cls||'')&&r!=='c')?'<div class="cc-holo"></div>':''}${lk&&r==='s'?'<div class="cc-q"></div>':crewFace(id,{locked:lk,mood:o.mood,hi:w>210})}<div class="cc-f"></div>
 <div class="cc-name"><span style="font-size:${fit(nm,mini?2.7:2.3,17.4)}em">${esc(nm)}</span></div>
 ${lk?`<div class="cc-hint">${c.boss?`Beat them in<br>${esc(CITIES.find(x=>x.boss===id)?.n||'battle')}`:r==='s'?secretHint(id,mini):mini?`<b class="q">?</b>`:esc(HINT[id]||'Who is this?')}</div>`
 :`<div class="cc-lv"><small>LV</small>${lv}</div><div class="cc-x"><span>${mini?'':'Floor '}</span><b${mini?` style="font-size:${fit(X(multAt(c,lv)),3.3,8.6)}em"`:''}>${X(multAt(c,lv))}</b></div><div class="cc-sk">${icon(sk[0])}<span>${mini?`+${pct(c,lv)}%`:sk[1](pct(c,lv))}</span></div>${mini?'':`<div class="cc-pip"><i style="width:${lv/CREWUP.length*100}%"></i></div>`}${bar(id,lv,n)}`}
 ${lk&&r!=='s'||r==='c'?'':'<div class="cc-foil"></div>'}${o.isNew?'<div class="cc-new">NEW!</div>':''}</div></div>`}
// Gems, money and boosts use the same card body in teal.
function gift(c,w){const t={gems:['gem','+'+c.n,'Gems','Hire people you choose'],cash:['cash','+'+money(steady()*60*(c.min||1)),'Fast Cash',`${c.min} minutes of money, now`],boost:['bolt','x2','Double Money',`Everything pays double for ${c.min} min`]}[c.k]||['gift','+1','Gift','A little something'];
 return `<div class="cc cc-c cc-g cc-gift g-${c.k}" style="font-size:${(w/20).toFixed(3)}px"><div class="cc-in"><div class="cc-b"></div><div class="cc-art">${icon(t[0])}</div><div class="cc-f"></div><div class="cc-name"><span style="font-size:${fit(t[2],2.3,17)}em">${t[2]}</span></div><div class="cc-x"><b>${t[1]}</b></div><div class="cc-txt">${t[3]}</div></div></div>`}
const back=w=>`<div class="cc cc-back" style="font-size:${(w/20).toFixed(3)}px"><div class="cc-in"><div class="cc-b"></div></div></div>`;

/* ---------- small tools ---------- */
const sfx=n=>SFX.play(n);
const wait=ms=>new Promise(r=>setTimeout(r,calmMode()?Math.min(ms,30):ms));
// Animate, but never leave the player waiting for it: resolves even when the element is gone.
const anim=(el,k,o)=>{if(!el||calmMode())return Promise.resolve();const a=el.animate(k,{duration:300,easing:'ease-out',...(typeof o==='number'?{duration:o}:o)});return a.finished.catch(()=>{})};
const VW=()=>$('app').clientWidth,VH=()=>$('app').clientHeight;
const safe=k=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k))||0;
// A full-screen layer of our own. Lives in #layers so the pop-up queue waits for it.
function layer(id,cls,html,onClose){const w=document.createElement('div');w.className='ccFull '+cls;w.dataset.id=id;w.innerHTML=html;w._close=onClose;$('layers').appendChild(w);RR.emit('layer',{open:true,id});return w}
const raysSVG=`<svg class="cc-rays" viewBox="-200 -200 400 400" aria-hidden="true">${rays(0,0,14,200,'currentColor')}</svg>`;
const visible=e=>{const r=e?.getBoundingClientRect?.();return r&&r.width?e:null};
function sparks(x,y,n,cols){if(calmMode())return;for(let i=0;i<n;i++){const e=document.createElement('i');e.className='cc-spark';e.style.background=cols[i%cols.length];$('fx').appendChild(e);const a=Math.random()*6.28,d=60+Math.random()*130;
 e.animate([{transform:`translate(${x}px,${y}px) rotate(45deg) scale(1.4)`},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d}px) rotate(${200}deg) scale(0)`}],{duration:420+Math.random()*320,easing:'cubic-bezier(.1,.7,.4,1)'}).onfinish=()=>e.remove()}}
const mid=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
// Lean towards the finger. The foil listens to the same numbers.
function tilt(box){const c=box.querySelector('.cc');if(!c||calmMode())return;const set=(x,y)=>{c.style.setProperty('--ry',(x*22).toFixed(1)+'deg');c.style.setProperty('--rx',(-y*18).toFixed(1)+'deg');c.style.setProperty('--mx',(50+x*90).toFixed(0)+'%');c.style.setProperty('--my',(50+y*90).toFixed(0)+'%')};
 box.addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();c.classList.add('held');set((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)});
 for(const k of ['pointerup','pointerleave','pointercancel'])box.addEventListener(k,()=>{c.classList.remove('held');for(const v of ['--rx','--ry','--mx','--my'])c.style.removeProperty(v)})}

/* ---------- opening packs ---------- */
let P=null; // {w,state:'pack'|'busy'|'cards'|'done',cards,left}
const packArt=()=>`<svg viewBox="0 0 300 420" class="pkArt"><defs>${grad('pkf',['#c9a2ff','#8f4dff','#5c1fd0','#b98aff','#6a2fd0'],1,1)}${grad('pkc',['#f4e8ff','#a57af0','#e6d0ff','#7a45d8'],1,0)}</defs>
 <g fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M14 62Q8 210 14 366H286Q292 210 286 62Z" fill="url(#pkf)"/><path d="M34 72Q26 210 34 356" stroke="#fff" opacity=".45" stroke-width="10"/><path d="M262 90Q270 200 262 340" stroke="#2a1150" opacity=".35" stroke-width="12"/>
 <path d="M10 360H290V404L273 414L256 404L239 414L222 404L205 414L188 404L171 414L154 404L137 414L120 404L103 414L86 404L69 414L52 404L35 414L10 404Z" fill="url(#pkc)"/><path d="M34 372V396M66 372V396M98 372V396M130 372V396M162 372V396M194 372V396M226 372V396M258 372V396" stroke-width="4" opacity=".4"/>
 <circle cx="150" cy="202" r="96" fill="#2a1150"/><circle cx="150" cy="202" r="84" fill="#ffc531" stroke-width="6"/>${rays(150,202,12,82,'#ff8a3c',.75)}</g></svg>`;
const packTop=`<svg viewBox="0 0 300 420" class="pkArt"><g fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M10 68V20L27 8L44 20L61 8L78 20L95 8L112 20L129 8L146 20L163 8L180 20L197 8L214 20L231 8L248 20L265 8L290 20V68Z" fill="#b98aff"/><path d="M34 28V54M66 28V54M98 28V54M130 28V54M162 28V54M194 28V54M226 28V54M258 28V54" stroke-width="4" opacity=".4"/><path d="M10 68H290" stroke="#fff" stroke-width="4" stroke-dasharray="10 9"/></g></svg>`;
RR.openPacks=()=>{if(P)return;if(S.packs<1)return UI.toast('No packs yet. Goals and drops give you packs.','pack');
 const w=layer('packs','kpack',`<div class="pkBg">${raysSVG}</div><header class="pkTop"><button class="ccBtn" data-act="pkOdds">Odds</button><div class="chip pkLeft"></div><button class="x" data-act="pkDone" aria-label="Close">${icon('close')}</button></header><div class="pkStage"></div><footer class="pkFoot"></footer>`,()=>{P=null});
 P={w,state:''};newPack()};
function newPack(){const w=P.w,st=w.querySelector('.pkStage'),H=VH()-safe('--sat')-safe('--sab')-60-110,pw=Math.min(VW()*.62,H*.92/1.4,290);
 w.dataset.r='';w.querySelector('.pkLeft').innerHTML=icon('pack')+S.packs+(S.packs===1?' pack':' packs');
 st.innerHTML=`<div class="pk3" style="width:${pw}px;font-size:${pw/20}px" role="button" aria-label="Rip the pack open"><div class="pkBody">${packArt()}${crewFace(['gerald','toby','dj','nana'][S.stats.packs%4],{cls:'pkFace'})}<div class="pkBr">${esc(S.brand||'')}</div><div class="pkTxt">CREW PACK</div></div><div class="pkTop2">${packTop}</div><div class="pkFlap">${packTop}</div><div class="pkSeam"></div></div>`;
 foot(`<div class="pkTip"><span class="pkHand">${icon('tap')}</span>Swipe or tap to rip it open</div>`);
 const p=st.firstChild;P.state='pack';sfx('whoosh');anim(p,[{transform:'translateY(-120%) rotate(-14deg)'},{transform:'translateY(5%) rotate(3deg) scale(1.06,.92)',offset:.6},{transform:'translateY(-3%) rotate(-1deg) scale(.98,1.03)',offset:.8},{transform:'none'}],420).then(()=>P&&p.classList.add('wob'));setTimeout(()=>P&&SFX.buzz(12),250);
 let x0=null,mv=0;const tear=t=>{p.style.setProperty('--t',Math.max(0,Math.min(1,t)).toFixed(3))};
 p.addEventListener('pointerdown',e=>{if(P?.state!=='pack')return;x0=e.clientX;mv=0;try{p.setPointerCapture(e.pointerId)}catch(e){}p.classList.add('hold')});
 p.addEventListener('pointermove',e=>{if(x0==null||P?.state!=='pack')return;const d=Math.abs(e.clientX-x0);if((d/24|0)>(mv/24|0))sfx('snip');mv=Math.max(mv,d);tear(d/pw);if(d>pw*.55)rip()});
 const up=()=>{if(x0==null)return;x0=null;p.classList.remove('hold');if(P?.state!=='pack')return;if(mv<10||mv>pw*.25)rip();else tear(0)};
 p.addEventListener('pointerup',up);p.addEventListener('pointercancel',()=>{x0=null;if(P?.state==='pack')tear(0)})}
const foot=h=>{const f=P.w.querySelector('.pkFoot');f.innerHTML=h;anim(f,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],180)};
async function rip(){if(P?.state!=='pack')return;const me=P;me.state='busy';
 // Remember the album before the pack, so each card can show its own +1.
 const had={};for(const k in S.crew)had[k]={...S.crew[k]};
 const got=RR.openPack();if(!got)return UI.close(me.w);
 me.cards=got.map(g=>{const h=had[g.id],o=h?{lv:h.lv,from:h.n,n:h.n+1}:{lv:1,from:0,n:0};had[g.id]={lv:o.lv,n:o.n};crewFace(g.id);return{...g,...o,r:crewById(g.id).r}});
 const best='slerc'.split('').find(r=>me.cards.some(c=>c.r===r));
 const p=me.w.querySelector('.pk3');p.classList.remove('wob','hold');p.style.setProperty('--t',1);sfx('snip');sfx('whoosh');SFX.buzz(25);
 anim(p.querySelector('.pkFlap'),[{transform:'none'},{transform:'translate(30%,-60%) rotate(28deg)',opacity:1,offset:.6},{transform:'translate(70%,-40%) rotate(80deg)',opacity:0}],{duration:420,fill:'forwards'});
 p.querySelector('.pkSeam').classList.add('go');const [x,y]=mid(p);sparks(x,y-p.offsetHeight*.38,16,['#ffe27a','#fff','#c98bff']);await wait(170);if(P!==me)return;
 // deal three face-down cards: two above, one in front
 const st=me.w.querySelector('.pkStage'),H=st.clientHeight,W=VW(),cw=Math.floor(Math.min((W-44)/2,(H-26)/2.8,200));me.cw=cw;
 anim(p,[{transform:'none',opacity:1},{transform:'translateY(60%) scale(.8)',opacity:0}],{duration:220,fill:'forwards'}).then(()=>p.remove());
 const d=document.createElement('div');d.className='pkDeal';d.style.width=cw*2+14+'px';d.innerHTML=me.cards.map((c,i)=>`<button class="pkC h-${c.r}" data-act="pkFlip" data-v="${i}" data-fast="1" data-quiet="1" style="width:${cw}px;height:${cw*1.4}px" aria-label="Flip card ${i+1}"><span class="pkGlow"></span><span class="pkIn">${back(cw)}</span></button>`).join('');st.appendChild(d);
 const cx=innerWidth/2,cy=mid(st)[1];[...d.children].forEach((el,i)=>{const [ex,ey]=mid(el);setTimeout(()=>sfx('card'),i*70);anim(el,[{transform:`translate(${cx-ex}px,${cy-ey}px) scale(.35) rotate(${(i-1)*40}deg)`,opacity:0},{opacity:1,offset:.3},{transform:'none'}],{duration:330,delay:i*70,fill:'backwards',easing:'cubic-bezier(.2,1.3,.4,1)'})});
 if(best!=='c')me.w.dataset.r=best;
 await wait(300);if(P!==me)return;me.state='cards';foot(`<button class="btn big wide" data-act="pkAll" data-quiet="1">Flip all</button>`)}
const top=r=>r==='l'||r==='s';                                         // these get the full-screen moment
async function flip(i){const me=P,c=me?.cards?.[i];if(!c||c.up)return;c.up=1;const el=me.w.querySelectorAll('.pkC')[i],inn=el.querySelector('.pkIn');
 el.classList.add('up');
 if(top(c.r)){await moment(c.id,{isNew:c.isNew,n:c.n,from:c.from,lv:c.lv});if(P!==me)return;face(me,c,el,inn);anim(el,[{transform:'scale(1.25)'},{transform:'none'}],240)}
 else{sfx('flip');await anim(inn,[{transform:'none'},{transform:'scale(1.08) rotateY(90deg)'}],{duration:110,easing:'ease-in'});if(P!==me)return;face(me,c,el,inn);
  if(c.r!=='c'){sfx('rare');const [x,y]=mid(el);sparks(x,y,c.r==='e'?26:14,c.r==='e'?['#ff9bf0','#c98bff','#fff']:['#a8f7c3','#57e08f','#fff']);SFX.buzz(c.r==='e'?[20,30,40]:18)}
  await anim(inn,[{transform:'scale(1.08) rotateY(-90deg)'},{transform:'scale(1.1) rotateY(0)',offset:.6},{transform:'none'}],{duration:190})}
 if(P===me&&me.cards.every(q=>q.shown)&&me.state!=='done'){me.state='done';finish(me)}}
function face(me,c,el,inn){inn.innerHTML=crewCard(c.id,{size:me.cw,lv:c.lv,n:c.from,mini:me.cw<=150,isNew:c.isNew});el.classList.add('shown');c.shown=1;
 if(c.isNew)setTimeout(()=>sfx('stamp'),160);else fill(inn,c.lv,c.from,c.n)}
// The copies bar ticks up by the card you just got.
function fill(box,lv,from,n){const b=box.querySelector('.cc-n');if(!b||b.classList.contains('max')||from===n)return;const need=CREWUP[lv];setTimeout(()=>{b.querySelector('i').style.transform=`scaleX(${Math.min(1,n/need)})`;b.querySelector('b').textContent=n>=need?'LEVEL UP!':n+' / '+need;b.classList.toggle('ok',n>=need);b.insertAdjacentHTML('beforeend','<em>+'+(n-from)+'</em>');sfx('pop')},260)}
function finish(me){const up=me.cards.filter(c=>RR.canLevel(c.id)).length,nw=me.cards.filter(c=>c.isNew).length,line=up?'Somebody can level up!':nw?`${nw===1?'1 new face':nw+' new faces'} for your crew`:'Extra copies make them stronger';
 foot(`<div class="pkSum">${line}</div><div class="pkBtns">${S.packs?`<button class="btn big" data-act="pkNext">Open next (${S.packs})</button><button class="btn teal big" data-act="pkDone">Done</button>`:`<button class="btn teal big" data-act="pkCrew">See my crew</button><button class="btn big" data-act="pkDone">Done</button>`}</div>`);
 me.w.querySelector('.pkLeft').innerHTML=icon('pack')+(S.packs?S.packs+' left':'All open')}
RR.act.pkFlip=v=>{if(P?.state==='cards')flip(+v);else if(P?.state==='done')openOne(P.cards[+v].id)};
RR.act.pkAll=async()=>{const me=P;if(me?.state!=='cards')return;me.w.querySelector('.pkFoot').innerHTML='';const rest=me.cards.map((c,i)=>i).filter(i=>!me.cards[i].up);
 for(const i of rest.filter(i=>!top(me.cards[i].r))){flip(i);await wait(170)}
 for(const i of rest.filter(i=>me.cards[i].r==='l').concat(rest.filter(i=>me.cards[i].r==='s'))){if(P!==me)return;await flip(i)}};
RR.act.pkNext=()=>{if(P&&S.packs)newPack()};
RR.act.pkDone=()=>{if(P)UI.close(P.w)};
RR.act.pkCrew=()=>{if(P)UI.close(P.w);RR.openCrew()};
RR.act.pkOdds=()=>{const o=odds(),t=v=>{const p=v*100;return(p<10?p.toFixed(1):Math.round(p))+'%'};
 UI.modal({id:'odds',cls:'ccOdds',close:true,back:true,html:`<h2>What is in a pack?</h2><p>3 crew cards. Each card has these odds:</p>${['c','r','e','l','s'].map(r=>`<div class="odR o-${r}"><span>${RAR[r].n}</span><i><em style="width:${Math.max(2,o[r]*100)}%"></em></i><b>${t(o[r])}</b></div>`).join('')}<p>Every 2nd pack has a Rare or better.<br>Every 8th pack has an Epic or better.</p><p class="odF">Packs are only earned by playing. We never sell them. Rivals are not in packs: you beat them.${skill('luck')?' Your crew\'s pack luck is already counted.':''}</p>`})};

/* ---------- the full-screen legendary moment (also used when you hire someone) ---------- */
function moment(id,o={}){return new Promise(ok=>{const c=crewById(id),sec=c.r==='s',big=sec||c.r==='l',size=Math.floor(Math.min(VW()*.68,(VH()-safe('--sat')-safe('--sab')-190)/1.4,290));let over=0;
 const w=layer('moment','klg klg-'+c.r,`<div class="pkBg">${raysSVG}</div><div class="lgC" style="width:${size}px;height:${size*1.4}px">${back(size)}</div><div class="lgT">${sec?'<span class="lgW">Who is there...?</span>':''}</div>`);
 const end=()=>{if(over)return;over=1;clearTimeout(t);UI.close(w);ok()};let t=setTimeout(end,sec?7000:big?3600:2600),ready=0;
 w.addEventListener('click',()=>ready&&end());
 crewFace(id,{hi:size>210});sfx(sec?'heartbeat':big?'legendary':'rare');SFX.buzz(sec?[20,90,20,90,30,60,120]:big?[30,40,30,40,80]:20);const box=w.querySelector('.lgC');
 anim(box,big?[{transform:'scale(.3)'},{transform:'scale(1) rotate(-3deg)',offset:.4},{transform:'scale(1.02) rotate(3deg)',offset:.55},{transform:'scale(1.05) rotate(-4deg)',offset:.7},{transform:'scale(1.08) rotate(4deg)',offset:.85},{transform:'scale(1.1) rotateY(90deg)'}]:[{transform:'scale(.4)'},{transform:'scale(1.05)',offset:.6},{transform:'rotateY(90deg)'}],sec?1500:big?520:300).then(()=>{ready=1;if(over)return;
  w.classList.add('on');box.innerHTML=crewCard(id,{size,lv:o.lv||1,n:o.from??o.n??0,isNew:o.isNew,mood:'love',cls:'sway'});if(!o.isNew)fill(box,o.lv||1,o.from??0,o.n??0);const [x,y]=mid(box);if(sec){sfx('legendary');sparks(x,y,70,[...HOLO,'#fff'])}else sparks(x,y,big?46:22,big?['#ffd23c','#fff','#ff5d7a','#ffe27a']:['#fff',RAR[c.r].col]);if(big)UI.confetti(sec?130:50);
  w.querySelector('.lgT').innerHTML=`<b>${RAR[c.r].n.toUpperCase()}</b><span>${esc(c.d)}</span><small>Tap to go on</small>`;
  anim(box,[{transform:'scale(1.1) rotateY(-90deg)'},{transform:'scale(1.16)',offset:.5},{transform:'none'}],320)})})}
RR.crewMoment=moment;
// The shadow at night: a whisper for each catch, the full moment for the last one.
RR.on('cat',({n,done})=>{if(!done)return UI.toast(`Something was watching... ${n}\u00a0of\u00a0${CATNIGHTS}`,'moon');
 FLOW.add(async()=>{await moment(CREW.find(c=>c.r==='s').id,{isNew:true});draw()})});

/* ---------- after a drop: keep one of three ---------- */
function why(c){if(c.k!=='crew')return['','Use it now'];const o=S.crew[c.id],cr=crewById(c.id);
 if(!o){const best=Math.max(0,...Object.keys(S.crew).map(k=>bossMult(k)));return['new',multAt(cr,1)>best?'NEW! Your strongest':'NEW! Not in your crew']}
 const need=CREWUP[o.lv];if(!need)return['','Already at max level'];const left=need-o.n-(c.n||1);if(o.n>=need)return['up','Ready to level up'];return left<=0?['up',`Unlocks level ${o.lv+1}!`]:['',`Then ${left} more to level ${o.lv+1}`]}
RR.pickCards=list=>new Promise(ok=>{list=(list||[]).filter(Boolean);if(!list.length)return ok(null);
 const head=safe('--sat')+safe('--sab')+92,cw=Math.floor(Math.min((VW()-40)/2,(VH()-head-96)/2.8,210));let done=0;
 const w=layer('pick','kpick',`<div class="pkBg">${raysSVG}</div><header class="pickH"><h2>Keep one card</h2><p>Tap the one you want</p></header><div class="pkDeal pickD" style="width:${cw*2+16}px">${list.map((c,i)=>{const y=why(c);return `<button class="pickC" data-act="pickOne" data-v="${i}" data-quiet="1" style="width:${cw}px"><span class="pickIn" style="height:${cw*1.4}px">${c.k==='crew'?crewCard(c.id,{size:cw,mini:cw<=150,n:S.crew[c.id]?.n||0}):gift(c,cw)}${c.k==='crew'&&c.n>1?`<span class="pickX">x${c.n} cards</span>`:''}</span><span class="pickW ${y[0]}">${y[1]}</span></button>`}).join('')}</div>`);
 const el=[...w.querySelectorAll('.pickC')];el.forEach((e,i)=>{setTimeout(()=>sfx('deal'),i*110);const cx=innerWidth/2,[ex]=mid(e);anim(e,[{transform:`translate(${cx-ex}px,${VH()*.8}px) rotate(${(i-1)*30}deg) scale(.7)`},{transform:'none'}],{duration:380,delay:i*110,fill:'backwards',easing:'cubic-bezier(.2,1.25,.4,1)'})});
 const t0=performance.now();                                         // taps left over from the drop must not choose a card
 w._pick=async i=>{if(done||!list[i]||performance.now()-t0<(calmMode()?0:420))return;done=1;const c=list[i],me=el[i];RR.takeCard(c);w.classList.add('chosen');sfx(c.k==='crew'&&top(crewById(c.id).r)?'legendary':c.k==='crew'&&crewById(c.id).r!=='c'?'rare':'perfect');SFX.buzz(20);
  el.forEach((e,k)=>k!==i&&burn(e));me.classList.add('sel');if(c.k==='crew'){if(c.isNew)me.querySelector('.cc-in').insertAdjacentHTML('beforeend','<div class="cc-new">NEW!</div>');else{const o=S.crew[c.id];fill(me,o.lv,Math.max(0,o.n-(c.n||1)),o.n)}}
  const [x,y]=mid(me);sparks(x,y,24,['#ffe27a','#fff','#46c5bd']);
  await anim(me,[{transform:'none'},{transform:`translate(${innerWidth/2-x}px,${(innerHeight*.46-y)}px) scale(1.18)`,offset:.35},{transform:`translate(${innerWidth/2-x}px,${(innerHeight*.46-y)}px) scale(1.2)`}],{duration:780,easing:'cubic-bezier(.2,1.1,.4,1)',fill:'forwards'});
  await flyHome(me,c);UI.close(w);ok(c)}});
RR.act.pickOne=(v,b)=>b.closest('.kpick')?._pick(+v);
// The card you leave behind burns from the bottom up along a torn edge.
function burn(e){sfx('whoosh');const N=9,jag=y=>'polygon(0% -10%,100% -10%,'+Array.from({length:N},(_,k)=>`${100-k*100/(N-1)}% ${y+(k%2?4:-3)}%`).join(',')+')';e.classList.add('burn');const f=e.querySelector('.pickIn');f.insertAdjacentHTML('beforeend','<span class="ember"></span>');e.querySelector('.pickW').style.opacity=0;
 if(calmMode()){e.style.opacity=0;return}
 f.animate([{clipPath:jag(116)},{clipPath:jag(-10)}],{duration:520,easing:'ease-in',fill:'forwards'});f.querySelector('.ember').animate([{transform:'translateY(116%)'},{transform:'translateY(-14%)'}],{duration:520,easing:'ease-in',fill:'forwards'});e.animate([{transform:'none'},{transform:'translateY(26px) rotate(-4deg)'}],{duration:520,fill:'forwards'})}
async function flyHome(me,c){if(c.k!=='crew'){const [x,y]=mid(me);UI.fly(c.k==='gems'?'gem':'coin',{x,y},c.k==='boost'?0:9);sfx('pop');return anim(me,[{opacity:1},{opacity:0}],{duration:200,fill:'forwards'})}
 const nav=visible($('navCrew')),r=me.querySelector('.pickIn').getBoundingClientRect(),to=nav?mid(nav):[innerWidth/2,innerHeight+40],g=document.createElement('div');g.className='ccFly';g.style.cssText=`left:${r.left}px;top:${r.top}px;width:${me.offsetWidth}px;transform-origin:0 0`;
 const k=r.width/me.offsetWidth;g.innerHTML=me.querySelector('.cc').outerHTML;$('fx').appendChild(g);me.style.visibility='hidden';sfx('card');
 anim(g,[{transform:`scale(${k})`},{transform:`translate(${to[0]-r.left-10}px,${to[1]-r.top-14}px) scale(.14) rotate(20deg)`}],{duration:340,easing:'cubic-bezier(.5,0,.9,.6)'}).then(()=>{g.remove();sfx('pop');if(nav)anim(nav,[{transform:'scale(1.25)'},{transform:'none'}],240)});await wait(200)}

/* ---------- who runs what ---------- */
const placeName=p=>p==='shop'?'the Shop':'the '+FLOORS[p].n, placeShort=p=>p==='shop'?'Shop':FLOORS[p].n;
const places=()=>[...S.floors.map((f,i)=>i),'shop'];
const bossAt=p=>p==='shop'?S.shop.boss:S.floors[p]?.boss;
const setBoss=(p,id)=>{if(p==='shop')S.shop.boss=id;else S.floors[p].boss=id};
const allFloors=()=>S.floors.reduce((t,f,i)=>t+floorInc(i),0);
const valueAt=p=>p==='shop'?shopCap():floorInc(p);
// What would change if this person took this place? Whoever was there takes over their old place.
function trial(id,p){const old=whereIs(id),cur=bossAt(p),keep=places().map(k=>[k,bossAt(k)]),a=valueAt(p),fa=allFloors(),sa=shopCap(),oa=old!=null?valueAt(old):0;
 if(old!=null)setBoss(old,null);setBoss(p,id);if(old!=null&&cur&&cur!==id)setBoss(old,cur);
 const b=valueAt(p),fb=allFloors(),sb=shopCap(),ob=old!=null?valueAt(old):0;keep.forEach(([k,v])=>setBoss(k,v));
 const score=(f,s)=>Math.min(f,s)+f*.01+s*.0001;return{a,b,old,cur,other:ob-oa,score:score(fb,sb)-score(fa,sa),here:cur===id}}
function putIn(id,p){const old=whereIs(id),cur=bossAt(p);RR.assign(id,p);if(old!=null&&cur&&cur!==id)RR.assign(cur,old)}
// Ask core for the best team without really changing anything.
function bestGain(){const keep=places().map(k=>[k,bossAt(k)]),e=RR.emit,s=RR.save,val=()=>[Math.min(allFloors(),shopCap()),allFloors()],a=val();let b=a;RR.emit=RR.save=()=>{};try{RR.autoAssign();b=val()}finally{RR.emit=e;RR.save=s;keep.forEach(([k,v])=>setBoss(k,v))}
 return{a,b,gain:b[0]-a[0]>a[0]*.001?b[0]-a[0]:0,more:b[1]>a[1]*1.001||b[0]>a[0]*1.001}}
const diff=t=>{const u=t.b>=t.a;return `<span class="crD ${t.b===t.a?'':u?'up':'dn'}"><small>${money(t.a)}</small>${money(t.b)}<small>/s</small></span>`};

/* ---------- the album ---------- */
let A={tab:'album',f:'all',s:'r'};
const owned=()=>CREW.filter(c=>crewLv(c.id)), ready=()=>CREW.filter(c=>RR.canLevel(c.id));
const RANK='crels';
RR.openCrew=(o={})=>{if(o.floor!=null&&(o.floor==='shop'||S.floors[o.floor]))return openPlace(o.floor);
 if(o.tab)A.tab=o.tab;else A.tab='album';const w=UI.sheet('crewSheet','My crew','');w.querySelector('.sheetIn').classList.add('crTall');draw(w);return w};
const sheet=()=>document.querySelector('#layers .sheet.crewSheet:not(.bye)');
const cardW=()=>Math.floor((Math.min(VW(),520)-8-28-20)/3);
function draw(w=sheet()){if(!w)return;const b=w.querySelector('.body'),y=b.scrollTop,all=owned(),own=all.length,sec=all.filter(c=>c.r==='s').length,reg=own-sec,tot=CREW.filter(c=>c.r!=='s').length,rd=ready().length,bo=RR.board(),best=own?bestGain():null;
 b.innerHTML=`<div class="crTop"><div class="crProg"><b>${reg}<small>/${tot}</small></b><div class="bar"><i style="width:${reg/tot*100}%"></i></div><span>${sec?`${reg===tot?'Everybody':'your crew'} <em>+${sec} secret</em>`:reg===tot?'Everybody... right?':'people in your crew'}</span></div>
 ${S.packs?`<button class="btn violet" data-act="crPacks">${icon('pack')}Open ${S.packs}</button>`:`<button class="btn ${best?.more?'green':'grey'}" data-act="crBest">${icon(best&&!best.more?'check':'up')}<span>Best team${best?.gain?`<small>+${money(best.gain)}/s</small>`:best&&!best.more?'<small>is at work</small>':''}</span></button>`}</div>
 <div class="crTabs"><button data-act="crTab" data-v="album" class="${A.tab==='album'?'on':''}">Album${rd?`<span class="dot">${rd}</span>`:''}</button><button data-act="crTab" data-v="board" class="${A.tab==='board'?'on':''}">For hire today</button></div>`
 +(A.tab==='board'?board(bo):album(own,rd,best));b.scrollTop=y}
function album(own,rd,best){const q=A.f,l=CREW.filter(c=>q==='all'||(q==='own'?crewLv(c.id):q==='up'?RR.canLevel(c.id):!crewLv(c.id)));
 // People you have come first, then who is missing. Someone who can level up is always at the front.
 l.sort((a,b)=>(!!crewLv(b.id)-!!crewLv(a.id))||(RR.canLevel(b.id)-RR.canLevel(a.id))||(A.s==='r'?RANK.indexOf(b.r)-RANK.indexOf(a.r):A.s==='x'?bossMult(b.id)-bossMult(a.id):crewLv(b.id)-crewLv(a.id))||(!!a.boss-!!b.boss));
 const w=cardW(),ch=(k,t)=>`<button data-act="crF" data-v="${k}" class="${q===k?'on':''}">${t}</button>`;
 return `${S.packs&&best?.more?`<button class="btn wide crB2" data-act="crBest">${icon('up')}Best team${best.gain?` <small>+${money(best.gain)}/s</small>`:''}</button>`:''}
 <div class="crF">${ch('all','All')}${ch('own','Mine '+own)}${rd?ch('up','Level up '+rd):''}${ch('miss','Missing '+(CREW.length-own))}<button class="so" data-act="crS" aria-label="Change the order"><small>Sort</small>${{r:'Rarity',x:'Power',l:'Level'}[A.s]}</button></div>
 <div class="crG" style="--w3:${w}px">${l.map(c=>{const lk=!crewLv(c.id),at=lk?null:whereIs(c.id);return `<button class="crC" data-act="crOpen" data-v="${c.id}" aria-label="${lk?'Unknown person':esc(c.n)}">${crewCard(c.id,{size:w,locked:lk,mini:true})}${RR.canLevel(c.id)?'<span class="dot">'+icon('up')+'</span>':''}${at!=null?`<span class="crAt">${placeShort(at)}</span>`:''}</button>`}).join('')||'<p class="crNo">Nobody here yet.</p>'}</div>`}
function board(bo){const w=Math.floor((Math.min(VW(),520)-8-28-14)/2);return `<p class="crP">Four people looking for work. You see who you hire, no luck needed. Four others come by tomorrow.</p>
 <div class="crG two" style="--w3:${w}px">${bo.map(b=>`<div class="crC2"><button class="crC" data-act="crOpen" data-v="${b.id}">${crewCard(b.id,{size:w,isNew:!crewLv(b.id)&&!b.sold,mini:w<=132})}</button>${b.sold?`<button class="btn grey wide" disabled>${icon('check')}Hired</button>`:`<button class="btn blue wide" data-act="crHire" data-v="${b.id}">${icon('gem')}${b.cost}</button>`}</div>`).join('')}</div><p class="crP">You have ${icon('gem')} <b>${S.gems}</b>. Gems come from goals, missions and new fans.</p>`}
RR.act.crTab=v=>{A.tab=v;draw();const b=sheet()?.querySelector('.body');if(b)b.scrollTop=0};
RR.act.crF=v=>{A.f=v;draw()};RR.act.crS=()=>{A.s={r:'x',x:'l',l:'r'}[A.s];draw()};
RR.act.crOpen=id=>openOne(id);RR.act.crPacks=()=>RR.openPacks();
RR.act.crBest=()=>{if(!owned().length)return UI.toast('Open a crew pack first.','pack');const g=bestGain();if(!g.more)return UI.toast('This is already your best team.','check');RR.autoAssign();sfx('levelup');SFX.buzz(20);UI.toast(g.gain?`Best team: ${money(g.a[0])}/s is now ${money(g.b[0])}/s`:'Best team is in place!','up');RR.ui.fly('coin',null,8)};
RR.act.crHire=async id=>{const b=RR.board().find(x=>x.id===id);if(!b||b.sold)return;if(S.gems<b.cost){sfx('lose');return noGems(b.cost-S.gems)}
 if(UI.top()?.dataset.id!=='hireAsk'&&b.cost>=100)return ask(b);
 const o=S.crew[id],from=o?o.n:0,lv=o?.lv||1;if(!RR.recruit(id))return;const m=document.querySelector('[data-id=hireAsk]');if(m)UI.close(m);if(D)UI.close(D.w);await moment(id,{isNew:!o,lv,from,n:S.crew[id].n});draw()};
const ask=b=>UI.modal({id:'hireAsk',cls:'ccAsk',close:true,back:true,html:`<h2>Hire ${esc(crewById(b.id).n)}?</h2><p class="crP">${crewLv(b.id)?'You get 1 more copy of this card.':'They join your crew forever.'} You keep ${icon('gem')} ${S.gems-b.cost}.</p><button class="btn blue big wide" data-act="crHire" data-v="${b.id}">Hire for ${icon('gem')}${b.cost}</button>`});
const noGems=n=>UI.modal({id:'noGems',cls:'ccAsk',close:true,back:true,html:`<h2>${n} gems short</h2><p class="crP">Goals, missions and new fan levels all give gems.</p><button class="btn big wide" data-act="uiClose">OK</button>${RR.openStore?`<button class="ccBtn" data-act="crStore">See gems in the store</button>`:''}`});
RR.act.crStore=(v,el)=>{UI.close(el.closest('.modal'));RR.openStore()};

/* ---------- one person, up close ---------- */
let D=null;
function openOne(id){if(D)UI.close(D.w);const w=layer('crewCard','kone',`<div class="pkBg">${raysSVG}</div><button class="x" data-act="crX" aria-label="Close">${icon('close')}</button><div class="oneC"></div><div class="oneP"></div>`,()=>{if(D?.w===w)D=null;draw();drawPlace()});
 D={w,id,view:'info'};w.addEventListener('click',e=>{if(e.target===w||e.target.closest('.pkBg'))UI.close(w)});oneCard();onePanel();sfx('card');anim(w.querySelector('.oneC'),[{transform:'scale(.6) rotate(-6deg)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,1.5,.4,1)'})}
function oneCard(mood){const {w,id}=D,c=crewById(id),H=VH()-safe('--sat')-safe('--sab'),size=Math.floor(Math.min(VW()*.64,(H-(H<620?262:330))/1.4,280)),lk=!crewLv(id);w.dataset.r=lk?'':c.r;const b=w.querySelector('.oneC');b.style.cssText=`width:${size}px;height:${size*1.4}px`;b.innerHTML=crewCard(id,{size,locked:lk,mini:false,mood,cls:'sway'});if(!b._t){b._t=1}tilt(b)}
function onePanel(){const {w,id,view}=D,c=crewById(id),lv=crewLv(id),p=w.querySelector('.oneP'),cr=S.crew[id],need=CREWUP[lv],can=RR.canLevel(id),at=lv?whereIs(id):null,b=RR.board().find(x=>x.id===id);
 if(view==='place'){p.innerHTML=`<h3>Put ${esc(SHORT[id]||c.n)} in charge of</h3><div class="crL">${places().map(k=>[k,trial(id,k)]).map(([k,t])=>`<button class="crR ${t.here?'me':''}" data-act="crPut" data-v="${k}"><span class="crI">${k==='shop'?icon('shop'):icon('shirt')}</span><span class="crM"><b>${placeShort(k)}</b><small>${t.here?'Works here now':t.cur?(t.old!=null?'Swaps with ':'Takes over from ')+esc(SHORT[t.cur]||crewById(t.cur).n):'Nobody in charge yet'}</small></span>${diff(t)}</button>`).join('')}</div><button class="ccBtn" data-act="crInfo">Back</button>`;return}
 if(!lv&&c.r==='s'){const k=RR.catCount();p.innerHTML=`<h3>Nobody knows who <span class="tag t-s">${RAR.s.n}</span></h3><p class="joke">Makes a floor ${X(RAR.s.mult)} from day one</p><p class="crP">Only about 1 crew card in ${(+(1/odds().s).toPrecision(2)).toLocaleString('en-US')} is a secret one. Or stay up late: on some nights, between 9 pm and 5 am, something sneaks past your shop. Tap it on ${CATNIGHTS} different nights.${k?`<br><b>Caught on ${k} of ${CATNIGHTS} nights.</b>`:''}</p>`;return}
 if(!lv){p.innerHTML=`<h3>${c.boss?'A rival':'Someone new'} <span class="tag t-${c.r}">${RAR[c.r].n}</span></h3><p class="joke">${c.boss?'Not a fan of yours. Yet.':`Makes a floor ${X(RAR[c.r].mult)} from day one`}</p><p class="crP">${c.boss?`Beat them to recruit them, in ${esc(CITIES.find(x=>x.boss===id)?.n||'the next city')}.`:b&&!b.sold?'For hire today, or find them in a crew pack.':'Find them in crew packs. They also look for work sometimes.'}</p>${b&&!b.sold?`<button class="btn blue big wide" data-act="crHire" data-v="${id}">Hire for ${icon('gem')}${b.cost}</button>`:''}`;return}
 p.innerHTML=`<p class="joke">"${esc(c.d)}" <span class="tag t-${c.r}">${RAR[c.r].n}</span></p>
 <div class="oneS"><div><small>In charge of a floor</small><b>${X(multAt(c,lv))} money${need?`<em>${icon('up')}${X(multAt(c,lv+1))}</em>`:''}</b></div><div><small>Always, even off duty</small><b>${SK[c.sk[0]][1](pct(c,lv))}${need?`<em>${icon('up')}+${pct(c,lv+1)}%</em>`:''}</b></div></div>
 <div class="oneB">${need?`<button class="btn ${can?'green':'grey'} big" data-act="crUp" data-quiet="1">${can?icon('up')+'Level up':`<span>Level ${lv+1}<small>${need-cr.n} more ${need-cr.n===1?'copy':'copies'}</small></span>`}</button>`:`<button class="btn grey big" disabled>Max level</button>`}<button class="btn big" data-act="crPlace"><span>${at!=null?'Runs '+placeName(at):'Put in charge'}${at!=null?'<small>Tap to move</small>':''}</span></button></div>`}
RR.act.crX=()=>D&&UI.close(D.w);
RR.act.crInfo=()=>{D.view='info';onePanel()};RR.act.crPlace=()=>{D.view='place';onePanel();const p=D.w.querySelector('.oneP');anim(p,[{transform:'translateY(20px)',opacity:.4},{transform:'none',opacity:1}],160)};
RR.act.crPut=v=>{if(!D)return;const id=D.id,p=v==='shop'?v:+v;if(bossAt(p)!==id){putIn(id,p);sfx('stamp');SFX.buzz(20);UI.toast(`${SHORT[id]||crewById(id).n} runs ${placeName(p)} now`,'check')}D.view='info';onePanel()};
RR.act.crUp=async()=>{if(!D||D.busy)return;const id=D.id;if(!RR.canLevel(id)){sfx('knock');const b=D.w.querySelector('.cc-n');anim(b,[{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],200);return}
 const me=D;me.busy=1;const box=D.w.querySelector('.oneC');sfx('whoosh');SFX.buzz([15,30,40]);
 await anim(box,[{transform:'none'},{transform:'scale(.86)',offset:.35},{transform:'scale(1.12) rotateY(90deg)'}],{duration:280,easing:'ease-in'});RR.levelCrew(id);if(D!==me)return;me.busy=0;sfx('levelup');oneCard('love');onePanel();box.insertAdjacentHTML('beforeend','<span class="oneF"></span><span class="oneL">LEVEL '+crewLv(id)+'!</span>');
 const [x,y]=mid(box);sparks(x,y,40,['#ffe27a','#fff',RAR[crewById(id).r].col]);anim(box,[{transform:'scale(1.12) rotateY(-90deg)'},{transform:'scale(1.12)',offset:.5},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,1.4,.4,1)'});setTimeout(()=>box.querySelectorAll('.oneF,.oneL').forEach(e=>e.remove()),1300)};

/* ---------- choosing someone for one place ---------- */
let place=null;
function openPlace(p){place=p;const w=UI.sheet('placeSheet',p==='shop'?'Who runs the Shop?':`Who runs the ${FLOORS[p].n}?`,'');w.querySelector('.sheetIn').classList.add('crTall');const c=w._close;w._close=()=>{c?.();place=null};drawPlace(w);return w}
function drawPlace(w=document.querySelector('#layers .sheet.placeSheet:not(.bye)')){if(!w||place==null)return;const p=place,b=w.querySelector('.body'),cur=bossAt(p),l=owned().map(c=>[c,trial(c.id,p)]).filter(x=>!x[1].here).sort((a,b)=>b[1].score-a[1].score||bossMult(b[0].id)-bossMult(a[0].id));
 const full=p==='shop'?'sells up to':'makes';
 b.innerHTML=`<div class="plNow">${cur?crewCard(cur,{size:92,mini:true}):'<div class="plE">?</div>'}<div><b>${cur?esc(crewById(cur).n):'Nobody yet'}</b><p>${cur?`Makes ${p==='shop'?'the shop':'this floor'} pay ${X(bossMult(cur))}`:'Put someone in charge and it earns much more.'}</p><p class="n">Now ${full} <b>${money(valueAt(p))}/s</b></p></div></div>`
 +(l.length?`${l[0][1].score<=0&&cur?`<p class="crP plB">${icon('check')}Your best choice is already here.</p>`:''}<div class="crL">${l.map(([c,t],i)=>`<button class="crR r-${c.r} ${i===0&&t.score>0?'top':''}" data-act="plPut" data-v="${c.id}"><span class="crI">${crewFace(c.id)}</span><span class="crM"><b>${esc(SHORT[c.id]||c.n)}<i>${X(bossMult(c.id))}</i></b><small>${t.old!=null?`${placeShort(t.old)} now${t.other?` (${t.other<0?'-':'+'}${money(Math.abs(t.other))}/s there)`:''}`:'Free right now'}</small></span>${diff(t)}${i===0&&t.score>0?'<span class="crT">BEST PICK</span>':''}</button>`).join('')}</div>`
 :`<p class="crP">${cur?'Everyone else is still in a crew pack.':'You have no crew yet. Crew comes in packs, from goals and live drops.'}</p>${S.packs?`<button class="btn violet big wide" data-act="crPacks">${icon('pack')}Open a pack</button>`:''}`)
 +`<button class="ccBtn" data-act="crAll">See the whole crew</button>`}
RR.act.crAll=()=>RR.openCrew();
RR.act.plPut=(id,el)=>{if(place==null)return;const p=place,t=trial(id,p);putIn(id,p);sfx('stamp');SFX.buzz(25);el.classList.add('got');el.insertAdjacentHTML('beforeend','<span class="plS">HIRED!</span>');UI.toast(`${SHORT[id]||crewById(id).n}: ${money(t.a)}/s is now ${money(t.b)}/s`,'up');const s=el.closest('.sheet');setTimeout(()=>UI.close(s),calmMode()?60:520)};

// Packs opened or people hired while the album is up: keep it fresh.
let due=0;const fresh=()=>{if(due)return;due=setTimeout(()=>{due=0;draw()},60)};for(const e of ['crew','packs','assign'])RR.on(e,fresh);
// Draw the faces you own early and one at a time, so the first look at the album is instant.
setTimeout(function warm(l=owned().map(c=>c.id)){if(!l.length)return;const id=l.shift();if(!document.hidden&&!document.body.dataset.full)crewFace(id);setTimeout(()=>warm(l),220)},4000);

const find=(s)=>()=>visible(document.querySelector('#layers '+s));
Object.assign(RR.anchor,{pack:find('.pk3'),flipAll:find('[data-act=pkAll]'),pickCard:a=>visible(document.querySelectorAll('#layers .pickC')[a||0]),crewBest:find('[data-act=crBest]'),crewCard:id=>visible(document.querySelector('#layers .crC'+(id?`[data-v="${id}"]`:''))),crewBoard:find('[data-act=crTab][data-v=board]'),crewUp:find('[data-act=crUp]'),crewPlace:find('[data-act=crPlace]'),crewPick:find('.placeSheet .crR')});
return{crewCard,crewFace,skillText};
})();
