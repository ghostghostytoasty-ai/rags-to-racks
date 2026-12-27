// Customers and characters for the live drop. Same ink, same light as the player rig.
// Every look is plain data plus a few small drawing hooks, so nothing is drawn until somebody walks up.
//   personSVG(look|key,{cls,mood})  portrait with all five moods; CSS shows one: .person[data-mood=love] .f-love
//   personHead(look|key,{cls,mood}) head only, one face        randomLook(seed) same seed, same person
// A mood lives in more than one .f-* group (features, blush, sweat, arm), so toggle by class, not by first match.
// .p-head, .p-body and .p-arm carry their own transform-origin and no transform, so CSS can animate them freely.
// Head space: origin between the eyes, chin near y=108. Body space: origin at the base of the neck.
const {LOOKS,randomLook,personSVG,personHead,personArt}=(()=>{
const MOODS=['love','happy','meh','sweat','mad'];
const R=Math.round;
const P=(d,f='none',x='')=>`<path d="${d}" fill="${f}"${x?' '+x:''}/>`;
const flat=(d,f,o)=>P(d,f,'stroke="none"'+(o?` opacity="${o}"`:''));
const line=(d,c,w=5)=>P(d,'none',`stroke-width="${w}"`+(c?` stroke="${c}"`:''));
const dot=(x,y,r,f,sw)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${sw?`stroke-width="${sw}"`:'stroke="none"'}/>`;
const at=(x,y,art,r=0,s=1)=>`<g transform="translate(${x} ${y})${r?` rotate(${r})`:''}${s!==1?` scale(${s})`:''}">${art}</g>`;
const tube=(d,w,c)=>line(d,INK,w+13)+line(d,c,w);
const sides=f=>f(-1)+f(1);
const text=(x,y,s,t,f,r=0)=>`<text transform="translate(${x} ${y}) rotate(${r})" font-family="Lilita,'Lilita One',sans-serif" font-size="${s}" text-anchor="middle" fill="${f}" stroke="none">${t}</text>`;
// Scalloped edge for curls, wool and fur. Runs clockwise from angle a to angle b.
function bumps(cx,cy,rx,ry,a,b,n){
  let d='',px,py;
  for(let i=0;i<=n;i++){
    const t=(a+(b-a)*i/n)*Math.PI/180,x=R(cx+rx*Math.cos(t)),y=R(cy+ry*Math.sin(t));
    if(i){const r=R(Math.hypot(x-px,y-py)*.56);d+=`A${r} ${r} 0 0 1 ${x} ${y}`}else d=`M${x} ${y}`;
    px=x;py=y;
  }
  return d;
}

// ---------- hair: b sits behind the head, f in front of the forehead ----------
const lineup='L84 -34Q42 -66 0 -62Q-44 -64 -82 -32Z';
const mixc=(a,b,t)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v+(y[i]-v)*t))};
// Short sides that fade into the skin.
const fade=(h,L,k=sides)=>k(s=>P(`M${s*88} 6C${s*96} -42 ${s*88} -78 ${s*58} -94L${s*46} -70Q${s*66} -52 ${s*72} -26L${s*77} -10Z`,mixc(h,L.skin,.42),'stroke-width="6"'));
const HAIR={
  crop:h=>({f:P('M-92 4Q-112 -62 -84 -98L-98 -102Q-62 -142 -22 -128Q-8 -148 18 -146L10 -130Q62 -142 90 -106L78 -104Q112 -66 92 2L82 -16L80 -54L62 -38Q40 -42 30 -62Q6 -36 -38 -42L-28 -56Q-58 -48 -74 -24L-82 6Z',h)+line('M-58 -98Q-30 -114 0 -112M38 -110L62 -98',shade(h,.25),8)}),
  quiff:h=>({f:P('M-90 4Q-104 -36 -94 -72Q-118 -124 -58 -126Q-52 -160 6 -154Q34 -176 66 -152Q112 -148 104 -104Q104 -40 90 4L82 -12L80 -50Q40 -74 -10 -60Q-50 -56 -74 -40L-80 4Z',h)+line('M-62 -92Q-34 -130 30 -128M-20 -84Q14 -108 72 -104',shade(h,.25),8)}),
  slick:h=>({f:P('M-90 10Q-106 -44 -88 -84Q-58 -136 8 -132Q78 -130 94 -78Q104 -40 90 10L82 -8L80 -38Q62 -74 30 -84L6 -64L-16 -84Q-54 -76 -74 -38L-80 8Z',h)+line('M-64 -74Q-38 -108 2 -112M-34 -84Q-8 -104 30 -108M52 -86Q64 -80 72 -62',shade(h,.3),6)}),
  part:h=>({f:P('M-90 6Q-108 -66 -78 -104Q-40 -142 24 -132Q90 -122 98 -66Q102 -26 90 6L82 -10L82 -46Q20 -44 -34 -84Q-50 -52 -76 -40L-80 6Z',h)+line('M-34 -84Q-28 -108 -4 -122M4 -84Q34 -72 70 -72',shade(h,.3),7)}),
  afro:h=>({b:P(bumps(0,-50,132,116,140,400,13)+'Z',h),f:P(bumps(0,-34,104,86,178,362,9)+lineup,h)+line('M-70 -112Q-40 -140 0 -142M-104 -70L-96 -86M46 -128L62 -118',shade(h,.25),8)}),
  curls:h=>({f:P(bumps(0,-48,100,84,156,384,11)+'L80 -18Q74 -34 60 -44A18 18 0 0 1 28 -46A20 20 0 0 1 -8 -48A20 20 0 0 1 -44 -42Q-68 -38 -80 -10Z',h)+line('M-60 -92Q-46 -110 -28 -108M10 -116Q30 -118 40 -106M62 -84Q74 -76 74 -64',shade(h,.28),7)}),
  bob:h=>({b:P('M-92 -60Q-132 20 -112 78Q-70 100 0 84Q70 100 114 78Q132 20 92 -60Z',shade(h,-.2)),f:P('M-86 70Q-126 82 -112 10Q-116 -84 -76 -112Q0 -154 78 -112Q116 -84 114 10Q126 82 88 70Q82 30 82 -34L56 -36L50 -52L34 -36L0 -38L-8 -54L-22 -36L-56 -34L-62 -48L-80 -28Q-80 30 -86 70Z',h)+line('M-72 -84Q-40 -116 8 -114M50 -106L74 -90',shade(h,.3),8)}),
  long:h=>({b:P('M-90 -70Q-126 20 -124 110Q-134 160 -116 190Q-60 206 0 190Q70 206 122 188Q134 150 122 108Q126 20 90 -70Z',shade(h,-.2)),f:P('M-80 50Q-88 110 -112 120Q-122 20 -104 -56Q-84 -138 4 -136Q90 -136 106 -56Q124 20 114 120Q90 110 84 50L84 -14Q40 -34 -2 -92Q-34 -36 -78 -14Z',h)+line('M-84 -58Q-70 -98 -34 -114M34 -112Q74 -100 88 -52',shade(h,.28),8)}),
  wavy:h=>({b:P('M-92 -60Q-134 -30 -112 14Q-142 50 -116 80Q-128 118 -86 124Q0 100 90 124Q130 118 118 80Q142 50 114 14Q134 -30 92 -60Z',shade(h,-.2)),f:P('M-84 62Q-104 72 -116 52Q-102 30 -112 6Q-126 -20 -106 -46Q-112 -94 -66 -118Q-20 -150 34 -128Q100 -122 106 -58Q128 -26 114 6Q104 30 118 52Q106 74 86 62Q90 0 74 -38Q20 -44 -20 -88Q-32 -46 -76 -34Q-90 0 -84 62Z',h)+line('M-84 -62Q-74 -96 -40 -110M16 -112Q62 -108 80 -70',shade(h,.28),8)}),
  bun:h=>({b:at(4,-136,P('M-44 14Q-58 -36 -8 -46Q50 -48 48 4Q36 40 0 38Q-34 38 -44 14Z',h)+line('M-22 -12Q-10 -30 16 -28M-14 14Q12 16 28 -4',shade(h,.3),6)),f:P('M-90 14Q-108 -40 -90 -76Q-60 -124 4 -120Q66 -124 92 -76Q108 -40 90 14L82 -8Q82 -50 44 -72Q-4 -86 -46 -70Q-80 -48 -80 -6Z',h)+line('M-66 -70Q-44 -96 -10 -104M30 -104Q58 -96 72 -70',shade(h,.3),7)}),
  pony:h=>({b:P('M40 -112Q92 -164 136 -116Q170 -60 146 10Q144 50 116 74Q122 30 104 6Q98 -50 56 -84Z',h)+line('M100 -114Q136 -80 128 -18',shade(h,.28),8),f:P('M-90 14Q-108 -46 -84 -86Q-46 -130 20 -122Q80 -120 94 -70Q104 -36 90 14L82 -8Q80 -46 50 -70Q26 -44 -24 -52Q-62 -46 -80 -12Z',h)+line('M-64 -80Q-34 -106 6 -104M50 -104Q70 -94 78 -70',shade(h,.3),7)}),
  buns:h=>({b:sides(s=>P(bumps(s*78,-112,38,36,0,360,8)+'Z',h)),f:P('M-88 26Q-112 -46 -86 -86Q-50 -126 0 -120Q52 -126 88 -86Q112 -46 90 26L82 -8Q78 -30 62 -44Q30 -36 0 -86Q-28 -36 -60 -44Q-78 -30 -80 -8Z',h)+line('M-66 -78Q-46 -100 -22 -104M66 -78Q48 -98 28 -104M-94 -122L-78 -128M64 -126L82 -126',shade(h,.3),7)}),
  braids:h=>({b:sides(s=>[0,1,2,3,4].map(i=>P(`M${s*96-22} ${20+i*36}q22 -20 44 0q-2 34 -22 40q-20 -6 -22 -40Z`,i===4?'#ffc541':h)).join('')),f:P('M-88 30Q-114 -46 -84 -88Q-46 -128 0 -118Q50 -128 86 -88Q114 -46 92 30L82 0Q80 -40 0 -88Q-78 -40 -80 0Z',h)+line('M0 -114V-90M-68 -72Q-46 -96 -22 -102M68 -72Q48 -96 24 -102',shade(h,.3),7)}),
  locs:h=>({b:[-104,-84,84,106].map((x,i)=>tube(`M${x*.8} -70Q${x*1.16} 0 ${x*1.02} ${[84,112,114,88][i]}`,20,shade(h,-.15))).join(''),f:P('M-88 4Q-112 -70 -70 -108Q0 -146 72 -108Q112 -70 90 4L82 -14Q74 -50 0 -62Q-72 -50 -80 -10Z',h)+[[-66,-70,-100,-30,-98,48],[-34,-98,-74,-66,-72,-26],[4,-104,-30,-78,-32,-40],[40,-98,78,-72,72,-30],[68,-72,104,-30,102,52]].map(a=>tube(`M${a[0]} ${a[1]}Q${a[2]} ${a[3]} ${a[4]} ${a[5]}`,15,h)).join('')}),
  buzz:h=>({f:P('M-88 -2Q-104 -60 -72 -92Q-36 -116 0 -114Q40 -116 74 -92Q106 -60 90 -2L82 -16L80 -46Q60 -62 40 -60Q0 -72 -40 -60Q-64 -60 -78 -44L-80 -10Z',h)+line('M-52 -80l8 -6M-20 -92l9 -3M16 -92l9 2M48 -84l8 5M-36 -72l7 -3M32 -74l8 2M0 -78h8',shade(h,.35),4)}),
  bald:(h,L)=>({f:(L.age>1?sides(s=>P(bumps(s*88,-10,20,30,s<0?80:-100,s<0?280:100,4)+'Z',h)):'')+line('M-44 -74Q-26 -90 -2 -92M12 -92h7',shade(L.skin,.45),8)}),
  flattop:h=>({f:P('M-88 0Q-97 -40 -93 -82Q-100 -128 -84 -140Q-42 -151 0 -147Q46 -152 88 -140Q102 -128 95 -82Q99 -40 90 0L82 -16Q86 -40 74 -52Q40 -62 0 -58Q-44 -62 -72 -50Q-84 -38 -80 -4Z',h)+line('M-70 -122L-67 -96M-30 -126V-104M22 -128L20 -102M66 -124L62 -98',shade(h,.28),7)}),
  mohawk:(h,L)=>({f:fade(h,L)+P('M-46 -56Q-68 -92 -54 -118Q-64 -142 -38 -148Q-28 -172 -4 -164Q22 -178 38 -156Q64 -152 58 -126Q74 -92 50 -56Q28 -66 2 -62Q-24 -66 -46 -56Z',h)+line('M-30 -84Q-36 -110 -24 -130M4 -84Q0 -116 6 -142M32 -84Q40 -108 34 -130',shade(h,.3),8)}),
  pixie:h=>({f:P('M-92 24Q-118 -56 -84 -98Q-44 -142 26 -130Q92 -122 100 -58Q102 -14 92 22L82 -8L82 -34Q66 -22 34 -26Q-22 -36 -42 -74Q-52 -40 -76 -26L-80 16Z',h)+line('M-28 -100Q10 -62 64 -56M4 -112Q44 -86 80 -80',shade(h,.28),8)}),
  bowl:h=>({f:P('M-88 28Q-118 14 -108 -46Q-94 -134 0 -134Q96 -134 110 -46Q118 14 92 28L84 -34Q40 -48 0 -46Q-44 -48 -82 -34Z',h)+line('M-78 -62Q-62 -102 -20 -112M-40 -62L-34 -76M4 -62V-78M46 -62L40 -76',shade(h,.28),8)}),
  sideshave:(h,L)=>({f:fade(h,L,f=>f(-1))+P('M-64 -76Q-66 -132 8 -138Q92 -138 108 -62Q128 0 114 62Q102 80 88 58Q94 16 82 -20Q44 -18 10 -50Q-22 -40 -64 -76Z',h)+line('M-34 -94Q14 -116 66 -88Q92 -60 98 0',shade(h,.28),8)}),
  updo:h=>({b:P(bumps(4,-130,66,58,150,390,7)+'Z',h)+line('M-34 -146Q-12 -170 20 -164M-20 -120Q16 -142 40 -122',shade(h,-.2),6),f:P('M-88 12Q-114 -44 -88 -86Q-46 -132 4 -122Q58 -132 92 -86Q114 -44 92 12Q82 0 82 -26Q64 -72 6 -76Q-56 -74 -80 -26Q-78 0 -88 12Z',h)+line('M-70 -52Q-60 -90 -20 -100M72 -52Q62 -88 28 -100',shade(h,-.2),6)}),
  wrap:h=>({b:P('M-100 -40Q-128 60 -92 118Q0 150 94 118Q130 60 102 -40Z',shade(h,-.2)),f:P('M-104 30Q-126 -70 -76 -112Q0 -154 78 -112Q128 -70 106 30Q104 96 40 132Q0 142 -40 132Q-100 96 -104 30ZM-76 10Q-72 74 -36 100Q4 120 44 100Q78 74 80 10Q84 -58 4 -62Q-78 -58 -76 10Z',h,'fill-rule="evenodd"')+line('M-88 -40Q-70 -92 -20 -106M-84 60Q-70 100 -40 116',shade(h,.28),7)})
};
const HATS={
  beanie:c=>P('M-94 -44Q-104 -140 0 -146Q106 -140 98 -44Z',c)+P('M-102 -58Q0 -84 104 -58L104 -28Q0 -54 -102 -28Z',shade(c,.2))+line('M-66 -66v28M-34 -70v26M0 -72v26M34 -70v26M68 -66v28',shade(c,-.25),5),
  cap:(c,L)=>P('M-94 -36Q-106 -134 0 -138Q104 -136 98 -40Q0 -70 -94 -36Z',c)+P('M-40 -58Q60 -80 104 -48Q152 -40 146 -20Q70 -40 -44 -32Q-56 -44 -40 -58Z',shade(c,-.25))+dot(0,-138,8,shade(c,-.2),5)+P('M-20 -112L14 -116L2 -100H18L-10 -76L-4 -92H-22Z',L.hatc2||'#ffc541','stroke-width="5"'),
  back:c=>P('M-94 -34Q-106 -136 2 -140Q106 -136 98 -34Q0 -62 -94 -34Z',c)+P('M-34 -56Q0 -100 42 -56L34 -50Q0 -60 -28 -50Z',shade(c,-.45),'stroke-width="5"')+line('M-60 -108Q-40 -124 -12 -126',shade(c,.3),7),
  bucket:c=>P('M-76 -56L-62 -128Q0 -150 66 -128L82 -56Z',c)+P('M-80 -72Q0 -92 86 -72L122 -26Q0 -58 -116 -26Z',shade(c,-.15))+line('M-86 -44Q0 -68 92 -44',shade(c,.25),4),
  band:c=>P('M-96 -62Q0 -92 98 -62L98 -32Q0 -62 -96 -32Z',c),
  beret:c=>P('M-92 -50Q-150 -110 -60 -138Q40 -168 106 -108Q126 -74 92 -50Q0 -84 -92 -50Z',c)+line('M-6 -146L-2 -164M-74 -104Q-46 -122 -6 -126',null,7)
};

// ---------- faces ----------
const fpath=f=>`M${-f.w} -10C${-f.w-6} -128 ${f.w+6} -128 ${f.w} -10L${f.w-3} 22Q${f.j} ${f.jy} ${f.c} ${f.cy}Q0 ${f.cy+9} ${-f.c} ${f.cy}Q${-f.j} ${f.jy} ${3-f.w} 22Z`;
const FACE={
  oval:{w:86,j:80,jy:84,c:34,cy:106},long:{w:79,j:76,jy:100,c:28,cy:117},square:{w:86,j:89,jy:94,c:40,cy:108},
  heart:{w:88,j:72,jy:76,c:18,cy:112},round:{w:92,j:96,jy:90,c:40,cy:104},wide:{w:98,j:106,jy:96,c:46,cy:108},kid:{w:90,j:92,jy:82,c:32,cy:96}
};
const NOSE={
  sharp:s=>P('M9 7L27 34Q18 41 0 38',s,'stroke-width="6"'),button:s=>P('M-4 31Q6 20 18 31Q20 41 6 41',s,'stroke-width="6"'),
  broad:s=>P('M-7 27Q-17 29 -15 38Q-5 46 6 42Q18 46 27 38Q28 29 19 27',s,'stroke-width="6"'),hook:s=>P('M6 1Q28 15 28 33Q21 42 12 35Q3 42 -7 35',s,'stroke-width="6"'),
  round:s=>P('M3 17Q-14 23 -9 36Q6 46 21 38Q30 25 13 17',s,'stroke-width="6"')
};
const XE=42,FX=5; // eye spacing and the slight turn of the face
const heart=(x,y,s,c='#ff4f6d',r=0)=>at(x,y,P('M0 22Q-34 0 -22 -18Q-10 -30 0 -12Q12 -30 23 -16Q32 2 0 22Z',c,'stroke-width="7"'),r,s);
const spark=(x,y,s,c='#ffe27a')=>at(x,y,P('M0 -28Q4 -4 24 0Q4 4 0 28Q-4 4 -24 0Q-4 -4 0 -28Z',c,'stroke-width="6"'),0,s);
const drop=(x,y,s,r=0)=>at(x,y,P('M0 -26Q20 4 12 16Q0 28 -12 16Q-20 4 0 -26Z','#7be0ff','stroke-width="6"')+line('M-4 8Q-3 14 3 14','#fff',5),r,s);
const steam=(s,y)=>at(s*122,y,`<g transform="scale(${s} 1)">`+P('M-26 14Q-6 0 4 6Q-8 -18 12 -24Q22 -44 42 -32Q66 -36 64 -14Q80 4 60 16Q48 34 30 22Q10 32 6 16Q-8 20 -26 14Z','#fff','stroke-width="7"')+'</g>');
const vein=(x,y,s=1)=>at(x,y,line('M-20 -7Q-6 -6 -7 -20M20 -7Q6 -6 7 -20M-20 7Q-6 6 -7 20M20 7Q6 6 7 20',INK,14)+line('M-20 -7Q-6 -6 -7 -20M20 -7Q6 -6 7 -20M-20 7Q-6 6 -7 20M20 7Q6 6 7 20','#ff2438',7),12,s);

// L.ec = iris colour. liner = heavier upper lid, lash = two lashes at the outer corner. Old people get a soft line under the eye.
function eye(L,m,s){
  const ec=L.ec||(lum(L.skin)<.3?'#7a4426':'#75462b'),iris=(x,y,r)=>dot(x,y,r,ec)+dot(x,y,r*.7,INK)+dot(x-r*.32,y-r*.36,r*.34,'#fff')+dot(x+r*.36,y+r*.42,r*.18,'#fff');let g,up;
  if(m==='sleep')return at(FX+s*XE*(L.sp||1),4,line('M-22 2Q0 18 22 2',null,8)+(L.lash?line(`M${s*22} 3l${s*11} 4M${s*15} 10l${s*8} 8`,null,6):''),0,L.es||1);
  if(m==='love')g='<ellipse rx="28" ry="31" fill="#fffaf2"/>'+dot(2,2,22,shade(ec,.12))+dot(2,-1,17,INK)+dot(-6,-9,8.5,'#fff')+dot(10,7,5,'#fff');
  else if(m==='sweat')g=dot(0,0,29,'#fffaf2',8)+dot(2,1,11,ec)+dot(2,1,7,INK)+dot(-1,-3,3,'#fff');
  else if(m==='mad'){up=s>0?'M-26 0Q2 -7 26 -19':'M-26 -19Q-2 -7 26 0';g=flat(up+(s>0?'Q25 20 0 21Q-24 20 -26 0Z':'Q24 20 0 21Q-25 20 -26 -19Z'),'#fffaf2')+iris(-s,4,13)}
  else if(m==='meh'){up='M-27 -3Q0 -7 27 -3';g=flat('M-27 -3Q-23 -23 0 -23Q23 -23 27 -3Z',shade(L.skin,-.13))+line('M-24 -11Q-17 -23 0 -23Q17 -23 24 -11',null,4)+flat(up+'Q24 20 0 21Q-24 20 -27 -3Z','#fffaf2')+flat('M-10 -5H18Q21 15 4 16Q-13 15 -10 -5Z',ec)+flat('M-5 -5H13Q15 11 4 11Q-7 11 -5 -5Z',INK)+dot(-1,4,3.6,'#fff')}
  else{up='M-26 1C-19 -23 18 -24 26 -2';g=flat(up+'C24 15 13 20 0 20C-14 20 -24 14 -26 1Z','#fffaf2')+iris(3,-1,15.5)}
  if(up)g+=line(m==='mad'||m==='meh'?'M-14 18.5Q0 23 14 18.5':'M-13 18Q0 22.5 13 17',null,4)+line(up,null,L.liner?12:9);
  else if(L.liner)g+=line(m==='love'?'M-28 -8Q-20 -31 0 -31Q20 -31 28 -8':'M-28 -8Q-20 -29 0 -29Q20 -29 28 -8',null,12);
  if(L.lash)g+=line(m==='mad'?`M${s*26} -19l${s*12} -6M${s*19} -17l${s*8} -11`:m==='meh'?`M${s*27} -3l${s*13} -5`:up?`M${s*26} -2l${s*13} -8M${s*20} -11l${s*9} -11`:`M${s*27} -10l${s*13} -8M${s*20} -21l${s*9} -11`,null,6.5);
  if(L.age>1&&m!=='love')g+=line('M-15 31Q0 37 15 30',shade(L.skin,-.26),4.5);
  return at(FX+s*XE*(L.sp||1),0,g,0,(L.es||1)*(s>0?.95:1));
}
const BROW={love:[-40,-60,-46],happy:[-33,-47,-39],meh:[-28,-32,-29],sweat:[-34,-40,-60],mad:[-46,-32,-9],sleep:[-24,-36,-32]};
function brow(L,m,s){
  let [a,b,c]=m==='meh'&&s>0?[-46,-70,-44]:BROW[m];const w=(L.bw||11)+(m==='mad'?4:0),x=FX+s*XE*(L.sp||1),e=((L.es||1)-1)*24;
  a-=e;b-=e;c-=e;if(m==='mad')c+=e;
  // Thick at the nose, thin at the temple.
  const ix=R(x-s*26),d=`M${ix} ${R(c-w*.55)}Q${R(x)} ${R(b-w*.8)} ${R(x+s*31)} ${R(a)}Q${R(x)} ${R(b+w*.75)} ${ix} ${R(c+w*.55)}Q${ix-s*5} ${R(c)} ${ix} ${R(c-w*.55)}Z`;
  return P(d,L.bc||INK,`stroke-width="${L.bc?5:3}"`);
}
const DARK='#5b1c34',TONGUE='#ff7384',TEETH='#fffaf0';
function mouth(L,m){
  const lip=L.lip,tk=L.tooth;let g;
  const wrap=d=>lip?line(d,INK,20)+line(d,lip,10):'',rim=lip?'stroke-width="4"':'';
  if(m==='love'){const d='M-42 52Q5 64 54 50Q50 101 6 101Q-38 101 -42 52Z';
    g=wrap(d)+P(d,DARK,rim)+flat('M-24 90Q4 72 36 89Q22 99 6 98Q-12 98 -24 90Z',TONGUE)+P('M-40 53Q5 64 52 51Q50 66 45 71Q5 80 -34 72Z',TEETH,'stroke-width="5"')+(tk==='gap'?flat('M0 61H13V75H0Z',DARK):tk==='gold'?P('M16 61L31 59L30 74L17 76Z','#ffc541','stroke-width="4"'):'')}
  else if(m==='happy'){const d='M-34 58Q6 92 48 54';g=lip?flat('M-20 65Q-6 63 5 67Q18 61 38 61Q30 87 9 88Q-12 87 -20 65Z',lip)+line('M-26 62Q8 84 44 57',null,7)+line('M-31 65Q-31 59 -25 58M41 52Q48 53 49 60',null,5.5):line(d,null,8)+line('M-42 60Q-38 52 -30 54M44 49Q53 50 55 58',null,6);g+=(tk==='gap'?P('M-8 71L6 73V86L-7 83Z',TEETH,'stroke-width="5"'):tk==='gold'?P('M16 70L29 65L30 76L18 80Z','#ffc541','stroke-width="5"'):'')}
  else if(m==='sleep')g=P('M4 74Q14 64 24 74Q26 88 14 88Q2 88 4 74Z',DARK,'stroke-width="6"');
  else if(m==='meh'){const d='M-20 73L38 66';g=(lip?flat('M-14 73Q8 68 32 67Q26 84 9 84Q-8 85 -14 73Z',lip):line('M-2 86L20 84',shade(L.skin,-.3),5))+line(d,null,8)+line('M40 56Q47 63 43 72',null,5)}
  else if(m==='sweat'){const d='M-40 60Q-28 50 -16 58T8 57T32 56Q52 50 51 68Q50 86 34 81T10 83T-14 83T-36 82Q-52 76 -40 60Z';
    g=wrap(d)+P(d,TEETH,rim)+line('M-42 70Q-28 64 -16 71T8 70T32 69L48 67M-26 57V82M-6 59V83M14 57V83M33 57V81',null,4.5)+(tk==='gold'?flat('M17 60H30V68H17Z','#ffc541'):tk==='gap'?flat('M-3 61H11V69H-3Z',DARK):'')}
  else{const d='M-40 66Q-26 46 6 50Q38 44 52 62Q62 88 50 102Q8 92 -36 104Q-52 88 -40 66Z';
    g=wrap(d)+P(d,DARK,rim)+flat('M-20 96Q4 74 34 94Q8 92 -20 96Z',TONGUE)+P('M-34 62Q-20 50 6 53Q34 48 47 61L42 73Q6 66 -29 75Z',TEETH,'stroke-width="5"')+(tk==='gap'?flat('M0 54H13V71H0Z',DARK):tk==='gold'?P('M16 54L31 55L29 69L17 68Z','#ffc541','stroke-width="4"'):'')}
  if(lip&&'lovesweatmad'.includes(m))g=at(.8,9,g,0,.88);
  return L.my?at(0,L.my,g):g;
}
function tint(L,m,f){
  const d=fpath(f);
  if(m==='love')return sides(s=>`<ellipse cx="${FX+s*60}" cy="42" rx="21" ry="13" fill="#ff5a78" stroke="none" opacity=".62"/>`);
  if(m==='happy')return sides(s=>`<ellipse cx="${FX+s*60}" cy="40" rx="15" ry="9" fill="#ff6d70" stroke="none" opacity=".34"/>`);
  if(m==='sweat')return flat(`M${-f.w} -10C${-f.w-6} -128 ${f.w+6} -128 ${f.w} -10L62 -38L44 -8L26 -40L4 -14L-16 -40L-38 -8L-58 -40Z`,'#5f7fe0','.4');
  if(m==='mad')return flat(d,'#ff1f1a','.56')+sides(s=>flat(`M${s*(f.w-4)} -12q${s*24} -10 ${s*20} 18q${s*-4} 20 ${s*-20} 16Z`,'#ff1f1a','.56'));
  return '';
}
function fx(L,m,c){
  const y=L.fy||0,k=c.side||0,only=(s,art)=>k&&k!==s?'':art; // pairs only sweat and steam on their outer side
  if(m==='love')return k?heart(k*112,-88,.95,'#ff4f6d',k*14):(L.loveFx||(()=>heart(-130,-62,1.15,'#ff4f6d',-14)+heart(134,-94,.85,'#ff4f6d',14)+spark(126,-34,.75)))();
  if(m==='sweat')return only(1,drop(84,-58+y,1.25)+drop(120,-104+y,.85,40))+only(-1,drop(-86,-34+y,1.05)+drop(-122,-84+y,.8,-40));
  if(m==='mad')return(k?at(k*-30,-66,steam(k,0),0,.95):L.madFx?L.madFx():steam(-1,-14)+steam(1,-14))+vein(56,-84+y*.6,1.15);
  return '';
}
const STACHE={
  walrus:{love:'M5 40Q-30 26 -62 52Q-44 62 -26 58Q-8 60 5 50Q18 60 36 58Q54 62 74 50Q42 26 5 40Z',mad:'M5 38Q-30 32 -70 72Q-46 72 -28 60Q-8 60 5 48Q18 60 38 60Q56 72 82 70Q42 32 5 38Z'}
};
function face(L,m){
  if(L.face)return L.face(m,()=>stock(L,m));
  return stock(L,m);
}
function stock(L,m){
  const eyes=()=>sides(s=>eye(L,m,s)),st=L.stache&&STACHE.walrus[m==='mad'||m==='sweat'?'mad':'love'];
  return (L.eyes?L.eyes(m,eyes):eyes())+sides(s=>brow(L,m,s))+mouth(L,m)+(st?P(st,L.beardc||L.hc)+line('M-34 50Q-20 42 -6 46M44 50Q30 42 18 46',shade(L.beardc||L.hc,.3),5):'');
}
const BEARD={
  full:(h,f)=>P(`M${3-f.w} 8Q${-f.w+12} 30 ${-f.w+20} 42Q-40 34 -20 46Q4 36 30 46Q48 34 ${f.w-16} 42Q${f.w-8} 26 ${f.w-3} 8Q${f.w+4} 76 ${f.j-24} 104Q30 134 4 132Q-34 134 ${24-f.j} 104Q${-f.w-4} 76 ${3-f.w} 8Z`,h),
  big:(h,f)=>P(`M${3-f.w} 8L${-f.w+20} 40Q-40 34 -20 46Q4 36 30 46Q48 34 ${f.w-16} 40L${f.w-3} 8Q${f.w+20} 60 ${f.w+2} 96L${f.w-4} 130L66 134L54 164L26 154L4 176L-18 156L-46 164L-58 134L-86 128L${-f.w+2} 96Q${-f.w-16} 60 ${3-f.w} 8Z`,h)+line('M-52 118L-44 138M-8 126V150M44 118L38 138',shade(h,.28),7),
  goatee:(h,f)=>P(`M-32 88Q4 78 40 86Q46 124 6 ${f.cy+24}Q-34 126 -32 88Z`,h),
  stubble:(h,f)=>flat(`M${3-f.w} 22Q-60 50 -34 44Q4 36 40 44Q60 50 ${f.w-3} 22Q${f.j} ${f.jy} ${f.c} ${f.cy}Q0 ${f.cy+9} ${-f.c} ${f.cy}Q${-f.j} ${f.jy} ${3-f.w} 22Z`,h,'.35')+line('M-58 62l-3 9M-44 84l-3 9M62 62l3 9M50 84l3 9M-18 100l-1 7M28 100l1 7',h,4)
};
const GLINT=line(`M${FX-XE-24} -12L${FX-XE-14} -23M${FX+XE-24} -12L${FX+XE-14} -23`,'#fff',5);
const GLASS={
  round:(c,L)=>sides(s=>`<circle cx="${FX+s*XE}" cy="0" r="37" fill="#dff6ff" fill-opacity=".1" stroke="${c}" stroke-width="8"/>`)+line(`M-6 -4Q5 -12 16 -4M-74 -4L${-L.F.w} -8M84 -4L${L.F.w} -8`,c,7)+GLINT,
  square:(c,L)=>sides(s=>`<rect x="${FX+s*XE-36}" y="-32" width="72" height="64" rx="14" fill="#dff6ff" fill-opacity=".1" stroke="${c}" stroke-width="9"/>`)+line(`M-3 -8H13M-74 -8H${-L.F.w}M84 -8H${L.F.w}`,c,7)+GLINT,
  cat:(c,L)=>sides(s=>at(FX+s*XE,0,P(`M${s*-32} -20Q${s*4} -34 ${s*46} -44Q${s*44} 32 ${s*4} 32Q${s*-32} 32 ${s*-32} -20Z`,'#dff6ff',`fill-opacity=".1" stroke="${c}" stroke-width="9"`)))+line('M-6 -14Q5 -20 16 -14',c,8)+GLINT
};
const EXTRA={
  freckles:L=>line('M-58 34h1M-44 42h1M-66 46h1M56 34h1M70 42h1M50 46h1',shade(L.skin,-.35),6),
  hoops:()=>sides(s=>`<circle cx="${s*96}" cy="48" r="17" fill="none" stroke-width="15"/><circle cx="${s*96}" cy="48" r="17" fill="none" stroke="#ffc541" stroke-width="7"/>`),
  studs:()=>sides(s=>dot(s*96,30,7,'#ffd54c',4)),
  drops:()=>sides(s=>line(`M${s*95} 28V44`)+P(`M${s*95} 40l11 17l-11 17l-11 -17Z`,'#67dcd3','stroke-width="5"')),
  plaster:()=>at(-54,50,P('M-24 -9H24V9H-24Z','#ffd9a8','stroke-width="5"')+line('M-7 -6V6M7 -6V6',null,3),-24),
  mole:()=>dot(-36,46,5,INK),
  aid:()=>P('M-92 -16Q-112 -12 -106 14L-98 18Q-100 0 -90 -6Z','#67dcd3','stroke-width="5"'),
  nosering:()=>`<circle cx="14" cy="45" r="8" fill="none" stroke="#ffc541" stroke-width="5"/>`
};

function wrinkles(L){
  const c=shade(L.skin,-.3);
  return L.age>1?line('M-58 40Q-48 52 -34 48M70 38Q60 52 46 48M-22 -76Q4 -82 32 -76M-52 58Q-58 68 -54 80M62 56Q70 66 66 78',c,5):'';
}
// ctx.moods: which faces to draw. ctx.wrap: put each one in its own toggled group.
function head(L,c){
  if(L.headArt)return c.part==='back'?'':`<g stroke-width="8">${L.headArt(fn=>c.moods.map(m=>c.wrap?`<g class="face f-${m}">${fn(m)}</g>`:fn(m)).join(''),L)}${c.moods.map(m=>{const a=fx(L,m,c);return a?(c.wrap?`<g class="face f-${m}">${a}</g>`:a):''}).join('')}</g>`;
  const f=L.F,s=L.skin,sh=shade(s,-.16),H=(HAIR[L.hair]||(()=>({})))(L.hc,L),hatted=L.hat&&HATS[L.hat];
  const each=fn=>c.moods.map(m=>{const a=fn(m);return a?(c.wrap?`<g class="face f-${m}">${a}</g>`:a):''}).join('');
  // Tall hair tucks under a hat, wide hair still shows at the sides.
  const tuck=hatted&&!['band'].includes(L.hat)&&!['bob','long','wavy','braids','locs','wrap','pixie','bowl'].includes(L.hair);
  const back=(H.b&&!tuck?H.b:'')+(L.headBack?L.headBack():''),hang=['braids','locs'].includes(L.hair);
  if(c.part==='back')return back&&!hang?`<g stroke-width="8">${back}</g>`:'';
  return `<g stroke-width="8">${c.part&&!hang?'':back}
${sides(k=>P(`M${k*(f.w-6)} -14q${k*28} -12 ${k*23} 20q${k*-4} 24 ${k*-24} 18Z`,s)+line(`M${k*(f.w+3)} -2q${k*8} 0 ${k*5} 12`,sh,5))}
${P(fpath(f),s)}
${flat(`M${f.w-3} -20L${f.w-5} 22Q${f.j-4} ${f.jy} ${f.c} ${f.cy-3}Q0 ${f.cy+4} ${-f.c} ${f.cy-3}Q${R(f.j*.5)} ${f.cy-10} ${f.w-20} 34Q${f.w-9} 0 ${f.w-20} -46Z`,sh)}
${L.bald||L.hair==='bald'&&!hatted?'':flat(`M${7-f.w} -24Q0 -56 ${f.w-6} -24L${f.w-10} -70H${10-f.w}Z`,shade(s,-.13))}
${each(m=>tint(L,m,f))}${wrinkles(L)}${L.beard?BEARD[L.beard](L.beardc||L.hc,f):''}${H.f?(tuck?`<g transform="translate(0 30) scale(1 .62)">${H.f}</g>`:H.f):''}${hatted?HATS[L.hat](L.hatc,L):''}
${(L.ex||[]).map(k=>EXTRA[k](L)).join('')}${L.headMid?L.headMid():''}${NOSE[L.nose||'sharp'](s)}
${each(m=>face(L,m))}${L.glass?GLASS[L.glass](L.glassc||INK,L):''}${L.headTop?L.headTop():''}
${each(m=>fx(L,m,c)+(L.fx?L.fx(m):''))}</g>`;
}

// ---------- bodies ----------
const torso=(w,b)=>`M-28 -18Q-58 2 ${8-w} 12L${-w} 32Q${-b} 130 ${-b} 320H${b}Q${b} 130 ${w} 32L${w-8} 12Q58 2 28 -18Z`;
// An arm that does something bends at an elbow. The upper arm hangs from the same shoulder as the resting sleeve and lies behind the shirt front;
// reach() puts the forearm and the hand on top. bends(): the far arm in every mood but happy, the near arm when it carries something.
const limb=(ax,ay,ra,bx,by,rb,cut)=>{const l=Math.hypot(bx-ax,by-ay)||1,nx=(ay-by)/l,ny=(bx-ax)/l,q=(x,y,r)=>`${R(x+nx*r)} ${R(y+ny*r)}`;
  return `M${q(ax,ay,ra)}L${q(bx,by,rb)}${cut?'L':`A${rb} ${rb} 0 0 0 `}${q(bx,by,-rb)}L${q(ax,ay,-ra)}A${ra} ${ra} 0 0 0 ${q(ax,ay,ra)}Z`};
const elbow=(L,k)=>k>0?[Math.min(L.w+38,162),Math.min(108,186-L.dy)]:[-L.w-24,Math.max(118,Math.min(186,L.prop[1]+58))];
const bends=(L,k)=>L._f&&(k>0||L.prop);
const swap=(L,k,rest,up)=>!bends(L,k)?rest:(L._f.up=1,k<0?up():`<g class="face f-happy">${rest}</g><g class="face f-love f-meh f-sweat f-mad">${up()}</g>`);
const quilt=(d,c)=>line(d,shade(c,-.35),6);
function sleeve(L,k,c,len=320){
  if(L._na)return ''; // the world rig draws its own moving arms
  if(len>200)c=L.sl||c;
  const w=L.w,a=k*(w-24),o=k*(w+20),i=k*(w-14),pf=L.top==='puffer';
  const up=()=>{const [ex,ey]=elbow(L,k),x=k*(w-7),y=32,s=k>0?shade(c,-.1):c;return len<200?P(limb(x,y,26,x+(ex-x)*.6,y+(ey-y)*.6,25,1),s):P(limb(x,y,26,ex,ey,22),s)};
  if(len<200)return swap(L,k,P(`M${a} 6Q${k*(w+12)} 6 ${o} 50L${k*(w+30)} ${len}L${k*(w-18)} ${len+12}L${i} 60Z`,c),up);
  return swap(L,k,P(`M${a} 6Q${k*(w+12)} 6 ${o} 56L${k*(w+31)} 170V320H${k*(w-14)}L${k*(w-13)} 120`,c)+(k>0?flat(`M${w+16} 60L${w+27} 170V320H${w+6}L${w+12} 170Z`,shade(c,-.22)):pf?'':line(`M${-w+6} 130L${-w-8} 146M${-w+4} 160L${-w-4} 166`,null,5))
    +(pf?quilt([60,110,160,210].map(y=>`M${k*(w-8)} ${y+28}L${k*(w+24)} ${y+20}`).join(''),c):''),up);
}
// Bare arm: a round shoulder that runs into the arm without a corner.
const bareArm=(L,k)=>{if(L._na)return '';const w=L.w,i=Math.min(w-10,L.b+2);
  return swap(L,k,P(`M${k*(w-26)} 9Q${k*(w+14)} 8 ${k*(w+20)} 54Q${k*(w+29)} 110 ${k*(w+25)} 176V320H${k*i}L${k*i} 110Z`,L.skin),()=>{const [ex,ey]=elbow(L,k);return P(limb(k*(w-6),31,24,ex,ey,18),k>0?shade(L.skin,-.07):L.skin)})};
const lapels=(c,y=150)=>sides(k=>P(`M${k*30} -16L${k*58} -2L${k*62} 46L${k*46} 56L${k*52} 70L${k*8} ${y}Q${k*10} 60 ${k*30} -16Z`,c,'stroke-width="6"'));
const panels=(L,c)=>sides(k=>P(`M${k*28} -18Q${k*58} 2 ${k*(L.w-8)} 12L${k*L.w} 32Q${k*L.b} 130 ${k*L.b} 320H${k*(L.gap||30)}Q${k*24} 120 ${k*(L.gap||30)*.9} 40Z`,c));
const stripes=(L,c,y0=70,n=5)=>line(Array.from({length:n},(_,i)=>`M${10-L.b} ${y0+i*36}Q0 ${y0+14+i*36} ${L.b-10} ${y0+i*36}`).join(''),c,12);
const PRINT={
  bolt:c=>P('M-8 62L38 56L6 98H34L-32 158L-14 114H-38Z',c,'stroke-width="6"'),
  star:c=>P('M0 58L14 92L50 94L22 116L32 152L0 132L-32 152L-22 116L-50 94L-14 92Z',c,'stroke-width="6"'),
  smile:c=>dot(0,106,42,c,6)+dot(-14,96,5,INK)+dot(14,96,5,INK)+line('M-20 112Q0 134 20 112',null,6),
  heart:c=>P('M0 154Q-64 112 -44 78Q-22 54 0 86Q22 54 46 78Q64 112 0 154Z',c,'stroke-width="6"'),
  block:c=>P('M-44 74H44V128H-44Z',c,'stroke-width="6"')+line('M-28 92H28M-28 110H10',null,7),
  wave:c=>line('M-50 90Q-34 66 -16 90T18 90T52 90M-50 120Q-34 96 -16 120T18 120T52 120',c,10),
  none:()=>''
};
const crew=c=>P('M-36 -16Q0 52 36 -16L28 -20Q0 26 -28 -20Z',c,'stroke-width="6"');
const collar=c=>sides(k=>P(`M${k*2} 26L${k*30} -22L${k*48} -6L${k*32} 48Z`,c,'stroke-width="6"'));
// N is the neck: it sits on the shirt but under collars, hoods and lapels.
const TOPS={
  tee:(L,N)=>sides(k=>bareArm(L,k)+sleeve(L,k,L.c,L.age?96:58))+tors(L,L.c)+(L.stripe?stripes(L,L.stripe,64):'')+N+crew(L.c2||shade(L.c,.2))+PRINT[L.print||'none'](L.pc||'#ffc541'),
  tank:(L,N)=>P(torso(L.w,L.b),L.skin)+sides(k=>bareArm(L,k))+flat(torso(L.w,L.b),L.skin)+N+P(`M-54 -4Q-46 60 ${-L.w+4} 84Q${-L.b} 150 ${-L.b} 320H${L.b}Q${L.b} 150 ${L.w-4} 84Q46 60 54 -4L34 -12Q0 74 -34 -12Z`,L.c)+at(0,24,PRINT[L.print||'none'](L.pc||'#ffc541')),
  hoodie:(L,N)=>sides(k=>sleeve(L,k,L.c))+tors(L,L.c)+N+P('M-62 0Q-40 58 0 60Q42 58 62 0Q50 -34 28 -24Q0 40 -28 -24Q-50 -34 -62 0Z',shade(L.c,.14))+line('M-22 48V96M22 48V86',L.c2||'#fff1d6',7)+P(`M${-L.b+34} 230L${-L.b+54} 168H${L.b-54}L${L.b-34} 230`,shade(L.c,-.14))+(L.print?at(0,14,PRINT[L.print](L.pc||'#ffc541'),0,.8):''),
  turtle:(L,N)=>sides(k=>sleeve(L,k,L.c))+tors(L,L.c)+N+P('M-34 -40Q0 -26 34 -40L40 2Q0 24 -40 2Z',shade(L.c,.14))+(L.stripe?stripes(L,L.stripe,70):''),
  shirt:(L,N)=>sides(k=>L.short?bareArm(L,k)+sleeve(L,k,L.c,104):sleeve(L,k,L.c))+tors(L,L.c)+(L.stripe?stripes(L,L.stripe,74):'')+line('M0 34V320')+dot(12,84,5,'#fff1d6',3)+dot(12,136,5,'#fff1d6',3)+dot(12,188,5,'#fff1d6',3)+N+collar(shade(L.c,.3)),
  jacket:(L,N)=>under(L,N)+sides(k=>sleeve(L,k,L.sl||L.c))+panels(L,L.c)+sides(k=>P(`M${k*28} -20L${k*54} -8L${k*46} 40L${k*24} 60Z`,L.c2||shade(L.c,.22),'stroke-width="6"'))+line(`M${L.b-26} 190L${L.b-44} 214M${26-L.b} 190L${44-L.b} 214`,null,6),
  coat:(L,N)=>under(L,N)+sides(k=>sleeve(L,k,L.c))+panels(L,L.c)+lapels(shade(L.c,.16),170)+dot(-46,200,8,L.c2||'#ffc541',5)+dot(-46,246,8,L.c2||'#ffc541',5),
  suit:(L,N)=>P(torso(L.w,L.b),'#fff5e2')+N+(L.tie?P('M-12 14H12L8 30L20 130L0 156L-20 130L-8 30Z',L.tie,'stroke-width="6"'):'')+collar('#fff5e2')+sides(k=>sleeve(L,k,L.c))+panels(L,L.c)+lapels(shade(L.c,.16),168),
  cardi:(L,N)=>under(L,N)+sides(k=>sleeve(L,k,L.c))+panels(L,L.c)+sides(k=>line(`M${k*30} -14Q${k*30} 60 ${k*24} 110V320`,INK,24)+line(`M${k*30} -14Q${k*30} 60 ${k*24} 110V320`,L.c2||shade(L.c,.3),12))+dot(24,140,7,'#ffc541',4)+dot(24,190,7,'#ffc541',4),
  puffer:(L,N)=>under(L,N)+sides(k=>sleeve(L,k,L.c))+panels(L,L.c)+line(sq(L,60)+sq(L,110)+sq(L,160)+sq(L,210),shade(L.c,-.35),6)+P('M-30 -26Q-68 -22 -64 22Q-46 40 -22 34ZM30 -26Q68 -22 64 22Q46 40 22 34Z',shade(L.c,.2)),
  vest:(L,N)=>sides(k=>bareArm(L,k)+sleeve(L,k,L.uc||'#fff1d6',92))+under(L,N)+panels(L,L.c)+lapels(shade(L.c,.2),110),
  overalls:(L,N)=>sides(k=>bareArm(L,k)+sleeve(L,k,L.uc,96))+tors(L,L.uc)+N+crew(shade(L.uc,.2))+(L.stripe?stripes(L,L.stripe,64,2):'')+sides(k=>P(`M${k*36} 4L${k*62} 2L${k*52} 96H${k*30}Z`,L.c))+P(`M-56 84H56L62 160Q${L.b} 170 ${L.b} 210V320H${-L.b}V210Q${-L.b} 170 -62 160Z`,L.c)+P('M-30 118H30V152Q0 164 -30 152Z',shade(L.c,.16),'stroke-width="5"')+dot(-44,98,8,'#ffc541',5)+dot(44,98,8,'#ffc541',5)
};
const sq=(L,y)=>`M${12-L.b} ${y}Q${-L.b*.6|0} ${y+14} -34 ${y}M34 ${y}Q${L.b*.6|0} ${y+14} ${L.b-12} ${y}`;
const tors=(L,c)=>P(torso(L.w,L.b),c)+flat(`M${L.w-6} 34Q${L.b-4} 130 ${L.b-4} 320H${L.b-40}Q${L.b-20} 150 ${L.w-34} 60Z`,shade(c,-.2));
const under=(L,N)=>P(torso(L.w,L.b),L.uc||'#fff1d6')+(L.ustripe?line('M-34 60H34M-34 90H34M-34 120H34M-34 150H34M-34 180H34',L.ustripe,10):'')+N+crew(shade(L.uc||'#fff1d6',-.12))+(L.uprint?at(0,0,PRINT[L.uprint](L.pc||'#ffc541'),0,.62):'');

const longSleeve=L=>!['tee','tank','vest','overalls'].includes(L.top)&&!L.short;
const slc=L=>longSleeve(L)?(L.sl||L.c):L.skin;
const fist0=(s,x='')=>P('M-23 -8Q-24 -29 -4 -29Q24 -32 26 -8L23 16Q2 27 -20 18Z',s)+line('M-8 -27Q-4 -14 -9 -4M5 -28Q9 -16 4 -4M17 -25Q20 -14 15 -4M-22 2Q-4 -4 6 6Q10 14 0 18',null,5)+x;
// Forearm from the elbow to a hand at x,y. The far hand turns with the arm unless r says otherwise, the near hand holds its thing upright.
function reach(L,k,x,y,hand,r){
  const [ex,ey]=elbow(L,k),c=slc(L),ln=longSleeve(L),l=Math.hypot(ex-x,ey-y)||1,ux=(ex-x)/l,uy=(ey-y)/l,wx=x+ux*20,wy=y+uy*20,ra=ln?22:18,rb=ln?18:14,sd=k>0?-1:1;
  const up=L._f&&!L._f.up?P(limb(k*(L.w-6),32,25,ex,ey,ra),c):'';
  return up+P(limb(ex,ey,ra,wx,wy,rb),c)+line(`M${R(ex+uy*sd*(8.5-ra))} ${R(ey-ux*sd*(8.5-ra))}L${R(wx+uy*sd*(8-rb))} ${R(wy-ux*sd*(8-rb))}`,shade(c,-.16),9)
    +(ln&&L.top!=='fur'?line(`M${R(wx+ux*15-uy*(rb-1))} ${R(wy+uy*15+ux*(rb-1))}L${R(wx+ux*15+uy*(rb-1))} ${R(wy+uy*15-ux*(rb-1))}`,shade(c,-.34),5):'')+at(x,y,hand,r??(k<0?0:R(Math.atan2(uy,ux)*57.3-90)));
}
const fist=s=>fist0(s);
function gesture(L,m){
  const fist=L.hand||fist0,s=L.skin,hy=(L.hy||0),w=L.w;
  if(m==='love')return reach(L,1,Math.min(98,w+8),-48+hy,fist(s));
  if(m==='meh')return reach(L,1,10,Math.min(152,196-L.dy),fist(s),-92); // an arm folded across the front
  if(m==='sweat')return reach(L,1,34,20,fist(s),-24);
  if(m==='mad')return reach(L,1,Math.min(w+48,150),-34,at(0,0,fist(shade(s,-.02)),0,1.15)+line('M-38 -40L-52 -54M0 -48V-66M36 -40L48 -54',null,7),6);
  return '';
}
function prep(k){const L=typeof k==='string'?LOOKS[k]:k;return{w:86,b:80,hs:.88,age:1,dy:0,...L,F:FACE[L.shape||'oval']}}
function figure(L,c){
  if(c.gest)L={...L,_f:{}};
  const s=L.skin,neck=P('M-26 -66V-14Q0 34 26 -14V-66Z',s)+flat('M-22 -62H22V-22Q4 -14 -22 -40Z',shade(s,-.26));
  // Pivots are written in each group's own space: neck for the head, shoulder for the arms.
  const armG=(k,a)=>`<g class="p-arm" style="transform-origin:${k*(L.w-6)}px 32px">${a}</g>`;
  const group=(m,a)=>a?`<g class="face f-${m}">${a}</g>`:'';
  const headG=part=>{const a=head(L,{...c,part});return a&&`<g transform="translate(200 ${174+(L.hy||0)})${L.tilt?` rotate(${L.tilt})`:''} scale(${L.hs})"><g class="p-head" style="transform-origin:0 100px">${a}</g></g>`};
  return `<g transform="translate(${L.dx||0} ${L.dy})">${headG('back')}<g transform="translate(200 292)"><g class="p-body" style="transform-origin:0 230px">${L.bodyBack?L.bodyBack():''}${L.torso?L.torso(L,neck):TOPS[L.top||'tee'](L,neck)}${L.bodyTop?L.bodyTop():''}</g>`
    +(L.prop&&c.gest?armG(-1,reach(L,-1,L.prop[0],L.prop[1],L.prop[2](L))+(L.pet?MOODS.map(m=>group(m,L.pet(m))).join(''):'')):'')
    +`</g>${headG('front')}<g transform="translate(200 292)">${L.over?`<g class="p-body" style="transform-origin:0 230px">${L.over()}</g>`:''}${c.gest?armG(1,MOODS.map(m=>group(m,gesture(L,m))).join('')):''}</g></g>`;
}

// Spaces before a minus sign are optional in path data, and there are a lot of them.
const tight=s=>s.replace(/ d="[^"]+/g,d=>' '+d.slice(1).replace(/ -/g,'-')).replace(/>\s*\n\s*</g,'><');
function personSVG(look,o={}){
  const L=prep(look),c={moods:MOODS,wrap:true,gest:true};
  const art=L.duo?L.duo(c):figure(L,c);
  return tight(`<svg viewBox="0 0 400 520" class="person${o.cls?' '+o.cls:''}" data-mood="${o.mood||'happy'}" aria-hidden="true"><g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`);
}
const TALL=['bun','updo','mohawk','afro','flattop'];
function personHead(look,o={}){
  const L=prep(look),c={moods:[o.mood||'happy'],wrap:false},tall=L.tall||TALL.includes(L.hair)&&(!L.hat||L.hat==='band');
  const one=(l,x,y,s)=>at(x,y,head(prep(l),c),l.tilt||0,s),big=typeof L.tall==='number'&&L.tall<1?L.tall:0;
  return tight(`<svg viewBox="0 0 200 200" class="phead${o.cls?' '+o.cls:''}" aria-hidden="true"><g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">${L.duoHead?L.duoHead(one):one(L,100,big?140:tall?126:112,big||(tall?.54:.6))}</g></svg>`);
}
// Loose parts for the full-body rig in hero.js. Head space and body space are explained at the top of this file.
const NOLONG=['tee','tank','vest','overalls'];
const personArt={
  prep,
  head:(look,mood,part)=>tight(`<g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">${head(prep(look),{moods:[mood],wrap:false,part})}</g>`),
  // body: {back, art, over} without arms; art gets clipped to the torso by the rig.
  body(look){
    const L=prep(look);L._na=1;const s=L.skin,neck=P('M-26 -66V-14Q0 34 26 -14V-66Z',s)+flat('M-22 -62H22V-22Q4 -14 -22 -40Z',shade(s,-.26));
    return{back:L.rigBack?L.rigBack():L.bodyBack?L.bodyBack():'',art:(L.torso?L.torso(L,neck):TOPS[L.top||'tee'](L,neck))+(L.bodyTop?L.bodyTop():''),over:L.over?L.over():''};
  },
  sleeve:L=>L.rig?.fur?{len:'l',col:L.rig.fur}:({len:L.arm||(L.top==='tank'?'n':NOLONG.includes(L.top)||L.short?'s':'l'),col:L.sl||(['vest','overalls'].includes(L.top)?L.uc||'#fff1d6':L.c)||L.skin,stripe:L.stripe&&['turtle','shirt'].includes(L.top)?L.stripe:null})
};
// ---------- the regulars ----------
// Small hair parts: a neat coiled bun (c hair, d strand, l shine) and a ribbon bow.
const coil=(x,y,c,d,l,s=1)=>at(x,y,P('M-50 12Q-60 -44 -4 -50Q58 -50 58 2Q54 44 2 44Q-44 42 -50 12Z',c)+line('M-26 12Q-34 -24 2 -28Q38 -28 36 2Q30 24 8 20Q-10 12 0 -4Q10 -12 18 -4',d,6)+line('M-34 -12Q-28 -30 -10 -36',l,7),0,s);
const bow=(x,y,c,r=0,s=1)=>at(x,y,P('M0 0Q-14 -26 -38 -20Q-44 0 -36 18Q-14 22 0 0ZM0 0Q14 -26 38 -20Q44 0 36 18Q14 22 0 0Z',c,'stroke-width="8"')+dot(0,0,10,shade(c,-.18),7),r,s);
const puffCloud=c=>P('M-14 124Q-23 122 -21 113Q-18 105 -10 107Q-7 96 4 98Q13 100 13 108Q22 107 22 115Q21 124 13 124Z',c,'stroke-width="5"');
const KLOUD2={w:78,b:76,hs:.74,shape:'square',skin:'#f3c79f',hair:'none',hc:'#4f2f2a',top:'puffer',c:'#67dcd3',uc:'#fff1d6',hat:'bucket',hatc:'#7a5bd0',dx:88,dy:4,tilt:-8,ex:['freckles'],tooth:'gold',
  headMid:()=>sides(k=>P(bumps(k*86,-2,19,28,k<0?70:-110,k<0?290:110,4)+'Z','#4f2f2a'))+P('M-10 96Q4 102 20 95Q22 112 6 116Q-10 112 -10 96Z','#4f2f2a','stroke-width="6"'),bodyTop:()=>puffCloud('#7a5bd0')};
// Mr Grub's head: narrow on top, heavy cheeks below.
FACE.pear={w:86,j:122,jy:88,c:46,cy:110};
const dog=()=>P('M-34 20Q-40 80 -20 96H36Q50 60 36 16Z','#fff1d6')+at(-6,0,P(bumps(0,0,40,34,0,360,9)+'Z','#fff1d6')+line('M-22 34Q0 46 24 34','#f95348',9));
function dogFace(m){
  const up=m==='love'||m==='happy',e=x=>m==='love'?dot(x,-4,8,INK)+dot(x-2,-7,3,'#fff'):m==='happy'?dot(x,-4,6,INK):m==='meh'?line(`M${x-7} -5H${x+7}`,null,6):m==='sweat'?dot(x,-4,9,'#fff',4)+dot(x,-4,2.5,INK):line(x<0?'M-22 -12L-7 -4':'M22 -12L7 -4',null,7);
  return (m==='mad'?dot(0,0,34,'#ff8a72'):'')+sides(s=>P(up?`M${s*22} -26L${s*46} -50L${s*42} -6Z`:`M${s*22} -26L${s*60} -14L${s*40} 10Z`,'#a8693f'))+e(-15)+e(15)+P('M-7 8H7L0 16Z',INK,'stroke-width="4"')
    +(m==='mad'?P('M-16 20H16L12 34H-12Z','#5b1c34','stroke-width="5"')+flat('M-12 20L-7 29L-2 20ZM3 20L8 29L13 20Z','#fff'):m==='sweat'?line('M-14 24L-7 20L0 24L7 20L14 24',null,5)+drop(46,-26,.6):up?line('M-14 17Q-7 26 0 17Q7 26 14 17',null,5)+(m==='love'?P('M-7 24H7Q8 38 0 38Q-8 38 -7 24Z','#ff7384','stroke-width="5"'):''):line('M-10 24H12',null,5));
}
const LOOKS={
  nana:{name:'Nana',age:2,tall:1,dy:52,hs:.9,w:72,b:78,shape:'round',skin:'#f6c9a8',hair:'none',hc:'#d9dbe6',bc:'#c3c5d4',bw:7,nose:'round',es:1.18,sp:1.06,top:'cardi',c:'#9a6fd0',c2:'#ffd9ec',uc:'#fff1d6',
    ex:['studs'],lip:'#e8607a',
    headBack:()=>coil(4,-140,'#d9dbe6','#a9adc4','#f7f8fc'),
    headMid:()=>P('M-90 16Q-112 -40 -92 -80Q-60 -126 4 -122Q66 -126 96 -80Q114 -40 92 16L84 -6Q86 -42 54 -60Q26 -60 4 -82Q-18 -60 -48 -60Q-82 -42 -80 -4Z','#d9dbe6')+line('M-10 -84Q-44 -92 -74 -60M20 -84Q54 -92 82 -60','#a9adc4',6)+line('M-70 -84Q-54 -104 -30 -108','#f7f8fc',8)+bow(4,-112,'#67dcd3',0,.82),
    headTop:()=>sides(s=>`<circle cx="${5+s*46}" cy="2" r="45" fill="#dff6ff" fill-opacity=".1" stroke="${INK}" stroke-width="18"/><circle cx="${5+s*46}" cy="2" r="45" fill="none" stroke="#f95348" stroke-width="8"/>`)+line('M-74 -18L-60 -30M18 -18L32 -30','#fff',6),
    prop:[-52,112,()=>line('M-30 -86L14 -2',INK,14)+line('M-30 -86L14 -2','#f95348',6)+dot(-32,-90,9,'#ffc541',5)+P(bumps(0,-26,34,32,0,360,9)+'Z','#67dcd3')+line('M-24 -40Q0 -20 24 -38M-30 -22Q0 0 28 -16M-8 -56Q-20 -30 -4 4','#2c8f92',5)+line('M30 -10Q64 10 40 50T70 110',INK,14)+line('M30 -10Q64 10 40 50T70 110','#67dcd3',6)]},
  toby:{name:'Toby',age:0,dy:112,hs:.93,w:56,b:54,shape:'kid',skin:'#9a6242',hair:'curls',hc:'#33202b',nose:'button',es:1.12,sp:1.04,top:'tee',c:'#ffc541',c2:'#f95348',stripe:'#f98a3c',tooth:'gap',ex:['plaster'],fy:26,
    headMid:()=>P('M-112 -34Q-122 -150 0 -158Q124 -150 114 -34Q0 -62 -112 -34Z','#f95348')+P('M-20 -156Q-28 -100 -24 -50L30 -50Q34 -100 24 -156Z','#fff1d6')+line('M-84 -78Q-78 -118 -48 -134','#ff9a8a',9)+P('M62 -112L74 -92L96 -90L80 -74L84 -54L64 -64L46 -52L50 -74L34 -88L56 -92Z','#ffc541','stroke-width="5"')+P('M-114 -46Q0 -76 116 -46L114 -22Q0 -52 -112 -22Z','#c93640'),
    headTop:()=>line('M-91 -14Q-86 66 -26 101M96 -14Q92 66 36 101',INK,15)+line('M-91 -14Q-86 66 -26 101M96 -14Q92 66 36 101','#67dcd3',7)+P('M-14 94H24V112H-14Z','#ffc541','stroke-width="6"'),
    fx:m=>m==='mad'?at(-60,40,P('M-6 -18Q12 10 2 34Q-14 34 -16 14Z','#7be0ff','stroke-width="5"')):'',
    bodyBack:()=>at(-104,120,P('M-28 -134Q-28 -166 0 -166Q28 -166 28 -134V180H-28Z','#67dcd3')+P('M-8 -60L18 -66L2 -24H20L-14 30L-4 -8H-20Z','#ffc541','stroke-width="6"')+dot(-34,-96,15,'#fff1d6',6)+dot(34,-96,15,'#fff1d6',6)+line('M-12 -138Q-10 -150 2 -151','#c9f7f2',6),-10)},
  mika:{name:'Mika',w:74,b:64,shape:'heart',skin:'#ffd3b4',hair:'none',hc:'#ff6fae',bc:'#d9408a',bw:7,nose:'button',lash:1,liner:1,lip:'#d6336c',top:'jacket',c:'#2f7f8f',c2:'#ffc541',uc:'#2b1b33',uprint:'heart',pc:'#ff6fae',
    headBack:()=>P('M-92 -60Q-128 10 -114 60Q-100 92 -56 82Q4 72 64 82Q104 92 120 60Q132 10 94 -60Z','#c9417f'),
    headMid:()=>P('M-80 42Q-74 72 -92 86Q-124 92 -120 48Q-120 0 -110 -50Q-96 -130 4 -134Q102 -130 116 -50Q126 0 126 48Q130 92 98 86Q80 72 86 42L84 -26Q70 -44 50 -38Q34 -34 22 -46Q8 -32 -12 -40Q-30 -32 -46 -42Q-66 -42 -78 -24Z','#ff6fae')+line('M-84 -62Q-72 -100 -30 -112M-104 10Q-107 34 -105 54','#ffa9d0',8)+line('M108 6Q112 32 110 56','#d9508f',7),
    headTop:()=>sides(s=>`<circle cx="${3+s*101}" cy="80" r="22" fill="none" stroke-width="18"/><circle cx="${3+s*101}" cy="80" r="22" fill="none" stroke="#ffc541" stroke-width="8"/>`)+at(10,-12,P('M46 -74L60 -92L70 -76L88 -82L82 -62L96 -50L78 -46L74 -28L60 -42L42 -36L50 -54L34 -64Z','#ffe27a','stroke-width="5"')),
    prop:[-58,74,L=>P('M-28 -78H28V20H-28Z','#fff1d6')+P('M-20 -70H2V-46H-20Z',INK,'stroke-width="4"')+heart(6,-16,.6)+at(0,14,fist(L.skin))]},
  zed:{name:'Zed',dy:-6,w:88,b:80,tall:1,shape:'long',skin:'#7a4a34',hair:'none',hc:'#2c2430',nose:'broad',top:'coat',c:'#3f6b63',c2:'#ffc541',uc:'#f3dcb4',beard:'goatee',fy:-6,calm:1,
    headMid:()=>P('M-84 6Q-94 -28 -90 -62Q-100 -106 -92 -128Q-84 -146 -62 -142'+bumps(2,-138,66,10,184,356,7).slice(bumps(2,-138,66,10,184,356,7).indexOf('A'))+'Q90 -146 96 -128Q104 -106 94 -62Q98 -28 88 6L81 -14L78 -46Q62 -60 40 -56H-34Q-58 -60 -74 -46L-77 -14Z','#2c2430')+flat('M-86 -46Q-92 -20 -84 -4L-80 -14L-77 -42ZM90 -46Q96 -20 88 -4L84 -14L81 -42Z','#6a4a44')+line('M-70 -118Q-40 -126 -8 -125M18 -126L38 -124','#6f5f78',8)+line('M-62 -84q7 -9 14 0M-26 -98q7 -9 14 0M10 -84q7 -9 14 0M46 -98q7 -9 14 0','#594a62',5),
    eyes:(m,eyes)=>{
      const y={meh:16,sweat:34,mad:36}[m]||0,hi=m==='love'?sides(s=>at(5+s*42,0,P('M0 20Q-26 2 -17 -13Q-8 -22 0 -9Q8 -22 18 -13Q26 2 0 20Z','#ff5f7e','stroke="none"'))):sides(s=>line(`M${5+s*42-16} ${y-2}L${5+s*42-2} ${y-16}M${5+s*42-6} ${y+8}L${5+s*42+12} ${y-10}`,'#a994c9',5));
      return (y?eyes():'')+at(0,0,sides(s=>`<circle cx="${5+s*42}" cy="${y}" r="35" fill="#2c1c3b" stroke-width="13"/><circle cx="${5+s*42}" cy="${y}" r="35" fill="none" stroke="#ffc541" stroke-width="5"/>`)+line(`M-6 ${y-4}Q5 ${y-12} 16 ${y-4}`,'#ffc541',6)+hi)}},
  rex:{name:'Rex',w:84,b:76,shape:'heart',skin:'#e6ac7c',hair:'none',hc:'#3a2436',nose:'hook',tooth:'gold',bw:12,ex:['studs'],top:'jacket',c:'#c8353f',c2:'#fff1d6',uc:'#2b1b33',sl:'#c8353f',
    headMid:()=>P('M-88 6Q-102 -30 -90 -64L-64 -80L-74 -40L-80 4ZM92 6Q104 -30 92 -64L72 -70L80 -40L82 4Z','#2a1828','stroke-width="7"')+P('M-88 -56Q-104 -104 -62 -118Q-46 -156 20 -154Q92 -152 106 -102Q114 -68 94 -50Q82 -66 54 -66Q14 -56 -12 -70Q-24 -78 -30 -90Q-44 -66 -88 -56Z','#3a2436')+line('M-58 -100Q-20 -134 48 -128M-34 -92Q14 -104 78 -88','#8a5f80',7),
    eyes:(m,eyes)=>m!=='love'?eyes():sides(s=>at(5+s*42,0,`<ellipse rx="29" ry="31" fill="#fffaf0"/>`+line('M13 -13Q0 -22 -10 -14Q-18 -2 0 0Q18 3 11 15Q0 23 -13 14M0 -25V26','#1f9d55',8))),
    loveFx:()=>spark(66,96,.95,'#fff6c8')+at(-128,-66,P('M-30 -17H30V17H-30Z','#5fd08a')+dot(0,0,9,'#fff1d6',5),-18)+at(134,-84,P('M-30 -17H30V17H-30Z','#5fd08a')+dot(0,0,9,'#fff1d6',5),16),
    bodyTop:()=>line('M-26 34Q0 104 30 34',INK,13)+line('M-26 34Q0 104 30 34','#ffc541',6)+P('M-10 78H14L18 104H-14Z','#ffc541','stroke-width="6"'),
    bodyBack:()=>line('M-164 142Q-160 78 -134 78Q-110 78 -108 142',INK,15)+line('M-164 142Q-160 78 -134 78Q-110 78 -108 142','#ffc541',6)+P('M-178 140L-166 112L-146 130L-130 106L-112 130L-88 114V146H-178Z','#67dcd3','stroke-width="6"')+P('M-184 138H-80V320H-184Z','#6a4a8f')+text(-146,204,46,'R','#ffc541')},
  coach:{name:'Coach',w:112,b:118,hs:.92,shape:'square',skin:'#c07f58',hair:'none',hc:'#5a2d2a',nose:'broad',bw:14,top:'shirt',short:1,c:'#2f8f7a',lash:1,
    headBack:()=>P('M54 -104Q74 -160 124 -146Q172 -126 160 -60Q152 -14 168 22Q130 30 112 -6Q100 -34 104 -64Q88 -82 58 -80Z','#5a2d2a')+line('M100 -126Q142 -112 134 -56Q130 -22 140 2','#8f5a4c',8)+P('M50 -118Q70 -128 82 -112L78 -76Q62 -70 48 -82Z','#ffc541','stroke-width="7"'),
    headMid:()=>P('M-86 14Q-108 -44 -86 -88Q-48 -130 14 -126Q76 -124 94 -82Q108 -42 88 14L82 -14L80 -48H-76L-78 -12Z','#5a2d2a')+line('M-62 -90Q-32 -112 8 -112M44 -110Q64 -102 74 -84','#8f5a4c',8)+P('M-96 -62Q0 -94 98 -62L98 -32Q0 -62 -96 -32Z','#f95348')+line('M-92 -47Q0 -78 94 -47','#fff1d6',6),
    bodyTop:()=>line('M-40 -4Q-20 70 0 96Q22 70 42 -4','#fff1d6',6)+at(4,104,P('M-26 -12H20Q34 -14 34 4Q32 24 10 24Q-8 22 -8 6H-26Z','#ffc541','stroke-width="6"')+dot(14,6,7,INK)),
    madFx:()=>steam(-1,-14)+steam(1,-14),
    prop:[-74,104,L=>at(-6,-20,P('M-40 -60H40V46H-40Z','#b9713d')+P('M-30 -46H30V38H-30Z','#fff8e6','stroke-width="5"')+P('M-14 -70H14V-52H-14Z','#a6a0b0','stroke-width="5"')+line('M-20 -28L-4 -10M-4 -28L-20 -10M4 -18H22M-18 14H20','#c8353f',5),-6)+at(2,18,fist(L.skin))]},
  prof:{name:'Prof',age:2,w:78,b:76,shape:'long',skin:'#eebd97',hc:'#f4f1ea',bc:'#f4f1ea',bw:11,nose:'hook',es:1.05,top:'suit',c:'#a8693f',tie:null,
    headBack:()=>P('M-50 -90Q-92 -138 -132 -112Q-112 -106 -110 -92Q-158 -92 -164 -48Q-142 -62 -128 -48Q-160 -22 -138 18Q-128 -2 -112 0Q-118 34 -84 46Q-86 28 -66 22ZM54 -90Q98 -138 138 -110Q118 -104 116 -92Q164 -90 168 -46Q148 -60 134 -46Q166 -20 142 20Q132 0 116 2Q122 36 88 48Q90 30 70 22Z','#f4f1ea')+line('M-78 -92Q-102 -92 -116 -76M-88 -50Q-112 -46 -120 -28M-84 -8Q-96 0 -98 14M84 -92Q108 -92 122 -76M94 -50Q118 -46 126 -28M90 -8Q102 0 102 14','#c9c4d2',6),
    headMid:()=>P('M-82 4Q-104 -18 -94 -48Q-108 -76 -84 -96Q-80 -132 -42 -130Q-34 -132 -28 -122Q-12 -160 34 -148Q24 -136 30 -126Q66 -140 84 -104Q112 -88 98 -50Q108 -18 86 4Q90 -34 60 -56Q36 -50 22 -72Q-6 -52 -46 -60Q-78 -40 -82 4Z','#f4f1ea')+line('M-66 -78Q-52 -104 -28 -104M-8 -92Q-4 -120 14 -126M44 -78Q60 -94 56 -108M-84 -46Q-80 -58 -70 -62M88 -48Q86 -58 78 -64','#c9c4d2',6),
    loveFx:()=>at(134,-104,P('M-12 24Q-34 4 -24 -18Q0 -42 26 -16Q34 6 14 24Z','#ffe27a')+P('M-10 26H12V40H-10Z','#a6a0b0','stroke-width="6"')+line('M-46 -12L-60 -16M0 -50V-64M46 -14L60 -20',null,7))+spark(-138,-104,.8),
    bodyTop:()=>P('M0 22L-44 2V50ZM0 22L44 2V50Z','#67dcd3')+P('M-11 12H11V36H-11Z','#2c8f92','stroke-width="6"')+line('M-30 18V34M30 18V34','#f95348',6)+at(-49,136,P('M-15 6V-18Q-9 -26 -3 -18V6Z','#ffc541','stroke-width="5"')+P('M3 6V-24Q9 -32 15 -24V6Z','#2c8f92','stroke-width="5"')+P('M-20 0H20V30Q0 38 -20 30Z','#bd8258','stroke-width="6"'))},
  dj:{name:'DJ',w:82,b:72,shape:'oval',skin:'#a86b45',hair:'none',hc:'#6a3fc4',bc:'#4b2a92',nose:'broad',liner:1,ex:['nosering'],top:'puffer',c:'#c6f13c',uc:'#ff4fa0',fy:-10,
    headMid:()=>P(bumps(2,-50,102,98,164,376,10)+'L82 -20Q40 -50 2 -48Q-40 -50 -80 -18Z','#5631a8')+line('M-62 -100q4 -16 18 -16M-16 -108q4 -16 20 -14M32 -104q6 -14 20 -8','#8a64dc',7)+P(bumps(2,-64,90,28,0,360,12)+'Z','#7a4bdb')+line([[-60,-60],[-24,-54],[14,-56],[52,-62]].map(a=>`M${a[0]-10} ${a[1]+6}q-4 -20 12 -20q14 2 10 14q-6 8 -12 2`).join(''),'#4f2c9e',5)+line('M-76 -72q4 -10 14 -10M-38 -84q8 -8 18 -4M4 -88q8 -6 18 -2M46 -84q10 -4 18 4','#b79bf5',6),
    headTop:()=>line('M-104 0Q-116 -152 4 -154Q124 -152 108 0',INK,28)+line('M-104 0Q-116 -152 4 -154Q124 -152 108 0','#ff4fa0',14)+line('M-78 -104Q-52 -140 -8 -145','#ffb0d4',5)+sides(s=>P(`M${s*88} -30Q${s*132} -36 ${s*132} 8Q${s*132} 50 ${s*88} 44Z`,'#ff4fa0')+P(`M${s*82} -26Q${s*98} 6 ${s*82} 40Q${s*72} 6 ${s*82} -26Z`,'#2b1b33')+dot(s*114,7,8,'#c6f13c',5)),
    loveFx:()=>at(-146,-90,P('M-14 26V-34L26 -44V14','none')+dot(-24,28,13,'#c6f13c')+dot(16,16,13,'#c6f13c'),-10)+at(152,-84,P('M-6 24V-38Q22 -30 18 -8','none')+dot(-16,26,13,'#ff4fa0'),12)},
  chef:{name:'Chef',w:92,b:92,shape:'square',skin:'#e2a273',hair:'none',hc:'#b4532a',nose:'round',top:'tee',c:'#fff1d6',c2:'#f95348',
    headBack:()=>P('M80 -62Q112 -104 158 -96Q150 -80 154 -66Q124 -58 92 -46ZM84 -54Q122 -50 140 -8Q122 -10 110 0Q100 -26 82 -40Z','#f95348')+dot(128,-80,6,'#fff1d6')+dot(114,-28,6,'#fff1d6'),
    headMid:()=>P('M-86 -10Q-86 34 -62 51Q-42 60 -24 46Q5 36 34 46Q52 60 72 51Q88 34 88 -10Q98 28 96 66Q90 112 46 128Q4 140 -38 128Q-84 112 -94 66Q-96 28 -86 -10Z','#b4532a')+line('M-74 70Q-66 96 -46 108M78 70Q70 96 50 108','#d98a5c',6)+P('M-94 -36Q-108 -138 0 -140Q108 -138 98 -36Q0 -74 -94 -36Z','#f95348')+[[-60,-88],[-22,-112],[22,-92],[58,-108],[-10,-76],[70,-72],[-78,-58]].map(a=>dot(a[0],a[1],7,'#fff1d6')).join('')+dot(94,-54,15,'#d83c36',7),
    bodyTop:()=>P('M-50 66H50L58 146Q92 160 92 200V320H-92V200Q-92 160 -58 146Z','#2f6f8f')+line('M-48 68L-60 -4M48 68L60 -4',INK,18)+line('M-48 68L-60 -4M48 68L60 -4','#2f6f8f',7)+P('M-34 190H34V240Q0 256 -34 240Z','#4a90ae','stroke-width="6"'),
    prop:[-86,134,L=>line('M14 -4L42 -122',INK,15)+line('M14 -4L42 -122','#c98a4a',6)+at(4,-86,P('M-38 6Q-42 -20 -13 -29Q-12 -41 1 -41Q13 -41 14 -29Q42 -20 40 6Q32 25 0 25Q-32 25 -38 6Z','#ffe3b3')+line('M-9 -27Q-23 -18 -24 -2M1 -27V-8M11 -27Q25 -18 26 -2','#c9975a',5),-4)+line('M-8 -4L-34 -116',INK,15)+line('M-8 -4L-34 -116','#c98a4a',6)+fist(L.skin)],
    fx:m=>m==='love'?at(38,94,P('M-8 -6Q-10 24 0 30Q12 26 8 -8Z','#7be0ff','stroke-width="5"')):'',
    madFx:()=>steam(-1,-14)+at(112,-70,P('M-30 20Q-46 -14 -20 -36Q-16 -20 -8 -22Q-14 -56 18 -70Q12 -44 30 -28Q50 -4 28 22Q0 38 -30 20Z','#ff8a2a')+P('M-10 20Q-20 0 0 -16Q20 2 12 20Q0 28 -10 20Z','#ffe27a','stroke="none"'),16)},
  goth:{name:'Goth',w:68,b:58,shape:'heart',skin:'#f6e2d6',hair:'none',hc:'#372a52',bc:INK,bw:7,nose:'button',liner:1,lash:1,lip:'#5d2350',es:1.05,top:'turtle',c:'#5a457f',stripe:'#8f79c2',
    headBack:()=>P('M-92 -60Q-126 20 -120 110Q-128 160 -112 194Q-56 206 0 192Q64 206 118 194Q132 156 122 108Q128 20 92 -60Z','#251c38'),
    headMid:()=>P('M-82 -24Q-80 70 -92 168Q-106 158 -122 170Q-132 50 -108 -52Q-88 -138 4 -138Q92 -138 112 -52Q134 50 126 170Q110 158 96 168Q84 70 86 -24Z','#372a52')+flat('M-107 -8Q-116 70 -112 154L-98 152Q-88 70 -92 -4Z','#9a6fe0')+line('M106 0Q114 70 110 134','#6d5a94',7),
    headTop:()=>flat('M-88 -26Q-92 -110 4 -122Q100 -110 92 -26Q76 -40 62 -28Q48 -42 30 -31Q12 -44 -6 -31Q-24 -44 -40 -29Q-60 -42 -88 -26Z','#372a52')+line('M-84 -24Q-60 -42 -40 -29Q-24 -44 -6 -31Q12 -44 30 -31Q48 -42 62 -28Q76 -40 88 -24')+flat('M-62 -96Q-78 -70 -78 -42L-56 -40Q-56 -72 -42 -104Z','#9a6fe0')+line('M-28 -108Q0 -118 26 -112M46 -106Q70 -92 78 -70','#7c66ab',8),
    bodyTop:()=>P('M-27 -30Q0 -14 27 -30V-10Q0 6 -27 -10Z',INK,'stroke-width="4"')+heart(0,2,.5,'#ff4f6d'),
    loveFx:()=>heart(-130,-62,1.1,'#7b5bb8',-14)+heart(132,-94,.85,'#7b5bb8',14)+spark(126,-30,.7),
    madFx:()=>steam(-1,-14)+at(128,-96,P('M-40 14Q-54 -14 -26 -20Q-18 -48 10 -38Q40 -46 42 -16Q62 4 36 16Z','#6d5a94')+P('M0 14L-12 40H2L-6 64L22 32H8L16 14Z','#ffc541','stroke-width="6"')),
    prop:[-54,92,L=>at(0,-34,P('M-42 -54H40V48H-42Z','#8c2f55')+P('M-42 -54H-26V48H-42Z','#5e1d3a')+P('M8 -30Q-16 -22 -8 4Q6 24 26 10Q6 6 8 -30Z','#ffe27a','stroke-width="5"'),-8)+at(4,14,fist(L.skin))]},
  biker:{name:'Biker',w:116,b:106,hs:.92,dy:-8,shape:'square',skin:'#f0b08c',hair:'bald',hc:'#a8552f',stache:1,my:12,nose:'round',bw:15,top:'vest',c:'#33283f',uc:'#fff1d6',
    headMid:()=>P('M-86 -8Q-86 34 -64 52Q-44 60 -26 46Q5 36 36 46Q54 60 74 52Q88 34 88 -8Q106 18 106 60Q106 104 78 126Q62 124 52 138Q30 134 4 148Q-24 134 -46 138Q-56 124 -74 126Q-104 104 -104 60Q-104 18 -86 -8Z','#a8552f')+line('M-82 72Q-78 98 -62 110M86 72Q82 98 66 110M-14 124Q-8 132 0 134','#cf8a62',7)+P('M-92 -34Q-104 -132 0 -134Q104 -132 96 -34Q0 -66 -92 -34Z','#2f5f9e')+line('M-84 -54Q0 -86 88 -54','#fff1d6',6)+[[-48,-92],[2,-106],[52,-92]].map(a=>P(`M${a[0]} ${a[1]-11}l9 11l-9 11l-9 -11Z`,'#fff1d6','stroke="none"')).join('')+line('M-76 -84Q-68 -108 -46 -118','#6f9bd3',7),
    fx:m=>m==='love'?at(-68,34,P('M-4 -20Q14 6 2 24Q-14 24 -16 6Z','#7be0ff','stroke-width="5"')):'',
    bodyTop:()=>at(-66,96,P('M0 -24L24 0L0 24L-24 0Z','#ffc541','stroke-width="6"')+line('M-6 -8L4 -2L-4 4L6 10',null,5))+dot(74,84,9,'#f95348',5)+dot(66,112,9,'#67dcd3',5)},
  twin:{name:'Twins',w:70,b:62,shape:'kid',hs:.84,skin:'#fbd0ae',hair:'bowl',hc:'#e2702c',bc:'#b04c1a',nose:'button',ex:['freckles'],top:'tee',c:'#3f8fd0',c2:'#fff1d6',stripe:'#fff1d6',dx:-50,dy:10,hy:18,
    duo:c=>figure(prep({...LOOKS.twin,dx:70,dy:-34,tilt:7,hs:.8,hy:22,c:'#f95348'}),{...c,gest:false,side:1})+figure(prep(LOOKS.twin),{...c,side:-1}),
    duoHead:one=>one({...LOOKS.twin,tilt:10},142,84,.42)+one(LOOKS.twin,80,122,.56)},
  critic:{name:'Critic',w:76,b:66,shape:'heart',skin:'#8f5a3e',hc:'#1f3f4a',bw:10,nose:'sharp',lash:1,liner:1,lip:'#e2314f',top:'coat',c:'#5a3a72',uc:'#2b1b33',
    headBack:()=>P('M-94 -60Q-126 10 -114 66Q-100 102 -58 90Q4 76 66 90Q106 102 120 66Q132 10 96 -60Z','#162d36'),
    headMid:()=>P('M-84 50Q-74 80 -92 94Q-126 102 -122 58Q-120 10 -112 -46Q-98 -132 4 -134Q104 -132 118 -46Q126 10 128 58Q132 102 98 94Q80 80 90 50L86 -38Q46 -48 4 -44Q-40 -48 -80 -38Z','#1f3f4a')+line('M-86 -56Q-76 -100 -30 -112M34 -112Q80 -102 92 -58M-106 16Q-110 44 -108 66','#4f8794',8),
    fx:m=>{const x=47,mono=(o,a)=>`<circle r="37" fill="#dff6ff" fill-opacity="${o}" stroke-width="15"/><circle r="37" fill="none" stroke="#ffc541" stroke-width="6"/>`+a,g=(x,y,r,cr)=>line(`M${x+20} ${y+30}Q${x+60} 60 74 128`,INK,10)+line(`M${x+20} ${y+30}Q${x+60} 60 74 128`,'#ffc541',4)+at(x,y,mono(cr?.3:.08,line('M-27 -10Q-22 -22 -11 -26','#fff',5)+(cr?line('M-8 -30L4 -8L-10 4L6 30',null,5):'')),r);
      return m==='sweat'?g(66,84,20,1):m==='mad'?at(128,-112,mono(.5,line('M-8 -30L4 -8L-10 4L6 30M4 -8L26 -18M-50 28l-10 10M-20 50l-4 14',null,5)),14):g(x,0,0)},
    over:()=>P('M-60 -26Q0 22 62 -26Q92 6 74 40Q0 78 -72 40Q-92 6 -60 -26Z','#f95348')+P('M22 44L70 34L92 170L36 180Z','#f95348')+line('M-62 4Q0 46 66 4M38 78L78 71M44 112L84 105M50 146L88 139','#ffc541',8)+line('M42 180l2 16M58 178l3 16M76 174l3 16',null,6)},
  star:{name:'The Star',w:80,b:68,bald:1,shape:'oval',skin:'#c98560',nose:'sharp',liner:1,lash:1,lip:'#ff4fa0',top:'hoodie',c:'#4a3f9e',c2:'#ffe27a',es:.95,
    headBack:()=>P('M-120 118Q-152 -60 -84 -132Q0 -186 90 -132Q156 -60 124 118Q0 170 -120 118Z','#2f2870'),
    headMid:()=>P('M-70 -58Q-52 -98 4 -98Q60 -98 76 -60Q46 -72 20 -62Q-20 -50 -44 -66Q-60 -68 -70 -58Z','#43264a','stroke-width="6"')+P('M-116 122Q-148 -56 -82 -130Q0 -182 88 -130Q152 -56 120 122Q100 124 88 100Q110 -26 66 -80Q4 -112 -62 -80Q-104 -26 -84 100Q-96 124 -116 122Z','#4a3f9e')+line('M-90 92Q-106 -28 -66 -84Q4 -120 70 -84Q112 -28 94 92','#7468cf',7)+line('M-112 -34Q-106 -94 -66 -122','#8a7fe0',8)+P('M5 -26Q46 -52 104 -46Q104 24 58 36Q24 38 5 16Q-14 38 -48 36Q-94 24 -94 -46Q-36 -52 5 -26Z','#ffc541')+[[-76,-26],[-80,2],[88,-28],[84,6],[-60,28],[70,28],[5,-6]].map((a,i)=>i%2?spark(a[0],a[1],.38,'#fff'):dot(a[0],a[1],5,'#ff4fa0')).join(''),
    loveFx:()=>spark(-150,-104,1.2)+spark(150,-110,1)+spark(154,-30,.8,'#ff9ad0')+spark(-156,-30,.7,'#ff9ad0')},
  grub:{name:'Mr Grub',age:1,bald:1,dy:16,w:112,b:142,hs:.94,shape:'pear',skin:'#eaa483',hc:'#5b3428',nose:'round',bw:15,stache:1,my:12,es:.88,top:'suit',c:'#94753f',tie:'#c8353f',gap:66,
    headMid:()=>sides(k=>P(`M${k*80} 0Q${k*100} 0 ${k*104} -20Q${k*110} -46 ${k*92} -60Q${k*76} -48 ${k*80} 0Z`,'#5b3428'))+P('M-88 -34Q-88 -96 -28 -112Q40 -124 84 -78Q62 -90 42 -88Q58 -80 66 -66Q36 -88 6 -84Q20 -76 26 -64Q-34 -88 -84 -26Z','#5b3428','stroke-width="6"')+line('M-66 -56Q-24 -96 34 -100M-40 -66Q-10 -84 12 -82','#eaa483',5)+line('M70 -62Q76 -54 78 -46','#ffd2b8',7)+line('M-24 104Q6 112 36 102',shade('#eaa483',-.25),5),
    // Even in a good mood his eyebrows complain.
    face:(m,stock)=>m!=='happy'?stock():(L=>sides(s=>eye(L,m,s))+line('M-70 -32Q-42 -46 -10 -26M20 -26Q52 -46 80 -32',null,15)+mouth(L,m)+P(STACHE.walrus.love,'#5b3428')+line('M-34 50Q-20 42 -6 46M44 50Q30 42 18 46',shade('#5b3428',.3),5))(prep(LOOKS.grub)),
    madFx:()=>steam(-1,-30)+steam(1,-30)+at(0,-52,steam(-1,0)+steam(1,0),0,.8),
    torso:(L,N)=>P(torso(L.w,L.b),'#fff5e2')+N+P('M-12 14H12L8 30L20 130L0 156L-20 130L-8 30Z',L.tie,'stroke-width="6"')+collar('#fff5e2')+P('M-70 40L0 126L70 40V320H-70Z','#6f8a56')+flat('M10 118L58 62V320H22Q40 200 10 118Z','#56703f')+line('M0 126V320',null,6)+sides(k=>sleeve(L,k,L.c))+panels(L,L.c)+lapels(shade(L.c,.16),124)+dot(0,152,9,'#ffc541',5)+dot(0,186,9,'#ffc541',5)+line('M-16 150L-30 146M16 150L30 146','#3f5530',5),
    prop:[-92,64,L=>`<circle cx="2" cy="34" r="27" fill="none" stroke-width="19"/><circle cx="2" cy="34" r="27" fill="none" stroke="#c9c4d2" stroke-width="7"/>`+[[-22,52,26,'#ff9b3d'],[30,50,-26,'#67dcd3'],[4,60,0,'#ffc541']].map(k=>at(k[0],k[1],P('M-7 8H7V78H26V64H14V54H7Z',k[3],'stroke-width="6"')+dot(0,2,18,k[3],6)+dot(0,-2,5,INK),k[2])).join('')+fist(L.skin)]},
  dex:{name:'Dex',w:88,b:74,dy:-10,shape:'heart',skin:'#f2c19c',hair:'quiff',hc:'#ffe9a8',bc:'#4a3038',bw:11,nose:'sharp',top:'jacket',c:'#2f2838',c2:'#4a4058',uc:'#1f1926',ex:['studs'],liner:0,
    headMid:()=>flat('M-85 -14Q-92 -44 -84 -64Q-60 -84 -14 -80Q40 -92 88 -64Q92 -40 86 -14L82 -16L80 -54Q40 -78 -10 -64Q-50 -60 -74 -44L-80 -8Z','#d9a45a')+line('M-20 -84Q14 -108 72 -104','#fff8dc',7),
    face:(m,stock)=>m==='happy'||m==='love'?sides(s=>eye(prep(LOOKS.dex),m==='love'?'love':'meh',s))+line('M-66 -30Q-40 -36 -14 -26',INK,20)+line('M-66 -30Q-40 -36 -14 -26','#4a3038',11)+line('M20 -46Q48 -70 78 -44',INK,20)+line('M20 -46Q48 -70 78 -44','#4a3038',11)+(m==='love'?mouth(prep(LOOKS.dex),m):P('M-22 72Q22 86 58 46Q56 84 14 88Q-6 86 -22 72Z',TEETH)+line('M52 42Q62 44 64 54',null,7)):stock(),
    loveFx:()=>spark(-130,-70,1,'#fff')+spark(136,-90,1.1)+spark(128,-26,.7,'#fff'),
    bodyTop:()=>P('M-70 92H70V138H-70Z','#fff1d6','stroke-width="6"')+text(0,129,38,'VANTA',INK)+line('M0 52V88M0 142V320','#a6a0b0',6)},
  kloud:{name:'Kloud Boys',w:78,b:76,hs:.74,shape:'oval',skin:'#8a5538',hair:'locs',hc:'#33222e',nose:'broad',top:'puffer',c:'#ff8a2a',uc:'#2b1b33',hat:'back',hatc:'#c8353f',dx:-80,dy:34,tilt:7,hy:4,
    duo:c=>figure(prep(KLOUD2),{...c,gest:false,side:1})+figure(prep(LOOKS.kloud),{...c,side:-1}),
    duoHead:one=>one(KLOUD2,144,96,.44)+one(LOOKS.kloud,64,112,.46),
    headTop:()=>sides(s=>P(`M${5+s*40-34} -82Q${5+s*40} -90 ${5+s*40+34} -82Q${5+s*40+34} -56 ${5+s*40+16} -54H${5+s*40-16}Q${5+s*40-34} -56 ${5+s*40-34} -82Z`,'#67dcd3','stroke-width="6"')+line(`M${5+s*40-18} -66l8 -10`,'#fff',6))+line('M-3 -76Q5 -81 13 -76',null,7),
    bodyTop:()=>puffCloud('#fff8ee')},
  moreau:{name:'Madame Moreau',age:2,tall:1,dy:12,w:88,b:84,shape:'long',hs:.86,skin:'#b0744f',hair:'none',hc:'#efe9f2',bc:'#cfc6d6',bw:7,nose:'hook',lash:1,liner:1,lip:'#c8353f',ex:['mole'],top:'coat',c:'#8c2f55',uc:'#8c2f55',fy:-4,
    headBack:()=>P('M-66 -96Q-84 -146 -44 -160Q-44 -202 4 -204Q54 -202 52 -160Q92 -146 74 -96Z','#efe9f2')+line('M-42 -158Q4 -138 50 -158M-22 -170Q-14 -188 8 -188Q28 -186 30 -170M-58 -118Q-40 -134 -16 -132M66 -118Q50 -132 32 -132','#b9b0c6',6),
    headMid:()=>P('M-82 14Q-108 -40 -88 -82Q-52 -128 4 -122Q60 -128 94 -82Q114 -40 88 14L80 -8Q84 -42 60 -62Q30 -84 -8 -78Q-60 -70 -76 -34L-76 -6Z','#efe9f2')+line('M-70 -54Q-48 -92 0 -98M80 -54Q66 -88 30 -100','#b9b0c6',6),
    headTop:()=>sides(s=>line(`M${s*84} 32V40`)+dot(s*84,50,11,'#fff8ec',6))+at(-52,-112,P('M0 -20L10 -4L26 0L10 6L0 22L-8 6L-24 0L-8 -4Z','#67dcd3','stroke-width="5"')),
    over:()=>P(bumps(0,8,116,70,-24,204,9)+'L-38 -28Q0 36 38 -28Z','#f3dcb4')+line('M-82 14q4 12 14 16M-56 42q6 10 16 12M-14 56q8 8 18 6M34 52q10 0 16 -8M70 30q10 -4 12 -14M-92 -8q2 8 8 10M88 0q6 -2 8 -8','#c9a877',6)+[-34,-24,-9,9,24,34].map((x,i)=>dot(x,[2,18,28,28,18,2][i],9,'#fff8ec',5)).join(''),
    prop:[-66,152,L=>at(-6,-22,dog(),0,1.2)+at(26,40,fist(L.skin))],
    pet:m=>at(-79.2,130,dogFace(m),0,1.2)},
  mega:{name:'Mr Mega',w:98,b:90,hs:.92,shape:'square',skin:'#f5bf95',hair:'part',hc:'#6b3a24',nose:'sharp',bw:13,top:'suit',c:'#8b8fa3',tie:'#ff4f3d',
    // The salesman grin: one clean white shape and a flash, never a row of single teeth.
    face:(m,stock)=>m==='mad'||m==='meh'?stock():(L=>sides(s=>eye(L,m,s))+sides(s=>brow(L,m,s))+(m==='sweat'
      ?P('M-46 58Q-24 50 -8 58T28 56T58 54Q54 82 38 88T4 86T-24 90Q-42 82 -46 58Z',TEETH)+line('M-36 74Q-16 68 4 73T48 70','#c9beae',5)+line('M44 84l8 12',null,5)
      :P('M-50 52Q6 66 60 48Q56 98 8 100Q-42 98 -50 52Z',TEETH)+flat('M-42 78Q6 94 53 73Q42 95 8 96Q-32 95 -42 78Z','#e3d8c6')+line('M-56 52Q-52 44 -42 48M52 44Q62 42 67 50',null,7)+spark(50,62,.62,'#fff')))(prep(LOOKS.mega)),
    loveFx:()=>at(-138,-52,P('M0 -34L10 -14L32 -20L22 0L34 18L10 16L0 36L-10 16L-34 18L-22 0L-32 -20L-10 -14Z','#ffc541','stroke-width="6"')+text(0,8,21,'$$',INK))+heart(134,-92,1)+spark(130,-30,.7),
    bodyTop:()=>[[-66,92,-14,'#ffe27a','SALE'],[70,74,12,'#67dcd3','$9'],[-58,166,8,'#ff8fa3','2 for 1'],[66,150,-10,'#ffe27a','$1.99']].map(a=>at(a[0],a[1],P(`M${a[4].length>3?-38:-28} -17H${a[4].length>3?38:28}V17H${a[4].length>3?-38:-28}Z`,a[3],'stroke-width="6"')+text(0,8,a[4].length>5?20:24,a[4],INK),a[2])).join('')}
};

// ---------- the twelve newcomers ----------
// Extra hooks: headArt(each,L) draws a whole non-human head, torso(L,N) a whole body, hand(c) replaces the fist.
// rig = how the full-body puppet in hero.js treats them: {fur, leg, TH, shoe, hand, handK, legs:[trousers,shoes], long, tail, ride, front, pose, sit, bob}.
const paw=c=>P('M-22 -10Q-24 -30 -11 -29Q-7 -36 1 -35Q9 -36 13 -29Q25 -29 24 -9Q23 18 1 18Q-21 18 -22 -10Z',c)+line('M-9 -28V-19M12 -28V-19',null,4.5);
const catPaw=c=>paw(c)+flat('M-11 4Q-9 -9 1 -9Q11 -9 13 4Q12 11 1 9Q-10 11 -11 4Z','#ff9fb0');
// ---------- the cats ----------
// One eye. k = side (1 is the outer right). Only the almond is mirrored: pupil and light sit the same way in both, so both look at the same thing.
const CATEYE={happy:['M-30 7C-26 -22 5 -38 31 -9','C34 16 14 30 -5 28C-19 27 -28 18 -30 7Z',9.5,19,0],love:['M-31 6C-28 -28 7 -43 33 -12','C37 18 15 33 -5 31C-19 30 -30 20 -31 6Z',18.5,21,-2],sweat:['M-31 6C-28 -28 7 -43 33 -12','C37 18 15 33 -5 31C-19 30 -30 20 -31 6Z',14,17,-2],
  meh:['M-30 2Q1 -5 32 0','C33 17 13 29 -5 27C-19 26 -29 17 -30 2Z',8.5,12,12],mad:['M-30 13Q0 0 33 -19','C37 11 15 29 -5 27C-19 26 -27 21 -30 13Z',4.5,15,6]};
function catEye(m,k,iris,dk,lid){
  const e=CATEYE[m],flip=a=>`<g transform="scale(${k} 1)">${a}</g>`;
  if(m==='sleep')return at(k*43,4,flip(line('M-27 2Q0 21 29 -4',null,8)));
  return at(k*43,2,flip(P(e[0]+e[1],iris,'stroke-width="5"')+flat(e[0]+(m==='meh'||m==='mad'?'L31 7Q2 6 -30 12Z':'Q6 -26 -30 7Z'),dk))+`<ellipse cx="1" cy="${e[4]}" rx="${e[2]}" ry="${e[3]}" fill="${INK}" stroke="none"/>`+dot(-6,e[4]-(m==='meh'||m==='mad'?1:8),m==='love'?7.5:5.5,'#fff')+(m==='love'?dot(8,9,3.5,'#fff'):'')+flip((m==='meh'?line('M-24 -13Q1 -23 27 -14',lid,5):'')+line(e[0]+'l5 -4',null,9)));
}
const catMouth=m=>m==='love'?P('M-21 60Q-10 66 0 59Q10 66 21 60Q20 90 0 90Q-20 90 -21 60Z',DARK,'stroke-width="6"')+flat('M-12 84Q0 70 12 84Q6 88 0 88Q-6 88 -12 84Z',TONGUE)
  :m==='mad'?P('M-24 66Q-12 56 0 60Q12 56 24 66Q28 90 0 90Q-28 90 -24 66Z',DARK,'stroke-width="6"')+flat('M-17 62L-12 77L-6 61ZM17 62L12 77L6 61Z','#fff')+flat('M-10 87Q0 76 10 87Z',TONGUE)
  :line('M0 44V55'+(m==='meh'||m==='sleep'?'M-15 63Q-6 63 0 55Q6 63 15 63':m==='sweat'?'M-22 65Q-15 58 -8 64T7 63T22 63':'M-28 55Q-15 73 0 56Q15 73 28 55'),null,6);
// c = {fur,sh,dk,lite,iris,lid}: fur, shade side, markings, muzzle, eye and the darker top of the eye. ears/marks are drawn over the head, back behind it.
const catHead=(each,c)=>(c.back||'')+P('M0 -92C46 -92 90 -76 100 -22Q104 -2 115 10Q110 19 104 21Q107 34 113 43Q105 50 97 48Q96 58 99 68Q90 73 82 71C64 94 36 105 0 105C-36 105 -64 94 -82 71Q-90 73 -99 68Q-96 58 -97 48Q-105 50 -113 43Q-107 34 -104 21Q-110 19 -115 10Q-104 -2 -100 -22C-90 -76 -46 -92 0 -92Z',c.fur)
  +flat('M96 -28Q101 -2 111 10Q106 17 101 19Q104 34 109 42Q103 47 94 45Q93 56 95 66Q89 70 80 68C62 91 36 102 0 102C44 92 74 70 80 32Q84 0 76 -56Q90 -44 96 -28Z',c.sh)+c.marks
  +flat('M0 40C-14 30 -50 34 -52 60C-52 82 -26 92 0 92C26 92 52 82 52 60C50 34 14 30 0 40Z',c.lite)
  +each(m=>(m==='love'||m==='happy'?sides(s=>`<ellipse cx="${s*74}" cy="42" rx="13" ry="8" fill="#ff7d8c" stroke="none" opacity="${m==='love'?.6:.3}"/>`):'')+catEye(m,-1,c.iris,c.lid,c.sh)+catEye(m,1,c.iris,c.lid,c.sh)+catMouth(m))
  +P('M-11 33Q0 27 11 33Q12 38 3 44Q0 46 -3 44Q-12 38 -11 33Z','#ff9fb0','stroke-width="5"')
  +line('M-60 54Q-98 42 -136 48M-60 64Q-98 62 -134 74M60 54Q98 42 136 48M60 64Q98 62 134 74',null,3)+line('M-38 57h.1M-30 66h.1M38 57h.1M30 66h.1',c.dk,5)+(c.ears||'');
// Portrait body: small shoulders, a soft tummy, front legs that grow out of the shoulder, tail up behind. b = tummy.
const catBack=(c,x='')=>line('M-50 146Q-124 186 -121 114Q-119 72 -143 46',INK,40)+line('M-50 146Q-124 186 -121 114Q-119 72 -143 46',c.fur,27)+x;
const catBody=(L,c,b,x)=>P(`M-26 -24Q-50 -8 -55 30Q-58 90 ${-b} 170V320H${b}V170Q58 90 55 30Q50 -8 26 -24Z`,c.fur)+flat(`M-40 14Q-38 46 -46 70Q-36 70 -32 88Q-40 130 -38 320H38Q40 130 32 88Q36 70 46 70Q38 46 40 14Z`,c.lite)
  +(L._na?'':sides(k=>flat(`M${k*48} 14Q${k*78} 36 ${k*86} 110V320H${k*47}Q${k*45} 150 ${k*52} 88Z`,k>0?c.sh:c.fur)+line(`M${k*47} 4Q${k*78} 30 ${k*86} 110V320M${k*52} 88Q${k*45} 150 ${k*47} 320`,null,7)))+x;
// The same cat with real shoulders: round caps that run into the arms, and a tufted chest. w = shoulder width.
const catBust=(L,c,w,x)=>P(`M-27 -24Q-32 -4 -${w-34} 4Q-${w+2} 16 -${w} 66Q-${w} 120 -${w-7} 170V320H${w-7}V170Q${w} 120 ${w} 66Q${w+2} 16 ${w-34} 4Q32 -4 27 -24Z`,c.fur)
  +flat(`M${w-26} 11Q${w-3} 24 ${w-4} 66Q${w-4} 120 ${w-11} 170V320H${w-42}V170Q${w-38} 120 ${w-36} 88Q${w-22} 52 ${w-26} 11Z`,c.sh)
  +flat('M-34 8Q-38 34 -52 54L-40 56L-50 78L-36 78L-42 102Q-46 150 -44 320H44Q46 150 42 102L36 78L50 78L40 56L52 54Q38 34 34 8Z',c.lite)
  +(L._na?'':line(`M-${w-38} 92Q-${w-43} 150 -${w-41} 320M${w-38} 92Q${w-43} 150 ${w-41} 320`,null,7)+line(`M-${w-14} 40Q-${w-20} 26 -${w-34} 20`,c.hi||c.lite,7))+x;
// Full body for hero.js: its own torso picture without a hem, a two-part tail and round paws. a = shoulders, b = tummy, H = torso length.
function catRig(c,o){
  const {a,b,H}=o,s=k=>`${k*14} -8Q${k*(a-(o.round?1:2))} ${o.round?-7:-4} ${k*a} 12C${k*(a+2)} 34 ${k*b} ${H*.52} ${k*b} ${H*.76}Q${k*b} ${H-2} ${k*(o.hip+14)} ${H+9}`,PAW='M-10 -4Q-15 7 -12 15Q-8 23 1 23Q11 23 13.5 14Q15 7 10 -4';
  const body=`M${s(-1)}L${o.hip+14} ${H+9}Q${b} ${H-2} ${b} ${H*.76}C${b} ${H*.52} ${a+2} 34 ${a} 12Q${a-2} -4 14 -8Z`;
  const art=()=>`<svg viewBox="-78 -44 156 190"><g stroke="${INK}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round">${flat(body,c.fur)}${flat(`M${a-2} 8C${a} 34 ${b-2} ${H*.52} ${b-2} ${H*.76}Q${b-2} ${H-3} ${o.hip+12} ${H+8}H12Q${b-6} ${H*.8} ${a-9} 20Z`,c.sh)}${flat(`M0 14Q-${a-6} 16 -${b-14} ${H*.62}Q-${b-12} ${H-4} 0 ${H-2}Q${b-12} ${H-4} ${b-14} ${H*.62}Q${a-6} 16 0 14Z`,c.lite)}${o.marks||''}${line(`M${s(-1)}M${s(1)}M0 ${H+10}V${H+4}`,null,4.6)}<g transform="translate(0 2) scale(.43)">${o.neck}</g></g></svg>`;
  return {fur:c.fur,lids:1,shoe:'paw',hip:o.hip,pw:o.pw,leg:o.leg,TH:H,b,
    pose(j,k,ps,t){
      if(!k.cat){k.cat=1;k.sw=o.sw;k.lids=[-43,43,1,35,33];if(!k.pk)k.pcD=k.pcF=c.sh;if(k.puff===undefined){k.tart=art;k.fbT=body;k.slD=k.slF=c.sh}}
      if(ps==='idle'){j.nhy-=9;j.fhy-=9;j.nhx+=3;j.fhx-=3;j.tilt=Math.sin(t*.9)*.035}
      if(ps==='walk'){j.nhx*=.9;j.fhx*=.9}
      if(ps==='cheer'){j.nhx-=15;j.fhx+=15;j.nhy+=8;j.fhy+=8;j.nex-=8;j.fex+=8}
    },
    tail(p,k,t,hy){
      const w=Math.sin(t*o.tempo),x=-58+w*3,y=hy-34,ex=-76+w*8,ey=hy-80+w*3,W=o.tw,A=(t0,t1,w0,w1,f,l)=>p.limb(-16,hy-4,-66,hy+20,x,y,t0,t1,w0,w1,f,l),B=(t0,t1,w0,w1,f,l)=>p.limb(x,y,x+3,hy-62,ex,ey,t0,t1,w0,w1,f,l);
      p.disc(ex,ey,W*.4,c.dk,9.2);A(0,1,W,W,c.fur,9.2);B(0,1,W,W*.8,c.fur,9.2);A(.7,1,W,W,c.fur);p.disc(x,y,W*.48,c.fur);
      if(o.rings){A(.45,.6,W,W,c.dk);A(.86,1,W,W,c.dk);B(.28,.48,W*.95,W*.9,c.dk)}
      B(.72,1,W*.86,W*.8,c.dk);p.disc(ex,ey,W*.4,c.dk);
    },
    front(p,k){const j=J_(),far=k.puff===undefined?k.slF:c.fur;for(const f of [1,-1]){p.push(f>0?j.fhx:j.nhx,f>0?j.fhy:j.nhy,f>0?j.fr:j.nr,-f,1);p.path('M-8 -9'+PAW.replace('M','L')+'L8 -9Z',f>0?far:c.fur,0);p.path(PAW,null,4);p.path('M-4 21V14M5 21V14',null,3);p.pop()}}};
}
const AIDA={hi:'#b9c4d4',fur:'#9ba7b9',sh:'#8290a4',dk:'#75839a',lite:'#dde3ec',iris:'#ffc928',lid:'#e88f1a',
  marks:flat('M-6 -88H6L1 -54H-1ZM-33 -84L-22 -88Q-18 -68 -11 -56Q-27 -66 -33 -84ZM33 -84L22 -88Q18 -68 11 -56Q27 -66 33 -84Z','#75839a')+line('M84 -2Q92 4 99 12M80 18Q88 24 94 32M-84 -2Q-92 4 -99 12M-80 18Q-88 24 -94 32','#75839a',6),
  ears:sides(s=>flat(`M${s*30} -86L${s*98} -56Q${s*88} -48 ${s*80} -38Q${s*72} -34 ${s*67} -43Q${s*54} -64 ${s*30} -86Z`,'#75839a')+P(`M${s*28} -90Q${s*46} -111 ${s*74} -105Q${s*102} -96 ${s*105} -61Q${s*94} -56 ${s*85} -47Q${s*78} -42 ${s*72} -51Q${s*56} -73 ${s*28} -90Z`,'#8a97ab')+line(`M${s*48} -96Q${s*78} -101 ${s*91} -74`,'#b9c4d4',7))};
const CHONK={fur:'#f6a24b',sh:'#dd8431',dk:'#c86a1e',lite:'#fff1d6',iris:'#a9d84e',lid:'#5e9e34',
  back:sides(s=>P(`M${s*28} -80Q${s*54} -112 ${s*84} -138Q${s*92} -142 ${s*95} -132Q${s*108} -88 ${s*100} -24Z`,'#f6a24b')+P(`M${s*52} -78Q${s*66} -98 ${s*83} -114Q${s*93} -84 ${s*90} -46Z`,'#ff9fa6','stroke-width="5"')+flat(`M${s*46} -70Q${s*62} -78 ${s*68} -98Q${s*72} -84 ${s*82} -88Q${s*82} -70 ${s*88} -58L${s*80} -40Z`,'#fff1d6')),
  marks:flat('M-9 -90H9L2 -46Q0 -42 -2 -46ZM-42 -82L-26 -88Q-22 -66 -11 -51Q-34 -62 -42 -82ZM42 -82L26 -88Q22 -66 11 -51Q34 -62 42 -82Z','#c86a1e')+flat('M100 -20Q104 -2 108 4Q92 0 82 -10Q92 -12 100 -20ZM103 24Q104 32 110 39Q92 38 78 24Q92 28 103 24ZM-100 -20Q-104 -2 -108 4Q-92 0 -82 -10Q-92 -12 -100 -20ZM-103 24Q-104 32 -110 39Q-92 38 -78 24Q-92 28 -103 24Z','#c86a1e')};
const BOW=line('M-36 0Q0 30 36 0',INK,25)+line('M-36 0Q0 30 36 0','#8a5cf0',13)+sides(s=>P(`M0 28Q${s*22} 4 ${s*50} 8Q${s*56} 30 ${s*48} 52Q${s*22} 52 0 32Z`,'#a77bff','stroke-width="7"')+line(`M${s*18} 28L${s*32} 26`,null,5))+dot(0,33,16,'#ffc541',6)+line('M-8 33H8M0 35V43',null,4.5);
const TAG=line('M-37 0Q0 36 37 0',INK,25)+line('M-37 0Q0 36 37 0','#46c5bd',13)+at(0,46,P('M0 -26L8 -8L27 -8L12 5L18 24L0 13L-18 24L-12 5L-27 -8L-8 -8Z','#ffc541','stroke-width="6"'),0,1.05);
const wing=c=>P('M-24 14Q-34 -16 -16 -36Q-10 -24 -8 -20Q-6 -36 6 -42Q12 -30 12 -20Q20 -32 28 -30Q32 -4 22 16Z',c);
const tent=c=>P('M-15 18Q-20 6 -17 -4Q-32 -12 -26 -22Q-18 -30 -9 -16Q-12 -40 1 -41Q14 -40 10 -17Q20 -32 28 -23Q34 -12 18 -3Q20 8 16 18Z',c)+line('M-9 -14L-8 -8M10 -15L9 -8',null,4);
const button=(x,y,r,c,sw=5)=>dot(x,y,r,c,sw)+`<circle cx="${x}" cy="${y}" r="${R(r*.66)}" fill="none" stroke="${shade(c,-.3)}" stroke-width="${Math.max(2,r*.12)}"/>`+[[-1,-1],[1,-1],[-1,1],[1,1]].map(a=>dot(x+a[0]*r*.24,y+a[1]*r*.24,r*.12,INK)).join('');
// Sock puppet pupil: a plain button, four holes and one light.
const feltEye=(y,r,c)=>dot(3,y,r,c)+[[-1,-1],[1,-1],[-1,1],[1,1]].map(a=>dot(3+a[0]*r*.28,y+a[1]*r*.28,r*.15,INK)).join('')+dot(3-r*.5,y-r*.55,r*.24,'#fff');
// Tall hats: a smaller jump keeps the tip inside the picture.
const lowHop=(j,k,ps)=>{if(ps==='cheer'){j.jump*=.35;j.nfy*=.35;j.ffy*=.35}};
const YFUR='M-15 -7Q-38 -6 -50 8Q-56 18 -54 30L-61 34Q-56 44 -57 54L-64 59Q-59 68 -59 80L-65 87Q-59 96 -56 102L-57 114Q-49 110 -42 110L-37 120Q-30 113 -23 112L-15 122Q-8 114 0 113Q8 114 15 122L23 112Q30 113 37 120L42 110Q49 110 57 114L56 102Q59 96 65 87L59 80Q59 68 64 59L57 54Q56 44 61 34L54 30Q56 18 50 8Q38 -6 15 -7Q0 2 -15 -7Z';
// Two small tusks that grow out of the lower lip.
const tusks=(a,b,y,h=17)=>[a,b].map(x=>P(`M${x-8} ${y}Q${x-5} ${y-h*.7} ${x} ${y-h}Q${x+6} ${y-h*.7} ${x+8} ${y}Z`,'#fffaf2','stroke-width="5"')).join('');
const yetiMouth=m=>m==='love'||m==='mad'?P(m==='love'?'M-34 50Q6 64 46 48Q44 88 6 88Q-32 88 -34 50Z':'M-36 78Q-32 48 6 50Q46 46 48 76Q44 88 6 86Q-30 90 -36 78Z',DARK)+flat('M-10 83Q6 68 24 83Q6 89 -10 83Z',TONGUE)+tusks(-15,27,m==='love'?79:82,16)
  :tusks(-15,28,m==='happy'?69:66)+line(m==='happy'?'M-32 58Q6 82 46 55':m==='sweat'?'M-32 68Q-22 60 -12 67T8 67T28 67T46 64':'M-28 68Q6 63 42 66',null,8);
// Round animal eyes with a coloured iris. Both pupils sit the same way; lid is the colour of the eyelid.
function petEye(m,x,y,iris,lid){
  const s=x<10?1:-1,pu=(r,c=0)=>dot(3,1+c,r,INK)+dot(-2,c-5,r>12?5.5:4.5,'#fff'),arc=(a,b)=>P(`M-27 ${a}Q0 ${b} 27 ${a}A27 27 0 0 0 -27 ${a}Z`,lid,'stroke-width="6"');
  return at(x,y,m==='sleep'?line('M-24 0Q0 18 24 0',null,9):dot(0,0,27,m==='mad'?'#ffb02e':iris,7)+(m==='love'?pu(17)+dot(9,9,3.5,'#fff'):m==='sweat'?pu(8):m==='meh'?pu(12,7)+P('M-27 -2H27A27 27 0 0 0 -27 -2Z',lid,'stroke-width="6"'):m==='mad'?pu(9,5)+P(`M${-26*s} -12L${26*s} 3A27 27 0 0 ${s>0?0:1} ${-26*s} -12Z`,lid,'stroke-width="6"'):pu(13)+line('M-26 -9Q0 -34 26 -9',null,9)));
}
Object.assign(LOOKS,{
  tina:{name:'Tina',age:2,tall:1,w:64,b:54,dy:30,shape:'heart',skin:'#efb996',hair:'none',hc:'#e2702c',bc:'#8a3a16',bw:7,nose:'sharp',lash:1,liner:1,lip:'#c8353f',glass:'cat',glassc:'#2c8f92',top:'shirt',short:1,c:'#8f6fd8',rig:{legs:['#3b2f52','#c8353f','heel']},
    headBack:()=>coil(6,-142,'#e2702c','#b04f18','#f6a565',1.1),
    headMid:()=>P('M-88 16Q-114 -42 -90 -86Q-50 -130 4 -124Q60 -130 94 -84Q112 -40 90 16Q82 2 82 -22Q80 -48 56 -58Q14 -38 -42 -49Q-72 -46 -78 -20Q-78 4 -88 16Z','#e2702c')+line('M50 -72Q12 -56 -36 -66M92 -30Q92 -58 74 -74','#b04f18',6)+line('M-72 -76Q-54 -100 -24 -106','#f6a565',8)+line('M-50 -101Q6 -122 72 -94',INK,22)+line('M-50 -101Q6 -122 72 -94','#67dcd3',10)+bow(-44,-104,'#67dcd3',-24,.72),
    bodyTop:()=>sides(k=>{const d=k<0?'M-20 -36C-30 -6 -54 2 -52 48C-50 84 -46 120 -52 160':'M20 -36C30 -6 54 2 52 48C50 76 47 98 52 122',y1=k<0?160:122;return line(d,INK,31)+line(d,'#ffd23c',18)+line([28,44,60,76,92,108,124,140].filter(y=>y<y1-10).map((y,i)=>`M${k*(y>66?58:61)} ${y}h${-k*(i%2?7:14)}`).join(''),null,4.5)+P(`M${k*41} ${y1-6}H${k*63}V${y1+14}H${k*41}Z`,'#c9c4d2','stroke-width="6"')}),
    prop:[-66,116,L=>line('M-6 -30L-34 -150',INK,24)+line('M-6 -30L-34 -150','#ffd23c',13)+line('M-14 -52l12 -3M-20 -76l8 -2M-25 -100l12 -3M-31 -124l8 -2',null,4)+dot(2,-14,31,'#f95348')+dot(2,-14,15,'#ffd9d0',5)+at(6,18,fist(L.skin))]},
  chonk:{name:'Chonk',w:62,b:86,dy:52,hs:.95,skin:'#f6a24b',hc:'#c86a1e',top:'fur',c:'#f6a24b',hand:catPaw,rig:catRig(CHONK,{a:27,b:41,H:88,hip:16,pw:25,leg:40,sw:19,tw:16,tempo:2.2,rings:1,neck:TAG,marks:flat('M-39 52L-24 50L-37 60ZM-41 68L-25 67L-40 77ZM39 52L24 50L37 60ZM41 68L25 67L40 77Z','#c86a1e')}),rigBack:()=>'',
    headArt:each=>`<g transform="scale(1.05 1)">${catHead(each,CHONK)}</g>`,bodyBack:()=>catBack(CHONK,line('M-94 172L-88 148M-134 124L-108 122M-131 92L-107 94M-143 66L-121 56','#c86a1e',12)),
    torso:(L,N)=>catBody(L,CHONK,84,L._na?'':line('M-82 112L-66 116M-83 142L-64 144M82 112L66 116M83 142L64 144','#c86a1e',12)+TAG)},
  // Aida: a gray Scottish Fold. Round head, small ears folded forward, golden almond eyes.
  aida:{name:'Aida',w:82,b:86,dy:50,hs:.95,skin:'#9ba7b9',hc:'#75839a',top:'fur',c:'#9ba7b9',hand:catPaw,rig:catRig(AIDA,{a:33,b:34,H:84,hip:13,pw:21,leg:46,sw:22,tw:14.5,tempo:1.7,neck:BOW,round:1,marks:flat('M-20 26L-27 40L-20 41L-25 53L-17 53ZM20 26L27 40L20 41L25 53L17 53Z',AIDA.lite)}),rigBack:()=>'',
    headArt:each=>catHead(each,AIDA),bodyBack:()=>catBack(AIDA,line('M-126 74Q-131 58 -143 46',AIDA.dk,27)),
    torso:(L,N)=>catBust(L,AIDA,96,L._na?'':BOW)},
  gerald:{name:'Gerald',w:78,b:86,dy:34,hs:.92,skin:'#8f9bc4',hc:'#6f7aa6',top:'suit',c:'#33407a',tie:'#f95348',hand:wing,rig:{legs:['#33407a','#ff8a6a'],leg:64,TH:88,shoe:'bird',pw:24,handK:'wing',noBlink:1,b:44,pose:(j,k,ps)=>{if(ps==='walk')j.nhx*=.84},
      tail:(p,k,t,hy)=>p.path(`M-26 ${hy-30}L-84 ${hy+14}L-70 ${hy+18}L-74 ${hy+28}L-56 ${hy+26}L-54 ${hy+36}L-18 ${hy+6}Z`,'#6f7aa6',4.6)},
    // A soft feathered neck: green shimmer, then purple, ending in a scalloped edge over the collar.
    headArt:each=>P('M-66 26Q-88 -8 -76 -54Q-54 -112 6 -112Q72 -110 84 -46Q90 -4 72 30Q70 62 82 86Q88 106 70 112Q58 128 40 118Q24 134 6 122Q-12 134 -28 118Q-46 128 -58 112Q-76 106 -70 86Q-60 58 -66 26Z','#8f9bc4')
      +flat('M-63 40Q-60 62 -67 84Q-58 98 -44 88Q-32 102 -16 92Q-2 106 14 94Q30 104 44 90Q62 98 78 84Q68 62 69 40Q56 62 34 58Q14 74 -8 60Q-40 66 -63 40Z','#4db38a')+flat('M-68 86Q-73 104 -57 108Q-46 124 -28 114Q-12 130 6 118Q24 130 40 114Q57 124 69 108Q84 104 79 86Q62 100 44 92Q30 106 14 96Q-2 108 -16 94Q-32 104 -44 90Q-58 100 -68 86Z','#9270dc')
      +line('M-42 70q8 8 16 0M-4 78q8 8 16 0M34 70q8 8 16 0','#a8f0c0',5)+line('M-40 104q7 7 14 0M0 110q7 7 14 0M40 104q7 7 14 0','#c3a8f5',5)+flat('M80 -40Q86 -6 68 28Q66 60 78 84Q74 100 62 104Q58 66 52 30Q66 -14 56 -84Q76 -70 80 -40Z',INK,.14)
      +P('M-10 -110Q-14 -136 8 -146Q6 -130 14 -126Q26 -140 38 -136Q28 -122 24 -108Q6 -114 -10 -110Z','#6f7aa6')+line('M-52 -66Q-40 -88 -18 -94','#b4bee0',7)
      +each(m=>petEye(m,-31,-20,'#ff8a2a','#7480ae')+petEye(m,53,-20,'#ff8a2a','#7480ae')+(m==='mad'?line('M-64 -58L-12 -40M86 -58L36 -40',null,11):m==='sweat'?line('M-56 -56L-22 -68M78 -56L46 -68',null,8):m==='meh'?line('M-56 -54H-10M32 -62Q56 -72 78 -56',null,8):m==='sleep'?'':line('M-54 -60Q-34 -72 -14 -64M36 -64Q56 -72 76 -60',null,8))
      +(m==='love'||m==='mad'?P('M-10 26Q14 10 42 26L22 74Q16 80 11 74Z','#5b1c34')+P('M-16 26Q14 -2 48 26Q34 42 16 42Q-2 42 -16 26Z','#ffc541')+P('M4 58Q16 66 30 58L21 80Q16 84 12 80Z','#e0912a','stroke-width="6"'):P('M-14 20Q14 -4 46 20Q38 52 21 66Q16 70 11 66Q-6 50 -14 20Z','#ffc541')+line(m==='happy'?'M-10 30Q14 48 42 28':m==='sweat'?'M-8 38Q4 30 15 38T39 36':'M-9 36Q16 40 41 34',null,6)))+P('M-12 18Q-4 2 14 6Q36 0 44 18Q28 26 16 18Q2 26 -12 18Z','#fffaf2','stroke-width="6"'),
    prop:[-84,138,()=>at(0,24,line('M-16 -26V-40H18V-26',null,20)+line('M-16 -26V-40H18V-26','#c98a4a',7)+at(30,-34,P('M-9 20V-46Q0 -60 10 -46V20Z','#f0c070')+line('M-5 -34L6 -40M-5 -16L6 -22','#fff1d6',5),16)+P('M-50 -28H52V44H-50Z','#8a5232')+line('M-50 0H52','#5b3422',6)+P('M-8 -8H10V10H-8Z','#ffc541','stroke-width="5"'))+at(0,-14,wing('#8f9bc4'),180)]},
  ninja:{name:'Loud Ninja',w:82,b:70,shape:'oval',skin:'#e0a070',hc:'#2c2230',bw:13,nose:'button',top:'turtle',c:'#ff4fa0',hand:()=>fist0('#2b1b33'),rig:{legs:['#d8368a','#2b1b33','boot'],hand:'#2b1b33'},
    headBack:()=>P('M-84 -62L-168 -84L-146 -58L-176 -30L-84 -38Z','#ffd23c')+line('M-150 -56L-96 -50','#c9942a',5),
    // One keyhole opening in the hood, for the eyes, the nose and a mouth that never stays shut.
    headMid:()=>P('M-98 26Q-116 -128 0 -134Q118 -128 102 26Q102 94 42 120Q2 130 -38 120Q-98 94 -98 26ZM-78 -30Q4 -44 84 -30Q90 18 70 30Q54 38 62 56Q70 98 38 103Q4 109 -30 103Q-62 98 -52 56Q-46 38 -60 30Q-84 18 -78 -30Z','#ff4fa0','fill-rule="evenodd"')+flat('M98 26Q98 92 42 116Q76 88 72 48Q92 20 88 -30L70 -80Q104 -60 98 26Z','#c92f7c')+P('M-104 -82Q0 -114 106 -82L104 -52Q0 -80 -102 -52Z','#ffd23c')+text(2,-70,30,'SHH!',INK)+line('M-66 -112Q-44 -126 -16 -127','#ffa0cc',8),
    face:(m,stock)=>{const L=prep(LOOKS.ninja);return sides(s=>eye(L,m,s))+sides(s=>brow(L,m,s))+(m==='meh'||m==='sleep'?line('M-16 78Q8 72 34 76',null,8):P('M-40 53Q6 46 50 51Q56 98 6 101Q-46 98 -40 53Z',DARK,'stroke-width="7"')+flat('M-24 93Q4 70 36 91Q22 98 6 98Q-12 98 -24 93Z',TONGUE)+P('M-37 54Q6 47 47 52L45 65Q4 59 -35 67Z',TEETH,'stroke-width="5"'))},
    bodyTop:()=>line('M-70 14L60 230M70 14L-60 230',INK,24)+line('M-70 14L60 230M70 14L-60 230','#2b1b33',12)+`<g stroke-linecap="butt">${line('M-72 171Q0 189 72 171',INK,34)+line('M-72 171Q0 189 72 171','#ffd23c',21)}</g>`+sides(s=>dot(s*30,198,13,'#ffd23c',6)+line(`M${s*30} 200v8`,null,5)),
    prop:[-74,96,()=>at(-4,-36,P('M-16 -16L-70 -52V44L-16 14Z','#fff1d6')+P('M-16 -18H26Q36 -2 26 16H-16Z','#f95348')+P('M-76 -58H-64V50H-76Z','#ffd23c','stroke-width="6"')+line('M-92 -30L-110 -40M-94 -4H-116M-92 22L-110 32',null,7))+at(8,8,fist('#2b1b33'))]},
  turbo:{name:'Grandpa Turbo',age:2,w:82,b:80,dy:22,shape:'long',skin:'#f0b896',hair:'bald',hc:'#f4f1ea',bc:'#f4f1ea',bw:15,nose:'round',stache:1,beardc:'#f4f1ea',my:12,top:'jacket',c:'#2747a8',c2:'#fff1d6',uc:'#fff1d6',ustripe:'#f95348',rig:{sit:1,leg:64,TH:80,noBlink:1,
      pose:(j,k,ps,t)=>{if(ps==='cheer'||ps==='wave'||ps==='sew'||ps==='carry'||ps==='sleep')return;const v=Math.sin(t*31)*(ps==='walk'?1.3:.4);j.front=2;j.by=v;j.lean=ps==='walk'?.13:.03;j.nhx=38;j.nhy=-104+v;j.nex=-10;j.ney=-76;j.nr=-1.5;j.fhx=52;j.fhy=-106+v;j.fex=50;j.fey=-80;j.fr=-1.5},
      ride:(p,k,t,ps)=>{const v=ps==='walk'?Math.sin(t*31)*1.2:0;p.push(0,v,0);p.path('M-52 -26L-62 -112Q-60 -122 -48 -120L-36 -60H34V-44H-40Z','#3b2f52',4.6);p.path('M-46 -70H24Q32 -68 30 -56H-46Z','#f95348',4.6);p.pop();if(ps==='walk')for(let i=0;i<3;i++){const q=(t*2.2+i/3)%1;p.disc(-66-q*46,-12-q*16,4+q*8,'#fffaf2',3)}},
      front:(p,k,t,ps,SY)=>{const v=ps==='walk'?Math.sin(t*31)*1.2:0;
        p.push(0,v,0);p.limb(-6,-62,34,-66,40,-22,0,1,27,22,'#8a6a4a',9.2);p.path('M24 -20Q26 -34 40 -32Q58 -30 60 -18V-12H24Z','#fffaf2',4.4);
        p.limb(78,-24,68,-70,56,-112,0,1,11,9,'#c9c4d2',9.2);p.path('M-60 -14Q-62 -36 -34 -38Q-18 -36 -14 -20H54Q56 -58 74 -72Q92 -62 94 -14Z','#f95348',4.6);p.path('M-52 -18Q-40 -34 -22 -20ZM62 -20Q64 -44 76 -56L74 -40L84 -46L80 -30L88 -30L84 -18Z','#ffd23c',0);
        p.path('M44 -116L72 -106',null,13);p.path('M44 -116L72 -106',null,5,'#3b2f52');p.disc(92,-52,8,'#fff6b0',4);p.pop();
        for(const x of WHEELS){p.push(x,-11,ps==='walk'?t*14:0);p.path('M-15 0A15 15 0 1 0 15 0A15 15 0 1 0 -15 0Z','#33283f',4.6);p.path('M-7 0A7 7 0 1 0 7 0A7 7 0 1 0 -7 0Z','#c9c4d2',3);p.path('M-5 0H5M0 -5V5',null,2.4);p.pop()}}},
    headMid:()=>P('M-100 -6Q-120 -142 0 -148Q122 -142 104 -6L90 -4Q92 -46 78 -50Q0 -68 -78 -46Q-88 -40 -86 -4Z','#f95348')+flat('M100 -20Q112 -120 40 -140Q78 -110 78 -54Q90 -46 90 -10Z','#c93640')+P('M-26 -146Q-34 -100 -28 -56L32 -56Q38 -100 28 -146Z','#fff1d6')+text(2,-101,40,'90',INK)
      +P('M-88 -78Q-48 -100 2 -88Q52 -100 94 -78Q98 -50 56 -46Q22 -44 4 -60Q-14 -44 -50 -46Q-92 -50 -88 -78Z','#3b2f52')+flat('M-72 -74Q-42 -87 -14 -78Q-16 -54 -48 -54Q-74 -58 -72 -74ZM22 -78Q52 -87 80 -74Q80 -56 54 -54Q26 -54 22 -78Z','#7be0ff')+line('M-54 -62L-44 -74M42 -62L52 -74','#fff',6)},
  mime:{name:'Pascal',w:74,b:62,shape:'oval',skin:'#fbf7f4',hair:'none',hc:'#2c2230',bw:8,nose:'button',lip:'#e2314f',hat:'beret',hatc:'#e2314f',top:'turtle',c:'#fffaf2',stripe:'#2c2230',rig:{legs:['#2b1b33','#2b1b33','flat'],hand:'#fffaf2',b:29,
      pose:(j,k,ps,t)=>{if(ps!=='idle')return;const q=Math.sin(t*1.7),z=Math.sin(t*3.4);j.front=0;j.nhx=-k.tw-28;j.nhy=-(k.leg+k.TH)+24+q*9;j.nex=-k.tw-26;j.ney=-(k.leg+k.TH)+68;j.nr=3;j.fhx=k.tw+26;j.fhy=-(k.leg+k.TH)+24-q*9;j.fex=k.tw+22;j.fey=-(k.leg+k.TH)+66;j.fr=-3;j.nk=j.fk='open';j.tilt=z*.03}},
    headMid:()=>sides(s=>P(`M${s*88} 18Q${s*108} -20 ${s*90} -58L${s*66} -66Q${s*74} -34 ${s*80} -8Z`,'#2c2230'))+sides(s=>P(`M${FX+s*45} 22L${FX+s*45+9} 37L${FX+s*45} 54L${FX+s*45-9} 37Z`,INK,'stroke="none"')),
    bodyTop:()=>sides(s=>line(`M${s*50} 2L${s*42} 320`,INK,24)+line(`M${s*50} 2L${s*42} 320`,'#e2314f',12))+P('M-34 -34Q0 -14 34 -34L36 4Q0 24 -36 4Z','#e2314f')+P('M20 6L44 60L18 66L4 14Z','#e2314f'),
    // One flat hand against a pane of glass that nobody else can see.
    prop:[-82,60,()=>P('M-24 18Q-30 -4 -26 -12L-34 -34Q-28 -42 -20 -34L-14 -20L-16 -48Q-8 -56 -2 -48L2 -22L8 -48Q18 -52 20 -42L16 -18L28 -30Q38 -30 34 -20L22 2Q22 14 16 20Z','#fffaf2')+P('M-64 -96L26 -84V72L-64 92Z','#bfeeff','fill-opacity=".38" stroke="#4fb8e0" stroke-width="7"')+line('M-50 -56L-28 -76M-50 -30L-14 -64M-4 58L12 42','#fff',7)]},
  wifi:{name:'Wi-Fi Wizard',age:2,tall:.44,w:86,b:92,dy:46,hs:.84,shape:'long',skin:'#eebd97',hair:'bald',hc:'#dfe6f5',bc:'#dfe6f5',stache:1,beardc:'#dfe6f5',my:12,bw:15,nose:'hook',top:'coat',c:'#4a55c0',c2:'#67dcd3',uc:'#2f2870',rig:{legs:['#2f2870','#8a5232','flat'],long:34,b:46,TH:84,
      // The staff stands beside him, clear of the hat, so the router never hides his face.
      pose:(j,k,ps,t)=>{lowHop(j,k,ps);if(ps!=='idle'&&ps!=='walk')return;const w=ps==='walk'?Math.sin(t*9.2)*3:0;j.fhx=72+w;j.fhy=-(k.leg+k.TH)+58;j.fex=62;j.fey=j.fhy+4;j.fr=-1.5},
      front:(p,k,t,ps,SY)=>{if(ps!=='idle'&&ps!=='walk')return;const x=J_().fhx+4,y=J_().fhy;p.limb(x,4,x+1,y,x,y-62,0,1,8,8,'#a8693f',9.2);p.disc(x-3,y+3,6.5,k.hand,8);p.push(x,y-72,0,.72,.72);p.path('M-13 -10L-18 -36M13 -10L18 -36',null,9);p.path('M-13 -10L-18 -36M13 -10L18 -36',null,3.4,'#c9c4d2');p.path('M-22 -12H22Q25 -12 25 -8V8Q25 12 22 12H-22Q-25 12 -25 8V-8Q-25 -12 -22 -12Z','#fffaf2',5.4);for(let i=0;i<3;i++)p.disc(-13+i*13,0,4,(t*3+i|0)%3?'#5fce86':'#ffd23c',0);p.pop()}},
    // Beard along the jaw with a wavy tip; the mouth stays free under the moustache.
    headMid:()=>P('M-80 -8Q-98 -2 -94 22Q-104 40 -92 58Q-98 78 -80 90Q-78 110 -56 114Q-50 134 -26 132Q-14 158 16 164Q38 164 34 148Q50 138 48 122Q70 124 74 102Q94 94 88 74Q104 58 94 40Q104 22 96 6Q92 -6 84 -8Q80 24 66 42Q62 86 6 92Q-50 88 -58 42Q-74 24 -80 -8Z','#dfe6f5')+line('M-70 66Q-60 92 -40 100M-16 112Q-4 128 -2 142M34 106Q30 122 18 134M72 62Q66 86 52 96','#a9b6d2',6),
    headTop:()=>P('M-124 -30Q-60 -66 0 -66Q64 -66 128 -30Q120 -8 96 -14Q0 -46 -92 -14Q-120 -8 -124 -30Z','#6d4fd0')+P('M-82 -46Q-46 -170 -2 -232Q26 -262 74 -236Q46 -224 42 -196Q66 -110 86 -46Q0 -78 -82 -46Z','#6d4fd0')+flat('M74 -236Q46 -224 42 -196Q66 -110 82 -48L46 -58Q36 -140 14 -206Q36 -248 74 -236Z','#5238a8')+line('M-79 -54Q0 -84 83 -54','#ffd23c',12)
      +line('M-36 -118Q2 -150 40 -118M-20 -98Q2 -116 24 -98',INK,17)+line('M-36 -118Q2 -150 40 -118M-20 -98Q2 -116 24 -98','#8ff5ff',8)+dot(2,-82,8,'#8ff5ff',5),
    bodyTop:()=>line('M20 110Q60 150 30 190T50 250',INK,14)+line('M20 110Q60 150 30 190T50 250','#ffd23c',6),
    prop:[-80,120,L=>line('M0 190V-120',INK,27)+line('M0 190V-120','#a8693f',14)+at(0,-140,line('M-24 -14L-38 -62M24 -14L38 -62',INK,14)+line('M-24 -14L-38 -62M24 -14L38 -62','#c9c4d2',5)+P('M-50 -20H50Q54 -20 54 -14V14Q54 20 50 20H-50Q-54 20 -54 14V-14Q-54 -20 -50 -20Z','#fffaf2')+dot(-28,0,7,'#5fce86',4)+dot(-4,0,7,'#5fce86',4)+dot(20,0,7,'#ffd23c',4))+fist(L.skin)]},
  sock:{name:'Sir Oddsock',w:88,b:74,dy:34,hs:.9,tall:.5,skin:'#a9b2c6',top:'turtle',c:'#c4ccdc',sl:'#f95348',hc:'#f95348',rig:{legs:['#46c5bd','#ffd23c'],hand:'#a9b2c6',noBlink:1,pose:lowHop},
    // A sock pulled over a hand: round toe under the helmet, felt eyes with button pupils, a big felt mouth, striped cuff tucked in the armour.
    headArt:each=>P('M-52 128Q-50 92 -66 74Q-92 48 -86 -14Q-82 -104 2 -106Q92 -104 96 -14Q100 48 74 74Q58 92 60 128Z','#fffaf2')+flat('M-51 124Q-50 106 -56 90H64Q58 106 59 124Z','#f95348')+flat('M-52 108H60L60 118H-52Z','#fffaf2')
      +flat('M92 -14Q96 46 70 72Q55 90 57 125H34Q34 92 50 70Q76 40 70 -50Q90 -40 92 -14Z',INK,.13)+line('M-66 76Q0 104 74 76','#46c5bd',10)
      +each(m=>sides(s=>at(5+s*41,-14,m==='sleep'?line('M-24 4Q0 22 24 4',null,9):dot(0,0,30,'#fff',7)+feltEye(m==='meh'?8:m==='mad'?5:1,m==='love'?23:m==='sweat'?13:19,s<0?'#4f74dc':'#e8559a')
          +(m==='meh'?P('M-30 -3H30A30 30 0 0 0 -30 -3Z','#46c5bd','stroke-width="7"'):m==='mad'?P(`M${s*27} -14L${s*-29} 5A30 30 0 0 ${s>0?1:0} ${s*27} -14Z`,'#46c5bd','stroke-width="7"'):'')))
        +(m==='love'||m==='happy'?sides(s=>dot(5+s*70,34,10,'#ff9fb0')):'')
        +(m==='meh'||m==='sleep'?line('M-32 50Q6 44 46 50',null,8):m==='sweat'?line('M-34 52Q-24 42 -14 52T6 52T26 52T46 50',null,8):m==='mad'?P('M-44 66Q-40 34 6 34Q54 34 56 66Q6 48 -44 66Z','#b52a45')+P('M-14 53Q6 40 28 53Q6 48 -14 53Z','#ff7384','stroke-width="4"')
          :m==='happy'?P('M8 60L40 52Q46 80 28 82Q12 82 8 60Z','#ff7384','stroke-width="6"')+line('M-46 34Q6 82 58 34M-52 38L-40 30M64 38L52 30',null,8):P('M-50 30Q6 46 62 30Q58 84 6 84Q-46 84 -50 30Z','#b52a45')+P('M-22 78Q6 48 34 78Q22 84 6 84Q-10 84 -22 78Z','#ff7384','stroke-width="5"')))
      +P('M-100 -8Q-112 -138 6 -146Q124 -138 112 -8Q100 0 90 -10Q92 -46 78 -56Q6 -76 -66 -56Q-80 -46 -78 -10Q-88 0 -100 -8Z','#c4ccdc')+flat('M109 -12Q116 -114 56 -138Q88 -100 88 -52Q94 -36 93 -12Q100 -4 109 -12Z','#98a2ba')+line('M-70 -92Q-50 -120 -18 -126','#fff',8)+P('M-80 -60Q6 -92 92 -60L89 -42Q6 -72 -77 -42Z','#98a2ba')+sides(s=>dot(6+s*88,-46,7,'#ffd23c',5))
      +P('M-6 -142Q-20 -178 0 -196Q30 -218 70 -200Q104 -186 122 -200Q140 -186 122 -164Q92 -146 58 -164Q34 -172 26 -142Z','#ffd23c')+line('M40 -204L36 -168M78 -196L72 -158M106 -192L100 -156','#f95348',11),
    bodyTop:()=>P('M-46 -14Q0 18 46 -14L52 14Q0 44 -52 14Z','#98a2ba')+at(0,110,P('M-30 -40H6V6Q8 14 22 18Q40 26 30 44Q10 52 -16 40Q-30 32 -30 10Z','#ffd23c')+line('M-30 -24H6M-30 -8H6','#f95348',8))+sides(s=>dot(s*62,60,6,'#ffd23c',4)+dot(s*58,150,6,'#ffd23c',4)),
    prop:[-92,110,()=>line('M0 170V-150',INK,24)+line('M0 170V-150','#a8693f',11)+at(4,-118,P('M-2 -36L62 -30V-2Q66 12 80 18Q90 34 72 40Q46 40 40 20V4L-2 2Z','#8f5be0')+line('M20 -34V4M44 -32V8','#ffd23c',9))+fist('#a9b2c6')]},
  baron:{name:'Baron von Button',age:1,tall:.5,w:94,b:96,dy:40,shape:'oval',skin:'#f3bd9c',hair:'slick',hc:'#3a2436',bw:10,nose:'hook',top:'coat',c:'#6a2f7c',c2:'#ffc541',my:14,rig:{legs:['#3b2f52','#2b1b33','flat'],long:14},
    headMid:()=>at(0,3,P('M4 48Q-14 40 -32 50Q-50 58 -56 46Q-58 38 -50 38Q-54 28 -64 34Q-76 46 -64 60Q-44 74 -18 64Q-6 60 4 56Q14 60 26 64Q52 74 72 60Q84 46 72 34Q62 28 58 38Q66 38 64 46Q58 58 40 50Q22 40 4 48Z','#7a4a2c','stroke-width="6"'),0,.9),
    headTop:()=>P('M-70 -58L-80 -186Q0 -204 82 -186L72 -58Z','#4a2358')+flat('M78 -184L70 -60H36L42 -192Z','#351640')+line('M-72 -84Q0 -98 73 -84','#f95348',24)+line('M-60 -168L-56 -118','#7d4a90',9)+P('M-114 -58Q0 -92 118 -58Q122 -40 104 -38Q0 -66 -100 -38Q-118 -40 -114 -58Z','#4a2358')+button(4,-92,24,'#ffd23c',6)
      +line('M80 18Q104 60 94 112',null,4)+`<circle cx="47" cy="0" r="35" fill="none" stroke-width="15"/><circle cx="47" cy="0" r="35" fill="none" stroke="#ffd23c" stroke-width="6"/>`,
    // Shirt, waistcoat and coat. Every button is a different one, that is the joke.
    torso:(L,N)=>P(torso(L.w,L.b),'#fff5e2')+N+P('M-60 20L0 92L60 20V320H-60Z','#46b5ad')+line('M0 92V320',null,6)+collar('#fff5e2')+button(0,34,17,'#f95348',6)
      +[[-20,112,11,'#ffd23c'],[20,116,9,'#ff6fae'],[-21,146,9,'#fff1d6'],[19,146,11,'#f95348'],[-18,178,11,'#8f5be0'],[21,176,9,'#ffd23c']].map(b=>button(b[0],b[1],b[2],b[3],4)).join('')
      +sides(k=>sleeve(L,k,L.c))+panels({...L,gap:46},L.c)+sides(k=>P(`M${k*30} -24Q${k*66} -36 ${k*76} 4L${k*62} 108L${k*32} 44Z`,'#8a4a9c','stroke-width="6"'))+sides(k=>[[56,20,11,'#ffd23c'],[54,60,9,k<0?'#ff6fae':'#5fce86'],[70,142,10,k<0?'#5b7be8':'#f95348'],[74,186,9,k<0?'#ffd23c':'#46c5bd']].map(b=>button(k*b[0],b[1],b[2],b[3],4)).join(''))},
  yeti:{name:'Kevin',w:122,b:128,dy:18,hs:1,skin:'#9fd0ee',hc:'#eef6ff',bc:'#c4d8ea',bw:16,sp:1,es:1.06,nose:'round',my:4,top:'fur',c:'#eef6ff',hand:()=>paw('#9fd0ee'),rig:{fur:'#eef6ff',hand:'#9fd0ee',leg:66,TH:106,b:58,pw:40,hip:25,shoe:'paw',lids:1,oneWay:1,
      // Shaggy outline instead of a hem, and blue feet and eyelids.
      pose:(j,k,ps)=>{if(ps==='walk'){j.nhx*=.74;j.fhx*=.74}if(k.yeti)return;k.yeti=1;k.skin='#9fd0ee';if(!k.pk)k.pcD=k.pcF='#c4d8ea';if(k.puff!==undefined)return;k.slD=k.slF='#c4d8ea';k.fbT=YFUR;k.tart=()=>`<svg viewBox="-78 -44 156 190"><g stroke="${INK}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round">${P(YFUR,'#eef6ff')+flat('M54 32L57 34Q52 44 53 54L60 59Q55 68 55 80L61 87Q56 96 53 103L53 112Q46 109 41 109L37 116Q30 112 24 111L20 114Q40 92 36 40Z','#c4d8ea')+flat('M-34 46L-28 58L-20 49L-13 61L-4 50L4 61L12 48Q-10 42 -34 46ZM-40 76L-34 88L-26 79L-19 91L-10 78Q-26 73 -40 76ZM2 82L8 94L16 85L23 96L31 82Q16 78 2 82Z','#cfe0f0')}</g></svg>`}},
    headArt:(each,L)=>sides(s=>P(`M${s*66} -96Q${s*70} -138 ${s*104} -150Q${s*112} -112 ${s*92} -76Z`,'#ffe2a0')+line(`M${s*80} -116l${s*20} 4`,'#d9a850',6))+P(bumps(0,-4,122,118,0,360,17)+'Z','#eef6ff')+flat('M112 -30Q124 60 52 104Q20 116 -10 114Q86 90 92 -20Z','#c4d8ea')
      +P('M-82 -14Q-84 -64 -40 -62Q-14 -62 4 -46Q24 -64 50 -62Q92 -60 88 -10Q94 66 44 88Q4 98 -38 88Q-88 66 -82 -14Z','#9fd0ee')+flat('M84 -20Q92 66 44 85Q14 92 -8 90Q62 66 66 -40Z','#7fb4d8')+P('M-42 -96Q-30 -78 -36 -58Q-14 -66 -8 -86Q0 -60 22 -58Q18 -78 30 -94','#eef6ff')
      +each(m=>sides(s=>eye(L,m,s))+sides(s=>brow(L,m,s))+yetiMouth(m))+P('M-14 18Q6 4 26 18Q24 38 6 38Q-10 38 -14 18Z','#4a7fb0','stroke-width="6"'),
    torso:(L,N)=>sides(k=>L._na?'':P(`M${k*98} 24Q${k*134} 30 ${k*142} 66L${k*156} 80L${k*146} 92L${k*159} 112L${k*148} 124L${k*161} 146L${k*150} 158V320H${k*106}Z`,k>0?'#c4d8ea':'#eef6ff'))+P(torso(L.w,L.b),'#eef6ff')+flat(`M${L.w-6} 34Q${L.b-4} 130 ${L.b-4} 320H${L.b-46}Q${L.b-10} 150 ${L.w-34} 60Z`,'#c4d8ea')
      +flat('M-34 92L-22 118L-6 98L8 122L24 98L38 118L52 92Q10 78 -34 92ZM-86 152L-74 178L-58 158L-44 182L-26 154Q-56 142 -86 152ZM12 158L24 184L40 164L54 188L72 160Q42 148 12 158Z','#cfe0f0'),
    over:()=>P('M-92 -14Q0 40 92 -14Q112 20 88 38Q0 82 -88 38Q-112 20 -92 -14Z','#f95348')+P('M-66 44L-26 56L-34 150L-76 142Z','#f95348')+line('M-80 6Q0 52 80 6M-68 78L-32 86M-70 110L-34 118','#ffd23c',8),
    prop:[-92,160,()=>line('M0 60V-70',INK,24)+line('M0 60V-70','#a8693f',11)+at(-46,-64,P('M-52 -40H52V38H-52Z','#ffe2a0')+text(0,-6,27,'HOODIE',INK)+text(0,26,30,'PLZ','#f95348'),-5)+paw('#9fd0ee')]},
  baby:{name:'Baby CEO',age:0,w:60,b:60,dy:86,hs:1.12,shape:'round',skin:'#ffd9bd',hair:'none',hc:'#8a5232',bc:'#8a5232',bald:1,bw:9,nose:'button',es:1.1,top:'suit',c:'#3b3f63',tie:'#f95348',rig:{sit:1,leg:88,TH:56,legs:['#3b3f63','#2b1b33','flat'],b:30,
      pose:(j,k,ps,t)=>{j.jump=0;if(ps==='idle'||ps==='walk'){j.by=Math.sin(t*(ps==='walk'?9:2))*(ps==='walk'?1.5:.6);j.lean=0;const y=-(k.leg+k.TH);j.nhx=-k.tw-8;j.nhy=y+46;j.nex=-k.tw-24;j.ney=y+34;j.nr=-.5;j.fhx=k.tw+14;j.fhy=y+34+Math.max(0,Math.sin(t*3))*-14;j.fex=k.tw+22;j.fey=y+44;j.fr=-2}},
      ride:(p,k,t,ps)=>{p.limb(0,-26,0,-40,0,-66,0,1,10,10,'#c9c4d2',9.2);p.path('M-44 -20Q0 -36 44 -20L42 -11Q0 -24 -42 -11Z','#3b2f52',4.6);for(const x of CASTERS){p.disc(x,-8,8,'#33283f',9);p.disc(x,-8,3,'#c9c4d2',0)}
        p.path('M-56 -78L-62 -196Q-58 -222 0 -224Q58 -222 62 -196L56 -78Z','#8a4a34',4.8);p.path('M-46 -86L-51 -190Q-48 -209 0 -211Q48 -209 51 -190L46 -86Z','#a85f42',0);p.disc(-26,-176,3.4,'#5b2f22');p.disc(26,-176,3.4,'#5b2f22');p.disc(-26,-130,3.4,'#5b2f22');p.disc(26,-130,3.4,'#5b2f22')},
      front:(p,k,t,ps)=>{p.path('M-54 -92Q0 -104 54 -92Q62 -80 54 -66Q0 -58 -54 -66Q-62 -80 -54 -92Z','#a85f42',4.8);const s=Math.sin(t*5)*.18;for(let i=0;i<2;i++){p.push(i?15:-15,-84,i?s-.12:.12-s);p.path('M-9 -10H9V16H-9Z','#3b3f63',4.4);p.path('M-10 14H10Q14 24 8 28H-8Q-14 24 -10 14Z','#fffaf2',4.4);p.pop()}p.path('M-66 -118H-46Q-42 -118 -42 -112V-104H-70V-112Q-70 -118 -66 -118ZM46 -118H66Q70 -118 70 -112V-104H42V-112Q42 -118 46 -118Z','#5b2f22',4.4)}},
    headTop:()=>line('M4 -96Q-10 -132 16 -138Q40 -138 32 -118Q22 -108 14 -120',null,15)+line('M4 -96Q-10 -132 16 -138Q40 -138 32 -118Q22 -108 14 -120','#8a5232',6),
    // A real baby face, low and round, that is trying very hard to look strict.
    face:m=>{
      const ey=s=>at(4+s*39,12,m==='sleep'?line('M-20 0Q0 16 20 0',null,8):m==='mad'?line(`M${s*20} -12L${s*-14} 2L${s*20} 14`,null,10):`<ellipse rx="25" ry="28" fill="#fffaf0"/>`+dot(2,m==='meh'?6:2,m==='love'?21:m==='sweat'?10:18,m==='sweat'?INK:'#4a2a22')+dot(-5,m==='meh'?1:-7,m==='sweat'?3.5:7,'#fff')+(m==='love'?dot(9,10,4.5,'#fff'):'')
          +(m==='meh'?P('M-25 -2H25A25 28 0 0 0 -25 -2Z','#f5c6a6','stroke-width="6"'):'')),
        br={happy:[-34,-24],love:[-32,-36],meh:[-28,-24],sweat:[-20,-36],mad:[-34,-14],sleep:[-20,-18]}[m];
      return sides(s=>`<ellipse cx="${4+s*66}" cy="50" rx="17" ry="12" fill="#ff7d86" stroke="none" opacity=".5"/>`)+sides(ey)+sides(s=>line(`M${4+s*52} ${br[0]-(m==='meh'&&s>0?10:0)}L${4+s*24} ${br[1]-(m==='meh'&&s>0?14:0)}`,'#8a5232',11))
        +(m==='love'?P('M-26 58Q6 68 36 56Q34 88 6 88Q-22 88 -26 58Z',DARK)+flat('M-12 84Q6 68 22 83Q14 88 6 88Q-4 88 -12 84Z',TONGUE)+P('M-1 63H12V73Q6 77 -1 73Z','#fffaf2','stroke-width="4"')
        :m==='mad'?P('M-30 88Q-34 54 6 54Q44 54 40 88Q6 76 -30 88Z',DARK)+flat('M-14 80Q6 62 26 80Q6 74 -14 80Z',TONGUE)+drop(-66,32,.7)+drop(76,32,.7)
        :P('M-20 60Q6 48 30 60Q42 74 28 86Q6 94 -18 86Q-32 74 -20 60Z','#46c5bd')+dot(5,73,12,'#ffd23c',6)+(m==='sweat'?line('M-34 56l-10 -5M44 56l10 -5',null,5):''))},
    prop:[-52,110,L=>P('M-22 -30H22V20H-22Z','#fff')+P('M-26 -70H26V20H-26Z','#dff6ff')+flat('M-22 -34H22V16H-22Z','#fff')+P('M-30 -86H30V-68H-30Z','#f95348')+P('M-17 -88Q-17 -104 -7 -106Q-9 -120 0 -120Q9 -120 7 -106Q17 -104 17 -88Z','#ffcfa0')+line('M-18 -52H-4M-18 -36H-4M-18 -20H-4',null,4)+at(0,14,fist(L.skin))]},
  human:{name:'Definitely Human',tall:.5,w:84,b:80,dy:26,shape:'heart',skin:'#8bd45f',hair:'none',hc:'#8bd45f',nose:'button',top:'coat',c:'#d0b178',c2:'#8a5232',uc:'#fff5e2',hand:tent,rig:{legs:['#8bd45f','#8bd45f'],long:40,b:42,shoe:'slime',handK:'tent',noBlink:1,pose:lowHop},
    headBack:()=>sides(s=>line(`M${s*34} -100Q${s*40} -160 ${s*66} -178`,INK,17)+line(`M${s*34} -100Q${s*40} -160 ${s*66} -178`,'#8bd45f',7)+dot(s*70,-184,15,'#ff6fae',7)+dot(s*70-4,-189,4,'#fff')),
    headMid:()=>P('M-74 -56Q-86 -134 -30 -132Q4 -120 38 -132Q90 -134 78 -56Z','#8a6a4a')+line('M-74 -70Q0 -92 78 -70','#3b2f52',18)+P('M-120 -48Q0 -96 124 -48Q130 -28 108 -28Q0 -58 -104 -28Q-126 -28 -120 -48Z','#8a6a4a')+line('M-60 -112Q-44 -122 -28 -118','#b08a62',7),
    // Joke-shop disguise: pale lenses, so the black alien eyes read clearly, with a pink nose and moustache clipped underneath.
    face:m=>sides(s=>at(5+s*42,0,dot(0,0,36,m==='mad'?'#ffd9b8':'#e4f8f2',9)+(m==='love'?line('M-20 8Q0 -20 20 8',null,9):m==='sleep'?line('M-20 0Q0 16 20 0',null,9):`<ellipse cx="2" cy="${m==='meh'?6:2}" rx="${m==='sweat'?12:17}" ry="${m==='sweat'?14:22}" fill="${INK}" stroke="none" transform="rotate(${s*-12})"/>`+dot(-4,m==='meh'?4:-6,m==='sweat'?4:6,'#fff')+(m==='meh'?P('M-36 -4H36A36 36 0 0 0 -36 -4Z','#74bd4b','stroke-width="8"'):m==='mad'?P(`M${s*33} -14L${s*-34} 8A36 36 0 0 ${s>0?1:0} ${s*33} -14Z`,'#74bd4b','stroke-width="8"'):''))))+line('M-2 -6Q5 -14 12 -6',null,9)
        +(m==='love'||m==='sweat'||m==='mad'?P('M-30 74Q6 68 42 74Q36 98 6 98Q-24 98 -30 74Z','#fffaf2')+line('M-10 73V96M6 71V97M22 73V96',null,4):line('M-30 80Q6 '+(m==='meh'?'78':'98')+' 42 78',null,8))
        +P('M6 38Q-20 42 -38 58Q-46 64 -56 58Q-48 80 -22 74Q-4 72 6 62Q16 72 34 74Q60 80 68 58Q58 64 50 58Q32 42 6 38Z','#5b3422')+P('M-4 2Q-22 28 -14 40Q6 54 28 40Q36 28 16 2Q6 -4 -4 2Z','#ffb3a0')+line('M-4 18Q-8 26 -6 32','#ffe0d6',5),
    bodyTop:()=>at(2,112,P('M-42 -26H42V28H-42Z','#fffaf2','stroke-width="6"')+P('M-42 -26H42V-4H-42Z','#f95348','stroke-width="6"')+text(0,-9,14,'HELLO I AM','#fff')+text(0,19,20,'HUMAN',INK),-4)+line('M-80 190Q0 204 80 190',INK,28)+line('M-80 190Q0 204 80 190','#8a6a4a',16)+P('M-14 176H18V212H-14Z','#ffc541','stroke-width="6"'),
    prop:[-72,92,()=>at(-4,-40,P('M-6 44Q-52 10 -40 -52L-46 -66L-32 -68L-28 -54Q-20 0 20 28Q14 46 -6 44Z','#ffd23c')+line('M-24 -26Q-14 6 8 28','#c9942a',5),6)+tent('#8bd45f')]}
});
// ---------- the parody crew ----------
// Small shared parts. tash = a tidy moustache, plus a chin beard if one is given. The mouth always stays free.
const tash=(c,chin)=>P('M4 45Q-18 36 -38 48Q-52 56 -56 66Q-38 62 -20 58Q-8 55 4 56Q18 55 32 57Q48 60 64 64Q58 54 46 47Q26 36 4 45Z'+(chin||''),c,'stroke-width="6"');
// Jason's cap with his own short hair under it. Not enumerable, so random customers never wear it and keep their looks.
Object.defineProperty(HATS,'skipper',{value:(c,L)=>sides(k=>P(`M${k*88} 14Q${k*98} -20 ${k*92} -56H${k*74}Q${k*80} -30 ${k*78} -8Z`,L.hc))+P('M-94 -50Q-104 -142 2 -146Q106 -142 98 -52Q50 -78 0 -76Q-52 -74 -94 -50Z',c)+flat('M94 -56Q100 -134 30 -142Q66 -116 62 -72Z',shade(c,-.18))+dot(2,-147,8,shade(c,-.2),5)+line('M-72 -92Q-60 -122 -34 -130',shade(c,.25),7)
  +at(4,-110,P('M-25 -18Q0 -25 25 -18Q31 0 25 18Q0 25 -25 18Q-31 0 -25 -18Z','#fff1d6','stroke-width="5"')+line('M0 -10V12M-7 -5H7M-13 3Q-10 13 0 13Q10 13 13 3','#2c8f92',5))
  +P('M-72 -62Q-20 -84 50 -78Q124 -68 152 -34Q156 -22 142 -23Q92 -50 20 -56Q-30 -58 -62 -47Q-80 -52 -72 -62Z',shade(c,-.25))+line('M-40 -66Q40 -76 108 -50',c,6)});
const spool=(x,y,s,r=0)=>at(x,y,P('M-20 -26H20V26H-20Z','#7be03a','stroke-width="7"')+line('M-16 -14L16 -20M-16 -2L16 -8M-16 10L16 4M-16 22L16 16','#3f9c1e',5)+P('M-28 -38H28V-24H-28Z','#e0a860','stroke-width="7"')+P('M-28 24H28V38H-28Z','#e0a860','stroke-width="7"'),r,s);
const mic=()=>P('M-9 -30H9L6 34H-6Z','#4a4752','stroke-width="6"')+dot(0,-48,23,'#c9c4d2',7)+line('M-14 -58L10 -36M-4 -66L18 -46M-18 -46L-2 -32M14 -60L-12 -36','#8f8a9c',4);
// Something held up in the far hand, for the small full-body people.
const heldUp=(on,d)=>(p,k,t,ps)=>{if(ps==='sew'||ps==='carry'||ps==='hold'||ps==='sleep')return;const j=J_();p.push(j.fhx+on[0],j.fhy+on[1],on[2]||0);d(p,t);p.pop()};
const raise=(j,k,ps,t)=>{if(ps!=='idle')return;const y=-(k.leg+k.TH);j.fhx=k.tw+24;j.fhy=y+22+j.br;j.fex=k.tw+26;j.fey=y+56;j.fr=-2.7};
const inkRim=(d,c,w=6)=>line(d,INK,w+8)+line(d,c,w);
Object.assign(LOOKS,{
  walter:{name:'Walter Black',w:84,b:82,shape:'long',skin:'#f0bd93',hair:'bald',hc:'#9a5a34',bc:null,bw:12,nose:'round',my:4,top:'shirt',short:1,c:'#a9cdf2',hand:()=>fist0('#a45fd0'),
    rig:{legs:['#565a72','#2b2734','boot'],hand:'#a45fd0',noBlink:1},
    headMid:()=>sides(s=>P(bumps(s*84,-22,20,30,s<0?80:-100,s<0?280:100,4)+'Z','#9a5a34'))+tash('#9a5a34','M-30 100Q4 112 40 98Q48 118 32 132Q6 144 -20 132Q-38 120 -30 100Z')+line('M-30 -78Q-4 -86 22 -79',shade('#f0bd93',-.25),5),
    headTop:()=>sides(s=>`<rect x="${FX+s*XE-36}" y="-31" width="72" height="62" rx="24" fill="#fff" fill-opacity=".1" stroke-width="7"/>`)+line('M-2 -6Q5 -11 12 -6M-73 -8L-82 -11M83 -8L88 -11',null,7),
    bodyTop:()=>line('M-46 78L-58 -2M46 78L58 -2',INK,20)+line('M-46 78L-58 -2M46 78L58 -2','#33375e',9)+P('M-54 66H54L62 150Q88 160 88 196V320H-88V196Q-88 160 -62 150Z','#33375e')+dot(-46,78,8,'#ffc531',5)+dot(46,78,8,'#ffc531',5)
      +P('M-22 158Q-38 142 -48 130Q-52 118 -42 120L-26 132L-30 104Q-26 94 -18 104L-10 126L-4 96Q4 88 10 98L10 126L24 102Q34 98 34 108L26 134L42 130Q50 134 42 142L22 160Q0 176 -22 158Z','#b56fe0','stroke="none"')+dot(-44,102,5,'#b56fe0')+dot(46,162,6,'#b56fe0')+line('M-60 210H60M0 210V300','#565c92',5)},
  monty:{name:'Monty Fontana',w:78,b:68,dy:30,shape:'heart',skin:'#f4c39c',hair:'none',hc:'#38222e',bw:11,nose:'sharp',ex:['studs','mole'],tall:.5,top:'suit',gap:6,c:'#f0705f',rig:{legs:['#f0705f','#fff1d6']},
    headMid:()=>P('M-88 16Q-110 -10 -100 -52Q-118 -84 -90 -108Q-104 -150 -52 -158Q-10 -196 54 -182Q120 -172 116 -116Q112 -76 90 -52Q100 -10 90 14L82 -8L80 -44Q40 -34 4 -58Q-40 -42 -74 -46L-80 -4Z','#38222e')+flat('M6 -61Q-36 -104 0 -146Q20 -168 48 -176Q70 -178 88 -166Q46 -150 36 -116Q30 -84 52 -50Q28 -48 6 -61Z','#e4e0ee')+line('M22 -68Q0 -108 30 -140Q42 -154 60 -162','#b9b3cc',5)+line('M-72 -118Q-54 -142 -22 -148M-74 -72Q-60 -62 -40 -64','#6b4456',8),
    torso:(L,N)=>P(torso(L.w,L.b),'#fff5e2')+N+sides(k=>sleeve(L,k,L.c))+panels(L,L.c)+flat('M-20 110H8Q26 150 26 320H-20Z',L.c)+line('M8 116Q26 150 26 320',null,6)+lapels(shade(L.c,.16),122),
    bodyTop:()=>P('M-30 -20L-56 -12L-40 44L-4 74Q-18 30 -30 -20ZM30 -20L56 -12L40 44L4 74Q18 30 30 -20Z','#1fa39a','stroke-width="6"')+line('M-22 14Q-14 50 0 66M22 14Q14 50 0 66','#ffc531',4)+inkRim('M0 66Q12 62 8 54Q0 48 -6 56M0 66L-26 88H26Z','#ffc531',5)+[[-26,140],[46,140],[-26,186],[46,186]].map(a=>dot(a[0],a[1],8,'#ffc531',5)).join('')+P('M46 104L54 88L61 98L69 88L74 104Z','#fff8ee','stroke-width="4"')},
  tyke:{name:'Tyke Bison',w:116,b:96,hs:.94,dy:6,shape:'round',skin:'#a5683f',hair:'none',hc:'#2c1f2b',bw:14,nose:'broad',tooth:'gap',top:'tank',c:'#33375e',
    hand:()=>at(-6,-3,P('M-38 10Q-46 -44 0 -48Q48 -46 44 4Q42 30 20 34H-18Q-34 32 -38 10Z','#e8343c')+P('M-34 -10Q-54 -14 -50 8Q-46 24 -26 18Q-14 6 -34 -10Z','#e8343c')+line('M4 -36Q26 -34 30 -14','#ff8a86',7)+P('M-20 30H22V44H-20Z','#fffaf2','stroke-width="6"'),0,.82),
    // He walks with his guard up. The big gloves stay close to him, so no picture cuts them off.
    rig:{legs:['#33375e','#ffc531','boot'],hand:'#e8343c',handK:'glove',short:1,lw:24,pw:38,hip:22,noBlink:1,
      pose:(j,k,ps,t)=>{const y=-(k.leg+k.TH);if(ps==='walk'){const q=Math.sin(t*9.2)*6;j.front=1;j.nhx=-22+q;j.nhy=y+58-q;j.nex=-k.tw-14;j.ney=y+70;j.nr=2.9;j.fhx=34+q;j.fhy=y+54+q;j.fex=k.tw+10;j.fey=y+70;j.fr=-2.9}else if(ps==='cheer'||ps==='wave'){j.nhx+=ps==='cheer'?16:0;j.fhx-=16}else if(ps==='sew'){j.fhx-=30;j.nhx-=22;j.fr=2.6;j.nr=2.8;j.nhy+=14;j.fhy+=16}}},
    headMid:()=>P('M-92 -6Q-108 -62 -80 -96Q-46 -124 0 -122Q48 -124 82 -96Q110 -62 94 -6L84 -18Q86 -44 74 -54Q40 -66 0 -64Q-40 -66 -72 -54Q-84 -44 -82 -18Z','#2c1f2b')+line('M-60 -88Q-36 -102 -8 -102','#5b4456',7),
    face:(m,stock)=>m!=='happy'?stock():(L=>sides(s=>eye(L,m,s))+sides(s=>brow(L,m,s))+mouth(L,'love'))(prep(LOOKS.tyke)),
    bodyTop:()=>line('M-34 -10Q0 74 34 -10','#ffc531',8)+at(0,128,P('M-22 -12Q-48 -10 -50 -38Q-32 -22 -16 -28Q0 -36 16 -28Q32 -22 50 -38Q48 -10 22 -12L15 18Q0 30 -15 18Z','#ffc531','stroke-width="6"')+dot(-10,-9,4,INK)+dot(10,-9,4,INK)+line('M-5 13h.1M5 13h.1',null,6))+line('M-96 206Q0 220 96 206',INK,42)+line('M-96 206Q0 220 96 206','#ffc531',30)},
  labdex:{name:'Lab Dex',w:76,b:62,dy:-4,hs:.86,shape:'heart',skin:'#f4c39c',hair:'none',hc:'#8a3f2c',bc:null,bw:10,nose:'button',ex:['freckles'],top:'tee',c:'#3f5a43',c2:'#6f9a72',hand:()=>fist0('#5aa2ee'),rig:{legs:['#565365','#33283f'],hand:'#5aa2ee',pose:(j,k,ps,t)=>raise(j,k,ps,t),
      front:heldUp([2,-8],p=>{p.path('M-8 -12H8Q12 -6 11 14H-11Q-12 -6 -8 -12Z','#ff8fa3',4.4);p.path('M-5 -12V-20H6V-12ZM8 -20H-14V-28H4Q10 -28 8 -20Z','#fffaf2',4)})},
    headMid:()=>P('M-90 14Q-112 -22 -100 -62L-120 -58Q-112 -92 -84 -104L-98 -118Q-50 -146 -8 -132Q40 -156 74 -122L96 -124L92 -104Q118 -70 100 -26L92 12L82 -8L80 -40Q58 -34 42 -54Q34 -30 6 -34Q12 -48 2 -58Q-24 -26 -60 -34L-50 -50Q-72 -38 -80 -4Z','#8a3f2c')+line('M-66 -84Q-34 -114 6 -104M20 -112Q58 -112 78 -84M-20 -74Q0 -82 16 -78','#c46a48',7),
    bodyTop:()=>P('M-13 24H13V104H-13Z','#55795a','stroke-width="5"')+[44,66,88].map(y=>dot(0,y,5,'#f3dcb4',3.5)).join('')+line('M34 112V90M46 112V94','#fffaf2',5)+dot(34,88,5,'#7be0ff',3)+dot(46,92,5,'#ff8fa3',3)+P('M25 106H56V134Q40 142 25 134Z','#55795a','stroke-width="5"'),
    // Stain spray, always ready.
    prop:[-74,92,L=>at(0,-14,P('M-22 -8Q-22 -28 -8 -32H12Q26 -28 26 -8L28 40H-24Z','#ff8fa3')+P('M-12 -32V-46H-34V-62H8Q22 -62 20 -44L16 -32Z','#fffaf2')+line('M-16 -44Q-24 -36 -20 -26',null,7)+dot(-48,-54,5,'#7be0ff',4)+dot(-64,-66,6,'#7be0ff',4)+dot(-64,-44,5,'#7be0ff',4))+at(0,16,fist0('#5aa2ee'))]},
  weeknight:{name:'The Weeknight',w:84,b:70,dy:34,hs:.84,tall:.46,shape:'oval',skin:'#a0633f',hair:'afro',hc:'#4a2b40',bw:11,nose:'broad',top:'coat',c:'#a62c52',c2:'#2b2230',uc:'#41365e',rig:{legs:['#41365e','#2b2230','flat'],long:0,noBlink:1,pose:(j,k,ps,t)=>raise(j,k,ps,t),
      front:heldUp([2,-4,.22],p=>{p.path('M-4 -24H4L3 16H-3Z','#4a4752',4.4);p.disc(0,-32,10,'#c9c4d2',9);p.path('M-6 -36L4 -27M-1 -40L7 -32',null,2,'#8f8a9c')})},
    headMid:()=>tash('#4a2b40','M-12 94Q4 99 20 93Q26 106 18 115Q6 121 -6 116Q-18 108 -12 94Z'),
    face:(m,stock)=>(L=>(m==='happy'?line('M-18 74Q12 90 38 66M34 62Q42 62 44 70',null,8):mouth(L,m))+sides(s=>brow(L,m,s)))(prep(LOOKS.weeknight))+at(0,m==='sweat'?14:m==='love'?-3:0,sides(s=>at(FX+s*41,0,P('M-34 -18Q0 -26 34 -18Q37 10 21 23Q0 31 -21 23Q-37 10 -34 -18Z','#4350a8')+flat('M-29 5Q0 11 29 5Q26 14 17 18Q0 25 -17 18Q-26 14 -29 5Z','#9a7fe6')+line('M-15 -11L-21 1M-2 -12L-10 4','#dfe8ff',6)))+line('M-7 -11Q5 -17 17 -11M-71 -11L-84 -14M81 -11L87 -13',null,8)),
    bodyTop:()=>line('M0 40V300','#5f5284',5)+[70,110,150].map(y=>dot(0,y,5,'#8a7cb4',3)).join('')+P('M40 8A14 14 0 1 0 56 26A19 19 0 0 1 40 8Z','#ffc531','stroke-width="5"'),
    prop:[-78,64,L=>at(6,-22,mic(),16)+fist(L.skin)]},
  blake:{name:'Blake',w:108,b:104,hs:.92,shape:'square',skin:'#c98a5c',hair:'none',hc:'#3a2834',bw:13,nose:'broad',ex:['studs'],top:'puffer',c:'#86bdf0',uc:'#fff8ee',rig:{legs:['#33303c','#fff8ee']},
    headMid:()=>P('M-88 4Q-102 -62 -78 -94Q-46 -120 0 -118Q50 -120 82 -94Q106 -62 90 4L80 -14Q84 -40 72 -54Q36 -64 0 -62Q-36 -64 -68 -54Q-82 -40 -78 -14Z','#3a2834')+line('M-58 -86Q-34 -100 -4 -101','#6b5060',7)
      +P('M-86 2Q-80 40 -66 56Q-50 40 -22 47Q4 40 32 47Q56 40 72 56Q84 40 88 2Q94 62 80 92Q52 122 4 122Q-46 122 -76 92Q-90 62 -86 2ZM4 57Q-28 52 -40 66Q-38 88 -16 93Q8 97 34 93Q52 86 52 64Q38 52 4 57Z','#3a2834','fill-rule="evenodd" stroke-width="6"')+line('M-66 78Q-50 104 -20 109','#6b5060',7),
    bodyTop:()=>line('M-32 6Q-24 70 0 84Q24 70 32 6',INK,15)+line('M-32 6Q-24 70 0 84Q24 70 32 6','#ffc531',7)+at(0,98,P('M0 22Q-30 0 -20 -16Q-10 -26 0 -10Q10 -26 20 -16Q30 0 0 22Z','#ffc531','stroke-width="6"')+line('M-10 -8Q-12 -2 -8 3','#fff2b8',5))},
  trevor:{name:'Trevor',w:92,b:84,dy:4,shape:'square',skin:'#e9ad84',bald:1,hair:'none',hc:'#5a3524',bw:16,nose:'hook',es:.95,top:'vest',c:'#b3474a',uc:'#fff1d6',arm:'s',sl:'#b3474a',rig:{legs:['#5d5866','#8a5232','boot']},
    // Wild side hair that runs into bushy sideburns, and one proud tuft on top.
    headMid:()=>P('M-34 -92L-52 -122L-22 -114L-10 -148L10 -118L38 -140L34 -92Q0 -104 -34 -92Z','#5a3524')+sides(k=>P(`M${k*64} 86Q${k*92} 86 ${k*98} 58L${k*116} 46L${k*102} 30L${k*128} 10L${k*106} -4L${k*132} -34L${k*104} -40L${k*116} -78L${k*88} -72L${k*78} -98L${k*62} -84Q${k*76} -60 ${k*76} -30Q${k*72} 0 ${k*76} 22Q${k*58} 34 ${k*56} 60Q${k*54} 80 ${k*64} 86Z`,'#5a3524'))+line('M-92 -46Q-94 -20 -92 2M-78 44Q-74 60 -78 70M-8 -112L-4 -126','#8f5a3e',7)+line('M-34 -74Q2 -84 40 -74',shade('#e9ad84',-.25),5),
    torso:(L,N)=>P(torso(L.w,L.b),L.uc)+N+crew('#46c5bd')+at(0,14,PRINT.smile('#ffc541'),0,.76)+sides(k=>bareArm(L,k)+sleeve(L,k,L.c,92))+panels({...L,gap:54},L.c)+sides(k=>P(`M${k*30} -22L${k*60} -8L${k*62} 34L${k*44} 58Z`,shade(L.c,.2),'stroke-width="6"')),
    bodyTop:()=>sides(k=>P(`M${k*50} 112H${k*78}V130Q${k*64} 140 ${k*50} 130Z`,shade('#b3474a',-.14),'stroke-width="5"')+dot(k*64,122,3.5,'#ffc541'))},
  jason:{name:'Jason Lorito',w:106,b:86,hs:.86,dy:6,shape:'square',skin:'#e9ad84',hair:'none',hc:'#7a4a2c',hat:'skipper',hatc:'#7d7a45',bw:13,nose:'sharp',my:8,es:.94,top:'tank',c:'#bdb5b0',rig:{legs:['#3a4a78','#8a5232','boot']},
    headMid:()=>tash('#7a4a2c'),
    bodyTop:()=>line('M-46 96V230M-23 108V236M23 108V236M46 96V230','#a29a96',5)+line('M-26 -10Q-20 50 0 84Q20 50 26 -10',INK,13)+line('M-26 -10Q-20 50 0 84Q20 50 26 -10','#46c5bd',6)+P('M-20 80H20V126H-20Z','#fffaf2','stroke-width="6"')+flat('M-17 83H17V93H-17Z','#46c5bd')+dot(-7,105,6,'#e9ad84',3)+line('M4 103H12M-11 118H12','#a29a96',4)},
  profzip:{name:'Prof. Zip',age:2,w:74,b:72,dy:44,hs:.84,tall:.46,shape:'oval',skin:'#ecc6a6',hair:'none',hc:'#a5e8d8',bc:'#dff8f0',bw:12,nose:'round',my:10,top:'coat',c:'#d3b0ec',c2:'#a45fd0',uc:'#33375e',rig:{legs:['#8a4fc0','#8a5232','flat'],long:38,b:44,noBlink:1,pose:(j,k,ps,t)=>raise(j,k,ps,t),
      front:heldUp([4,-16],(p,t)=>{p.disc(0,0,19+Math.sin(t*4)*2,'rgba(140,240,70,.3)',0);p.path('M-9 -10H9V10H-9Z','#7be03a',4.4);p.path('M-7 -3L7 -6M-7 4L7 1',null,2.4,'#3f9c1e');p.path('M-12 -15H12V-9H-12ZM-12 9H12V15H-12Z','#e0a860',4)})},
    // Clouds of hair at the sides, one big curl on top, zip-pull goggles pushed up on the forehead.
    headBack:()=>sides(s=>P(bumps(s*88,-34,50,62,0,360,9)+'Z','#8fdccb')),
    headMid:()=>P('M-80 -34Q-104 -84 -66 -104Q-84 -140 -40 -146Q-30 -186 18 -176Q66 -184 60 -142Q58 -124 38 -128Q78 -126 82 -96Q104 -76 84 -34Q62 -72 4 -72Q-54 -72 -80 -34Z','#a5e8d8')+line('M-52 -108Q-36 -128 -8 -126M-18 -158Q8 -164 28 -152','#e6fbf5',8)+line('M34 -128Q20 -130 18 -144','#5fb8a6',6)
      +line('M-84 -62Q0 -90 90 -62',null,22)+line('M-84 -62Q0 -90 90 -62','#8a5232',10)+sides(s=>dot(5+s*34,-80,25,'#e0a860',7)+dot(5+s*34,-80,14,'#8cf046',5)+line(`M`+(s*34-3)+` -86l7 -4`,'#fff',5))+line('M-2 -78Q5 -84 12 -78',null,7),
    headTop:()=>P('M5 42Q-10 34 -26 44Q-38 52 -50 46Q-44 62 -26 60Q-8 60 5 52Q18 60 36 60Q54 62 60 46Q48 52 36 44Q20 34 5 42Z','#a5e8d8','stroke-width="6"'),
    bodyTop:()=>P('M-28 -26Q0 -10 28 -26L32 6Q0 22 -32 6Z','#33375e','stroke-width="6"')+inkRim('M0 14V44','#c9c4d2',5)+P('M-9 44H9V70H-9Z','#ffc531','stroke-width="5"')+line('M50 118V94M62 118V98','#4a4752',8)+P('M40 114H72V148H40Z',shade('#d3b0ec',-.1),'stroke-width="5"'),
    prop:[-64,76,L=>`<circle cx="0" cy="-46" r="54" fill="#8cf046" fill-opacity=".28" stroke="none"/>`+spool(0,-46,.95,-6)+fist(L.skin)]},
  milo:{name:'Milo',age:0,w:62,b:56,dy:88,hs:.94,shape:'kid',skin:'#f8cda6',hair:'none',hc:'#8a4a34',bc:null,bw:7,nose:'button',ex:['freckles'],tooth:'gap',top:'tee',c:'#ffc531',c2:'#e0a020',rig:{legs:['#3f7378','#3f8fd0'],noBlink:1},
    headMid:()=>P('M-90 14Q-116 -14 -104 -50Q-112 -88 -78 -104Q-60 -134 -20 -128Q-14 -158 22 -162Q8 -146 20 -132Q70 -136 88 -104Q116 -84 106 -48Q114 -12 92 14Q90 -20 78 -56Q66 -46 48 -50Q54 -58 52 -70Q30 -48 -4 -50Q8 -60 8 -72Q-20 -46 -56 -54Q-78 -34 -90 14Z','#8a4a34')+line('M-78 -62Q-68 -96 -34 -106M26 -108Q58 -106 74 -82','#b8704e',8),
    // Always a little worried: the eyebrows climb up in the middle and one drop of sweat never leaves.
    face:(m,stock)=>m!=='happy'?stock():sides(s=>eye(prep(LOOKS.milo),m,s))+sides(s=>line(`M${5+s*64} -30Q${5+s*48} -41 ${5+s*24} -45`,null,8))+line('M-26 62Q-12 74 6 72Q26 72 42 58M-32 58L-22 64M48 54L38 60',null,8)+drop(82,-34,.6),
    bodyTop:()=>spool(0,104,.8)}
});
const WHEELS=[-40,74],CASTERS=[-36,0,36];
let J_=()=>({fhx:52,fhy:-90});   // hero.js plugs its joints in here
personArt.joints=f=>{J_=f};
// Second person of a pair, for the full-body rig.
LOOKS.twin.mate={...LOOKS.twin,duo:null,c:'#f95348',dy:-34,tilt:0};LOOKS.kloud.mate={...KLOUD2,hs:.88};
LOOKS.toby.rigBack=()=>at(-30,70,P('M-26 -140Q0 -172 26 -140V80Q0 112 -26 80Z','#67dcd3')+dot(-34,-96,15,'#fff1d6',6)+dot(34,-96,15,'#fff1d6',6),-34);
LOOKS.rex.rigBack=()=>'';
// ---------- passers-by ----------
const SKIN=['#ffdcc2','#fbd0ae','#f6c39c','#eab088','#dda070','#c88a5c','#b0744c','#965e3e','#7c4a33','#623a2c'];
const HC=['#2c2230','#3b2530','#4f2f2a','#6b3f2a','#8a5232','#b4632f','#d98f3c','#f2cd72','#f6e6b8'],GREY=['#c9cad6','#e6e4ec','#9b98a8'],DYES=['#ff6fae','#5b7be8','#3fb6a8','#8f5be0','#f0523f','#7fd05a'];
const PH=['tote','coffee','phone','book','plant','bread','umbrella','flowers'];
const PROPS={
  tote:c=>[-70,84,L=>line('M-18 0Q-16 60 -22 80M18 0Q16 60 22 80',c,7)+P('M-44 70H40V190H-44Z',c)+line('M-20 116Q0 140 18 116',null,6)+fist(L.skin)],
  coffee:c=>[-56,96,L=>P('M-24 -60H26L20 24H-18Z','#fff1d6')+P('M-23 -34H25L22 -4H-20Z',c,'stroke-width="5"')+P('M-30 -72H32V-56H-30Z','#7a4a34','stroke-width="6"')+at(0,10,fist(L.skin))],
  phone:c=>[-56,84,L=>P('M-27 -76H27V20H-27Z',c)+dot(-12,-58,8,INK)+at(0,14,fist(L.skin))],
  book:c=>[-56,96,L=>at(0,-30,P('M-42 -50H40V46H-42Z',c)+line('M-26 -50V46')+P('M-10 -30H26V-8H-10Z','#fff1d6','stroke-width="5"'),-8)+at(4,14,fist(L.skin))],
  plant:c=>[-56,104,L=>P('M0 -44Q-46 -60 -44 -104Q-10 -96 0 -60Q6 -108 42 -112Q46 -66 0 -44Z','#4fae7a')+line('M-28 -86L0 -46L28 -92',null,5)+P('M-30 -46H30L22 14H-22Z',c)+at(0,8,fist(L.skin))],
  bread:()=>[-60,120,L=>at(0,-50,P('M-22 60L-26 -70Q-20 -104 2 -104Q26 -100 24 -70L20 60Z','#e2a04c')+line('M-14 -70L10 -82M-14 -42L12 -54M-14 -14L12 -26','#fff1d6',7),-12)+P('M-34 -50L22 -60L30 30H-28Z','#d8c39a')+at(0,4,fist(L.skin))],
  umbrella:c=>[-66,120,L=>P('M-24 -28L0 -150L24 -28Q0 -14 -24 -28Z',c)+line('M0 -148V-164M-8 -34L0 -140',null,6)+line('M0 -20V46Q0 66 20 60',null,9)+fist(L.skin)],
  flowers:c=>[-56,110,L=>[[-24,-78],[20,-90],[-2,-112],[34,-60]].map((a,i)=>line(`M0 -20L${a[0]} ${a[1]}`,'#2c7a50',6)+P(bumps(a[0],a[1],16,16,0,360,5)+'Z',i%2?'#ffc541':c,'stroke-width="6"')+dot(a[0],a[1],5,INK)).join('')+P('M-36 -48L40 -44L14 26H-14Z','#fff1d6')+at(0,6,fist(L.skin))]
};
// Outfits come as a set, so shirt, accent, under-shirt, extra, trousers and shoes always belong together.
const FITS=['f95348 ffe2a8 fff1d6 2f6f8f 3a4a78 fffaf2','2f8f8a ffc541 fff1d6 f95348 2f2838 ffc531','ffc541 3a55a8 fff1d6 3a55a8 3a4a78 fffaf2','3a55a8 ffd9a0 fff1d6 f95348 8a6a4a fffaf2','7a5bd0 ffe27a fff1d6 46c5bd 2f2838 ffe27a','ff7fa8 fff1d6 4a4058 46c5bd 3a4a78 fffaf2',
  '4fae7a fff1d6 ffe2a8 ff8a2a 5b4031 fffaf2','ff8a2a fff1d6 3a3560 46c5bd 3a3560 fffaf2','fff1d6 f95348 2f8f8a f95348 3a4a78 f95348','fff1d6 7a5bd0 ffc541 7a5bd0 4a4058 7a5bd0','4a4058 ff8fb0 fff1d6 ffc541 2f2838 ff8fb0','67c9c2 fff1d6 3a3560 ff7f5c 3a3560 fffaf2',
  'a8693f ffe2a8 fff1d6 2f8f8a 3a4a78 8a5232','6f7a3c ffd98a fff1d6 d9592f 4a3a32 ffd98a','c05bb0 ffe2a8 3a3560 ffc541 3a3560 fffaf2','8fb8e8 fff1d6 fff1d6 f95348 3a4a78 fffaf2','d8c39a b3474a fff1d6 b3474a 5b4031 8a5232','9a3f5c ffd9c0 fff1d6 ffc541 3a2a44 fffaf2'].map(f=>f.split(' ').map(c=>'#'+c));
const TOPK=['tee','tee','hoodie','hoodie','jacket','coat','shirt','shirt','cardi','puffer','vest','overalls','tank','turtle'],TRO=['#3a4a78','#2f2838','#5b4031','#4a5a3a','#6d5a94','#2f6f8f'];
// Hair by age and by who wears it: [kids, adults, old people], first for her, then for him.
const CUTS=[[['buns','braids','bob','pony','curls','bowl','afro','long'],['bob','long','wavy','bun','pony','buns','braids','locs','afro','pixie','curls','sideshave','wrap','updo'],['bun','updo','bob','curls','wavy','pixie','wrap']],
  [['crop','bowl','curls','afro','quiff','buzz','flattop'],['crop','quiff','slick','part','afro','curls','locs','buzz','bald','flattop','mohawk','crop'],['bald','slick','part','crop','curls','buzz','bald']]];
function randomLook(seed){
  let a=typeof seed==='number'?seed|0:[...String(seed)].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261);
  a=Math.imul(a^0x9e3779b9,0x85ebca6b);
  const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=l=>l[r()*l.length|0],p=x=>r()<x,span=(x,y)=>R(x+r()*(y-x));
  const ar=r(),age=ar<.14?0:ar<.8?1:2,si=r()*SKIN.length|0,skin=SKIN[si],fem=p(.5),w=age?span(68,fem?98:112):span(54,62);
  // clothes: a set whose main colour stands out from the skin
  let fi=r()*FITS.length|0,sw=p(.3);while(cdist(FITS[fi][sw?1:0],skin)<85)fi=(fi+1)%FITS.length;
  const F=FITS[fi],c=F[sw?1:0],c2=F[sw?0:1],x=cdist(F[3],c)<70?F[2]:F[3],far=(l,...no)=>l.find(q=>no.every(n=>!n||cdist(n,q)>=95))||(lum(no[0])>.45?'#3a3560':'#fff1d6'),uc=far([F[2],c2,x],c);
  // hair: natural shades go with the skin, brows and beard always with the hair
  const nat=pick(HC.slice(0,si<3?9:si<6?6:4)),dyed=age===1&&p(.15)||age>1&&fem&&p(.1),grey=age>1&&!dyed&&p(.92),hc=dyed?pick(DYES):grey?pick(GREY):nat,cut=pick(CUTS[fem?0:1][age]),hair=cut==='flattop'&&si<4?'part':cut,wrap=hair==='wrap';
  const L={age,skin,hair,hc:wrap?far([x,c2,F[4]],c,skin):hc,w,b:Math.max(50,w+span(-16,age?24:0)),dy:age===0?span(84,112):span(-22,44),hs:age===0?.9:span(82,92)/100,
    shape:age===0?'kid':pick(fem?['oval','heart','round','long','oval','heart']:['oval','long','square','round','wide','heart']),nose:pick(age===0?['button','round']:fem?['button','button','sharp','round','broad']:['sharp','button','round','broad','hook']),
    bw:age===0?8:fem?span(7,9):span(9,13),es:span(98,110)/100,ec:pick(si<4?['#75462b','#75462b','#4f7d4c','#3f7396','#7d6430']:['#7a4426','#8a5426','#6a4a2c']),top:pick(TOPK),c,c2,uc,pc:far([c2,x,F[2]],c),print:p(.6)?pick(Object.keys(PRINT)):'none',ex:[],legs:[p(.6)?F[4]:pick(TRO),F[5]]};
  if(cdist(L.legs[0],c)<60)L.legs[0]=lum(c)<.25?'#8a7ab0':'#2f2838';
  if(L.dy<10&&['mohawk','flattop','updo','quiff','bun','afro'].includes(hair))L.dy+=26;
  const h=wrap?nat:hc;if(lum(h)>.16)L.bc=grey?shade(h,-.16):shade(h,-.3);
  if(fem){L.lash=p(.8);if(age&&p(.5))L.lip=pick(lum(skin)>.4?['#d9536f','#c8435a','#e06a5a','#b8486a']:['#b0405c','#c8505a','#9a3a62']);if(age&&p(.25))L.liner=1}
  else if(age&&!dyed&&p(.5)){const k=pick(lum(h)>.4&&!grey?['full','stache','big']:['full','goatee','stubble','big','full','stache']);if(k==='stache')L.stache=1,L.my=8;else L.beard=k}
  if(p(age>1?.55:.25)){L.glass=pick(fem?['round','square','cat']:['round','square']);L.glassc=pick([INK,INK,'#b3474a','#2f6f8f','#8a5232','#6a4fa8'])}
  if(!['wrap','mohawk','afro','updo','buns','flattop','bun'].includes(hair)&&p(.3)){L.hat=pick(age>1?['cap','bucket','beret','beanie']:fem?['beanie','cap','back','bucket','band','beret']:['beanie','cap','back','bucket','cap','band']);L.hatc=far([x,c2,c,F[4]],L.hc,skin);L.hatc2=far([c2,c,'#fff1d6'],L.hatc)}
  for(const[k,q]of[['freckles',si<6?.18:.05],['mole',.07],['aid',.06],['nosering',age===1?.09:0],[fem?pick(['hoops','studs','drops']):'studs',fem?.5:.14],['plaster',age?0:.2]])if(p(q)&&!(wrap&&!['freckles','mole','nosering'].includes(k)))L.ex.push(k);
  if(p(.09))L.tooth=pick(['gap','gap','gold']);
  if(['tee','shirt','turtle'].includes(L.top)&&p(.4)){L.stripe=far([c2,F[2],x],c);L.print='none'}
  if(L.top==='shirt')L.short=p(.4);
  if(['jacket','puffer','vest','cardi'].includes(L.top)){L.pc=far([x,c2,c],uc);if(p(.4))L.uprint=pick(['bolt','star','smile','heart','wave']);else if(p(.5))L.ustripe=far([c,x,c2],uc)}
  if(p(.55))L.prop=PROPS[pick(PH)](far([x,c2,F[5]],c));
  const acc=r(),k=far([x,c2,F[2]],c,uc);
  if(acc<.14&&!['hoodie','puffer','turtle'].includes(L.top))L.over=()=>P('M-52 -22Q0 20 54 -22Q80 4 64 34Q0 68 -62 34Q-80 4 -52 -22Z',k)+P('M-46 38L-8 48L-18 146L-60 138Z',k)+line('M-50 6Q0 44 54 6M-42 80L-14 86M-48 112L-18 118',shade(k,.35),7);
  else if(acc<.24)L.bodyTop=()=>line('M-30 24Q0 100 32 24',INK,13)+line('M-30 24Q0 100 32 24','#ffc541',6)+dot(1,66,11,'#ffc541',6);
  else if(acc<.36)L.bodyTop=()=>tube(`M${-L.w+22} 8L${L.b-26} 230`,14,k);
  else if(acc<.48)L.bodyTop=()=>sides(s=>tube(`M${s*(L.w-26)} 8Q${s*(L.w-16)} 90 ${s*(L.b-16)} 170`,14,k));
  return L;
}
return{LOOKS,randomLook,personSVG,personHead,personArt};
})();
