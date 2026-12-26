// CLOTHING ENGINE: draws every garment as SVG from a small design object. Kept from v2.
//   garmentSVG(design,{lite,worn,x,y,w,h})  newDraft(garment)  logoInner(logo,uid)
// Needs from core.js at call time: S (brand, logo). lite:true skips the slow filters; use it for anything in the world.
let UID=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const has=()=>true;   // v2 locked some dyes and prints behind gear; every tool is open now
const G={
 tee:{n:'T-Shirt',k:'top',cost:6,val:24,t:30,u:0,fits:['Regular','Oversized','Cropped'],fab:'jersey'},
 beanie:{n:'Beanie',k:'beanie',cost:3,val:16,t:20,u:0,fab:'knit'},
 cap:{n:'Cap',k:'cap',cost:5,val:26,t:25,u:90,fab:'twill'},
 crew:{n:'Crewneck',k:'top',cost:11,val:42,t:35,u:160,fits:['Regular','Oversized','Cropped'],fab:'fleece'},
 sweats:{n:'Sweatpants',k:'pants',cost:12,val:45,t:35,u:200,fits:['Joggers','Baggy'],fab:'fleece'},
 hoodie:{n:'Hoodie',k:'top',cost:14,val:55,t:40,u:260,fits:['Regular','Oversized','Cropped'],fab:'fleece'},
 shorts:{n:'Shorts',k:'pants',cost:8,val:32,t:30,u:320,fits:['Regular','Jorts'],fab:'fleece'},
 zip:{n:'Zip Hoodie',k:'top',cost:17,val:62,t:45,u:420,fits:['Regular','Oversized','Cropped'],fab:'fleece'},
 jeans:{n:'Jeans',k:'pants',cost:19,val:72,t:50,u:650,fits:['Baggy','Straight','Skinny','Flared'],fab:'denim'},
 cargo:{n:'Cargo Pants',k:'pants',cost:21,val:78,t:55,u:950,fits:['Baggy','Straight'],fab:'twill'},
 denimj:{n:'Denim Jacket',k:'top',cost:28,val:98,t:60,u:1600,fits:['Regular','Oversized'],fab:'denim'},
 bomber:{n:'Bomber Jacket',k:'top',cost:30,val:105,t:65,u:2200,fits:['Regular','Oversized','Cropped'],fab:'nylon'},
 vest:{n:'Puffer Vest',k:'top',cost:32,val:110,t:60,u:3000,fits:['Regular','Oversized'],fab:'nylon'},
 puffer:{n:'Puffer Jacket',k:'top',cost:46,val:165,t:80,u:4500,fits:['Regular','Oversized','Cropped'],fab:'nylon'}
};
const FABN={jersey:['Basic jersey','Heavyweight cotton','Supima cotton'],fleece:['Basic fleece','Heavyweight loopback','Italian loopback'],denim:['Basic denim','Selvedge denim','Japanese selvedge'],nylon:['Polyester shell','Technical nylon','Down-filled ripstop'],knit:['Acrylic knit','Merino blend','Cashmere blend'],twill:['Cotton twill','Brushed twill','Waxed canvas']};
const FABM=[1,1.7,2.8];
const BASIC=[['Black','#1d1d1f'],['White','#f3f1ec'],['Heather','#a3a5a8']];
const DYE=[['Charcoal','#3b3c3f'],['Navy','#1f2a44'],['Royal','#2747a8'],['Sky','#8fb4d9'],['Burgundy','#6d1f2b'],['Red','#c8262c'],['Orange','#e2631f'],['Pink','#e8a7b8'],['Lavender','#a99bd0'],['Cream','#ece2c6'],['Sand','#cdb995'],['Brown','#5b4031'],['Olive','#5d6133'],['Forest','#24402f']];
const DENIM=[['Raw indigo','#1f2d4d'],['Mid wash','#45648f'],['Light wash','#8fa9c9'],['Black denim','#2b2c31']];
const FONTS=[['Anton','Big',.5],['Archivo Black','Normal',.72],['Bebas Neue','Sport',.42],['Permanent Marker','Street',.66],['UnifrakturMaguntia','Thug',.6],['Pacifico','Fancy',.62],['Rubik Mono One','Chunky',.92],['Rock Salt','Scratchy',.95],['Playfair Display','Rich',.6],['Monoton','Retro',.88]];
const ICONS={
 star:'M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38 Z',
 bolt:'M58 4 L18 56 L46 56 L38 96 L82 40 L54 40 Z',
 heart:'M50 88 C20 66 6 50 6 32 C6 16 18 6 32 6 C41 6 47 11 50 18 C53 11 59 6 68 6 C82 6 94 16 94 32 C94 50 80 66 50 88 Z',
 crown:'M8 76 L14 24 L34 48 L50 12 L66 48 L86 24 L92 76 Z M8 82 H92 V94 H8 Z',
 flame:'M50 4 C58 26 80 36 80 62 C80 82 66 96 50 96 C34 96 20 82 20 62 C20 48 30 40 34 28 C38 40 42 46 48 48 C46 34 46 18 50 4 Z',
 smile:'M50 4 A46 46 0 1 0 50.01 4 Z M35 26 A7 9 0 1 0 35.01 26 Z M65 26 A7 9 0 1 0 65.01 26 Z M26 56 Q50 86 74 56 Q50 70 26 56 Z',
 diamond:'M30 10 H70 L94 38 L50 92 L6 38 Z',
 moon:'M62 6 A44 44 0 1 0 94 62 A34 34 0 1 1 62 6 Z',
 skull:'M50 6 C26 6 10 22 10 46 C10 60 18 70 26 74 V90 H74 V74 C82 70 90 60 90 46 C90 22 74 6 50 6 Z M34 32 A10 10 0 1 0 34.01 32 Z M66 32 A10 10 0 1 0 66.01 32 Z M50 58 L44 68 H56 Z',
 arrow:'M8 40 H58 V16 L94 50 L58 84 V60 H8 Z',
 spark:'M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2 Z'
};
/* Cartoon graphics and all-over prints live in one closure so their little helpers do not become globals. */
const {GINK,PICART,artSVG,isArt,PAT,FIN,patDefs}=(()=>{
/* ================= CARTOON GRAPHICS (v3) =================
   ICONS[k] stays one flat path, so every old design and every other file keeps working.
   PICART[k] draws the same picture inked and in full color:
   n name, c natural color, b outline path, h holes for the flat version, a(c,d,l) details on top (color, dark, light), $ price in gems. */
const GINK='#23172c';
const eC=(x,y,r)=>eE(x,y,r,r), eE=(x,y,rx,ry)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
const aF=(d,f,o)=>`<path d="${d}" fill="${f}"${o?` opacity="${o}"`:''}/>`;                                   // plain fill
const aK=(d,f,w=4)=>`<path d="${d}" fill="${f}" stroke="${GINK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; // inked fill
const aL=(d,w=4,c=GINK)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; // line
const eyes=(x1,x2,y,r=5)=>aF(eC(x1,y,r)+eC(x2,y,r),GINK)+aF(eC(x1-r*.3,y-r*.35,r*.36)+eC(x2-r*.3,y-r*.35,r*.36),'#fff');
const smileL=(x,y,w=8)=>aL(`M${x-w} ${y}Q${x} ${y+w} ${x+w} ${y}`,3.5);
const blush=(x1,x2,y)=>aF(eE(x1,y,5,3)+eE(x2,y,5,3),'#ff6f8d',.65);
const PICART={
 star:{n:'Star',c:'#ffc531',a:(c,d,l)=>aF('M50 72 L79 93 L68 59 L96 38 L61 38 L50 5 Z',d,.45)+aF('M44 40 L49 25 L53 40 Z',l)},
 bolt:{n:'Bolt',c:'#ffb532',a:(c,d,l)=>aF('M58 4 L54 40 L82 40 L38 96 L56 50 L40 50 Z',d,.4)+aF('M50 20 L32 46 L40 46 L52 26 Z',l)},
 heart:{n:'Heart',c:'#ff4f6d',a:(c,d,l)=>aF('M50 88 C80 66 94 50 94 32 C94 20 86 10 76 7 C88 30 74 60 50 74 Z',d,.6)+aF(eE(27,25,9,6),l)},
 crown:{n:'Crown',c:'#ffc531',a:(c,d,l)=>aF('M50 76 H92 L86 24 L66 48 L50 12 Z M50 82 H92 V94 H50 Z',d,.4)+aF(eC(50,62,6),'#f95348')+aF(eC(27,64,4.5)+eC(73,64,4.5),'#46c5bd')},
 flame:{n:'Fire',c:'#ff6a2b',a:(c,d,l)=>aF('M50 90 C38 90 31 80 32 68 C33 58 41 54 44 44 C50 50 56 56 60 54 C66 60 69 66 68 73 C67 84 60 90 50 90 Z','#ffc531')+aF('M50 90 C43 90 40 84 41 78 C42 72 48 70 49 63 C56 68 60 74 59 80 C58 87 55 90 50 90 Z','#fff3c0')},
 smile:{n:'Happy',c:'#ffd23c',b:eC(50,50,46),h:'',a:(c,d,l)=>aF('M50 96 A46 46 0 0 0 82 17 A50 50 0 0 1 24 88 A46 46 0 0 0 50 96 Z',d,.5)+aF(eE(35,36,6,10)+eE(65,36,6,10),GINK)+aK('M24 56 Q50 66 76 56 Q70 82 50 82 Q30 82 24 56 Z','#7a2036')+aF('M37 76 Q50 66 63 76 Q50 86 37 76 Z','#ff6f8d')},
 diamond:{n:'Diamond',c:'#46d6ff',a:(c,d,l)=>aF('M30 10 H70 L62 38 H38 Z',l)+aF('M62 38 H94 L50 92 Z',d,.55)+aL('M6 38 H94 M30 10 L38 38 L50 92 L62 38 L70 10',3)},
 moon:{n:'Moon',c:'#ffd97a',a:(c,d,l)=>aF('M94 62 A44 44 0 0 1 14 74 A46 46 0 0 0 82 68 Z',d,.45)+aF(eC(26,42,5)+eC(36,66,6)+eC(24,58,3),d,.6)},
 skull:{n:'Skull',c:'#fff6e4',b:'M50 6 C26 6 10 22 10 46 C10 60 18 70 26 74 V90 H74 V74 C82 70 90 60 90 46 C90 22 74 6 50 6 Z',a:(c,d,l)=>aF('M74 90 V74 C82 70 90 60 90 46 C90 30 82 18 70 11 C82 40 74 62 62 70 V90 Z',d,.35)+aF(eE(33,46,11,12)+eE(67,46,11,12),GINK)+aF('M50 57 L44 68 H56 Z',GINK)+aL('M38 76V89M50 76V89M62 76V89',3.5)},
 arrow:{n:'Arrow',c:'#46c5bd',a:(c,d,l)=>aF('M8 50 H94 L58 84 V60 H8 Z',d,.4)},
 spark:{n:'Sparkle',c:'#ffe27a',a:(c,d,l)=>aF('M50 98 C54 66 66 54 98 50 L50 50 Z M50 2 C46 34 34 46 2 50 L50 50 Z',d,.35)},
 ghost:{n:'Ghost',c:'#f4efff',b:'M50 5 C26 5 15 24 15 48 V88 Q23 78 32 88 Q41 98 50 88 Q59 78 68 88 Q77 98 85 88 V48 C85 24 74 5 50 5 Z',h:eE(38,40,6,9)+eE(62,40,6,9)+eE(50,59,6,7),a:(c,d,l)=>aF('M85 88 V48 C85 28 77 12 64 7 C74 30 72 62 70 90 Q77 98 85 88 Z',d,.35)+aF(eE(38,40,6,9)+eE(62,40,6,9),GINK)+aF(eC(40,36,2.4)+eC(64,36,2.4),'#fff')+aK(eE(50,59,6,7),'#7a2036',3)+blush(28,72,53)},
 dice:{n:'Dice',c:'#f95348',b:'M50 5 L90 26 V73 L50 96 L10 73 V26 Z',h:eE(50,26,8,4.5)+eE(24,46,4,5.5)+eE(36,72,4,5.5)+eE(66,52,4,5.5)+eE(76,65,4,5.5)+eE(64,78,4,5.5)+eE(78,42,4,5.5),a:(c,d,l)=>aF('M50 5 L90 26 L50 48 L10 26 Z',l)+aF('M90 26 V73 L50 96 V48 Z',d,.7)+aL('M10 26 L50 48 L90 26 M50 48 V96',3.5)+aF(eE(50,26,8,4.5)+eE(24,46,4,5.5)+eE(36,72,4,5.5)+eE(63,56,4,5.5)+eE(70,67,4,5.5)+eE(77,78,4,5.5).replace('77','77')+'', '#fff')},
 cherry:{n:'Cherries',c:'#e3263f',b:eC(28,70,21)+eC(73,73,20),h:'M26 48 Q32 24 58 8 L62 13 Q74 34 76 52 L71 52 Q67 32 57 17 Q38 30 32 49 Z M60 10 Q78 -2 96 12 Q80 28 60 10 Z',a:(c,d,l)=>aL('M28 50 Q34 26 59 12 Q72 32 73 54',8)+aL('M28 50 Q34 26 59 12 Q72 32 73 54',3.5,'#6fbf4a')+aK('M60 11 Q78 -3 96 12 Q80 28 60 11 Z','#63d07f')+aF('M28 91 A21 21 0 0 0 46 60 Q46 82 28 91 Z M73 93 A20 20 0 0 0 90 63 Q90 84 73 93 Z',d)+aF(eE(20,62,5,4)+eE(66,65,5,4),'#fff',.8)},
 mushroom:{n:'Mushroom',c:'#f0433f',b:'M50 6 C22 6 5 28 5 48 C5 58 16 60 32 60 L28 84 Q28 96 50 96 Q72 96 72 84 L68 60 C84 60 95 58 95 48 C95 28 78 6 50 6 Z',h:eC(30,32,8)+eC(58,22,7)+eC(76,42,7)+eC(43,72,3.5)+eC(57,72,3.5),a:(c,d,l)=>aK('M32 58 L28 84 Q28 96 50 96 Q72 96 72 84 L68 58 Z','#fff0d2')+aF('M95 48 C95 28 78 6 60 7 C80 20 82 46 66 60 C84 60 95 58 95 48 Z',d,.6)+aF(eC(30,32,9)+eC(57,21,7)+eC(76,42,7)+eC(52,46,6),'#fff')+eyes(42,58,73,4)+smileL(50,80,5)+blush(34,66,81)},
 alien:{n:'Alien',c:'#8ee45a',b:'M50 5 C22 5 9 24 12 46 C15 70 36 95 50 95 C64 95 85 70 88 46 C91 24 78 5 50 5 Z',h:'M20 44 Q42 44 45 64 Q24 66 20 44 Z M80 44 Q58 44 55 64 Q76 66 80 44 Z',a:(c,d,l)=>aF('M50 95 C64 95 85 70 88 46 C90 30 83 15 68 8 C80 40 72 76 44 92 Z',d,.5)+aF('M19 42 Q43 42 45 65 Q23 67 19 42 Z M81 42 Q57 42 55 65 Q77 67 81 42 Z',GINK)+aF(eE(29,50,4,3)+eE(65,51,4,3),'#fff')+smileL(50,78,6)+aF(eE(36,19,9,5),l)},
 cat:{n:'Cat',c:'#ff9d3c',b:'M12 8 Q28 14 36 24 Q50 20 64 24 Q72 14 88 8 Q93 30 90 48 C94 76 74 93 50 93 C26 93 6 76 10 48 Q7 30 12 8 Z',h:eE(33,52,5,8)+eE(67,52,5,8)+'M44 65 H56 L50 72 Z',a:(c,d,l)=>aF('M18 16 Q28 22 32 29 Q22 34 18 42 Q15 28 18 16 Z M82 16 Q72 22 68 29 Q78 34 82 42 Q85 28 82 16 Z','#ff8aa0')+aL('M42 25V36M50 23V38M58 25V36',4.5,d)+aF(eE(50,74,20,13),'#fff3da')+aF(eE(33,52,8,10)+eE(67,52,8,10),'#fff')+aF(eE(33,52,4,9)+eE(67,52,4,9),GINK)+aF('M43 64 H57 L50 71 Z','#f0433f')+aL('M50 71 V75 M41 76 Q46 81 50 75 Q54 81 59 76',3)+aL('M3 60 L18 64 M4 76 L19 73 M97 60 L82 64 M96 76 L81 73',3)},
 frog:{n:'Frog',c:'#5fc94b',b:'M28 12 C38 12 44 19 45 25 H55 C56 19 62 12 72 12 C83 12 89 22 86 32 C94 40 97 52 95 62 C92 80 72 90 50 90 C28 90 8 80 5 62 C3 52 6 40 14 32 C11 22 17 12 28 12 Z',h:eC(29,28,7)+eC(71,28,7)+'M20 58 Q50 78 80 58 Q50 70 20 58 Z',a:(c,d,l)=>aF('M50 90 C72 90 92 80 95 62 C96 50 92 40 86 33 C90 62 70 80 30 87 Q40 90 50 90 Z',d,.5)+aF(eC(29,28,11)+eC(71,28,11),'#fff')+aF(eE(31,28,6,8)+eE(69,28,6,8),GINK)+aL('M20 58 Q50 80 80 58',4)+aF(eC(45,50,2)+eC(55,50,2),GINK)+blush(16,84,54)},
 planet:{n:'Planet',c:'#a06bff',b:eC(50,50,32),h:'M22 62 C8 72 2 82 6 87 C14 96 52 76 74 54 C94 34 102 16 95 11 C90 7 80 11 69 20 L73 24 C80 18 86 16 88 18 C90 24 82 36 68 50 C48 70 22 82 14 81 C12 78 18 71 25 66 Z',a:(c,d,l)=>aF('M50 82 A32 32 0 0 0 74 29 Q76 62 36 79 Q43 82 50 82 Z',d,.7)+aL('M22 40 Q40 48 60 34 M24 60 Q48 62 76 42',5,l)+aL('M20 65 C4 78 4 90 18 86 C40 80 64 62 80 44 C98 22 98 8 72 22',11)+aL('M20 65 C4 78 4 90 18 86 C40 80 64 62 80 44 C98 22 98 8 72 22',5,'#ffc531')},
 controller:{n:'Player One',c:'#46c5bd',b:'M28 22 C40 22 40 28 50 28 C60 28 60 22 72 22 C90 22 98 56 97 74 C96 86 84 88 76 78 L66 66 H34 L24 78 C16 88 4 86 3 74 C2 56 10 22 28 22 Z',h:'M24 38 H31 V31 H38 V38 H45 V45 H38 V52 H31 V45 H24 Z '+eC(65,48,4.5)+eC(75,38,4.5),a:(c,d,l)=>aF('M3 74 C4 86 16 88 24 78 L34 66 H66 L76 78 C84 88 96 86 97 74 L96 62 C92 76 84 76 76 66 L68 56 H32 L24 66 C16 76 8 76 4 62 Z',d,.6)+aK('M24 37 H31 V30 H39 V37 H46 V45 H39 V52 H31 V45 H24 Z','#fff3da',3)+aK(eC(64,48,5.5),'#f95348',3)+aK(eC(76,37,5.5),'#ffc531',3)+aF(eC(50,40,3),GINK)},
 butterfly:{n:'Butterfly',c:'#46b4ff',b:'M50 36 C42 12 14 4 7 16 C1 28 12 50 30 54 C14 60 14 82 28 88 C40 92 48 74 50 62 C52 74 60 92 72 88 C86 82 86 60 70 54 C88 50 99 28 93 16 C86 4 58 12 50 36 Z',h:eC(25,29,7)+eC(75,29,7),a:(c,d,l)=>aF('M44 40 C36 20 20 14 15 20 C11 30 22 46 38 48 Z M56 40 C64 20 80 14 85 20 C89 30 78 46 62 48 Z',l)+aF('M45 60 C32 56 22 68 26 78 C32 86 42 76 45 60 Z M55 60 C68 56 78 68 74 78 C68 86 58 76 55 60 Z','#ff8ad0')+aF(eC(24,28,4)+eC(76,28,4),GINK)+aK('M50 30 C45 40 45 66 50 76 C55 66 55 40 50 30 Z',d,3.5)+aL('M49 32 Q44 18 37 16 M51 32 Q56 18 63 16',3)},
 rose:{n:'Rose',c:'#e3263f',$:30,b:'M50 4 C34 4 20 14 20 30 C20 48 34 58 50 58 C66 58 80 48 80 30 C80 14 66 4 50 4 Z',h:'M47 60 H53 V98 H47 Z M46 88 Q22 88 16 68 Q40 66 46 88 Z M54 80 Q78 80 84 60 Q60 58 54 80 Z',a:(c,d,l)=>aL('M50 58 V96',10)+aL('M50 58 V96',4.5,'#3ca35a')+aK('M48 88 Q22 90 14 68 Q42 64 48 88 Z','#5fc94b')+aK('M52 80 Q78 82 86 60 Q58 56 52 80 Z','#5fc94b')+aK('M50 4 C34 4 20 14 20 30 C20 48 34 60 50 60 C66 60 80 48 80 30 C80 14 66 4 50 4 Z',c,5)+aF('M50 60 C66 60 80 48 80 30 C80 24 77 18 73 13 C74 36 62 48 34 54 Q42 60 50 60 Z',d,.7)+aL('M21 30 Q36 44 50 34 Q64 44 79 30 M34 14 Q30 28 42 30 Q56 32 58 22 Q58 14 49 15 Q43 16 45 22',4)},
 dragon:{n:'Dragon',c:'#36b37e',$:120,b:'M44 14 L30 2 L32 20 C20 26 12 40 14 56 C16 78 34 96 60 96 L54 84 C64 86 70 84 74 78 C84 80 96 72 96 60 C96 50 88 44 78 42 C78 32 72 24 64 20 L72 4 L52 14 Z',h:eE(55,36,5,6)+eC(86,56,2.5),a:(c,d,l)=>aF('M14 56 C16 78 34 96 60 96 L54 84 C38 82 28 66 32 42 C22 44 15 48 14 56 Z',d,.6)+aK('M30 26 L14 20 L20 34 L5 36 L15 47 L2 54 L14 61 L5 72 L19 74 L16 88 L31 86','#ff8a3c',4)+aF('M30 28 L20 36 L16 50 L18 66 L24 78 L34 86 L40 60 Z',c)+aK('M44 16 L30 1 L33 22 Z','#ffe9b0')+aK('M55 14 L73 2 L65 22 Z','#ffe9b0')+aF('M54 82 C64 86 70 84 74 78 C84 80 96 72 96 60 Q74 74 50 68 Q48 76 54 82 Z',l)+aL('M95 62 Q74 74 50 66',4)+aF('M88 65 L85 74 L80 68 Z M70 70 L68 78 L62 70 Z','#fff')+aK(eE(55,37,8,9),'#ffe14d',3.5)+aF(eE(57,37,2.6,7),GINK)+aL('M44 27 L60 30',4.5)+aF(eC(87,54,2.6),GINK)+aF(eE(74,48,6,3),l)},
 eyeball:{n:'Eyeball',c:'#46b4ff',b:'M2 50 Q26 14 50 14 Q74 14 98 50 Q74 86 50 86 Q26 86 2 50 Z',h:eC(50,50,23)+eC(50,50,11),a:(c,d,l)=>aF('M2 50 Q26 14 50 14 Q74 14 98 50 Q74 86 50 86 Q26 86 2 50 Z','#fff')+aL('M8 50 Q18 46 24 50 M14 60 Q20 58 25 62 M92 50 Q82 46 76 50 M86 40 Q80 42 76 38',2.5,'#f95348')+aK(eC(50,50,24),c)+aF('M50 74 A24 24 0 0 0 72 40 Q70 64 38 71 Q44 74 50 74 Z',d,.7)+aF(eC(50,50,12),GINK)+aF(eC(42,41,6)+eC(57,58,3),'#fff')+aL('M2 50 Q26 14 50 14 Q74 14 98 50 Q74 86 50 86 Q26 86 2 50 Z',5)},
 ramen:{n:'Ramen',c:'#f0433f',b:'M6 48 H94 C94 70 82 84 70 88 V94 H30 V88 C18 84 6 70 6 48 Z',h:'M16 42 Q20 28 34 30 Q46 20 58 28 Q74 22 84 42 Z M60 30 L82 2 L87 5 L68 30 Z M50 26 L68 0 L73 3 L58 26 Z',a:(c,d,l)=>aL('M56 40 L74 4 M68 42 L90 8',8)+aL('M56 40 L74 4 M68 42 L90 8',3.5,'#d99a4a')+aK('M10 48 Q12 26 34 30 Q46 20 58 28 Q84 22 90 48 Z','#ffdf7a')+aL('M20 46 Q22 36 30 38 Q38 40 38 47 M42 46 Q42 34 52 36 Q60 38 60 46 M66 46 Q68 36 76 38 Q82 40 82 46',3,'#d98a14')+aK(eE(28,34,11,9),'#fff')+aF(eC(28,34,5),'#ff9f2e')+aK('M6 48 H94 C94 70 82 84 70 88 V94 H30 V88 C18 84 6 70 6 48 Z',c,5)+aF('M94 50 C94 70 82 84 70 88 V94 H54 Q80 78 82 50 Z',d,.7)+aL('M14 58 H22 V66 H30 V58 H38 V66 H46 V58 H54 V66 H62 V58 H70 V66 H78 V58 H86',3.5,'#fff')},
 sneaker:{n:'Sneaker',c:'#f95348',b:'M8 26 Q18 34 32 26 L42 20 Q50 40 72 48 Q95 52 96 68 V80 H6 V44 Z',h:'',a:(c,d,l)=>aF('M6 56 Q34 66 56 58 Q40 46 34 27 Q18 34 8 26 L6 44 Z',l,.75)+aF('M72 48 Q95 52 96 68 H68 Q64 56 72 48 Z',d,.6)+aK('M4 67 H97 V76 Q97 84 88 84 H12 Q4 84 4 76 Z','#fff')+aL('M42 38 L54 32 M48 46 L60 40 M56 52 L67 47',5)+aL('M42 38 L54 32 M48 46 L60 40 M56 52 L67 47',2,'#fff')+aL('M12 76 H90',2.5,d)},
 storm:{n:'Storm',c:'#dfe6f2',b:'M26 58 C10 58 4 46 8 36 C11 28 19 25 25 27 C28 12 42 5 55 9 C65 12 71 19 72 27 C86 24 97 33 95 44 C94 54 86 58 76 58 Z',h:'M54 60 L34 82 H46 L40 99 L66 74 H54 L62 60 Z',a:(c,d,l)=>aK('M56 50 L32 80 H45 L38 99 L68 70 H54 L66 50 Z','#ffc531',4.5)+aK('M26 58 C10 58 4 46 8 36 C11 28 19 25 25 27 C28 12 42 5 55 9 C65 12 71 19 72 27 C86 24 97 33 95 44 C94 54 86 58 76 58 Z',c,5)+aF('M10 48 Q30 54 60 48 Q84 46 94 38 C96 50 88 58 76 58 H26 Q14 57 10 48 Z',d,.6)+aL('M33 34 L43 38 M67 34 L57 38',4)+aF(eC(40,42,3)+eC(60,42,3),GINK)+aL('M45 50 Q50 46 55 50',3)},
 teddy:{n:'Teddy',c:'#c98c5b',b:'M22 6 C32 4 38 10 39 15 Q50 11 61 15 C62 10 68 4 78 6 C92 10 94 26 86 34 C92 44 94 54 92 62 C88 82 70 92 50 92 C30 92 12 82 8 62 C6 54 8 44 14 34 C6 26 8 10 22 6 Z',h:eC(35,48,5)+eC(65,48,5)+eE(50,63,8,5),a:(c,d,l)=>aF(eC(22,20,8)+eC(78,20,8),'#ff9fb0')+aF('M50 92 C70 92 88 82 92 62 C93 54 91 44 87 36 C88 66 66 84 34 89 Q42 92 50 92 Z',d,.45)+aF(eE(50,70,21,16),'#ffe6c4')+eyes(33,67,48,5.5)+aF(eE(50,62,8,5.5),GINK)+aL('M50 66 V73 M42 74 Q46 80 50 73 Q54 80 58 74',3)+aL('M58 24 L72 30 M66 20 L64 34',3,'#f0433f')},
 hotskull:{n:'Hot Skull',c:'#ff6a2b',$:80,b:'M50 2 C54 14 64 14 64 26 C70 24 72 16 70 8 C82 18 86 30 84 40 C90 38 92 32 92 28 C98 44 96 62 88 74 C82 88 68 98 50 98 C32 98 18 88 12 74 C4 62 2 44 8 28 C8 34 12 38 17 40 C14 28 20 16 30 10 C28 20 32 24 37 26 C36 16 46 12 50 2 Z',h:eE(38,60,7,8)+eE(62,60,7,8)+'M50 68 L46 75 H54 Z',a:(c,d,l)=>aF('M50 22 C54 32 66 34 72 44 C80 50 86 48 87 52 C88 70 76 92 50 92 C24 92 12 70 13 52 C16 50 22 48 28 42 C34 36 46 34 50 22 Z','#ffc531')+aK('M50 36 C32 36 24 48 24 60 C24 70 29 75 34 78 V90 H66 V78 C71 75 76 70 76 60 C76 48 68 36 50 36 Z','#fff6e4')+aF(eE(38,59,8,9)+eE(62,59,8,9),GINK)+aF(eC(39,60,3)+eC(61,60,3),'#f95348')+aF('M50 67 L46 74 H54 Z',GINK)+aL('M42 81V89M50 81V89M58 81V89',3)},
 barbed:{n:'Tough Love',c:'#e3263f',b:'M50 90 C20 68 6 52 6 34 C6 18 18 8 32 8 C41 8 47 13 50 20 C53 13 59 8 68 8 C82 8 94 18 94 34 C94 52 80 68 50 90 Z',h:'M4 46 L30 34 L70 50 L96 38 V44 L70 57 L30 41 L4 53 Z',a:(c,d,l)=>aF('M50 90 C80 68 94 52 94 34 C94 22 87 13 77 9 C88 34 74 62 50 76 Z',d,.7)+aF(eE(27,24,8,5),l)+aL('M2 52 Q28 34 50 48 Q74 62 98 40 M4 66 Q30 50 52 62 Q70 72 90 58',7)+aL('M2 52 Q28 34 50 48 Q74 62 98 40 M4 66 Q30 50 52 62 Q70 72 90 58',3,'#dfe6f2')+aL('M22 34 L30 50 M31 35 L21 49 M60 44 L70 62 M71 47 L59 60 M42 50 L48 66 M50 51 L40 64',3.2,'#dfe6f2')},
 bat:{n:'Bat',c:'#8a5cf0',b:'M50 32 L42 18 L38 32 C30 16 14 16 2 26 C10 34 12 44 12 56 C20 48 28 50 32 60 C40 58 46 66 50 78 C54 66 60 58 68 60 C72 50 80 48 88 56 C88 44 90 34 98 26 C86 16 70 16 62 32 L58 18 Z',h:eC(45,44,2.8)+eC(55,44,2.8),a:(c,d,l)=>aL('M36 34 Q26 40 14 52 M36 36 Q32 46 33 58 M64 34 Q74 40 86 52 M64 36 Q68 46 67 58',3.5,d)+aK('M50 30 L42 17 L37 38 C36 56 44 66 50 76 C56 66 64 56 63 38 L58 17 Z',c,3.5)+aF(eC(44,42,5)+eC(56,42,5),'#fff')+aF(eC(45,43,2.6)+eC(55,43,2.6),GINK)+aF('M45 53 H55 L53 59 L50 55 L47 59 Z','#fff')+aL('M43 52 H57',3)},
 bee:{n:'Bee',c:'#ffc531',b:'M22 62 C22 44 38 36 56 36 C76 36 88 46 88 62 C88 78 76 88 56 88 C38 88 22 80 22 62 Z',h:'M50 34 C36 32 28 18 36 9 C46 2 56 16 54 34 Z M58 34 C58 16 70 4 80 11 C88 20 76 34 62 35 Z M20 56 L8 62 L20 68 Z',a:(c,d,l)=>aK('M24 54 L6 62 L24 70 Z','#dfe6f2')+aK('M50 40 C34 36 26 18 35 9 C47 1 57 18 55 40 Z','#d9f4ff')+aK('M57 40 C57 18 70 3 81 11 C89 21 76 38 60 40 Z','#d9f4ff')+aK('M22 62 C22 44 38 36 56 36 C76 36 88 46 88 62 C88 78 76 88 56 88 C38 88 22 80 22 62 Z',c,5)+aF('M36 40 Q46 36 48 36.5 Q40 62 47 87.6 Q38 87 33 82 Q28 60 36 40 Z M57 36 H66 Q60 62 65 87 L56 88 Q51 62 57 36 Z',GINK)+aF(eC(77,57,4),GINK)+aF(eC(75.8,55.4,1.5),'#fff')+aL('M72 70 Q77 74 82 69',3)+aF(eE(70,65,4,2.6),'#ff6f8d',.7)},
 axolotl:{n:'Axolotl',c:'#ff9fc0',$:60,b:'M50 20 C74 20 90 36 90 56 C90 76 72 88 50 88 C28 88 10 76 10 56 C10 36 26 20 50 20 Z',h:eC(32,54,4.5)+eC(68,54,4.5)+'M36 66 Q50 80 64 66 Q50 72 36 66 Z',a:(c,d,l)=>aL('M20 36 Q12 20 4 18 M14 48 Q4 38 -1 40 M12 60 Q2 58 -1 64 M80 36 Q88 20 96 18 M86 48 Q96 38 101 40 M88 60 Q98 58 101 64',11)+aL('M20 36 Q12 20 4 18 M14 48 Q4 38 -1 40 M12 60 Q2 58 -1 64 M80 36 Q88 20 96 18 M86 48 Q96 38 101 40 M88 60 Q98 58 101 64',5.5,'#f0456f')+aK('M50 20 C74 20 90 36 90 56 C90 76 72 88 50 88 C28 88 10 76 10 56 C10 36 26 20 50 20 Z',c,5)+aF('M50 88 C72 88 90 76 90 56 C90 48 87 40 82 34 C84 62 64 80 32 85 Q40 88 50 88 Z',d,.5)+eyes(30,70,54,6)+aL('M34 65 Q50 82 66 65',4)+blush(20,80,65)+aF(eE(36,30,9,4),l)},
 disco:{n:'Disco Ball',c:'#b9c6ff',$:80,b:eC(50,57,38),h:'M47 2 H53 V20 H47 Z',a:(c,d,l)=>{let s=aL('M50 2 V18',7)+aL('M50 2 V18',2.5,'#dfe6f2')+aK(eC(50,57,38),c,5);const pal=[l,c,d,'#ff8ad0','#46d6ff','#ffe27a','#fff'],R=rng(9);
   for(let r=0;r<6;r++)for(let q=0;q<6;q++){const y0=-1+r/3,y1=y0+1/3,xx=(u,y)=>50+Math.sin((u/6-.5)*Math.PI)*36*Math.sqrt(Math.max(0,1-y*y)),Y=y=>57+36*y;s+=`<path d="M${xx(q,y0).toFixed(1)} ${Y(y0).toFixed(1)}L${xx(q+1,y0).toFixed(1)} ${Y(y0).toFixed(1)}L${xx(q+1,y1).toFixed(1)} ${Y(y1).toFixed(1)}L${xx(q,y1).toFixed(1)} ${Y(y1).toFixed(1)}Z" fill="${pal[Math.floor(R()*7)]}" stroke="${GINK}" stroke-width="1.8" stroke-linejoin="round"/>`}
   return s+aL(eC(50,57,38),5)+aF('M30 30 Q32 40 42 42 Q32 44 30 54 Q28 44 18 42 Q28 40 30 30 Z','#fff')}},
 donut:{n:'Donut',c:'#ff8ac0',b:eC(50,50,44),h:eC(50,50,14),e:1,a:(c,d,l)=>aF(eC(50,50,44)+eC(50,50,14),'#e3a55c')+aK('M50 12 C70 10 88 26 88 48 C88 58 82 60 80 68 C76 80 66 76 58 84 C48 92 40 82 30 82 C18 80 18 68 13 58 C8 38 28 14 50 12 Z M50 34 A16 16 0 1 0 50.01 34 Z',c,3.5)+aL('M30 28 L36 24 M62 22 L68 27 M76 44 L78 51 M66 68 L72 64 M44 74 L51 76 M24 56 L27 63 M24 42 L22 48',5,'#fff')+aL('M46 22 L52 25 M72 34 L77 37 M58 74 L60 68 M34 70 L38 65',5,'#46d6ff')+aL(eC(50,50,44),5)},
 pizza:{n:'Pizza',c:'#ffc94a',b:'M6 22 Q50 -4 94 22 L54 94 Q50 100 46 94 Z',h:eC(36,36,8)+eC(62,34,8)+eC(50,60,7),a:(c,d,l)=>aF('M94 22 L54 94 Q50 100 46 94 L70 28 Z',d,.35)+aK('M4 22 Q50 -8 96 22 L90 33 Q50 10 10 33 Z','#d98a4a')+aK('M22 50 V60 Q26 66 28 60 L30 56 Z',c,3.5)+aK(eC(38,40,8),'#e8433a',3.5)+aK(eC(64,38,8),'#e8433a',3.5)+aK(eC(51,64,7),'#e8433a',3.5)+aL('M50 48 L54 52',4,'#3ca35a')},
 shark:{n:'Shark',c:'#6fa3d8',$:40,b:'M50 2 Q66 14 68 28 C84 34 92 48 92 62 C92 82 74 96 50 96 C26 96 8 82 8 62 C8 48 16 34 32 28 Q36 12 50 2 Z',h:eC(30,48,4.5)+eC(70,48,4.5)+'M22 62 Q50 72 78 62 Q74 86 50 86 Q26 86 22 62 Z',a:(c,d,l)=>aF('M50 96 C74 96 92 82 92 62 Q80 50 50 52 Q20 50 8 62 C8 82 26 96 50 96 Z','#eef6ff')+aF('M50 2 Q66 14 68 28 Q58 24 52 26 Z',d,.6)+aK('M20 60 Q50 72 80 60 Q76 88 50 88 Q24 88 20 60 Z','#7a2036')+aF('M23 62 L29 74 L35 65 L42 77 L49 67 L56 77 L64 66 L70 74 L77 62 Q50 71 23 62 Z M32 85 L38 77 L44 87 L50 79 L56 87 L62 77 L68 85 Q50 91 32 85 Z','#fff')+eyes(31,69,45,5.5)+aL('M23 36 L36 40 M77 36 L64 40',4)},
 cactus:{n:'Cactus',c:'#4fc06a',b:'M50 4 C60 4 66 12 66 22 V52 H72 V36 C72 26 88 26 88 36 V52 C88 64 80 68 70 68 H66 V76 H34 V60 H28 C18 60 12 54 12 44 V34 C12 24 28 24 28 34 V44 H34 V22 C34 12 40 4 50 4 Z',h:'M26 78 H74 L68 98 H32 Z',a:(c,d,l)=>aF('M56 5 C62 8 66 14 66 22 V76 H54 Z M78 29 Q88 29 88 38 V52 C88 64 80 68 70 68 L78 56 Z',d,.5)+aK('M24 74 H76 L69 98 H31 Z','#e2743f')+aK('M20 70 H80 V80 H20 Z','#f08a50')+eyes(43,57,34,4)+smileL(50,42,5)+aF(eE(38,41,3.5,2.3)+eE(62,41,3.5,2.3),'#ff6f8d',.7)+aL('M42 18V23M52 14V19M44 56V61M56 54V59M20 38V43M80 44V49',3,l)+aK('M56 6 C54 -4 64 -4 63 3 C71 -1 74 9 66 10 C68 17 57 16 58 10 Z','#ff8ad0',3)},
 robot:{n:'Robot',c:'#8fd8ff',$:40,b:'M22 24 H78 Q88 24 88 34 V78 Q88 88 78 88 H22 Q12 88 12 78 V34 Q12 24 22 24 Z',h:'M47 10 H53 V22 H47 Z '+eC(50,8,6)+'M26 40 H74 V60 H26 Z',a:(c,d,l)=>aL('M50 24 V12',7)+aL('M50 24 V12',2.5,'#dfe6f2')+aK(eC(50,9,7),'#f95348')+aK('M4 46 H14 V66 H4 Z M86 46 H96 V66 H86 Z',d)+aK('M22 24 H78 Q88 24 88 34 V78 Q88 88 78 88 H22 Q12 88 12 78 V34 Q12 24 22 24 Z',c,5)+aF('M78 24 Q88 24 88 34 V78 Q88 88 78 88 H58 Q80 76 78 24 Z',d,.6)+aK('M22 36 H78 V60 H22 Z',GINK)+aF(eC(37,48,7)+eC(63,48,7),'#7ef7c4')+aF(eC(39,46,2.4)+eC(65,46,2.4),'#fff')+aK('M30 69 H70 V79 H30 Z','#fff3da',3.5)+aL('M40 69V79M50 69V79M60 69V79',3)},
 rocket:{n:'Rocket',c:'#f5f0e6',b:'M50 2 C68 14 74 34 72 56 L70 72 H30 L28 56 C26 34 32 14 50 2 Z',h:eC(50,36,9)+'M28 52 L12 70 V84 L29 74 Z M72 52 L88 70 V84 L71 74 Z M40 76 H60 L50 99 Z',a:(c,d,l)=>aK('M36 70 H64 Q64 86 50 99 Q36 86 36 70 Z','#ffc531')+aF('M43 72 H57 Q57 82 50 90 Q43 82 43 72 Z','#f95348')+aK('M30 48 L10 70 V86 L31 74 Z M70 48 L90 70 V86 L69 74 Z','#f95348')+aK('M50 2 C68 14 74 34 72 56 L70 73 H30 L28 56 C26 34 32 14 50 2 Z',c,5)+aF('M50 2 C68 14 74 34 72 56 L70 73 H56 Q66 34 50 2 Z',d,.4)+aF('M50 2 C58 8 64 15 67 23 H33 C36 15 42 8 50 2 Z','#f95348')+aL('M33 23 H67',3.5)+aK(eC(50,40,10),'#46b4ff')+aF(eC(46,36,3),'#fff')},
 snake:{n:'Snake',c:'#7ed957',$:60,b:'M30 4 C50 2 60 14 54 28 C50 38 40 38 40 46 C42 54 86 46 88 70 C88 92 60 96 42 94 C22 92 8 86 10 74 C12 64 26 66 36 72 C48 80 64 80 66 72 C64 64 22 70 20 46 C18 36 26 32 26 28 C14 26 10 8 30 4 Z',h:eC(38,14,3),a:(c,d,l)=>aL('M40 46 C42 54 86 46 88 70 C88 92 60 96 42 94',0,d)+aF('M88 68 C90 92 60 96 42 94 C22 92 8 86 10 76 Q26 86 48 86 Q82 86 88 68 Z',d,.5)+aL('M26 46 L36 50 M40 57 L42 66 M56 56 L56 67 M70 56 L66 68 M82 62 L70 72 M56 82 L60 92 M40 78 L38 92 M24 72 L20 86',5,'#ffc531')+aL('M22 26 Q10 32 4 26 M12 30 Q8 36 4 36',3.2,'#f95348')+aF(eC(40,14,6),'#fff')+aF(eE(39,14,2.4,5),GINK)+aL('M22 24 Q32 26 40 22',3.2)},
 duck:{n:'Duck',c:'#ffd23c',b:'M44 6 C62 4 72 18 68 34 C66 42 72 46 80 42 C92 36 98 42 95 56 C92 80 74 92 48 92 C22 92 6 80 8 62 C9 52 18 46 28 46 C22 40 20 34 22 26 L8 30 L6 20 L24 16 C28 10 36 6 44 6 Z',h:eC(42,24,4),a:(c,d,l)=>aF('M95 56 C92 80 74 92 48 92 C24 92 8 82 8 66 Q24 80 52 78 Q84 76 95 56 Z',d,.6)+aK('M25 14 Q12 12 3 19 Q2 30 14 31 Q22 31 25 28 Z','#ff8a3c')+aL('M6 23 H22',2.5)+aF(eC(41,22,5),GINK)+aF(eC(39.5,20,2),'#fff')+aL('M40 58 Q52 50 68 58 Q64 74 48 72 Q40 70 40 58 Z',4)+aF(eE(33,33,4,2.6),'#ff6f8d',.6)},
 fangs:{n:'Vampire',c:'#f0324f',b:'M4 42 Q22 18 36 22 Q46 24 50 30 Q54 24 64 22 Q78 18 96 42 Q82 78 50 80 Q18 78 4 42 Z',h:'M16 44 Q50 38 84 44 Q72 62 50 63 Q28 62 16 44 Z',a:(c,d,l)=>aF('M96 42 Q82 78 50 80 Q30 78 18 66 Q50 76 84 44 Z',d,.6)+aK('M14 44 Q50 36 86 44 Q74 64 50 65 Q26 64 14 44 Z','#4a1226')+aF('M20 44 Q50 38 80 44 L78 48 L70 47 L66 62 L60 46 H40 L34 62 L30 47 L22 48 Z','#fff')+aF(eE(30,31,8,3),l)+aK('M66 66 Q74 80 66 86 Q58 80 66 66 Z',c,3)},
 dino:{n:'Dino',c:'#63d07f',b:'M42 8 H78 Q92 8 92 22 V34 Q92 42 82 42 H66 V48 H76 V56 H66 V70 Q66 82 58 84 V96 H46 V86 H36 V96 H24 V82 Q8 76 6 48 Q18 62 32 54 Q34 20 42 8 Z',h:eC(60,22,4.5),a:(c,d,l)=>aF('M6 48 Q18 62 32 54 Q34 34 38 20 Q46 60 24 82 Q8 76 6 48 Z',d,.6)+aF('M58 84 Q66 82 66 70 V46 Q54 52 48 80 Z',l)+aK('M38 14 L26 14 L34 28 L20 30 L31 42 L18 48 L30 56','#ff8a3c',3.5)+aF('M36 30 L34 56 L46 56 L46 20 Z',c)+aF(eC(62,21,6),'#fff')+aF(eC(64,21,3.4),GINK)+aL('M66 34 H90',3.5)+aF('M72 34 L75 40 L78 34 Z M82 34 L85 40 L88 34 Z','#fff')+aF(eC(85,17,2),GINK)},
 ufo:{n:'UFO',c:'#a06bff',b:'M28 36 C28 14 72 14 72 36 C88 39 98 45 98 52 C98 64 76 70 50 70 C24 70 2 64 2 52 C2 45 12 39 28 36 Z',h:eC(22,54,4)+eC(50,58,4)+eC(78,54,4)+'M32 74 L20 98 H80 L68 74 Z',a:(c,d,l)=>aF('M30 66 L14 99 H86 L70 66 Z','#fff7a8',.85)+aK('M28 42 C26 8 74 8 72 42 Z','#d9f4ff')+aK('M50 42 C38 42 38 22 50 22 C62 22 62 42 50 42 Z','#8ee45a',3)+aF(eE(46,31,2.4,3.6)+eE(54,31,2.4,3.6),GINK)+aK('M28 37 Q50 46 72 37 C88 39 98 45 98 52 C98 64 76 70 50 70 C24 70 2 64 2 52 C2 45 12 39 28 37 Z',c,5)+aF('M98 52 C98 64 76 70 50 70 C28 70 10 66 4 57 Q50 68 98 52 Z',d,.7)+aK(eC(20,53,4.5)+eC(50,58,4.5)+eC(80,53,4.5),'#ffe14d',3)},
 eightball:{n:'Lucky Eight',c:'#2c2438',b:eC(50,50,45),h:eC(50,42,21)+eC(50,36,6)+eC(50,49,7.5),a:(c,d,l)=>aF('M50 95 A45 45 0 0 0 86 23 Q92 70 26 88 Q37 95 50 95 Z',d)+aF(eC(50,42,22),'#fff')+aL(eC(50,35,5.5)+eC(50,48,7),5)+aF(eE(24,24,8,5),'#fff',.6)},
 bomb:{n:'Boom',c:'#3c3550',b:eC(44,58,37),h:'M62 22 L74 12 L84 24 L72 34 Z',a:(c,d,l)=>aF('M44 95 A37 37 0 0 0 76 39 Q80 74 24 89 Q33 95 44 95 Z',d)+aK('M58 24 L70 12 L84 26 L72 38 Z','#8d86a3')+aL('M78 18 Q84 6 92 12',7)+aL('M78 18 Q84 6 92 12',3,'#ffe9b0')+aF('M92 0 L95 8 L103 6 L98 13 L104 20 L95 18 L91 26 L89 17 L81 16 L88 11 Z','#ffc531')+aF(eE(26,42,8,5),'#fff',.5)+aF(eC(34,60,5)+eC(56,60,5),'#fff')+aL('M36 74 Q45 82 54 74',4,'#fff')},
 boombox:{n:'Boombox',c:'#f2a72e',b:'M10 30 H90 Q96 30 96 36 V84 Q96 90 90 90 H10 Q4 90 4 84 V36 Q4 30 10 30 Z',h:eC(26,62,15)+eC(74,62,15)+'M42 40 H58 V54 H42 Z M20 28 V12 H80 V28 H74 V18 H26 V28 Z',a:(c,d,l)=>aL('M22 30 V12 H78 V30',9)+aL('M22 30 V12 H78 V30',4,'#dfe6f2')+aK('M10 30 H90 Q96 30 96 36 V84 Q96 90 90 90 H10 Q4 90 4 84 V36 Q4 30 10 30 Z',c,5)+aF('M4 80 H96 V84 Q96 90 90 90 H10 Q4 90 4 84 Z',d,.7)+aK(eC(26,62,16)+eC(74,62,16),'#fff3da')+aK(eC(26,62,8)+eC(74,62,8),'#f95348',3.5)+aK('M42 58 H58 V72 H42 Z',GINK)+aF('M44 60 H56 V65 H44 Z','#7ef7c4')+aK('M32 36 H68 V44 H32 Z','#46c5bd',3)+aF(eC(14,40,3)+eC(86,40,3),GINK)},
 palm:{n:'Palm',c:'#3fbf72',b:'M52 34 C44 14 22 10 8 26 C22 22 30 26 36 32 C20 32 10 44 12 60 C22 46 34 42 50 40 C66 38 78 44 88 58 C90 42 80 32 64 32 C70 24 80 22 92 26 C80 8 58 14 52 34 Z',h:'M47 44 H56 Q52 70 62 94 H40 Q50 70 47 44 Z',a:(c,d,l)=>aF(eC(64,34,26),'#ffb53c')+aL(eC(64,34,26),3.5)+aK('M46 40 H56 Q52 70 64 95 H38 Q50 70 46 40 Z','#c98c5b')+aL('M48 56 H54 M48 68 H55 M46 80 H57',3)+aK('M52 34 C44 14 22 10 8 26 C22 22 30 26 36 32 C20 32 10 44 12 60 C22 46 34 42 50 40 C66 38 78 44 88 58 C90 42 80 32 64 32 C70 24 80 22 92 26 C80 8 58 14 52 34 Z',c,5)+aL('M50 38 Q32 34 20 46 M54 36 Q70 32 82 44',3,d)},
 paw:{n:'Paw',c:'#ff9d3c',b:'M50 46 C66 46 82 64 80 78 C78 92 64 90 50 86 C36 90 22 92 20 78 C18 64 34 46 50 46 Z '+eE(16,44,10,13)+eE(37,22,11,15)+eE(63,22,11,15)+eE(84,44,10,13),h:'',a:(c,d,l)=>aF('M50 56 C60 56 70 68 69 76 C68 84 60 80 50 78 C40 80 32 84 31 76 C30 68 40 56 50 56 Z '+eE(16,45,5,7)+eE(37,23,6,8.5)+eE(63,23,6,8.5)+eE(84,45,5,7),'#ff9fb0')},
 capybara:{n:'Capybara',c:'#b9804e',$:60,b:'M24 16 C30 10 36 14 38 20 Q50 16 62 20 C64 14 70 10 76 16 C82 22 80 30 78 34 C90 44 92 60 90 74 C88 90 70 94 50 94 C30 94 12 90 10 74 C8 60 10 44 22 34 C20 30 18 22 24 16 Z',h:eC(28,44,4)+eC(72,44,4)+eE(42,64,3.5,5)+eE(58,64,3.5,5),a:(c,d,l)=>aF('M50 94 C70 94 88 90 90 74 C91 62 89 48 80 37 C84 66 70 86 30 91 Q40 94 50 94 Z',d,.45)+aF(eE(50,68,26,20),l,.7)+aF(eE(42,60,4,5.5)+eE(58,60,4,5.5),GINK)+aL('M50 68 V76 M40 80 Q50 74 60 80',3.5)+aF(eC(27,45,5)+eC(73,45,5),GINK)+aL('M20 40 H34 M66 40 H80',4)+aK(eC(50,8,10),'#ff9f2e',4)+aK('M50 -1 Q56 -8 63 -4 Q60 3 50 -1 Z','#63d07f',3)},
 unicorn:{n:'Unicorn',c:'#fff7ff',$:100,b:'M36 24 L22 2 L52 16 C74 18 88 40 86 62 C86 80 80 90 74 97 H34 C38 84 36 78 32 74 C22 80 8 78 6 66 C6 56 20 40 28 30 Z',h:eC(36,44,4)+eC(15,64,2.5),a:(c,d,l)=>aK('M40 14 C54 4 78 8 88 28 C98 46 94 74 92 96 H70 C78 74 72 44 54 28 Z','#ff8ad0')+aF('M62 10 C80 14 90 34 88 58 Q88 80 86 95 H78 C84 70 82 36 54 16 Z','#46d6ff')+aF('M50 14 C70 18 80 44 78 70 L76 95 H70 C78 70 70 40 48 24 Z','#ffe14d')+aK('M34 26 L20 -2 L48 18 Z','#ffc531')+aL('M30 12 L36 8 M32 19 L42 13',3)+aF('M6 66 C8 78 22 80 32 74 Q22 66 12 60 Z','#ffc2dc')+aL('M28 44 Q35 50 42 44',4.5)+aF(eC(14,64,2.6),GINK)+aL('M15 73 Q21 73 24 69',3)+aF(eE(34,56,5,3),'#ff6f8d',.6)},
 sun:{n:'Sunny',c:'#ffb52e',b:'M50 0 L60 15 L75 5 L78 22 L95 23 L88 39 L100 50 L88 61 L95 77 L78 78 L75 95 L60 85 L50 100 L40 85 L25 95 L22 78 L5 77 L12 61 L0 50 L12 39 L5 23 L22 22 L25 5 L40 15 Z',h:'M26 42 H46 V52 H26 Z M54 42 H74 V52 H54 Z M38 64 Q50 76 62 64 Q50 70 38 64 Z',a:(c,d,l)=>aK(eC(50,50,30),'#ffe14d')+aK('M22 40 H48 V46 Q48 56 36 56 Q24 56 24 46 Z M52 40 H78 L76 46 Q76 56 64 56 Q52 56 52 46 Z',GINK,3)+aL('M46 43 H54',4)+aL('M30 45 L36 45 M58 45 L64 45',3,'#fff')+aL('M38 64 Q50 76 62 64',4)}
};
for(const k in PICART){const a=PICART[k];if(!ICONS[k])ICONS[k]=a.b+' '+(a.h||'');else if(!a.b)a.b=ICONS[k]}
const OLDIC=['star','bolt','heart','crown','flame','smile','diamond','moon','skull','arrow','spark'];
// Inked, colored version of a graphic in a 100x100 box. halo adds a paper edge like a sticker, so it reads on busy prints.
function artSVG(k,col,halo){const A=PICART[k];if(!A)return'';const c=okHex(col)?col:A.c,u=A.b+(A.e?' '+A.h:'');
 const edge=halo?`<path d="${ICONS[k]}" fill="${halo}" stroke="${halo}" stroke-width="16" stroke-linejoin="round"/>`:'';
 if(A.draw)return edge+A.draw(c,'r'+(++UID)+'i');   // the realistic ones from logos.js
 return edge+`<path d="${u}" fill="${c}" fill-rule="evenodd" stroke="${GINK}" stroke-width="5" stroke-linejoin="round"/>`+A.a(c,shade(c,-.3),shade(c,.5))+`<path d="${A.b}" fill="none" stroke="${GINK}" stroke-width="0"/>`}
// logo.art: 1 cartoon, 0 one flat color. Designs from before v3 have no value: they keep the flat look for the old graphics.
const isArt=(k,v)=>!!PICART[k]&&(v==null?!OLDIC.includes(k):!!v);
/* ================= ALL-OVER PATTERNS (v3) =================
   d.pat = key, d.pc = pattern color. Drawn as one SVG <pattern> in garment units, so it follows every shape and is cheap in lite mode.
   PAT[k] = {n name, $ gems, c default color, w,h tile size (0 = one big picture), t(p,c,o) => markup}. o = {hem, d, uid} */
const f1=v=>v.toFixed(1);
// Repeat a shape across the tile edge so seams never show.
const wrapAt=(w,h,x,y,r,fn)=>{let s='';for(const dx of [-w,0,w])for(const dy of [-h,0,h]){const X=x+dx,Y=y+dy;if(X+r>0&&X-r<w&&Y+r>0&&Y-r<h)s+=fn(X,Y)}return s};
function blob(R,x,y,rx,ry,n=9,j=.35){const p=[];for(let i=0;i<n;i++){const a=i/n*6.283,k=1-j+R()*j*2;p.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}
 let s='';for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];s+=i?`Q${f1(a[0])} ${f1(a[1])} ${f1(m[0])} ${f1(m[1])}`:`M${f1(m[0])} ${f1(m[1])}`}return s+`Q${f1(p[0][0])} ${f1(p[0][1])} ${s.slice(1).split('Q')[0]}Z`}
const blobs=(R,w,h,list,fill)=>`<g fill="${fill}">`+list.map(([x,y,rx,ry])=>{const b=blob(R,0,0,rx,ry);return wrapAt(w,h,x,y,Math.max(rx,ry)*1.4,(X,Y)=>`<path d="${b}" transform="translate(${X} ${Y})"/>`)}).join('')+'</g>';
const motif=(w,h,path,fill,s,spots)=>`<g fill="${fill}" fill-rule="evenodd">`+spots.map(([x,y,r])=>wrapAt(w,h,x,y,s*50,(X,Y)=>`<path d="${path}" transform="translate(${X} ${Y}) rotate(${r||0}) scale(${s}) translate(-50 -50)"/>`)).join('')+'</g>';
const tongue=(x,w,h,lean=.45)=>`M${f1(x)} 40V0C${f1(x)} ${f1(-h*.45)} ${f1(x+w*.62)} ${f1(-h*.5)} ${f1(x+w*lean)} ${f1(-h)}C${f1(x+w*.95)} ${f1(-h*.72)} ${f1(x+w)} ${f1(-h*.35)} ${f1(x+w)} 0V40Z`;
const DAISY=(()=>{let s='';for(let i=0;i<6;i++){const a=i/6*6.283;s+=eC(+(50+Math.cos(a)*29).toFixed(1),+(50+Math.sin(a)*29).toFixed(1),17)}return s})();
const PAT={
 stripes:{n:'Stripes',c:'#f3f1ec',w:44,h:44,t:p=>`<path d="M0 0H44V20H0Z" fill="${p}"/>`},
 checker:{n:'Checker',c:'#f3f1ec',w:56,h:56,t:p=>`<path d="M0 0H28V28H0ZM28 28H56V56H28Z" fill="${p}"/>`},
 camo:{n:'Camo',c:'#5d6133',w:150,h:150,t:(p,c)=>{const R=rng(5);return blobs(R,150,150,[[30,28,34,20],[108,60,36,22],[40,112,36,20],[122,132,26,16]],p)+blobs(R,150,150,[[80,20,24,13],[18,72,24,15],[88,100,30,14],[140,96,17,12]],shade(p,-.45))+blobs(R,150,150,[[56,62,17,10],[132,22,16,10],[72,140,18,9]],shade(p,.45))}},
 stars:{n:'Stars',c:'#ffc531',w:96,h:96,t:p=>motif(96,96,ICONS.star,p,.34,[[24,26,-10],[72,74,12]])+motif(96,96,ICONS.star,p,.15,[[70,22,8],[24,72,20]])},
 tiedye:{n:'Tie-dye',c:'#ff5fa2',w:0,t:(p,c,o)=>{const R=rng(3),cols=[p,null,'#ffd23c','#46c5bd','#a06bff'],N=15,cx=200,cy=o.mid,J=Array.from({length:N},()=>[R()*6,R()*6]);let s='';   // every fifth arm stays the cloth color
   for(let i=0;i<N;i++){const f=cols[i%5];if(!f)continue;let a='',b='';for(let r=4;r<400;r+=14){const e=(k)=>((i+k)/N)*6.283+r*.0105+Math.sin(r*.09+J[(i+k)%N][0])*.05+Math.sin(r*.21+J[(i+k)%N][1])*.025,A=e(0),B=e(1);a+=(a?'L':'M')+f1(cx+Math.cos(A)*r)+' '+f1(cy+Math.sin(A)*r);b=`L${f1(cx+Math.cos(B)*r)} ${f1(cy+Math.sin(B)*r)}`+b}s+=`<path d="${a}${b}Z" fill="${f}" stroke="${f}" stroke-width="1"/>`}
   return s+`<g fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="7">${[46,112,190].map(r=>`<circle cx="${cx}" cy="${cy}" r="${r}" stroke-dasharray="${r*.5} ${r*.22}"/>`).join('')}</g>`}},
 plaid:{n:'Plaid',c:'#f95348',w:84,h:84,t:p=>`<path d="M0 0H40V84H0Z M0 0H84V40H0Z" fill="${p}" opacity=".5"/><path d="M58 0V84M66 0V84M0 58H84M0 66H84" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/><path d="M20 0V84M0 20H84" stroke="${GINK}" stroke-opacity=".5" stroke-width="5"/>`},
 daisy:{n:'Flowers',c:'#fff6e4',w:104,h:104,t:p=>motif(104,104,DAISY,p,.44,[[28,28,0],[80,80,30]])+motif(104,104,eC(50,50,17),lum(p)>.6?'#ffb52e':shade(p,.7),.44,[[28,28,0],[80,80,0]])+motif(104,104,DAISY,p,.2,[[80,26,15],[28,80,0]])},
 waves:{n:'Groovy',c:'#ff8a3c',w:100,h:88,t:p=>{const q=[p,shade(p,.45),shade(p,-.35)];return q.map((f,i)=>{const y=i*22;return[y-88,y,y+88].map(Y=>`<path d="M-2 ${Y}Q24 ${Y-26} 50 ${Y}T102 ${Y}V${Y+22}Q76 ${Y+48} 50 ${Y+22}T-2 ${Y+22}Z" fill="${f}"/>`).join('')}).join('')}},
 dip:{n:'Dip dye',c:'#46b4ff',w:0,t:(p,c,o)=>`<linearGradient id="${o.uid}dip" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${o.top+(o.hem-o.top)*.22}" y2="${o.hem-10}"><stop offset="0" stop-color="${p}" stop-opacity="0"/><stop offset=".55" stop-color="${p}" stop-opacity=".85"/><stop offset="1" stop-color="${p}"/></linearGradient><rect width="400" height="440" fill="url(#${o.uid}dip)"/>`},
 splat:{n:'Splatter',c:'#46c5bd',w:0,t:(p,c)=>{const R=rng(17),cs=[p,'#ffc531','#ff5d7a','#fff'];let s='';for(let i=0;i<64;i++){const x=40+R()*320,y=20+R()*410,r=2.5+Math.pow(R(),3)*20,f=cs[i%4];s+=`<path d="${blob(R,x,y,r,r,8,.22)}" fill="${f}"/>`;if(r>10)for(let k=0;k<7;k++){const a=R()*6.28,q=r*(1.35+R()*.7);s+=`<circle cx="${f1(x+Math.cos(a)*q)}" cy="${f1(y+Math.sin(a)*q)}" r="${f1(1+R()*3)}" fill="${f}"/>`}}return s}},
 hearts:{n:'Hearts',c:'#ff8aa0',w:88,h:88,t:p=>motif(88,88,ICONS.heart,p,.32,[[22,22,-12],[66,66,12]])},
 cow:{n:'Moo',c:'#2b2430',w:160,h:160,$:30,t:p=>blobs(rng(12),160,160,[[34,34,28,22],[116,24,20,26],[80,90,30,20],[20,124,22,24],[138,112,18,26],[86,144,18,10]],p)},
 bolts:{n:'Bolts',c:'#ffd23c',w:92,h:100,$:30,t:p=>motif(92,100,ICONS.bolt,p,.42,[[24,26,8],[70,76,8]])},
 leopard:{n:'Leopard',c:'#2b1d1a',w:128,h:128,$:50,t:(p,c)=>{const R=rng(21),pts=[[20,20],[64,10],[104,28],[42,52],[84,60],[124,72],[16,86],[58,94],[98,104],[30,122]];return pts.map(([x,y])=>{const rx=10+R()*4,ry=8+R()*3,rot=R()*180,b=blob(R,0,0,rx,ry,8,.16),in1=blob(R,0,0,rx*.55,ry*.5,7,.2),g=18+R()*10;return wrapAt(128,128,x,y,20,(X,Y)=>`<g transform="translate(${X} ${Y}) rotate(${f1(rot)})"><path d="${in1}" fill="${shade(c,-.32)}"/><path d="${b}" fill="none" stroke="${p}" stroke-width="6.5" stroke-dasharray="${f1(g)} 5 ${f1(g*.6)} 6" stroke-linecap="butt"/></g>`)}).join('')+blobs(R,128,128,[[42,28,3,3],[84,36,3,2],[62,74,3,3],[36,74,2,3],[106,82,3,3],[78,122,3,2],[8,54,3,3]],p)}},
 zebra:{n:'Zebra',c:'#23172c',w:200,h:104,$:50,t:p=>{let s='';for(let i=0;i<4;i++){const y=i*26,k=i%2?1:-1;const seg=(x,X)=>`M${x} ${y+13}Q${(x*3+X)/4} ${y+13-12*k-7} ${(x+X)/2} ${y+13-3*k-8}T${X} ${y+13}Q${(x+X*3)/4} ${y+13+10*k+9} ${(x+X)/2} ${y+13-3*k+8}T${x} ${y+13}Z`;const off=i%2?60:0;s+=[off-200,off,off+200,off-100,off+100].map((x,j)=>`<path d="${seg(x,x+(j<3?116:94))}" fill="${p}"/>`).join('')}return s}},
 drip:{n:'Drip',c:'#ff4fa0',w:0,$:60,t:(p,c,o)=>{const y=o.top+(o.hem-o.top)*.24,R=rng(8);let s=`M-10 -10H410V${f1(y)}`,x=410;const hs=[20,96,34,128,14,70,150,26,104,40,136,18,84,30,60];for(let i=0;x>-10;i++){const w=15,g=12,h=hs[i%hs.length]*((o.hem-o.top)/330);s+=`V${f1(y+h)}A${w/2} ${w/2} 0 0 1 ${x-w} ${f1(y+h)}V${f1(y+8)}A${g/2} ${g/2} 0 0 0 ${x-w-g} ${f1(y+8)}`;x-=w+g}s+='Z';return `<path d="${s}" fill="${shade(p,-.35)}" transform="translate(3 5)"/><path d="${s}" fill="${p}"/><path d="${s}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" transform="translate(-4 -3)"/>`}},
 flames:{n:'Hot flames',c:'#ff5a1f',w:0,$:80,t:(p,c,o)=>{const k=(o.hem-o.top)/330;const row=(f,sc,ox,hs)=>{let s='',x=-20+ox,i=0;while(x<420){const w=46*(.85+((i*7)%4)*.12);s+=tongue(x,w,hs[i%hs.length]*sc*k,i%2?.3:.62);x+=w-1;i++}return `<path d="${s}" fill="${f}"/>`};
   return `<g transform="translate(0 ${o.hem})">${row(p,1,0,[150,210,120,235,165,190])}${row('#ffc531',1,8,[88,130,66,150,96,112])}${row('#fff3b0',1,2,[36,62,28,72,44,50])}</g>`}},
 galaxy:{n:'Galaxy',c:'#a06bff',w:0,$:100,t:(p,c,o)=>{const R=rng(31),g=(id,f)=>`<radialGradient id="${o.uid}${id}"><stop offset="0" stop-color="${f}" stop-opacity=".95"/><stop offset=".45" stop-color="${f}" stop-opacity=".5"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></radialGradient>`;let s=g('ga',p)+g('gb','#ff5fa2')+g('gc2','#46d6ff');
   s+=`<rect width="400" height="440" fill="#150c2b" opacity=".72"/>`;[['ga',130,130,120,70,-30],['gb',250,210,130,60,-35],['gc2',160,300,120,60,-25],['ga',290,360,120,60,-30],['gb',80,250,60,90,20],['gc2',300,110,70,60,0]].forEach(([i,x,y,a,b,r])=>s+=`<ellipse rx="${a}" ry="${b}" transform="translate(${x} ${y}) rotate(${r})" fill="url(#${o.uid}${i})"/>`);
   for(let i=0;i<70;i++)s+=`<circle cx="${f1(R()*400)}" cy="${f1(R()*440)}" r="${f1(.8+R()*1.7)}" fill="#fff" opacity="${f1(.5+R()*.5)}"/>`;
   for(let i=0;i<9;i++){const x=60+R()*280,y=60+R()*340,q=.1+R()*.1;s+=`<path d="${ICONS.spark}" fill="#fff" transform="translate(${f1(x)} ${f1(y)}) scale(${q.toFixed(2)})"/>`}return s}},
 mine:{n:'Your graphic',c:'#ffc531',w:92,h:92,$:80,t:(p,c,o)=>{const L=o.d.logo||{},im=imgOf(L),one=(X,Y,r)=>`<g transform="translate(${X} ${Y}) rotate(${r}) scale(.36) translate(-50 -50)">${im?`<image href="${im}" width="100" height="100"/>`:L.icon&&isArt(L.icon,1)?artSVG(L.icon,L.ic):`<path d="${iconD(L)||ICONS.star}" fill="${p}" fill-rule="evenodd"/>`}</g>`;
   return wrapAt(92,92,24,24,20,(x,y)=>one(x,y,-14))+wrapAt(92,92,70,70,20,(x,y)=>one(x,y,14))}}
};
// Finishes that sit on top of everything.
const FIN={glitter:{n:'Glitter',$:60},holo:{n:'Holo',$:120}};
function patDefs(d,uid,sh){const A=PAT[d.pat];if(!A)return'';const p=okHex(d.pc)?d.pc:A.c,o={d,uid,hem:sh.hem||400,top:sh.top||60,mid:sh.mid||200},w=A.w||400,h=A.h||440;
 return `<pattern id="${uid}pt" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${A.w&&d.garment==='cap'?' patternTransform="scale(.8)"':''}>${A.t(p,d.color,o)}</pattern>`}

return {GINK,PICART,artSVG,isArt,PAT,FIN,patDefs};
})();
const LAYOUTS=[['stacked','Stacked'],['inline','Side by side'],['text','Text only'],['icon','Icon only'],['badge','Badge']];
const STYLES=[['print','Print',null],['embroid','Embroidered','embroid'],['puff','Puff print','puff']];

const okHex=h=>typeof h==='string'&&/^#[0-9a-fA-F]{6}$/.test(h);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=a=>'#'+a.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const shade=(h,t)=>{const c=rgb(h);return hex(c.map(v=>t<0?v*(1+t):v+(255-v)*t))};
const lum=h=>{const[r,g,b]=rgb(h);return(.299*r+.587*g+.114*b)/255};
const cdist=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
function palette(d){let p=[...BASIC];if(has('dye'))p=p.concat(DYE);if(d&&fabOf(d)==='denim')p=DENIM.concat(p);if(d&&fabOf(d)==='nylon')p=[['Pitch black','#050506']].concat(p);return p}
const snap=(h,d)=>{if(has('lab'))return h;let best=palette(d)[0][1],bd=1e9;for(const[,c] of palette(d)){const x=cdist(h,c);if(x<bd){bd=x;best=c}}return best};
const fabOf=d=>d.garment==='shorts'&&d.fit==='Jorts'?'denim':G[d.garment].fab;

/* ================= GEOMETRY ================= */
const n2=p=>(+p[0].toFixed(1))+' '+(+p[1].toFixed(1));
function rp(pts,R=8){const n=pts.length;let d='';for(let i=0;i<n;i++){const a=pts[(i-1+n)%n],b=pts[i],c=pts[(i+1)%n],r=b[2]??R;const l1=Math.hypot(b[0]-a[0],b[1]-a[1])||1,l2=Math.hypot(c[0]-b[0],c[1]-b[1])||1;const r1=Math.min(r,l1/2),r2=Math.min(r,l2/2);d+=(i?'L':'M')+n2([b[0]+(a[0]-b[0])*r1/l1,b[1]+(a[1]-b[1])*r1/l1])+'Q'+n2(b)+' '+n2([b[0]+(c[0]-b[0])*r2/l2,b[1]+(c[1]-b[1])*r2/l2])}return d+'Z'}
const sym=l=>l.concat(l.slice(1,-1).reverse().map(p=>[400-p[0],p[1],p[2]]));
const wx=(x,w)=>200-(200-x)*w;
const P=(l,w=1,R=8)=>rp(sym(l).map(p=>[wx(p[0],w),p[1],p[2]]),R);
function xf(d,f){let cmd='',i=0;return d.replace(/[MLQCHVZA]|-?\d*\.?\d+/g,m=>{if(/[A-Z]/.test(m)){cmd=m;i=0;return m}let v=+m;if(cmd==='H'||(cmd!=='V'&&i%2===0))v=f(v);i++;return String(+v.toFixed(1))})}

/* ================= GARMENT SHAPES ================= */
function emptyShape(){return{under:[],parts:[],neck:null,bands:[],over:[],folds:[],hl:[],seams:[],extras:'',puff:null,fade:[],boxes:{},floor:432,bx:[60,340],top:50,hem:432,mid:200,sleeve:''}}
function metal(x,y,w,h){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="#cfd0d2" stroke="#7d7f83" stroke-width="1"/><rect x="${x+1.5}" y="${y+1.5}" width="${w*.35}" height="${h-3}" rx="1" fill="#fff" opacity=".6"/>`}
function zipper(x,y0,y1,c){return `<rect x="${x-4.5}" y="${y0}" width="9" height="${y1-y0}" fill="${shade(c,-.3)}"/><path d="M${x} ${y0}V${y1}" stroke="#a9abae" stroke-width="5.5" stroke-dasharray="1.6 1.6"/>${metal(x-5,y0+6,10,24)}`}
function btn(x,y,r,col){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${shade(col,-.4)}"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.35}" fill="#fff" opacity=".45"/>`}

function shapeTop(d){
 const g=d.garment,f=d.fit,c=d.color,a=d.accent,o=emptyShape();
 let w=1.2*({Regular:1,Oversized:1.12,Cropped:1.03}[f]||1);if(g==='puffer')w*=1.1;if(g==='vest')w*=1.06;if(g==='denimj'||g==='bomber')w*=1.04;w=Math.min(w,1.44);
 let H={tee:372,crew:370,hoodie:378,zip:378,denimj:350,bomber:350,vest:360,puffer:372}[g];if(f==='Cropped')H-=g==='tee'?70:56;
 const sl=g==='tee'?'s':g==='vest'?'n':'l';
 const X=x=>wx(x,w),B=s=>xf(s,X)+' '+xf(s,x=>400-X(x)),RB=(p,r=3)=>rp(p.map(q=>[X(q[0]),q[1]]),r)+rp(p.map(q=>[400-X(q[0]),q[1]]),r);
 const pts=[[200,84,0],[183,80,6],[168,68,6],[163,55,4]];
 if(sl==='s')pts.push([118,68,12],[70,142,6],[97,170,6],[126,148,8]);
 else if(sl==='l')pts.push([116,70,16],[86,150,12],[68,334,4],[100,342,4],[110,208,10],[126,154,8]);
 else pts.push([124,66,8],[131,108,26],[138,158,12],[124,170,6]);
 pts.push([123,H,6],[200,H+2,0]);
 o.parts.push({d:P(pts,w)});
 o.bx=[X(60),400-X(60)];o.hem=H;o.mid=170;
 // second color panel: sleeves (vests get a lower half)
 o.sleeve=sl==='n'?`M0 ${Math.round(H*.56)}H400V440H0Z`:B('M0 0 L118 0 L118 68 Q114 110 126 150 L117 210 L112 440 L0 440 Z');
 const zipped=['zip','bomber','puffer','vest','denimj'].includes(g);
 const neckIn=P([[200,50],[163,52],[168,68],[183,80],[200,84]],w,6);
 const hem=rp([[123,H-26],[200,H-24],[277,H-26],[277,H],[200,H+2],[123,H]].map(q=>[X(q[0]),q[1]]),3);
 const cuffs=RB([[68,334],[100,342],[102,318],[72,311]]);
 // neck / collar
 if(g==='tee'){o.neck=neckIn;o.bands.push({d:P([[200,78],[186,74],[173,63],[168,52],[162,55],[168,68],[183,80],[200,86]],w,4),fill:c,rib:1})}
 if(g==='crew'){o.neck=neckIn;o.bands.push({d:P([[200,71],[188,68],[177,59],[172,47],[162,54],[168,68],[183,80],[200,88]],w,4),fill:c,rib:1})}
 if(g==='hoodie'||g==='zip'){
  o.under.push({d:P([[200,18],[156,28],[136,72],[144,100],[200,108]],w,26),fill:shade(c,-.14)});
  o.over.push({d:P([[200,38],[166,44],[150,80],[160,106],[200,126]],w,16),fill:shade(c,.03)});
  o.over.push({d:P([[200,46],[172,52],[162,82],[176,102],[200,116]],w,14),fill:shade(c,-.55),flat:1});
 }
 if(g==='bomber'){o.neck=neckIn;o.bands.push({d:P([[200,76],[187,72],[175,61],[169,45],[160,51],[166,68],[182,82],[200,90]],w,4),fill:a,rib:1})}
 if(g==='puffer'||g==='vest'){o.over.push({d:P([[200,28],[160,34],[158,90],[200,96]],w,10),fill:c});o.over.push({d:P([[200,28],[160,34],[166,42],[200,40]],w,6),fill:shade(c,-.5),flat:1})}
 if(g==='denimj'){o.neck=P([[200,50],[163,52],[168,68],[200,100]],w,6);
  const col=[[168,56],[134,72],[150,98],[178,124],[196,98]];o.over.push({d:rp(col.map(q=>[X(q[0]),q[1]]),4)+rp(col.map(q=>[400-X(q[0]),q[1]]),4),fill:shade(c,.04)})}
 // bands
 if(['crew','hoodie','zip'].includes(g)){o.bands.push({d:hem,fill:c,rib:1},{d:cuffs,fill:c,rib:1})}
 if(g==='bomber'){o.bands.push({d:hem,fill:a,rib:1},{d:cuffs,fill:a,rib:1})}
 if(g==='puffer'){o.bands.push({d:cuffs,fill:shade(okHex(d.sc)?d.sc:c,-.45),rib:1})}
 if(g==='denimj'){o.bands.push({d:hem,fill:c},{d:cuffs,fill:c})}
 if(g==='vest'){o.seams.push(B('M126 68 Q128 112 137 156'))}
 // pockets & fronts
 if(g==='hoodie'){const py=H-140;const pk=xf(`M140 ${py} L260 ${py} Q278 ${py+50} 273 ${py+92} L127 ${py+92} Q122 ${py+50} 140 ${py} Z`,X);o.over.push({d:pk,fill:c,pocket:1});o.folds.push(xf(`M146 ${py+6} Q200 ${py+16} 254 ${py+6}`,X));o.seams.push(pk)}
 if(g==='zip'){o.seams.push(B(`M142 ${H-120} Q136 ${H-80} 136 ${H-44}`));o.folds.push(B(`M144 ${H-118} Q139 ${H-80} 139 ${H-46}`))}
 if(g==='puffer'){o.seams.push(B(`M150 ${H-118} L140 ${H-52}`));o.extras+=`<path d="${B(`M150 ${H-118} L140 ${H-52}`)}" stroke="${shade(c,lum(c)<.1?.12:-.4)}" stroke-width="2.5"/>`}
 if(g==='hoodie'||g==='zip'){const cc=okHex(a)?a:'#f3f1ec';o.extras+=`<path d="${B(g==='zip'?'M187 110 Q183 150 185 190':'M187 112 Q183 130 185 148')}" stroke="${cc}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`+metal(X(182),g==='zip'?188:146,6,13)+metal(400-X(182)-6,g==='zip'?188:146,6,13)}
 if(zipped&&g!=='denimj')o.extras+=zipper(200,g==='zip'?116:g==='bomber'?86:30,H,c);
 if(g==='bomber'){const pk=rp([[292,184],[314,186],[313,226],[291,224]].map(q=>[400-X(400-q[0]),q[1]]),3);o.over.push({d:pk,fill:c,pocket:1});o.seams.push(pk)}
 if(g==='denimj'){
  o.seams.push('M196 100 V'+(H-4)+' M204 100 V'+(H-4),B('M120 104 Q160 116 196 112'),B(`M152 172 V${H-28}`),B(`M123 ${H-30} L196 ${H-28}`));
  const pk=[[142,122],[182,122],[182,164],[162,170],[142,164]];o.over.push({d:rp(pk.map(q=>[X(q[0]),q[1]]),3)+rp(pk.map(q=>[400-X(q[0]),q[1]]),3),fill:c,pocket:1});
  const fl=[[140,116],[184,116],[184,134],[162,140],[140,134]];o.over.push({d:rp(fl.map(q=>[X(q[0]),q[1]]),3)+rp(fl.map(q=>[400-X(q[0]),q[1]]),3),fill:shade(c,.05),pocket:1});
  o.seams.push(rp(fl.map(q=>[X(q[0]),q[1]]),3),rp(fl.map(q=>[400-X(q[0]),q[1]]),3));
  for(const y of [114,164,214,264,H-14])o.extras+=btn(200,y,5.5,'#b5793a');
  o.extras+=btn(X(162),130,4,'#b5793a')+btn(400-X(162),130,4,'#b5793a');
 }
 // seams & folds
 o.seams.push(B(sl==='s'?'M118 68 Q114 110 126 148':sl==='l'?'M116 70 Q112 115 126 154':'M124 66'));
 if(g==='tee'){o.seams.push(xf(`M125 ${H-9} L200 ${H-7} L275 ${H-9}`,X),B('M76 138 L103 164'))}
 if(sl==='l')o.seams.push(B('M71 312 L101 319'));
 o.folds.push(B('M130 162 Q148 176 152 206'),B(`M156 ${H-34} Q164 ${H-74} 158 ${H-118}`),xf(`M192 ${H-30} Q198 ${H-60} 194 ${H-86}`,X));if(fabOf(d)==='denim')o.folds.push(B('M150 112 Q160 120 172 118'));
 if(sl==='l')o.folds.push(B('M82 224 Q94 232 106 226'),B('M76 276 Q90 286 104 280'),B('M90 168 Q98 176 108 172'));
 if(sl==='s')o.folds.push(B('M84 148 Q98 152 112 146'));
 o.hl.push(B('M140 184 Q158 198 162 230'),B('M210 140 Q230 150 240 170'));
 if(sl==='l')o.hl.push(B('M90 198 Q98 202 106 198'));
 if(g==='puffer'||g==='vest')o.puff={y0:g==='puffer'?28:30,y1:H,step:g==='vest'?40:44};
 if(fabOf(d)==='denim')o.fade.push([X(160),150,34,46],[400-X(160),150,34,46],[200,250,60,40]);
 // logo boxes
 const bx=(x,y,ww,h)=>({x:X(x+ww/2)-ww/2,y,w:ww,h});
 o.boxes.left=bx(222,g==='denimj'?96:104,54,44);
 o.boxes.right={...o.boxes.left,x:400-o.boxes.left.x-o.boxes.left.w};
 if(!zipped){o.boxes.center={x:148,y:g==='hoodie'?156:116,w:104,h:80};o.boxes.big={x:120,y:g==='hoodie'?160:126,w:160,h:g==='hoodie'?146:Math.min(160,H-166)}}
 o.places=zipped?[['left','Left chest'],['right','Right chest']]:[['left','Left chest'],['center','Center chest'],['big','Big front']];
 return o;
}
function shapePants(d){
 const g=d.garment,f=d.fit,c=d.color,a=d.accent,o=emptyShape(),fab=fabOf(d);
 const FT={Baggy:{h:108,ko:100,ho:94,hi:190,ki:194},Straight:{h:114,ko:118,ho:120,hi:186,ki:189},Skinny:{h:118,ko:134,ho:144,hi:182,ki:187},Flared:{h:116,ko:130,ho:100,hi:193,ki:188},Joggers:{h:112,ko:122,ho:136,hi:184,ki:189}};
 const t=FT[f]||FT.Straight;const sh=g==='shorts',HEM=sh?(f==='Jorts'?272:244):428;
 const B=s=>s+' '+xf(s,x=>400-x);
 let L;
 if(sh){const ho=f==='Jorts'?104:100,hi=f==='Jorts'?194:196;L=[[200,40,0],[124,40,4],[112,95,30],[ho,HEM,4],[hi,HEM,4],[200,180,8]];t.ho=ho;t.hi=hi;t.ko=106;t.ki=196}
 else L=[[200,40,0],[124,40,4],[t.h,95,34],[t.ko,250,50],[t.ho,HEM,4],[t.hi,HEM,4],[t.ki,250,50],[200,180,10]];
 o.parts.push({d:P(L)});o.bx=[80,320];o.top=40;o.hem=HEM;o.mid=170;o.sleeve='M200 0H400V440H200Z';
 const rib=fab==='fleece';
 o.bands.push({d:rp([[124,40],[276,40],[277,rib?72:64],[123,rib?72:64]],3),fill:c,rib});
 if(fab==='denim'||fab==='twill'){
  for(const x of [138,172,228,262])o.extras+=`<rect x="${x-3.5}" y="37" width="7" height="30" rx="2" fill="${c}" stroke="${shade(c,-.35)}"/>`;
  o.extras+=btn(200,52,6,fab==='denim'?'#b5793a':'#8d8f93');
  o.seams.push('M214 64 V138 Q214 156 200 162',B('M126 66 Q152 108 170 64'),'M124 58 H276');
  o.extras+=`<path d="M200 64 V176" stroke="${shade(c,-.45)}" stroke-width="1.6"/>`;
  if(fab==='denim')o.extras+=btn(170,66,2.6,'#b5793a')+btn(230,66,2.6,'#b5793a');
 }
 if(rib){o.extras+=`<path d="M193 62 Q189 90 191 120 M207 62 Q211 90 209 120" stroke="${okHex(a)?a:'#f3f1ec'}" stroke-width="4" fill="none" stroke-linecap="round"/>`+metal(187,118,6,12)+metal(207,118,6,12);o.seams.push(B('M128 80 Q136 112 138 146'))}
 if(f==='Joggers'){o.bands.push({d:rp([[t.ho-1,HEM-30],[t.hi+1,HEM-30],[t.hi,HEM],[t.ho,HEM]],3)+rp([[400-t.ho+1,HEM-30],[400-t.hi-1,HEM-30],[400-t.hi,HEM],[400-t.ho,HEM]],3),fill:c,rib:1})}
 else o.seams.push(B(`M${t.ho+2} ${HEM-10} L${t.hi-2} ${HEM-10}`));
 if(g==='cargo'){const x0=t.ko+4,pk=[[x0,226],[x0+48,224],[x0+48,300],[x0+2,302]],fl=[[x0-2,214],[x0+50,212],[x0+50,236],[x0-2,238]];
  const m=p=>rp(p,3)+rp(p.map(q=>[400-q[0],q[1]]),3);o.over.push({d:m(pk),fill:c,pocket:1},{d:m(fl),fill:shade(c,.04),pocket:1});o.seams.push(m(pk),m(fl));o.extras+=btn(x0+24,226,3.5,'#2a2a2a')+btn(400-x0-24,226,3.5,'#2a2a2a')}
 o.folds.push(B('M180 172 Q190 182 196 198'));
 if(!sh){o.folds.push(B(`M${t.ko+8} 252 Q${(t.ko+t.ki)/2} 262 ${t.ki-6} 248`),B(`M${t.ho+8} ${HEM-62} Q${(t.ho+t.hi)/2} ${HEM-52} ${t.hi-8} ${HEM-66}`),B(`M${t.ho+10} ${HEM-118} Q${(t.ho+t.hi)/2} ${HEM-106} ${t.hi-8} ${HEM-122}`))}
 const wh=[B('M168 150 Q182 160 194 172'),B('M164 162 Q178 172 192 184'),B('M172 138 Q184 146 196 160')];
 if(fab==='denim'){o.hl.push(...wh);o.fade.push([(t.h+t.ki)/2+6,170,30,62],[400-(t.h+t.ki)/2-6,170,30,62]);if(!sh)o.fade.push([(t.ko+t.ki)/2,262,24,34],[400-(t.ko+t.ki)/2,262,24,34])}else o.folds.push(wh[0]);
 o.boxes.thigh={x:214,y:sh?96:104,w:52,h:42};
 if(!sh)o.boxes.knee={x:(t.ko+t.ki)/2-26,y:226,w:52,h:44};
 o.places=sh?[['thigh','Thigh']]:[['thigh','Thigh'],['knee','Knee']];
 return o;
}
function shapeCap(d){
 const c=d.color,o=emptyShape();
 o.parts.push({d:'M108 270 C104 172 140 114 200 112 C260 114 296 172 292 270 Z'});
 o.over.push({d:'M102 258 C150 244 250 244 298 258 C308 300 282 342 200 346 C118 342 92 300 102 258 Z',fill:okHex(d.sc)?d.sc:shade(c,-.04),brim:1,own:okHex(d.sc)});
 o.seams.push('M200 114 V262','M200 114 C164 128 144 186 148 262','M200 114 C236 128 256 186 252 262','M112 272 C150 260 250 260 288 272','M110 284 C150 272 250 272 290 284');
 o.extras+=btn(200,113,8,c)+`<circle cx="150" cy="168" r="3.5" fill="none" stroke="${shade(c,-.45)}" stroke-width="2"/><circle cx="250" cy="168" r="3.5" fill="none" stroke="${shade(c,-.45)}" stroke-width="2"/>`;
 o.folds.push('M116 252 Q200 238 284 252','M128 200 Q140 230 136 258');o.hl.push('M140 172 Q160 140 190 128');
 o.boxes.front={x:150,y:158,w:100,h:72};o.places=[['front','Front']];o.floor=360;o.bx=[100,300];o.top=112;o.hem=346;o.mid=190;return o;
}
function shapeBeanie(d){
 const c=d.color,a=d.accent,o=emptyShape();
 o.parts.push({d:'M112 300 C108 186 146 104 200 102 C254 104 292 186 288 300 Z'});
 o.bands.push({d:rp([[100,272],[200,266],[300,272],[305,330],[300,372],[200,376],[100,372],[95,330]],10),fill:okHex(d.sc)?d.sc:c,rib:1});
 o.folds.push('M200 106 Q196 150 190 196','M168 112 Q150 160 146 210','M232 112 Q250 160 254 210','M110 300 Q200 288 290 300');o.hl.push('M150 150 Q170 120 196 112');
 const cuff=okHex(d.sc)?d.sc:c,tc=d.logo?.tc;let pf=okHex(a)&&cdist(a,cuff)>60?a:shade(cuff,lum(cuff)<.4?.6:-.55);
 if(okHex(tc)&&d.logo.layout!=='icon'&&cdist(tc,pf)<120)pf=lum(tc)>.5?'#2b2138':'#fff6e4';   // the brand name must stay readable on the patch
 if(d.logoOn)o.over.push({d:rp([[148,286],[252,286],[252,358],[148,358]],6),fill:pf,patch:1});
 o.boxes.patch={x:160,y:294,w:80,h:57};o.places=[['patch','Woven patch']];o.floor=388;o.bx=[96,304];o.top=102;o.hem=290;o.mid=190;return o;
}
const shapeOf=d=>({top:shapeTop,pants:shapePants,cap:shapeCap,beanie:shapeBeanie})[G[d.garment].k](d);

const fx1=v=>v.toFixed(1);
/* ================= LOGO ================= */
const okPath=p=>typeof p==='string'&&p.length<3000&&/^[MLHVCSQTAZmlhvcsqtaz0-9.,\s-]+$/.test(p);
function iconD(L){if(L.icon==='custom')return okPath(L.path)?L.path:'';return ICONS[L.icon]||''}
const okImg=u=>typeof u==='string'&&u.length<500000&&/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(u);
const imgOf=L=>L.icon==='image'&&okImg(L.img)?L.img:'';
// The picture part of a logo or sticker in a 100 box: inked cartoon, or one flat color.
const icoIn=(k,path,col,art,halo)=>isArt(k,art)?artSVG(k,col,halo):(halo?`<path d="${path}" fill="${halo}" stroke="${halo}" stroke-width="14" stroke-linejoin="round"/>`:'')+`<path d="${path}" fill="${col}" fill-rule="evenodd"/>`;
// Text effects: L.fx = '' plain, 'line' thick ink edge, 'pop' 3D block shadow.
function fxText(L,halo,size,T){const c=L.tc,w=fx1(size*.13),st=(col,q)=>`fill="${col}" stroke="${col}" stroke-width="${q}" stroke-linejoin="round"`,edge=lum(okHex(c)?c:'#ffffff')<.25?'#fff6e4':GINK;let s='';
 if(halo&&!L.fx)s+=T(st(lum(okHex(c)?c:'#ffffff')>.5?GINK:halo,fx1(size*.2)),0,0);
 if(L.fx==='line')s+=T(st(edge,w*1.5),0,0);
 if(L.fx==='pop'){const k=size*.022,h=okHex(L.ic)&&cdist(L.ic,c)>70?L.ic:shade(c,-.45);for(let i=5;i>0;i--)s+=T(st(i===5?edge:h,i===5?fx1(size*.17):fx1(size*.05)),k*i,k*i);s+=T(st(edge,fx1(size*.09)),0,0)}
 return s+T(`fill="${c}"`,0,0)}
// New designs split long names over two lines, so the print stays big.
// Saved designs are checked before they are drawn: colors must be colors, words must be text.
const safeLogo=L=>({...L,text:String(L.text??''),tc:okHex(L.tc)?L.tc:'#fff3d9',ic:okHex(L.ic)?L.ic:'#ffb532'});
const twoLine=L=>{const t=String(L.text??'').slice(0,18).trim();if(L.art==null||L.one||t.length<8||!t.includes(' '))return null;let b=-1;for(let i=0;i<t.length;i++)if(t[i]===' '&&(b<0||Math.abs(i-t.length/2)<Math.abs(b-t.length/2)))b=i;return[t.slice(0,b),t.slice(b+1)]};
function logoInner(L,uid,halo){L=safeLogo(L);const two=twoLine(L);
 if(L.layout==='free'&&L.pos)return freeLogo({logo:L,la:L.pos.a,lt:L.pos.t},halo).replace(/ data-drag="\w+"/g,'');
 const F=FONTS.find(f=>f[0]===L.font)||FONTS[0],t=esc((L.text||'').slice(0,18)),tc=L.tc,ic=L.ic,im=imgOf(L),ip=L.icon==='none'?'':(im||iconD(L));
 const txt=(x,y,size,maxW,anc='middle',t=esc((L.text||'').slice(0,18)))=>{if(!t)return'';const est=t.length*size*F[2];const tl=est>maxW?` textLength="${maxW}" lengthAdjust="spacingAndGlyphs"`:'';return fxText(L,halo,size,(ex,X,Y)=>`<text x="${x+X}" y="${y+Y}" font-family="'${F[0]}',Impact,sans-serif" font-size="${size}" ${ex} text-anchor="${anc}" dominant-baseline="central"${tl}>${t}</text>`)};
 const ico=(x,y,s)=>!ip?'':im?`<image href="${im}" x="${x}" y="${y}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid meet"/>`:`<g transform="translate(${x} ${y}) scale(${s/100})">${icoIn(L.icon,ip,ic,L.art,halo)}</g>`;
 switch(L.layout){
  case 'inline':return ip?ico(0,70,60)+txt(68,100,40,132,'start'):txt(100,100,52,196);
  case 'text':return two?txt(100,66,66,200,'middle',esc(two[0]))+txt(100,134,66,200,'middle',esc(two[1])):txt(100,100,62,196);
  case 'icon':return ip?ico(15,15,170):txt(100,100,62,196);
  case 'badge':return `<circle cx="100" cy="100" r="94" fill="none" stroke="${tc}" stroke-width="7"/><circle cx="100" cy="100" r="70" fill="none" stroke="${tc}" stroke-width="2.5"/><path id="${uid}arc" d="M24 100 A76 76 0 0 1 176 100" fill="none"/><path id="${uid}arc2" d="M30 100 A70 70 0 0 0 170 100" fill="none"/>`+(t?`<text font-family="'${F[0]}'" font-size="22" fill="${tc}" text-anchor="middle" dominant-baseline="central"><textPath href="#${uid}arc" startOffset="50%">${t}</textPath></text>`:'')+`<text font-family="Archivo,Arial,sans-serif" font-weight="800" font-size="13" fill="${tc}" text-anchor="middle" dominant-baseline="central" letter-spacing="2"><textPath href="#${uid}arc2" startOffset="50%">EST. ${new Date().getFullYear()}</textPath></text>`+(ip?ico(66,64,68):'');
  default:return ip?two?ico(54,-10,92)+txt(100,112,50,200,'middle',esc(two[0]))+txt(100,164,50,200,'middle',esc(two[1])):ico(52,-4,96)+txt(100,144,56,200):two?txt(100,66,66,200,'middle',esc(two[0]))+txt(100,134,66,200,'middle',esc(two[1])):txt(100,100,60,196);
 }
}
const tf=o=>`translate(${+o.x||200} ${+o.y||200}) rotate(${+o.r||0}) scale(${clamp(+o.s||1,.12,4)})`;
// Size of the free text block at scale 1, for dragging.
const textBox=L=>{const F=FONTS.find(f=>f[0]===L.font)||FONTS[0],two=twoLine(L),w=t=>textWide(t,F);return two?[Math.max(w(two[0]),w(two[1]))+16,74]:[w(String(L.text??'').slice(0,18))+16,44]};
// Real width of a word at 30 px. Capitals and fonts differ a lot, so the letters are measured once their font is loaded.
let _pen=null;const _wide=new Map(),textWide=(t,F)=>{const est=t.length*30*F[2];if(typeof document==='undefined'||!document.fonts?.check(`30px '${F[0]}'`))return est;const k=F[0]+t;let w=_wide.get(k);if(w==null){_pen=_pen||document.createElement('canvas').getContext('2d');_pen.font=`30px '${F[0]}'`;w=_pen.measureText(t).width;if(_wide.size>400)_wide.clear();_wide.set(k,w)}return w};
// A logo that was dragged around keeps its arrangement: L.pos holds both parts in the 200x200 logo box, so the shop sign and every other garment show it the same way.
function packLogo(d){const L=clone(d.logo),box=[];if(d.place!=='free'||!d.la||!d.lt)return L;const la={...d.la},lt={...d.lt};
 const half=(o,w,h)=>{const a=(+o.r||0)*Math.PI/180,c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a)),s=+o.s||1;return[(w*c+h*n)*s/2,(w*n+h*c)*s/2]},a=L.icon!=='none'&&half(la,80,80),t=L.text&&half(lt,...textBox(L));
 if(!a&&!t)return L;
 if(a&&t){const dy=lt.y-la.y,gap=Math.abs(dy)-a[1]-t[1];if(gap>14)lt.y-=Math.sign(dy)*(gap-14)}   // far apart on a shirt is fine, on a small sign it is not
 for(const[o,b]of[[la,a],[lt,t]])if(b)box.push([o.x-b[0],o.y-b[1],o.x+b[0],o.y+b[1]]);
 const x0=Math.min(...box.map(b=>b[0])),y0=Math.min(...box.map(b=>b[1])),x1=Math.max(...box.map(b=>b[2])),y1=Math.max(...box.map(b=>b[3])),k=200/Math.max(x1-x0,y1-y0),p=o=>({x:+(100+(o.x-(x0+x1)/2)*k).toFixed(1),y:+(100+(o.y-(y0+y1)/2)*k).toFixed(1),s:+((+o.s||1)*k).toFixed(3),r:+o.r||0});
 L.layout='free';L.pos={a:p(la),t:p(lt)};return L}
function freeLogo(d,halo){const L=safeLogo(d.logo),F=FONTS.find(f=>f[0]===L.font)||FONTS[0],a=d.la||{x:200,y:150,s:1},t=d.lt||{x:200,y:215,s:1,r:0};let s='';
 const im=imgOf(L),ip=L.icon==='none'||L.icon==='image'?'':iconD(L);
 if(im||ip)s+=`<g data-drag="art" transform="${tf(a)}"><rect x="-40" y="-40" width="80" height="80" fill="#000" fill-opacity="0"/>${im?`<image href="${im}" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>`:`<g transform="translate(-40 -40) scale(.8)">${icoIn(L.icon,ip,L.ic,L.art,halo)}</g>`}</g>`;
 const tx=(L.text||'').slice(0,18),two=twoLine(L);if(tx){const [w,h]=textBox(L),ln=(v,dy)=>fxText(L,halo,30,(ex,X,Y)=>`<text x="${X}" y="${Y+dy}" font-family="'${F[0]}',Impact,sans-serif" font-size="30" ${ex} text-anchor="middle" dominant-baseline="central">${esc(v)}</text>`);
  s+=`<g data-drag="text" transform="${tf(t)}"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="#000" fill-opacity="0"/>${two?ln(two[0],-16)+ln(two[1],16):ln(tx,0)}</g>`}
 return s}
function logoSVG(L,x,y,w,h,uid,halo){return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 200 200" overflow="visible">${logoInner(L,uid,halo)}</svg>`}


/* extra graphics (stickers) and rips */
const HALO='#fff6e4';
function stkSVG(d,uid,edit){return (d.stk||[]).map((k,i)=>{let inner;
 if(k.i==='logo'&&d.logo)inner=logoSVG(d.logo,-40,-40,80,80,uid+'k'+i);
 else if(k.i==='image'&&d.logo&&imgOf(d.logo))inner=`<image href="${imgOf(d.logo)}" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>`;
 else{const pth=ICONS[k.i];if(!pth)return '';inner=`<g transform="translate(-40 -40) scale(.8)">${icoIn(k.i,pth,okHex(k.c)?k.c:PICART[k.i]?.c||'#f3f1ec',k.a,d.pat?HALO:'')}</g>`}
 return `<g data-drag="s${i}" transform="${tf(k)}"><rect x="-40" y="-40" width="80" height="80" fill="#000" fill-opacity="0"/>${inner}${edit&&i===selStk&&selKind==='s'?'<rect x="-44" y="-44" width="88" height="88" fill="none" stroke="#ff4a1c" stroke-width="2" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>':''}</g>`}).join('')}
const ripsOK=d=>['top','pants'].includes(G[d.garment].k);
function rng(n){let x=(n*2654435761)>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function ripSVG(d,uid,edit){if(!ripsOK(d))return '';const c=d.color,inside=shade(c,lum(c)<.15?-.9:-.62);
 return (d.rips||[]).map((r,i)=>{const R=rng(i*31+7),sz=clamp(+r.s||1,.4,2.5),w=56,h=r.t==='scuff'?12:18,tc=okHex(r.c)?r.c:'#f1ede2';
  const N=26,pts=[];for(let j=0;j<N;j++){const a=j/N*Math.PI*2,k=.78+R()*.32;pts.push([Math.cos(a)*w/2*k,Math.sin(a)*h/2*k*(1+.25*Math.abs(Math.cos(a*2)))])}
  const outline='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
  let g=`<ellipse rx="${w*.78}" ry="${h*1.5}" fill="url(#${uid}fd)" opacity="${fabOf(d)==='denim'?.9:.35}"/>`;
  if(r.t==='scuff'){for(let j=0;j<16;j++){const y=(R()-.5)*h*1.4,x0=(R()-.5)*w,l=6+R()*16;g+=`<path d="M${(x0-l/2).toFixed(1)} ${y.toFixed(1)}q${(l/2).toFixed(1)} ${(R()*2-1).toFixed(1)} ${l.toFixed(1)} 0" stroke="${tc}" stroke-width="${(.8+R()*.8).toFixed(2)}" stroke-opacity="${(.55+R()*.4).toFixed(2)}" fill="none" stroke-linecap="round"/>`}}
  else{
   g+=`<path d="${outline}" fill="${inside}"/><path d="${outline}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="3" transform="translate(0 1.5)"/>`;
   // fringe: loose weft fibres all round the hole
   for(const[x,y]of pts){const l=2+R()*5,a=Math.atan2(y,x)+(R()-.5)*.8,dir=R()<.6?-1:1;g+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a)*l*dir).toFixed(1)} ${(Math.sin(a)*l*dir).toFixed(1)}" stroke="${tc}" stroke-width="${(.7+R()*.6).toFixed(2)}" stroke-opacity=".9" stroke-linecap="round"/>`}
   const n=r.t==='threads'?clamp(Math.round(+r.n||0),0,14):0;
   for(let j=0;j<n;j++){const y=-h/2+h*(j+1)/(n+1)+(R()-.5)*2,hw=w/2*Math.sqrt(Math.max(.05,1-(2*y/h)**2))*1.02,sag=1+R()*3,wob=(R()-.5)*3;
    const dd=`M${(-hw).toFixed(1)} ${y.toFixed(1)}Q${wob.toFixed(1)} ${(y+sag).toFixed(1)} ${hw.toFixed(1)} ${(y+(R()-.5)*1.5).toFixed(1)}`;
    g+=`<path d="${dd}" stroke="#000" stroke-opacity=".45" stroke-width="2.2" fill="none" transform="translate(0 1.6)"/><path d="${dd}" stroke="${tc}" stroke-width="${(1.5+R()*.7).toFixed(2)}" fill="none" stroke-linecap="round"/><path d="${dd}" stroke="#fff" stroke-opacity=".35" stroke-width=".6" fill="none" transform="translate(0 -.5)"/>`}}
  const sel=edit&&i===selRip&&selKind==='r'?`<rect x="${-w*.62}" y="${-h*1.2}" width="${w*1.24}" height="${h*2.4}" fill="none" stroke="#ff4a1c" stroke-width="2" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>`:'';
  return `<g data-drag="r${i}" transform="translate(${+r.x||200} ${+r.y||200}) rotate(${+r.r||0}) scale(${sz})"><rect x="${-w*.6}" y="${-h}" width="${w*1.2}" height="${h*2}" fill="#000" fill-opacity="0"/>${g}${sel}</g>`}).join('')}
let selStk=0,selRip=0,selKind='s';

/* ================= GARMENT RENDER ================= */
function finSVG(d,uid,sh){const R=rng(77);let s=`<g clip-path="url(#${uid}c)">`;
 if(d.finish==='holo')s+=`<linearGradient id="${uid}ho" gradientUnits="userSpaceOnUse" x1="${sh.bx[0]}" y1="40" x2="${sh.bx[1]}" y2="400">${['#ff8ad0','#ffe27a','#7ef7c4','#7fd0ff','#c39bff','#ff8ad0','#ffe27a','#7ef7c4','#7fd0ff'].map((c,i)=>`<stop offset="${i/8}" stop-color="${c}"/>`).join('')}</linearGradient><rect width="400" height="440" fill="url(#${uid}ho)" opacity=".5"/><path d="M60 440L190 0H215L85 440ZM230 440L330 90H342L245 440Z" fill="#fff" opacity=".28"/>`;
 else{for(let i=0;i<230;i++)s+=`<circle cx="${fx1(R()*400)}" cy="${fx1(20+R()*415)}" r="${fx1(.7+R()*1.6)}" fill="${['#fff','#ffe27a','#ffd0ea','#bff4ff'][i%4]}" opacity="${fx1(.55+R()*.45)}"/>`;for(let i=0;i<16;i++)s+=`<path d="${ICONS.spark}" fill="#fff" transform="translate(${fx1(70+R()*250)} ${fx1(60+R()*340)}) scale(${(.09+R()*.13).toFixed(2)})"/>`}
 return s+'</g>'}
function garmentSVG(d,o={}){
 const uid='g'+(++UID),lite=!!o.lite,c=d.color,a=d.accent,fab=fabOf(d),sh=shapeOf(d);
 const dk=shade(c,-.32),stitch=fab==='denim'?'#c98a32':shade(c,lum(c)<.3?.32:-.36);
 const freq={jersey:.9,fleece:.55,denim:.8,nylon:1.2,knit:.7,twill:1}[fab];
 const all=[...sh.under,...sh.parts,...sh.bands,...sh.over];
 const clip=all.map(p=>`<path d="${p.d}"/>`).join('');
 let defs=`<clipPath id="${uid}c">${clip}</clipPath>
<linearGradient id="${uid}sd" gradientUnits="userSpaceOnUse" x1="${sh.bx[0]}" x2="${sh.bx[1]}" y1="0" y2="0"><stop offset="0" stop-opacity=".16"/><stop offset=".2" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-opacity="0"/><stop offset="1" stop-opacity=".2"/></linearGradient>
<linearGradient id="${uid}lt" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".12"/></linearGradient>
<filter id="${uid}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="${uid}ds" x="-15%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-opacity=".3"/></filter>
<pattern id="${uid}rib" width="5" height="10" patternUnits="userSpaceOnUse"><rect width="2.2" height="10" fill="#000" opacity=".22"/><rect x="2.6" width="1" height="10" fill="#fff" opacity=".08"/></pattern>
<pattern id="${uid}tw" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="5" height="1.6" fill="#fff" opacity="${fab==='denim'?.14:.06}"/></pattern>
${patDefs(d,uid,sh)}
${sh.puff&&d.finish!=='matte'?`<linearGradient id="${uid}pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c,-.6)}" stop-opacity="${lum(c)<.1?.95:.5}"/><stop offset=".14" stop-color="${shade(c,-.6)}" stop-opacity="${lum(c)<.1?.35:.12}"/><stop offset=".3" stop-opacity="0"/><stop offset=".72" stop-opacity="0"/><stop offset=".9" stop-color="${shade(c,-.6)}" stop-opacity="${lum(c)<.1?.6:.22}"/><stop offset="1" stop-color="${shade(c,-.6)}" stop-opacity="${lum(c)<.1?.97:.5}"/></linearGradient>
<linearGradient id="${uid}gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".05"/><stop offset=".46" stop-color="#fff" stop-opacity=".34"/><stop offset=".54" stop-color="#fff" stop-opacity=".12"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="${uid}gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity="1"/><stop offset=".6" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="${uid}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c3ff" stop-opacity="0"/><stop offset=".6" stop-color="#a9c3ff" stop-opacity=".16"/><stop offset="1" stop-color="#a9c3ff" stop-opacity="0"/></linearGradient>
<linearGradient id="${uid}gmg" gradientUnits="userSpaceOnUse" x1="${sh.bx[0]}" x2="${sh.bx[1]}" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".06" stop-color="#fff" stop-opacity=".8"/><stop offset=".13" stop-color="#666"/><stop offset=".2" stop-color="#222"/><stop offset=".33" stop-color="#fff"/><stop offset=".43" stop-color="#999"/><stop offset=".5" stop-color="#333"/><stop offset=".6" stop-color="#bbb"/><stop offset=".7" stop-color="#555"/><stop offset=".8" stop-color="#222"/><stop offset=".89" stop-color="#ddd"/><stop offset=".95" stop-color="#555"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="${uid}gcg" gradientUnits="userSpaceOnUse" x1="${sh.bx[0]}" x2="${sh.bx[1]}" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".05" stop-color="#ccc"/><stop offset=".1" stop-color="#000"/><stop offset=".27" stop-color="#000"/><stop offset=".34" stop-color="#fff"/><stop offset=".4" stop-color="#000"/><stop offset=".58" stop-color="#000"/><stop offset=".62" stop-color="#888"/><stop offset=".67" stop-color="#000"/><stop offset=".88" stop-color="#000"/><stop offset=".91" stop-color="#bbb"/><stop offset=".95" stop-color="#000"/></linearGradient>
<mask id="${uid}gm" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="440"><rect width="400" height="440" fill="url(#${uid}gmg)"/></mask>
<mask id="${uid}gk" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="440"><rect width="400" height="440" fill="url(#${uid}gcg)"/></mask>`:`<linearGradient id="${uid}pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-opacity=".45"/><stop offset=".22" stop-color="#fff" stop-opacity=".24"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-opacity=".5"/></linearGradient>`}
<mask id="${uid}cs" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="440"><rect width="400" height="440" fill="#fff"/><g fill="#000" stroke="#000" transform="translate(-13 -7)">${all.map(p=>`<path d="${p.d}"/>`).join('')}</g></mask>
<mask id="${uid}ch" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="440"><rect width="400" height="440" fill="#fff"/><g fill="#000" stroke="#000" transform="translate(7 5)">${all.map(p=>`<path d="${p.d}"/>`).join('')}</g></mask>
<radialGradient id="${uid}fd"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="${uid}ln"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
 if(!lite)defs+=`<filter id="${uid}tx" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.5 1.05"/></filter>
<filter id="${uid}em" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.8"/><feDropShadow dx=".6" dy="1.4" stdDeviation=".8" flood-opacity=".55"/></filter>
<filter id="${uid}pu" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="bl"/><feSpecularLighting in="bl" surfaceScale="4" specularConstant=".9" specularExponent="16" lighting-color="#fff" result="sp"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feComposite in="SourceGraphic" in2="sp2" operator="arithmetic" k2="1" k3=".55"/><feDropShadow dx="1" dy="2.6" stdDeviation="1.6" flood-opacity=".45"/></filter>`;
 // logo
 let logo='',logoTop='';
 const put=(L,st)=>{if(st==='embroid'&&!lite)logoTop+=`<g filter="url(#${uid}em)">${L}</g><g opacity=".22" style="mix-blend-mode:multiply">${L.replace(/fill="#[0-9a-fA-F]{6}"/g,`fill="url(#${uid}tw)"`)}</g>`;
  else if(st==='puff'&&!lite)logoTop+=`<g filter="url(#${uid}pu)">${L}</g>`;
  else if(st==='print'&&!has('print'))logo+=`<g opacity=".93">${L}</g>`;
  else if(st==='print'&&d.garment!=='beanie')logo+=L;else logoTop+=L};
 if(d.logoOn&&d.logo){let L;const halo=d.pat?HALO:'';if(d.place==='free')L=freeLogo(d,halo);else{const pl=sh.boxes[d.place]?d.place:sh.places[0][0],b=sh.boxes[pl],s=d.size||1;const w=b.w*s,h=b.h*s,x=b.x+(b.w-w)/2,y=b.y+(b.h-h)/2;L=logoSVG(d.logo,x,y,w,h,uid,d.garment==='beanie'?'':halo)}put(L,d.logo.style)}
 if(d.stk&&d.stk.length)put(stkSVG(d,uid,o.edit),(d.logo&&d.logo.style)||'print');
 const over=p=>d.pat&&PAT[d.pat]&&!p.flat&&!p.patch&&!p.own&&!p.rib?`<path d="${p.d}" fill="url(#${uid}pt)"/>`:'';   // the all-over print, cut to one part
 let s=`<svg ${o.x!=null?`x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" `:''}viewBox="0 0 400 440" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>`;
 s+=`<ellipse cx="200" cy="${sh.floor}" rx="${(sh.bx[1]-sh.bx[0])*.48}" ry="8" fill="#000" opacity=".2" filter="url(#${uid}b)"/>`;
 s+=`<g stroke="#21172d" stroke-width="${o.worn?14:6}" stroke-linejoin="round" fill="none">${clip}</g>`;
 s+=`<g filter="url(#${uid}ds)">`+sh.under.map(p=>`<path d="${p.d}" fill="${p.fill}" stroke="${shade(p.fill,-.3)}" stroke-width="1.2"/>`+over(p)).join('')+sh.parts.map(p=>`<path d="${p.d}" fill="${c}" stroke="${dk}" stroke-width="1.2"/>`).join('')+'</g>';
 if(okHex(d.sc)&&sh.sleeve)s+=`<clipPath id="${uid}sl"><path d="${sh.sleeve}"/></clipPath>`+sh.parts.map(p=>`<path d="${p.d}" fill="${d.sc}" clip-path="url(#${uid}sl)"/>`).join('');
 if(d.pat&&PAT[d.pat])s+=okHex(d.sc)&&sh.sleeve?`<mask id="${uid}ns" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="440"><rect width="400" height="440" fill="#fff"/><path d="${sh.sleeve}" fill="#000"/></mask><g mask="url(#${uid}ns)">${sh.parts.map(over).join('')}</g>`:sh.parts.map(over).join('');
 if(sh.neck)s+=`<path d="${sh.neck}" fill="${shade(c,-.5)}"/>`;
 s+=sh.bands.map(b=>`<path d="${b.d}" fill="${b.fill}" stroke="${shade(b.fill,-.3)}" stroke-width="1"/>`+over(b)+(b.rib?`<path d="${b.d}" fill="url(#${uid}rib)"/>`:'')).join('');
 s+=sh.over.map(p=>`<path d="${p.d}" fill="${p.fill}" ${p.flat?'':`stroke="${shade(p.fill,-.32)}" stroke-width="1.1"`}/>`+over(p)+(p.brim?`<path d="M90 266 C130 252 270 252 310 266" stroke="#000" stroke-opacity=".25" stroke-width="7" fill="none" filter="url(#${uid}b)"/>`:'')+(p.patch?`<path d="${p.d}" fill="url(#${uid}tw)"/>`:'')).join('');
 s+=`<g clip-path="url(#${uid}c)">${logo}`;
 const shiny=fab==='nylon'&&d.finish!=='matte';
 if(sh.puff){const st=sh.puff.step;for(let y=sh.puff.y0,i=0;y<sh.puff.y1;y+=st,i++){s+=`<rect x="0" y="${y}" width="400" height="${st}" fill="url(#${uid}pf)"/>`;
  if(shiny){const k=1-Math.min(.45,i*.035);s+=`<rect x="0" y="${y+st*.1}" width="400" height="${st*.5}" fill="url(#${uid}gl)" mask="url(#${uid}gm)" opacity="${k}"/><rect x="0" y="${y+st*.29}" width="400" height="${st*.08}" fill="url(#${uid}gc)" mask="url(#${uid}gk)" opacity="${k}"/><rect x="0" y="${y+st*.66}" width="400" height="${st*.26}" fill="url(#${uid}sky)" mask="url(#${uid}gm)"/>`}}}
 else if(shiny)s+=`<ellipse cx="${sh.bx[0]+(sh.bx[1]-sh.bx[0])*.33}" cy="190" rx="26" ry="140" fill="url(#${uid}ln)" opacity=".9"/><ellipse cx="${sh.bx[0]+(sh.bx[1]-sh.bx[0])*.07}" cy="180" rx="12" ry="110" fill="url(#${uid}ln)" opacity=".7"/>`;
 s+=`<rect width="400" height="440" fill="url(#${uid}sd)"/>${sh.puff&&shiny?'':`<rect width="400" height="440" fill="url(#${uid}lt)"/>`}`;
 s+=sh.fade.map(f=>`<ellipse cx="${f[0]}" cy="${f[1]}" rx="${f[2]}" ry="${f[3]}" fill="url(#${uid}fd)"/>`).join('');
 if(fab==='nylon')s+=`<ellipse cx="150" cy="150" rx="60" ry="90" fill="url(#${uid}ln)"/>`;
 s+=`<rect width="400" height="440" fill="#2a0f3a" opacity=".24" mask="url(#${uid}cs)"/><rect width="400" height="440" fill="#fff" opacity=".22" mask="url(#${uid}ch)"/>`;
 s+=`<g fill="none" stroke-linecap="round"><g stroke="#2a0f3a" stroke-opacity=".2" stroke-width="5">${sh.folds.map(f=>`<path d="${f}"/>`).join('')}</g><g stroke="#fff" stroke-opacity=".28" stroke-width="3">${fab==='denim'?sh.hl.map(f=>`<path d="${f}"/>`).join(''):''}</g></g>`;
 if(fab==='denim'||fab==='twill')s+=`<rect width="400" height="440" fill="url(#${uid}tw)"/>`;
 if(fab==='knit')s+=`<rect width="400" height="440" fill="url(#${uid}rib)"/>`;
 if(!lite)s+=`<rect width="400" height="440" filter="url(#${uid}tx)" opacity="${fab==='nylon'?(shiny?.03:.12):.13}" style="mix-blend-mode:multiply"/>`;
 s+='</g>';
 if(sh.puff){let ps='';for(let y=sh.puff.y0+sh.puff.step;y<sh.puff.y1-4;y+=sh.puff.step)ps+=`M0 ${y}H400`;s+=`<g clip-path="url(#${uid}c)"><path d="${ps}" stroke="${shade(c,lum(c)<.1?-.9:-.28)}" stroke-width="${shiny&&lum(c)<.1?2.4:1.2}" stroke-opacity="${lum(c)<.1?1:.7}"/>${shiny?`<path d="${ps}" stroke="#fff" stroke-opacity=".09" stroke-width="1" transform="translate(0 2.4)"/>`:''}${okHex(d.sc)&&sh.sleeve?`<path d="${ps}" stroke="${shade(d.sc,lum(d.sc)<.1?-.9:-.28)}" stroke-width="2.6" clip-path="url(#${uid}sl)"/>`:''}</g>`}
 if(d.rips&&d.rips.length&&ripsOK(d))s+=`<g clip-path="url(#${uid}c)">${ripSVG(d,uid,o.edit)}</g>`;
 s+=`<g fill="none" stroke="${stitch}" stroke-width="1.3" stroke-dasharray="4 3" opacity=".9">${sh.seams.map(p=>`<path d="${p}"/>`).join('')}</g>`;
 s+=sh.extras;
 if(FIN[d.finish])s+=finSVG(d,uid,sh);
 if(logoTop)s+=`<g clip-path="url(#${uid}c)">${logoTop}</g>`;
 return s+'</svg>';
}

/* ================= ECONOMY ================= */
function newDraft(gk){const g=gk||'tee';const d={garment:g,fit:G[g].fits?G[g].fits[0]:'',fab:0,color:'#1d1d1f',accent:'#f3f1ec',logoOn:true,place:'',size:1,logo:{text:S.brand||'BRAND',font:'Anton',icon:'bolt',layout:'stacked',tc:'#fff3d9',ic:'#ffb532',style:'print',path:'',art:1},name:''};
 if(S.logo)d.logo={...S.logo,style:'print'};if(G[g].fab==='denim')d.color=DENIM[1][1];if(g==='puffer'||g==='vest')d.color='#050506';d.place=['tee','crew','hoodie'].includes(g)?'big':shapeOf(d).places[0][0];d.size=g==='tee'?1.1:g==='cap'?1.15:g==='beanie'?1:['crew','hoodie'].includes(g)?1:1.4;return d}
