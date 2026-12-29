// THE INTRO, pictures: every place in the opening story (intro.js). Plain SVG strings, turned into bitmaps when the story starts and thrown away after it.
//   INTRO.room()  INTRO.city(night)  INTRO.street()  INTRO.broken()  = whole places, drawn from x -300 to 700 so wide windows are filled too
//   INTRO.prop(name) = [svg, width, height] for things that move: machine (yours), nanas (hers), umbrella, key, plank, mouse, rays, bulb (on), bulb0 (off)
const INTRO=(()=>{
const n=v=>Math.round(v*10)/10;
const P=(d,f='none',x='')=>`<path d="${d}" fill="${f}"${x?' '+x:''}/>`,F=(d,f,o)=>P(d,f,'stroke="none"'+(o?` opacity="${o}"`:'')),L=(d,c,w=4)=>P(d,'none',`stroke-width="${w}"${c?` stroke="${c}"`:''}`);
const R=(x,y,w,h,r,f,s)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f}"${s?` ${s}`:''}/>`,RF=(x,y,w,h,r,f,o)=>R(x,y,w,h,r,f,'stroke="none"'+(o?` opacity="${o}"`:''));
const C=(x,y,r,f,o)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" stroke="none"${o?` opacity="${o}"`:''}/>`,E=(x,y,a,b,f,o)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" stroke="none"${o?` opacity="${o}"`:''}/>`;
const G=(x,y,s,r=0,k=1)=>`<g transform="translate(${n(x)} ${n(y)})${r?` rotate(${r})`:''}${k!==1?` scale(${k})`:''}">${s}</g>`;
const ink=(s,w=4)=>`<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
const each=(c,f)=>Array.from({length:c},(_,i)=>f(i)).join('');
const lin=(id,st,hor)=>`<linearGradient id="${id}"${hor?'':' x2="0" y2="1"'}>${st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a==null?'':` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
const rad=(id,c,a)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const stars=(c,x,y,w,h)=>each(c,()=>C(x+rnd()*w,y+rnd()*h,.8+rnd()*1.6,'#fff6dc',.4+rnd()*.6));
const cloud=(x,y,k,c,o)=>G(x,y,F('M-60 18Q-78 16 -74 0Q-70 -16 -50 -13Q-42 -38 -14 -33Q8 -50 28 -30Q54 -34 58 -10Q78 -8 74 8Q72 18 60 18Z',c,o),0,k);

/* ---------- 1. the bedroom ---------- */
function room(){sd=5;
 const pane=`<clipPath id="iw"><path d="M232 118H356V286H232Z"/></clipPath>`;
 const city=each(9,i=>{const h=30+rnd()*64,x=226+i*16;return RF(x,290-h,15,h+8,0,'#2b2057')+each(3,k=>rnd()<.6?RF(x+3+(k%2)*5,296-h+k*11,3,4,0,'#ffd97a',.9):'')});
 return`<defs>${lin('ia',[[0,'#3b2f6b'],[1,'#5a3f82']])}${lin('ib',[[0,'#141238'],[.65,'#3a2a78'],[1,'#7a4a9a']])}${rad('ic','#ffd98a',.75)}${rad('id','#cfe0ff',.35)}${lin('ie',[[0,'#cfe0ff',.34],[1,'#cfe0ff',0]])}${pane}</defs>
 ${RF(-300,-80,1000,730,0,'url(#ia)')}${each(26,i=>RF(-300+i*40,-80,20,730,0,'#ffffff',.035))}${RF(-300,610,1000,40,0,'#2f2358')}${RF(-300,606,1000,6,0,INK)}
 ${RF(-300,650,1000,260,0,'#7a4e3c')}${each(9,i=>RF(-300,650+i*30,1000,3,0,'#5d3830',.8))}${each(18,i=>RF(-290+i*61+(i%3)*14,653+(i%4)*30,3,27,0,'#5d3830',.8))}${RF(-300,646,1000,6,0,INK)}
 <g clip-path="url(#iw)">${RF(228,110,132,180,0,'url(#ib)')}${stars(26,232,118,124,100)}${C(326,160,24,'#fff0c2')}${C(318,154,6,'#f0d899',.8)}${C(334,168,4,'#f0d899',.8)}${E(326,160,60,60,'url(#id)')}${city}</g>
 ${F('M236 286L352 286L300 650L60 650Z','url(#ie)')}
 ${ink(P('M228 114H360V290H228Z','none','stroke-width="13"')+L('M228 114H360V290H228Z','#c98a5a',6)+L('M294 116V288M230 202H358',null,10)+L('M294 116V288M230 202H358','#c98a5a',4)+R(218,288,152,13,4,'#d99a66')
  +P('M214 98H374','none','stroke-width="9"')+P('M222 100Q246 180 214 262Q206 180 210 100Z','#f8776a')+P('M366 100Q342 180 374 262Q382 180 378 100Z','#f8776a')+L('M221 104Q232 176 216 246M367 104Q356 176 372 246','#d9564f',4))}
 ${ink(R(28,108,88,116,4,'#ffe9b8')+R(34,114,76,104,2,'#46c5bd')+P('M72 132l9 19 21 2-16 14 5 21-19-11-19 11 5-21-16-14 21-2Z','#ffc531')+RF(46,200,52,8,3,INK,.55)+R(134,150,62,74,4,'#fff6dc')+L('M147 170Q165 156 183 170M147 170l-6 14 9 4v24h30v-24l9-4-6-14','#f95348',3.5)+F('M112 112l10 -8 6 9-10 8Z','#fff',.5))}
 ${ink(L('M-300 74Q-120 100 20 66Q190 104 400 62Q560 100 700 70',null,3),3)}${each(30,i=>{const x=-292+i*34,y=74+Math.sin(i*1.35)*10+6,c=['#ffc531','#ff7fb0','#46c5bd','#fff0c2'][i%4];return C(x,y,11,c,.22)+C(x,y,4.6,c)})}
 ${ink(P('M-300 470H-14Q8 470 8 494V690H-300Z','#7b57b8')+P('M-300 520H6V560H-300Z','#f3ecff')+P('M-300 548Q-160 536 8 552V676H-300Z','#46c5bd')+L('M-250 560V672M-180 556V674M-110 556V674M-40 556V674','#2f9c98',6)+R(-300,672,310,18,4,'#5b3d8f'))}
 ${ink(R(356,392,330,14,4,'#c98a5a')+R(372,352,16,40,2,'#f95348')+R(389,346,14,46,2,'#ffc531')+R(404,356,18,36,2,'#46c5bd')+P('M440 392q-14-22 8-38 22 16 8 38Z','#63d07f')+R(430,384,34,8,2,'#d9745a'))}
 ${E(200,700,250,46,INK,.16)}${ink(P('M40 700Q60 676 200 676Q344 676 362 700Q376 726 200 730Q24 726 40 700Z','#f8b84e')+L('M66 702Q90 688 200 688Q314 688 336 702Q330 716 200 718Q72 716 66 702Z','#f95348',4),4)}`}

/* ---------- 2 and 6. the city: Dex has the tallest tower on the street, next to an empty little house ---------- */
const TW=[214,396,330,1400];                           // his tower: left, right, roof, ground
function city(eve){sd=9;const S=eve?['#3a2a78','#8a4aa0','#ff8f6b','#ffc98a']:['#5cc4ee','#9fe0f4','#e6f8f0','#ffeec2'],far=eve?'#5b3a86':'#a9d6e6',mid=eve?'#46307a':'#7dbcd6',b1=eve?'#2b2342':'#3a3150',b2=eve?'#211a35':'#2c2540',lit=eve?'#ffd97a':'#8fe3f0';
 const line=(y,c,hh,w)=>each(Math.ceil(1000/w)+1,i=>{const h=hh*(.45+rnd()*.75),x=-300+i*w;return RF(x,y-h,w*.92,h+20,2,c)+each(Math.floor(h/34),k=>rnd()<.55?RF(x+w*.18+(k%2)*w*.34,y-h+14+k*30,w*.2,12,1,eve?'#ffd97a':'#ffffff',eve?.55:.35):'')});
 const[x0,x1,y0,yg]=TW,w=x1-x0;
 const win=each(18,r=>each(5,k=>{const on=rnd()<(eve?.72:.5);return RF(x0+16+k*31,y0+42+r*56,22,34,2,on?lit:'#4d4468')+(on?F(`M${x0+16+k*31} ${y0+42+r*56+20}l14-20h8l-22 31Z`,'#fff',.35):'')}));
 return`<defs>${lin('ca',S.map((c,i)=>[i/3,c]))}${lin('cb',[[0,b1],[1,b2]],1)}${rad('cc',eve?'#ffe0a0':'#fff6cf',.9)}</defs>
 ${RF(-300,-120,1000,1560,0,'url(#ca)')}${eve?stars(60,-300,-110,1000,520):''}${E(eve?60:70,eve?1120:210,190,190,'url(#cc)')}${C(eve?60:70,eve?1120:210,46,eve?'#ffd08a':'#fff3c4')}
 ${cloud(40,470,1.1,'#fff',eve?.16:.85)}${cloud(470,240,1.5,'#fff',eve?.14:.8)}${cloud(-120,700,1.4,'#fff',eve?.14:.8)}${cloud(120,860,.8,'#fff',eve?.16:.8)}${cloud(520,760,1.2,'#fff',eve?.12:.75)}
 ${line(1400,far,520,86)}${line(1400,mid,300,64)}
 ${ink(R(x0,y0,w,yg-y0,3,'url(#cb)')+RF(x0+w-26,y0+3,24,yg-y0-4,0,INK,.28)+win+R(x0-10,y0-14,w+20,22,4,'#5a4f7a')+RF(x0-4,y0-10,w+8,5,2,'#fff',.25)+L(`M${x1-26} ${y0-14}V${y0-96}M${x1-38} ${y0-66}h24M${x1-34} ${y0-80}h16`,null,5)+R(x0-6,1290,w+12,16,3,'#ff4f8b')+R(x0+58,1318,66,82,3,'#ffd97a')+L(`M${x0+91} 1320V1398`,null,4)+R(x0+14,1322,34,50,3,lit)+R(x0+134,1322,34,50,3,lit),4)}${C(x1-26,y0-100,7,'#ff4f6d')}
 ${ink(P('M28 1290H172V1400H28Z',eve?'#a86a56':'#c98468')+each(4,r=>L(`M${34+(r%2)*16} ${1306+r*24}h22M${88+(r%2)*22} ${1306+r*24}h20M${134-(r%2)*10} ${1306+r*24}h24`,'#8a4e40',3))+P('M18 1290L30 1272H170L182 1290Z','#6d5a78')+R(42,1312,48,44,2,eve?'#ffd97a':'#5c7f8e')+L('M66 1312V1356M42 1334H90',null,3.5)+L('M36 1306L96 1362M38 1360L94 1308',null,13)+L('M36 1306L96 1362M38 1360L94 1308','#d9a066',7)+R(112,1324,42,76,2,'#7a4e3c')+C(146,1364,3,'#ffc531')+L('M122 1330l10 16-6 12 9 18','#4a2c26',3),4)}
 ${RF(-300,1400,1000,46,0,eve?'#8a7aa8':'#cfc4d8')}${each(16,i=>RF(-290+i*64,1402,3,42,0,INK,.14))}${RF(-300,1396,1000,6,0,INK)}${RF(-300,1444,1000,6,0,INK)}${RF(-300,1450,1000,400,0,eve?'#3a2f55':'#5d5570')}${each(12,i=>RF(-290+i*90,1500,52,9,4,'#fff3da',.85))}`}

/* ---------- 4. the rainy street ---------- */
function street(){sd=3;
 return`<defs>${lin('ra',[[0,'#1a1c40'],[1,'#33406e']])}${lin('rb',[[0,'#ffe6a0',.55],[1,'#ffe6a0',0]])}${rad('rc','#ffe6a0',.95)}${rad('rd','#ffc531',.45)}</defs>
 ${RF(-300,-80,1000,740,0,'url(#ra)')}${each(17,i=>{const h=150+rnd()*260,x=-300+i*60;return RF(x,560-h,56,h,2,'#262a55')+each(5,k=>rnd()<.3?RF(x+12+(k%2)*20,580-h+k*40,10,14,1,'#ffd97a',.5):'')})}
 ${E(286,176,110,96,'url(#rd)')}${ink(L('M250 236V330M322 236V330',null,9)+R(232,104,108,134,6,'#fff6dc'),4)}
 ${ink(R(-300,330,1000,320,0,'#3d4a70')+each(25,i=>L(`M-300 ${346+i*0}`,null,1)).replace(/<path[^>]*\/>/g,'')+R(-60,372,250,278,4,'#55628c')+each(12,i=>L(`M-52 ${392+i*21}H182`,'#3d4a70',5))+R(-72,352,274,24,4,'#6b4a86')+R(24,440,84,42,5,'#fff6dc')+R(250,390,250,170,4,'#22284e')+F('M256 556L340 394H388L304 556Z','#fff',.07)+L('M250 560H500',null,9),4)}
 ${each(18,i=>L(`M${-290+i*56} 330v8`,'#2a3154',3))}
 ${F('M322 262L250 660H470L352 262Z','url(#rb)')}${ink(L('M372 660V250Q372 226 350 226H338',null,12)+L('M372 660V250Q372 226 350 226H338','#6d7aa8',5)+P('M318 226H358L350 208H326Z','#6d7aa8')+R(360,632,24,28,4,'#6d7aa8'),4)}${E(338,240,34,22,'url(#rc)')}${E(338,232,15,7,'#fff6cf')}
 ${RF(-300,650,1000,8,0,INK)}${RF(-300,656,1000,90,0,'#66719c')}${each(17,i=>RF(-290+i*62,658,3,86,0,INK,.2))}${RF(-300,744,1000,7,0,INK)}${RF(-300,751,1000,200,0,'#2a3058')}
 ${E(96,712,64,10,'#a9c0f0',.4)}${E(300,724,86,11,'#ffe6a0',.35)}${E(210,790,130,13,'#a9c0f0',.25)}${E(-60,700,70,9,'#a9c0f0',.3)}`}

/* ---------- 5. one broken room ---------- */
function broken(){sd=4;
 const brick=(x,y,c)=>each(3,r=>each(3-(r%2),k=>R(x+(r%2)*13+k*27,y+r*13,25,11,2,c)));
 return`<defs>${lin('ba',[[0,'#4f7d7c'],[1,'#74a39a']])}${lin('bb',[[0,'#ffd98a'],[1,'#ff9d7a']])}${lin('bc',[[0,'#ffe6b0',.5],[1,'#ffe6b0',0]])}</defs>
 ${RF(-300,-80,1000,740,0,'url(#ba)')}${each(20,i=>RF(-300+i*52,-80,3,740,0,INK,.07))}
 ${F('M-300 -80H700V-6Q560 30 470 2Q330 -20 240 12Q130 34 20 4Q-120 -24 -300 14Z','#3f6564')}
 ${F('M20 380Q60 350 108 376Q140 400 118 440Q90 474 48 458Q4 440 20 380Z','#5c8c88')}${ink(brick(36,392,'#c9705a'),3.5)}
 ${ink(L('M208 -10L190 44L214 82L186 132L200 176M190 44L150 70M186 132L148 150','#2f4d4c',4.5)+L('M410 300L376 336L392 366L356 402',null,4),4)}
 ${ink(R(218,96,158,176,3,'url(#bb)')+F('M218 220H376V272H218Z','#c96a78',.7)+each(6,i=>RF(222+i*26,232-(i*37%28),20,60,0,'#7a4a6e'))+P('M218 96H376V120L352 158 338 128 318 184 300 132 276 168 262 118 240 150 218 130Z','#d7f0f0','fill-opacity=".62"')+P('M218 272V236L244 252 262 226 286 262 312 240 330 264 354 232 376 254V272Z','#d7f0f0','fill-opacity=".62"')+L('M218 96H376V272H218Z',null,15)+L('M218 96H376V272H218Z','#a86a45',7)+R(206,270,182,14,4,'#b87850')+L('M204 124L392 218',null,28)+L('M204 124L392 218','#d9a066',20)+L('M222 134l30 15M330 188l34 17','#b87850',3)+L('M212 128h1M382 212h1',null,6),4)}
 ${F('M226 284H368L330 664H60Z','url(#bc)')}
 ${RF(-300,612,1000,42,0,'#4a3440')}${RF(-300,606,1000,6,0,INK)}${ink(P('M-22 654V626Q-8 606 8 626V654Z',INK),3)}
 ${RF(-300,654,1000,260,0,'#a5714c')}${each(8,i=>RF(-300,654+i*34,1000,3,0,'#7c4f36',.9))}${each(17,i=>RF(-290+i*63+(i%3)*12,656+(i%4)*34,3,32,0,'#7c4f36',.9))}${RF(-300,650,1000,6,0,INK)}
 ${ink(P('M58 742L96 728 150 736 188 726 176 748 196 760 120 766 74 758Z','#3a2430')+L('M96 728l-10-14M150 736l8-16',null,5),4)}
 ${ink(L('M-300 300H-60V650',null,8)+P('M-300 306H-66V650H-300Z','#8a5a3c')+L('M-150 310V648M-230 310V648','#6d4430',5),4)}
 ${ink(P('M388 560h70v90h-70Z','#c98a5a')+L('M388 582H458M422 562V648','#9c6440',4)+P('M400 518h54v42h-54Z','#d9a066')+L('M400 534h54','#b87850',4),4)}
 ${ink(L('M-20 40Q16 34 44 -30M-20 90Q60 80 84 -30M-20 18L70 60M4 -30L20 90','#dfe9e6',2.5),2.5)}`}

/* ---------- things that move by themselves ---------- */
const MACHINE=(a,b,c)=>[`<g transform="translate(4 4)">${ink(L('M20 78L8 190M152 78L164 190',null,15)+L('M20 78L8 190M152 78L164 190','#a86a45',7)+R(0,66,172,18,6,'#d9a066')+RF(8,69,150,4,2,'#fff',.35)+P('M46 66V54H142V66Z',b)+P('M108 54V30H72Q66 30 66 24V14Q66 4 78 4H128Q144 4 144 20V54Z',a)+F('M76 10H126Q134 10 136 18H74Z','#fff',.35)+L('M76 30V48',null,7)+L('M76 32V46','#dfe6f2',3)+`<circle cx="150" cy="30" r="12" fill="#ffc531"/><circle cx="150" cy="30" r="4" fill="#fff6dc"/>`+R(92,-2,14,8,2,'#46c5bd')+P('M12 66Q22 50 40 58Q58 64 70 56V66Z',c),4.5)}</g>`,184,204];   // body, foot and cloth colours
const BULB=on=>[`<defs>${rad('lb','#ffe9a0',.8)}</defs>${on?C(60,96,58,'url(#lb)'):''}${ink(L('M60 0V72',null,4)+R(51,68,18,14,3,'#6d5a78')+P('M60 82Q80 86 78 102Q74 118 60 118Q46 118 42 102Q40 86 60 82Z',on?'#fff0a8':'#8fa7a6'),4)}`,120,156];
const PROPS={
 machine:()=>MACHINE('#f95348','#f8776a','#46c5bd'),
 nanas:()=>MACHINE('#8a63c9','#a988dd','#ffd9ec'),
 umbrella:()=>[ink(L('M130 40V232Q130 250 114 248',null,12)+L('M130 40V232Q130 250 114 248','#d9a066',5)+P('M8 104Q14 16 130 12Q246 16 252 104Q232 88 212 104Q190 86 170 104Q150 86 130 104Q110 86 90 104Q70 86 48 104Q28 88 8 104Z','#9a6fd0')+F('M130 14Q90 40 90 102Q110 88 130 102Q150 88 170 102Q170 40 130 14Z','#ffd9ec',.55)+F('M22 84Q34 34 88 24Q56 48 50 92Q34 84 22 84Z','#fff',.25)+L('M130 12V2',null,6),4.5),260,256],
 key:()=>[ink(`<circle cx="20" cy="22" r="13" fill="none" stroke-width="13"/><circle cx="20" cy="22" r="13" fill="none" stroke="#ffc531" stroke-width="5.500"/>`+P('M32 18H78V28H70V36H62V28H56V34H49V28H32Z','#ffc531'),4),84,44],
 plank:()=>[ink(P('M4 8L146 4L142 24L118 22L112 28L6 26Z','#c98a5a')+L('M20 14H60M78 16H126','#9c6440',3),4),150,32],
 mouse:()=>[ink(L('M48 26Q64 30 68 14',null,3.5)+P('M4 28Q6 8 28 8Q50 10 50 28Z','#b9b2c9')+`<circle cx="17" cy="9" r="6" fill="#ffb9cf"/>`,3.5)+C(10,20,2,INK),72,34],
 rays:()=>[`<defs>${rad('yr','#fff3c0',.95)}</defs><g fill="url(#yr)">${each(12,i=>`<path d="M150 150L${n(150+Math.cos(i*Math.PI/6-.12)*148)} ${n(150+Math.sin(i*Math.PI/6-.12)*148)}L${n(150+Math.cos(i*Math.PI/6+.12)*148)} ${n(150+Math.sin(i*Math.PI/6+.12)*148)}Z"/>`)}</g>${E(150,150,92,92,'url(#yr)',.7)}`,300,300],
 bulb:()=>BULB(1),bulb0:()=>BULB(0)};
return{room,city,street,broken,TW,prop:k=>PROPS[k](),names:Object.keys(PROPS)};
})();
