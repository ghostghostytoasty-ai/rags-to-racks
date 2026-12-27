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
  flattop:h=>({f:P('M-88 0L-92 -60L-98 -146L-40 -138L0 -146L46 -138L98 -148L94 -60L90 0L82 -16L80 -50L40 -60L0 -56L-44 -60L-78 -46L-80 -4Z',h)+line('M-70 -122L-66 -92M-30 -118V-96M22 -122L20 -98M66 -122L64 -92',shade(h,.28),7)}),
  mohawk:h=>({f:P('M-88 -4Q-98 -56 -66 -86L-50 -96Q-60 -40 -80 -10ZM90 -4Q100 -56 70 -86L54 -96Q62 -40 82 -10Z',shade(h,-.45),'stroke-width="5"')+P('M-44 -62Q-60 -110 -52 -128L-64 -146L-34 -144L-30 -174L-6 -154L14 -180L24 -152L52 -166L44 -134L64 -132Q58 -100 46 -60Q22 -42 0 -54Q-22 -42 -44 -62Z',h)+line('M-22 -80L-26 -124M4 -76V-136M26 -80L32 -122',shade(h,.35),8)}),
  pixie:h=>({f:P('M-92 24Q-118 -56 -84 -98Q-44 -142 26 -130Q92 -122 100 -58Q102 -14 92 22L82 -8L82 -34Q66 -22 34 -26Q-22 -36 -42 -74Q-52 -40 -76 -26L-80 16Z',h)+line('M-28 -100Q10 -62 64 -56M4 -112Q44 -86 80 -80',shade(h,.28),8)}),
  bowl:h=>({f:P('M-88 28Q-118 14 -108 -46Q-94 -134 0 -134Q96 -134 110 -46Q118 14 92 28L84 -34Q40 -48 0 -46Q-44 -48 -82 -34Z',h)+line('M-78 -62Q-62 -102 -20 -112M-40 -62L-34 -76M4 -62V-78M46 -62L40 -76',shade(h,.28),8)}),
  sideshave:h=>({f:P('M-90 0Q-98 -44 -78 -70L-54 -86L-72 -34L-80 -6Z',shade(h,-.4),'stroke-width="5"')+P('M-66 -74Q-62 -132 10 -134Q92 -134 108 -62Q130 10 112 76Q98 84 86 60Q92 10 82 -26Q40 -18 6 -44Q-30 -36 -66 -74Z',h)+line('M-34 -92Q14 -114 66 -88Q92 -60 98 0',shade(h,.28),8)}),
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
  oval:{w:86,j:80,jy:84,c:34,cy:106},long:{w:78,j:76,jy:104,c:28,cy:120},square:{w:86,j:92,jy:98,c:48,cy:108},
  heart:{w:88,j:72,jy:76,c:18,cy:112},round:{w:92,j:96,jy:90,c:40,cy:104},wide:{w:98,j:112,jy:104,c:52,cy:108},kid:{w:90,j:92,jy:82,c:32,cy:96}
};
const NOSE={
  sharp:s=>P('M8 2L30 36Q20 43 -2 40',s,'stroke-width="6"'),button:s=>P('M-6 30Q6 18 20 30Q22 42 6 42',s,'stroke-width="6"'),
  broad:s=>P('M4 6L6 22Q32 28 30 40Q8 50 -16 40Q-18 30 -8 26',s,'stroke-width="6"'),hook:s=>P('M4 -4Q34 14 32 36Q24 46 12 36Q2 44 -8 36',s,'stroke-width="6"'),
  round:s=>P('M4 10Q-18 24 -10 38Q6 50 24 40Q36 24 12 12',s,'stroke-width="6"')
};
const XE=42,FX=5; // eye spacing and the slight turn of the face
const heart=(x,y,s,c='#ff4f6d',r=0)=>at(x,y,P('M0 22Q-34 0 -22 -18Q-10 -30 0 -12Q12 -30 23 -16Q32 2 0 22Z',c,'stroke-width="7"'),r,s);
const spark=(x,y,s,c='#ffe27a')=>at(x,y,P('M0 -28Q4 -4 24 0Q4 4 0 28Q-4 4 -24 0Q-4 -4 0 -28Z',c,'stroke-width="6"'),0,s);
const drop=(x,y,s,r=0)=>at(x,y,P('M0 -26Q20 4 12 16Q0 28 -12 16Q-20 4 0 -26Z','#7be0ff','stroke-width="6"')+line('M-4 8Q-3 14 3 14','#fff',5),r,s);
const steam=(s,y)=>at(s*122,y,`<g transform="scale(${s} 1)">`+P('M-26 14Q-6 0 4 6Q-8 -18 12 -24Q22 -44 42 -32Q66 -36 64 -14Q80 4 60 16Q48 34 30 22Q10 32 6 16Q-8 20 -26 14Z','#fff','stroke-width="7"')+'</g>');
const vein=(x,y,s=1)=>at(x,y,line('M-20 -7Q-6 -6 -7 -20M20 -7Q6 -6 7 -20M-20 7Q-6 6 -7 20M20 7Q6 6 7 20',INK,14)+line('M-20 -7Q-6 -6 -7 -20M20 -7Q6 -6 7 -20M-20 7Q-6 6 -7 20M20 7Q6 6 7 20','#ff2438',7),12,s);

function eye(L,m,s){
  const o=27*s,i=-27*s,lid=shade(L.skin,-.18);let g;
  if(m==='love')g=`<ellipse rx="28" ry="31" fill="#fffaf0"/>`+dot(2,1,21,INK)+dot(-6,-8,8.5,'#fff')+dot(10,9,5,'#fff');
  else if(m==='sleep')return at(FX+s*XE*(L.sp||1),4,line('M-22 2Q0 18 22 2',null,8)+(L.lash?line(`M${s*22} 3l${s*11} 4M${s*15} 10l${s*8} 8`,null,6):''),0,L.es||1);
  else if(m==='happy')g=P('M-28 8Q-28 -25 0 -25Q28 -25 28 8Q0 -2 -28 8Z','#fffaf0')+`<ellipse cx="3" cy="-8" rx="11" ry="12" fill="${INK}" stroke="none"/>`+dot(7,-13,4,'#fff')+line('M-22 16Q0 6 22 16',shade(L.skin,-.3),5);
  else if(m==='meh')g=`<ellipse rx="28" ry="25" fill="${lid}"/>`+P('M-28 -2H28Q25 25 0 25Q-25 25 -28 -2Z','#fffaf0')+P('M4 -1H26Q28 17 15 18Q3 16 4 -1Z',INK,'stroke="none"')+dot(18,5,3.5,'#fff');
  else if(m==='sweat')g=`<circle r="30" fill="#fffaf0"/>`+dot(2,2,6.5,INK)+line(`M${o*.7} 38Q0 46 ${i*.7} 38`,shade(L.skin,-.35),5);
  else g=P(`M${o} -20L${i} 4Q${i*.9} 24 0 24Q${o} 22 ${o} -20Z`,'#fffaf0')+dot(i*.18+2,7,7,INK)+line(`M${o*.7} 34Q0 38 ${i*.8} 28`,null,5);
  if(L.liner&&m!=='love')g+=line(m==='mad'?`M${o*1.15} -22L${i} 4`:m==='meh'?'M-30 -2H30':m==='sweat'?'M-28 -12Q0 -48 28 -12':'M-30 6Q-28 -26 0 -26Q28 -26 30 6',null,11);
  if(L.lash)g+=line(m==='mad'?`M${o} -20l${s*15} -6M${o*.7} -16l${s*11} -13`:m==='meh'?`M${o} -2l${s*15} -5M${o*.95} 6l${s*13} 5`:`M${o*.95} -8l${s*15} -9M${o*.7} -20l${s*11} -14`,null,6);
  return at(FX+s*XE*(L.sp||1),0,g,0,(L.es||1)*(s>0?.95:1));
}
const BROW={love:[-40,-60,-46],happy:[-33,-47,-39],meh:[-28,-32,-29],sweat:[-34,-40,-60],mad:[-46,-32,-9],sleep:[-24,-36,-32]};
function brow(L,m,s){
  let [a,b,c]=m==='meh'&&s>0?[-46,-70,-44]:BROW[m];const w=(L.bw||11)+(m==='mad'?4:0),x=FX+s*XE*(L.sp||1),e=((L.es||1)-1)*24;
  a-=e;b-=e;c-=e;if(m==='mad')c+=e;
  const d=`M${R(x+s*31)} ${R(a)}Q${R(x)} ${R(b)} ${R(x-s*27)} ${R(c)}`;
  return L.bc?line(d,INK,w+9)+line(d,L.bc,w):line(d,null,w);
}
const DARK='#5b1c34',TONGUE='#ff7384',TEETH='#fffaf0';
function mouth(L,m){
  const lip=L.lip,tk=L.tooth;let g;
  const wrap=d=>lip?line(d,INK,23)+line(d,lip,12):'',rim=lip?'stroke-width="4"':'';
  if(m==='love'){const d='M-42 52Q5 64 54 50Q50 101 6 101Q-38 101 -42 52Z';
    g=wrap(d)+P(d,DARK,rim)+flat('M-24 90Q4 72 36 89Q22 99 6 98Q-12 98 -24 90Z',TONGUE)+P('M-40 53Q5 64 52 51Q50 66 45 71Q5 80 -34 72Z',TEETH,'stroke-width="5"')+(tk==='gap'?flat('M0 61H13V75H0Z',DARK):tk==='gold'?P('M16 61L31 59L30 74L17 76Z','#ffc541','stroke-width="4"'):'')}
  else if(m==='happy'){const d='M-34 58Q6 92 48 54';g=(lip?line(d,INK,18)+line(d,lip,8):line(d,null,8))+line('M-42 60Q-38 52 -30 54M44 49Q53 50 55 58',null,6)+(tk==='gap'?P('M-8 71L6 73V86L-7 83Z',TEETH,'stroke-width="5"'):tk==='gold'?P('M16 70L29 65L30 76L18 80Z','#ffc541','stroke-width="5"'):'')}
  else if(m==='sleep')g=P('M4 74Q14 64 24 74Q26 88 14 88Q2 88 4 74Z',DARK,'stroke-width="6"');
  else if(m==='meh'){const d='M-20 73L38 66';g=(lip?line(d,INK,18)+line(d,lip,8):line(d,null,9))+line('M40 56Q47 63 43 72',null,5)+line('M-2 86L20 84',shade(L.skin,-.3),5)}
  else if(m==='sweat'){const d='M-40 60Q-28 50 -16 58T8 57T32 56Q52 50 51 68Q50 86 34 81T10 83T-14 83T-36 82Q-52 76 -40 60Z';
    g=wrap(d)+P(d,TEETH,rim)+line('M-42 70Q-28 64 -16 71T8 70T32 69L48 67M-26 57V82M-6 59V83M14 57V83M33 57V81',null,4.5)+(tk==='gold'?flat('M17 60H30V68H17Z','#ffc541'):tk==='gap'?flat('M-3 61H11V69H-3Z',DARK):'')}
  else{const d='M-40 66Q-26 46 6 50Q38 44 52 62Q62 88 50 102Q8 92 -36 104Q-52 88 -40 66Z';
    g=wrap(d)+P(d,DARK,rim)+flat('M-20 96Q4 74 34 94Q8 92 -20 96Z',TONGUE)+P('M-34 62Q-20 50 6 53Q34 48 47 61L42 73Q6 66 -29 75Z',TEETH,'stroke-width="5"')+(tk==='gap'?flat('M0 54H13V71H0Z',DARK):tk==='gold'?P('M16 54L31 55L29 69L17 68Z','#ffc541','stroke-width="4"'):'')}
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
const GLASS={
  round:(c,L)=>sides(s=>`<circle cx="${FX+s*XE}" cy="0" r="37" fill="#dff6ff" fill-opacity=".22" stroke="${c}" stroke-width="8"/>`)+line(`M-6 -4Q5 -12 16 -4M-74 -4L${-L.F.w} -8M84 -4L${L.F.w} -8`,c,7),
  square:(c,L)=>sides(s=>`<rect x="${FX+s*XE-36}" y="-32" width="72" height="64" rx="14" fill="#dff6ff" fill-opacity=".22" stroke="${c}" stroke-width="9"/>`)+line(`M-3 -8H13M-74 -8H${-L.F.w}M84 -8H${L.F.w}`,c,7),
  cat:(c,L)=>sides(s=>at(FX+s*XE,0,P(`M${s*-32} -20Q${s*4} -34 ${s*46} -44Q${s*44} 32 ${s*4} 32Q${s*-32} 32 ${s*-32} -20Z`,'#dff6ff',`fill-opacity=".22" stroke="${c}" stroke-width="9"`)))+line('M-6 -14Q5 -20 16 -14',c,8)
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
  const f=L.F,s=L.skin,sh=shade(s,-.2),H=(HAIR[L.hair]||(()=>({})))(L.hc,L),hatted=L.hat&&HATS[L.hat];
  const each=fn=>c.moods.map(m=>{const a=fn(m);return a?(c.wrap?`<g class="face f-${m}">${a}</g>`:a):''}).join('');
  // Tall hair tucks under a hat, wide hair still shows at the sides.
  const tuck=hatted&&!['band'].includes(L.hat)&&!['bob','long','wavy','braids','locs','wrap','pixie','bowl'].includes(L.hair);
  const back=(H.b&&!tuck?H.b:'')+(L.headBack?L.headBack():''),hang=['braids','locs'].includes(L.hair);
  if(c.part==='back')return back&&!hang?`<g stroke-width="8">${back}</g>`:'';
  return `<g stroke-width="8">${c.part&&!hang?'':back}
${sides(k=>P(`M${k*(f.w-6)} -14q${k*28} -12 ${k*23} 20q${k*-4} 24 ${k*-24} 18Z`,s)+line(`M${k*(f.w+3)} -2q${k*8} 0 ${k*5} 12`,sh,5))}
${P(fpath(f),s)}
${flat(`M${f.w-3} -20L${f.w-5} 22Q${f.j-4} ${f.jy} ${f.c} ${f.cy-3}Q0 ${f.cy+4} ${-f.c} ${f.cy-3}Q${R(f.j*.42)} ${f.cy-10} ${f.w-26} 34Q${f.w-12} 0 ${f.w-24} -46Z`,sh)}
${L.bald||L.hair==='bald'&&!hatted?'':flat(`M${8-f.w} -16Q0 -62 ${f.w-6} -16L${f.w-10} -70H${10-f.w}Z`,sh)}
${each(m=>tint(L,m,f))}${wrinkles(L)}${L.beard?BEARD[L.beard](L.beardc||L.hc,f):''}${H.f?(tuck?`<g transform="translate(0 30) scale(1 .62)">${H.f}</g>`:H.f):''}${hatted?HATS[L.hat](L.hatc,L):''}
${(L.ex||[]).map(k=>EXTRA[k](L)).join('')}${L.headMid?L.headMid():''}${NOSE[L.nose||'sharp'](s)}
${each(m=>face(L,m))}${L.glass?GLASS[L.glass](L.glassc||INK,L):''}${L.headTop?L.headTop():''}
${each(m=>fx(L,m,c)+(L.fx?L.fx(m):''))}</g>`;
}

// ---------- bodies ----------
const torso=(w,b)=>`M-28 -18Q-58 2 ${8-w} 12L${-w} 32Q${-b} 130 ${-b} 320H${b}Q${b} 130 ${w} 32L${w-8} 12Q58 2 28 -18Z`;
function sleeve(L,k,c,len=320){
  if(L._na)return ''; // the world rig draws its own moving arms
  const w=L.w,a=k*(w-24),o=k*(w+20),i=k*(w-14);
  if(len<200)return P(`M${a} 6Q${k*(w+12)} 6 ${o} 50L${k*(w+30)} ${len}L${k*(w-18)} ${len+12}L${i} 60Z`,c);
  return P(`M${a} 6Q${k*(w+12)} 6 ${o} 56L${k*(w+31)} 170V320H${k*(w-14)}L${k*(w-13)} 120`,c)+(k>0?flat(`M${w+16} 60L${w+27} 170V320H${w+6}L${w+12} 170Z`,shade(c,-.22)):line(`M${-w+6} 130L${-w-8} 146M${-w+4} 160L${-w-4} 166`,null,5));
}
const bareArm=(L,k)=>L._na?'':P(`M${k*(L.w-16)} 40L${k*(L.w+20)} 50L${k*(L.w+26)} 170V320H${k*(L.w-10)}L${k*(L.w-14)} 120Z`,L.skin);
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
  tank:(L,N)=>P(torso(L.w,L.b),L.skin)+N+sides(k=>bareArm(L,k))+P(`M-54 -4Q-46 60 ${-L.w+4} 84Q${-L.b} 150 ${-L.b} 320H${L.b}Q${L.b} 150 ${L.w-4} 84Q46 60 54 -4L34 -12Q0 74 -34 -12Z`,L.c)+at(0,24,PRINT[L.print||'none'](L.pc||'#ffc541')),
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
const sq=(L,y)=>`M${12-L.b} ${y}Q${-L.b*.6|0} ${y+14} -34 ${y}M34 ${y}Q${L.b*.6|0} ${y+14} ${L.b-12} ${y}M${-L.w-24} ${y+20}L${-L.w+8} ${y+28}M${L.w-8} ${y+28}L${L.w+24} ${y+20}`;
const tors=(L,c)=>P(torso(L.w,L.b),c)+flat(`M${L.w-6} 34Q${L.b-4} 130 ${L.b-4} 320H${L.b-40}Q${L.b-20} 150 ${L.w-34} 60Z`,shade(c,-.2));
const under=(L,N)=>P(torso(L.w,L.b),L.uc||'#fff1d6')+(L.ustripe?line('M-34 60H34M-34 90H34M-34 120H34M-34 150H34M-34 180H34',L.ustripe,10):'')+N+crew(shade(L.uc||'#fff1d6',-.12))+(L.uprint?at(0,0,PRINT[L.uprint](L.pc||'#ffc541'),0,.62):'');

const longSleeve=L=>!['tee','tank','vest','overalls'].includes(L.top)&&!L.short;
const slc=L=>longSleeve(L)?(L.sl||L.c):L.skin;
const fist0=(s,x='')=>P('M-23 -8Q-24 -29 -4 -29Q24 -32 26 -8L23 16Q2 27 -20 18Z',s)+line('M-8 -27Q-4 -14 -9 -4M5 -28Q9 -16 4 -4M17 -25Q20 -14 15 -4M-22 2Q-4 -4 6 6Q10 14 0 18',null,5)+x;
// One arm bends up from an elbow that sits just out of frame, so it never reads as a third arm.
function reach(L,k,x,y,hand,bend=0){
  const ex=k*(L.w+8),wx=x+(ex-x)*.16,wy=y+(250-y)*.1,c=slc(L),d=`M${ex} 262Q${R((ex+x)/2+k*(24+bend))} ${R((250+y)/2)} ${R(wx)} ${R(wy+8)}`;
  const cx=R(x+(ex-x)*.26),cy=R(y+(250-y)*.2);
  return tube(d,30,c)+(longSleeve(L)?line(`M${cx-14*k} ${cy-8}L${cx+16*k} ${cy+6}`,shade(c,-.3),6):'')+at(x,y,hand);
}
const fist=s=>fist0(s);
function gesture(L,m){
  const fist=L.hand||fist0,s=L.skin,hy=(L.hy||0),w=L.w;
  if(m==='love')return reach(L,1,Math.min(92,w+2),-52+hy,at(0,0,fist(s),-24));
  // Meh folds an arm across the front.
  if(m==='meh'){
    const y=Math.min(186,204-L.dy),x=w+9,c=slc(L),t=longSleeve(L)?Math.min(112,y-50):y-32;
    const d=`M${x} ${t}Q${x+4} ${y+2} ${x-40} ${y+2}L34 ${y}`;
    return `<g stroke-linecap="butt">${tube(d,32,c)}</g>`+(longSleeve(L)?line(`M42 ${y-16}V${y+16}`,shade(c,-.3),6):'')+at(12,y,fist(s),-86);
  }
  if(m==='sweat')return reach(L,1,30,18,fist(s));
  if(m==='mad')return reach(L,1,Math.min(w+44,160),-34,at(0,0,fist(shade(s,-.02)),8,1.15)+line('M-38 -40L-52 -54M0 -48V-66M36 -40L48 -54',null,7),14);
  return '';
}
function prep(k){const L=typeof k==='string'?LOOKS[k]:k;return{w:86,b:80,hs:.88,age:1,dy:0,...L,F:FACE[L.shape||'oval']}}
function figure(L,c){
  const s=L.skin,neck=P('M-26 -66V-14Q0 34 26 -14V-66Z',s)+flat('M-22 -62H22V-22Q4 -14 -22 -40Z',shade(s,-.26));
  // Pivots are written in each group's own space: neck for the head, elbow for the arms.
  const armG=(k,a)=>`<g class="p-arm" style="transform-origin:${k*(L.w+8)}px 260px">${a}</g>`;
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
const KLOUD2={w:78,b:76,hs:.74,shape:'square',skin:'#f3c79f',hair:'curls',hc:'#4f2f2a',top:'puffer',c:'#67dcd3',uc:'#fff1d6',hat:'bucket',hatc:'#7a5bd0',dx:88,dy:4,tilt:-8,beard:'stubble',tooth:'gold'};
const dog=()=>P('M-34 20Q-40 80 -20 96H36Q50 60 36 16Z','#fff1d6')+at(-6,0,P(bumps(0,0,40,34,0,360,9)+'Z','#fff1d6')+line('M-22 34Q0 46 24 34','#f95348',9));
function dogFace(m){
  const up=m==='love'||m==='happy',e=x=>m==='love'?dot(x,-4,8,INK)+dot(x-2,-7,3,'#fff'):m==='happy'?dot(x,-4,6,INK):m==='meh'?line(`M${x-7} -5H${x+7}`,null,6):m==='sweat'?dot(x,-4,9,'#fff',4)+dot(x,-4,2.5,INK):line(x<0?'M-22 -12L-7 -4':'M22 -12L7 -4',null,7);
  return (m==='mad'?dot(0,0,34,'#ff8a72'):'')+sides(s=>P(up?`M${s*22} -26L${s*46} -50L${s*42} -6Z`:`M${s*22} -26L${s*60} -14L${s*40} 10Z`,'#a8693f'))+e(-15)+e(15)+P('M-7 8H7L0 16Z',INK,'stroke-width="4"')
    +(m==='mad'?P('M-16 20H16L12 34H-12Z','#5b1c34','stroke-width="5"')+flat('M-12 20L-7 29L-2 20ZM3 20L8 29L13 20Z','#fff'):m==='sweat'?line('M-14 24L-7 20L0 24L7 20L14 24',null,5)+drop(46,-26,.6):up?line('M-14 17Q-7 26 0 17Q7 26 14 17',null,5)+(m==='love'?P('M-7 24H7Q8 38 0 38Q-8 38 -7 24Z','#ff7384','stroke-width="5"'):''):line('M-10 24H12',null,5));
}
const LOOKS={
  nana:{name:'Nana',age:2,tall:1,dy:52,hs:.9,w:72,b:78,shape:'round',skin:'#f6c9a8',hair:'bun',hc:'#d9dbe6',bc:'#c3c5d4',bw:7,nose:'round',es:1.18,sp:1.06,top:'cardi',c:'#9a6fd0',c2:'#ffd9ec',uc:'#fff1d6',
    ex:['studs'],lip:'#e8607a',
    headBack:()=>line('M-46 -92L62 -190M62 -98L-42 -188',INK,15)+line('M-46 -92L62 -190M62 -98L-42 -188','#67dcd3',6)+dot(62,-190,11,'#f95348',6)+dot(-42,-188,11,'#f95348',6),
    headTop:()=>sides(s=>`<circle cx="${5+s*46}" cy="2" r="45" fill="#dff6ff" fill-opacity=".2" stroke="${INK}" stroke-width="18"/><circle cx="${5+s*46}" cy="2" r="45" fill="none" stroke="#f95348" stroke-width="8"/>`)+line('M-74 -18L-60 -30M18 -18L32 -30','#fff',6),
    prop:[-52,112,()=>P(bumps(0,-26,34,32,0,360,9)+'Z','#67dcd3')+line('M-24 -40Q0 -20 24 -38M-30 -22Q0 0 28 -16M-8 -56Q-20 -30 -4 4','#2c8f92',5)+line('M30 -10Q64 10 40 50T70 110','#67dcd3',7)]},
  toby:{name:'Toby',age:0,dy:112,hs:.93,w:56,b:54,shape:'kid',skin:'#9a6242',hair:'curls',hc:'#33202b',nose:'button',es:1.12,sp:1.04,top:'tee',c:'#ffc541',c2:'#f95348',stripe:'#f98a3c',tooth:'gap',ex:['plaster'],fy:26,
    headMid:()=>P('M-112 -34Q-122 -150 0 -158Q124 -150 114 -34Q0 -62 -112 -34Z','#f95348')+P('M-20 -156Q-28 -100 -24 -50L30 -50Q34 -100 24 -156Z','#fff1d6')+line('M-84 -78Q-78 -118 -48 -134','#ff9a8a',9)+P('M62 -112L74 -92L96 -90L80 -74L84 -54L64 -64L46 -52L50 -74L34 -88L56 -92Z','#ffc541','stroke-width="5"')+P('M-114 -46Q0 -76 116 -46L114 -22Q0 -52 -112 -22Z','#c93640'),
    headTop:()=>line('M-92 -8Q-84 70 -30 104M96 -8Q90 70 40 104',INK,13)+line('M-92 -8Q-84 70 -30 104M96 -8Q90 70 40 104','#67dcd3',5),
    fx:m=>m==='mad'?at(-60,40,P('M-6 -18Q12 10 2 34Q-14 34 -16 14Z','#7be0ff','stroke-width="5"')):'',
    bodyBack:()=>at(-104,120,P('M-26 -140Q0 -172 26 -140V180H-26Z','#67dcd3')+P('M-8 -60L18 -66L2 -24H20L-14 30L-4 -8H-20Z','#ffc541','stroke-width="6"')+dot(-34,-96,15,'#fff1d6',6)+dot(34,-96,15,'#fff1d6',6),-10)},
  mika:{name:'Mika',w:74,b:64,shape:'heart',skin:'#ffd3b4',hair:'bob',hc:'#ff6fae',bc:'#d9408a',bw:7,nose:'button',lash:1,liner:1,lip:'#d6336c',top:'jacket',c:'#2f7f8f',c2:'#ffc541',uc:'#2b1b33',uprint:'heart',pc:'#ff6fae',
    headTop:()=>sides(s=>`<circle cx="${s*104}" cy="78" r="27" fill="none" stroke-width="19"/><circle cx="${s*104}" cy="78" r="27" fill="none" stroke="#ffc541" stroke-width="9"/>`)+P('M46 -74L60 -92L70 -76L88 -82L82 -62L96 -50L78 -46L74 -28L60 -42L42 -36L50 -54L34 -64Z','#ffe27a','stroke-width="5"'),
    prop:[-58,74,L=>P('M-28 -78H28V20H-28Z','#fff1d6')+P('M-20 -70H2V-46H-20Z',INK,'stroke-width="4"')+heart(6,-16,.6)+at(0,14,fist(L.skin))]},
  zed:{name:'Zed',dy:-6,w:88,b:80,shape:'long',skin:'#7a4a34',hair:'flattop',hc:'#2c2430',nose:'broad',top:'coat',c:'#3f6b63',c2:'#ffc541',uc:'#f3dcb4',beard:'goatee',fy:-6,calm:1,
    eyes:(m,eyes)=>{
      const y={love:0,happy:0,meh:16,sweat:34,mad:36}[m],hi=m==='love'?sides(s=>at(5+s*42,0,P('M0 20Q-26 2 -17 -13Q-8 -22 0 -9Q8 -22 18 -13Q26 2 0 20Z','#ff5f7e','stroke="none"'))):sides(s=>line(`M${5+s*42-16} ${y-2}L${5+s*42-2} ${y-16}M${5+s*42-6} ${y+8}L${5+s*42+12} ${y-10}`,'#a994c9',5));
      return (y?eyes():'')+at(0,0,sides(s=>`<circle cx="${5+s*42}" cy="${y}" r="35" fill="#2c1c3b" stroke-width="13"/><circle cx="${5+s*42}" cy="${y}" r="35" fill="none" stroke="#ffc541" stroke-width="5"/>`)+line(`M-6 ${y-4}Q5 ${y-12} 16 ${y-4}`,'#ffc541',6)+hi)}},
  rex:{name:'Rex',w:84,b:76,shape:'heart',skin:'#e6ac7c',hair:'slick',hc:'#3a2436',nose:'hook',tooth:'gold',bw:12,top:'jacket',c:'#c8353f',c2:'#fff1d6',uc:'#2b1b33',sl:'#c8353f',
    eyes:(m,eyes)=>m!=='love'?eyes():sides(s=>at(5+s*42,0,`<ellipse rx="29" ry="31" fill="#fffaf0"/>`+line('M13 -13Q0 -22 -10 -14Q-18 -2 0 0Q18 3 11 15Q0 23 -13 14M0 -25V26','#1f9d55',8))),
    loveFx:()=>spark(66,96,.95,'#fff6c8')+at(-128,-66,P('M-30 -17H30V17H-30Z','#5fd08a')+dot(0,0,9,'#fff1d6',5),-18)+at(134,-84,P('M-30 -17H30V17H-30Z','#5fd08a')+dot(0,0,9,'#fff1d6',5),16),
    headTop:()=>line('M-62 -62Q-74 -40 -64 -26',null,6),
    bodyTop:()=>line('M-26 34Q0 104 30 34',INK,13)+line('M-26 34Q0 104 30 34','#ffc541',6)+P('M-10 78H14L18 104H-14Z','#ffc541','stroke-width="6"'),
    bodyBack:()=>P('M-150 96L-172 50L-134 64L-120 26L-98 70Z','#67dcd3')+P('M-128 90L-116 34L-84 40L-70 84Z','#ffc541')+P('M-196 100Q-130 72 -70 100L-60 320H-210Z','#6a4a8f')+line('M-186 130Q-140 112 -90 130M-176 104Q-170 40 -112 20',null,7)},
  coach:{name:'Coach',w:112,b:118,hs:.92,shape:'wide',skin:'#c07f58',hair:'pony',hc:'#5a2d2a',nose:'broad',bw:14,top:'shirt',short:1,c:'#2f8f7a',lash:1,
    headMid:()=>P('M-99 -58Q0 -92 101 -58L100 -28Q0 -60 -98 -28Z','#f95348')+line('M-94 -44Q0 -76 97 -44','#fff1d6',6),
    bodyTop:()=>line('M-40 -4Q-20 70 0 96Q22 70 42 -4','#fff1d6',6)+at(4,104,P('M-26 -12H20Q34 -14 34 4Q32 24 10 24Q-8 22 -8 6H-26Z','#ffc541','stroke-width="6"')+dot(14,6,7,INK)),
    madFx:()=>steam(-1,-14)+steam(1,-14),
    prop:[-74,104,L=>at(-6,-20,P('M-40 -60H40V46H-40Z','#b9713d')+P('M-30 -46H30V38H-30Z','#fff8e6','stroke-width="5"')+P('M-14 -70H14V-52H-14Z','#a6a0b0','stroke-width="5"')+line('M-20 -28L-4 -10M-4 -28L-20 -10M4 -18H22M-18 14H20','#c8353f',5),-6)+at(2,18,fist(L.skin))]},
  prof:{name:'Prof',age:2,w:78,b:76,shape:'long',skin:'#eebd97',hc:'#f4f1ea',bc:'#f4f1ea',bw:11,nose:'hook',es:1.05,top:'suit',c:'#a8693f',tie:null,
    headBack:()=>P('M-60 -70L-100 -132L-96 -96L-150 -110L-120 -74L-168 -56L-124 -42L-160 2L-112 -8L-124 44L-70 20ZM62 -70L70 -130L88 -98L140 -120L122 -82L172 -70L130 -46L166 -6L118 -10L132 40L72 20Z','#f4f1ea'),
    headMid:()=>P('M-82 -4L-104 -30L-84 -44L-100 -84L-66 -84L-60 -128L-30 -98L-6 -146L14 -104L50 -136L56 -92L94 -96L82 -52L106 -34L84 -4Q82 -40 54 -62Q6 -86 -48 -62Q-78 -40 -82 -4Z','#f4f1ea')+line('M-60 -84L-44 -72M-10 -112L-6 -92M52 -100L42 -82','#c9c4d2',6),
    headTop:()=>at(122,-34,P('M-46 -8L30 -8L52 0L30 8L-46 8Z','#ffc541','stroke-width="6"')+P('M-46 -8H-60V8H-46Z','#ff8fa3','stroke-width="5"')+P('M40 -4L52 0L40 4Z',INK,'stroke-width="4"'),-28),
    loveFx:()=>at(134,-104,P('M-12 24Q-34 4 -24 -18Q0 -42 26 -16Q34 6 14 24Z','#ffe27a')+P('M-10 26H12V40H-10Z','#a6a0b0','stroke-width="6"')+line('M-46 -12L-60 -16M0 -50V-64M46 -14L60 -20',null,7))+spark(-138,-104,.8),
    bodyTop:()=>P('M0 22L-44 2V50ZM0 22L44 2V50Z','#67dcd3')+P('M-11 12H11V36H-11Z','#2c8f92','stroke-width="6"')+line('M-30 18V34M30 18V34','#f95348',6)},
  dj:{name:'DJ',w:82,b:72,shape:'oval',skin:'#a86b45',hair:'curls',hc:'#6a3fc4',bc:'#4b2a92',nose:'broad',liner:1,ex:['nosering'],top:'puffer',c:'#c6f13c',uc:'#ff4fa0',fy:-10,
    headTop:()=>line('M-104 0Q-116 -152 4 -154Q124 -152 108 0',INK,28)+line('M-104 0Q-116 -152 4 -154Q124 -152 108 0','#ff4fa0',14)+sides(s=>P(`M${s*88} -30Q${s*132} -36 ${s*132} 8Q${s*132} 50 ${s*88} 44Z`,'#ff4fa0')+P(`M${s*82} -26Q${s*98} 6 ${s*82} 40Q${s*72} 6 ${s*82} -26Z`,'#2b1b33')+dot(s*114,7,8,'#c6f13c',5)),
    loveFx:()=>at(-146,-90,P('M-14 26V-34L26 -44V14','none')+dot(-24,28,13,'#c6f13c')+dot(16,16,13,'#c6f13c'),-10)+at(152,-84,P('M-6 24V-38Q22 -30 18 -8','none')+dot(-16,26,13,'#ff4fa0'),12)},
  chef:{name:'Chef',w:92,b:92,shape:'square',skin:'#e2a273',hair:'buzz',hc:'#b4532a',beard:'full',nose:'round',top:'tee',c:'#fff1d6',c2:'#f95348',
    headMid:()=>P('M-94 -36Q-108 -138 0 -140Q108 -138 98 -36Q0 -78 -94 -36Z','#f95348')+[[-60,-88],[-22,-112],[22,-92],[58,-108],[-6,-78],[74,-66],[-80,-56]].map(a=>dot(a[0],a[1],7,'#fff1d6')).join('')+P('M92 -52L132 -84L138 -56L152 -34L104 -34Z','#f95348'),
    bodyTop:()=>P('M-50 66H50L58 146Q92 160 92 200V320H-92V200Q-92 160 -58 146Z','#2f6f8f')+line('M-48 68L-60 -4M48 68L60 -4',INK,18)+line('M-48 68L-60 -4M48 68L60 -4','#2f6f8f',7)+P('M-34 190H34V240Q0 256 -34 240Z','#4a90ae','stroke-width="6"'),
    prop:[-86,134,L=>line('M-16 -4L-4 -96M8 -4L16 -96',INK,15)+line('M-16 -4L-4 -96M8 -4L16 -96','#c98a4a',6)+P('M-28 -92Q-26 -124 6 -124Q40 -122 40 -92Q22 -78 6 -80Q-14 -78 -28 -92Z','#fff1d6')+line('M-10 -112L-4 -100M6 -118V-102M22 -112L16 -100',null,5)+fist(L.skin)],
    fx:m=>m==='love'?at(38,94,P('M-8 -6Q-10 24 0 30Q12 26 8 -8Z','#7be0ff','stroke-width="5"')):'',
    madFx:()=>steam(-1,-14)+at(112,-70,P('M-30 20Q-46 -14 -20 -36Q-16 -20 -8 -22Q-14 -56 18 -70Q12 -44 30 -28Q50 -4 28 22Q0 38 -30 20Z','#ff8a2a')+P('M-10 20Q-20 0 0 -16Q20 2 12 20Q0 28 -10 20Z','#ffe27a','stroke="none"'),16)},
  goth:{name:'Goth',w:68,b:58,shape:'heart',skin:'#f6e2d6',hair:'long',hc:'#2e2440',bc:INK,bw:7,nose:'button',liner:1,lash:1,lip:'#5d2350',es:1.05,top:'turtle',c:'#3b2f52',stripe:'#6d5a94',
    headTop:()=>P('M-82 -24Q-106 -126 0 -132Q108 -126 90 -24L72 -34L62 -28L46 -38L30 -30L12 -40L-6 -30L-24 -40L-40 -30L-58 -38Z','#2e2440')+line('M-64 -84Q-40 -112 0 -112M36 -106Q60 -96 72 -74','#6d5a94',8),
    bodyTop:()=>P('M-27 -30Q0 -14 27 -30V-10Q0 6 -27 -10Z',INK,'stroke-width="4"')+heart(0,2,.5,'#ff4f6d'),
    loveFx:()=>heart(-130,-62,1.1,'#7b5bb8',-14)+heart(132,-94,.85,'#7b5bb8',14)+spark(126,-30,.7),
    madFx:()=>steam(-1,-14)+at(128,-96,P('M-40 14Q-54 -14 -26 -20Q-18 -48 10 -38Q40 -46 42 -16Q62 4 36 16Z','#6d5a94')+P('M0 14L-12 40H2L-6 64L22 32H8L16 14Z','#ffc541','stroke-width="6"')),
    prop:[-54,92,L=>at(0,-34,P('M-42 -54H40V48H-42Z','#5d3f8c')+P('M-42 -54H-26V48H-42Z','#3b2f52')+P('M8 -30Q-16 -22 -8 4Q6 24 26 10Q6 6 8 -30Z','#ffe27a','stroke-width="5"'),-8)+at(4,14,fist(L.skin))]},
  biker:{name:'Biker',w:116,b:106,hs:.92,dy:-8,shape:'square',skin:'#f0b08c',hair:'bald',hc:'#a8552f',beard:'big',nose:'round',bw:15,top:'vest',c:'#33283f',uc:'#fff1d6',
    headMid:()=>P('M-92 -34Q-104 -132 0 -134Q104 -132 96 -34Q0 -66 -92 -34Z','#2f5f9e')+line('M-60 -86q14 -16 28 0q-14 16 -28 0M-10 -104q14 -16 28 0q-14 16 -28 0M40 -86q14 -16 28 0q-14 16 -28 0','#fff1d6',6)+sides(s=>`<ellipse cx="${5+s*62}" cy="34" rx="18" ry="13" fill="#f0503f" stroke="none" opacity=".6"/>`),
    fx:m=>m==='love'?at(-68,38,P('M-4 -20Q14 6 2 24Q-14 24 -16 6Z','#7be0ff','stroke-width="5"')):'',
    bodyTop:()=>at(-66,96,P('M0 -24L24 0L0 24L-24 0Z','#ffc541','stroke-width="6"')+line('M-6 -8L4 -2L-4 4L6 10',null,5))+dot(74,84,9,'#f95348',5)+dot(66,112,9,'#67dcd3',5)},
  twin:{name:'Twins',w:70,b:62,shape:'kid',hs:.84,skin:'#fbd0ae',hair:'bowl',hc:'#e2702c',bc:'#b04c1a',nose:'button',ex:['freckles'],top:'tee',c:'#3f8fd0',c2:'#fff1d6',stripe:'#fff1d6',dx:-46,dy:14,
    duo:c=>figure(prep({...LOOKS.twin,dx:72,dy:-34,tilt:9,hs:.76,c:'#f95348'}),{...c,gest:false,side:1})+figure(prep(LOOKS.twin),{...c,side:-1}),
    duoHead:one=>one({...LOOKS.twin,tilt:10},140,84,.42)+one(LOOKS.twin,84,122,.56)},
  critic:{name:'Critic',w:76,b:66,shape:'heart',skin:'#8f5a3e',hc:'#1f3f4a',bc:INK,bw:8,nose:'sharp',lash:1,liner:1,lip:'#e2314f',top:'coat',c:'#5a3a72',uc:'#2b1b33',
    headBack:()=>P('M-90 -60L-126 92L-60 70H62L130 92L92 -60Z','#162d36'),
    headMid:()=>P('M-82 60L-126 94Q-112 10 -108 -44Q-96 -130 0 -132Q98 -130 112 -44Q116 10 130 94L88 60L84 -30H-80Z','#1f3f4a')+line('M-84 -52Q-74 -100 -28 -110M36 -110Q78 -100 88 -56','#4f8794',8),
    fx:m=>{const x=47,g=(x,y,r,cr)=>line(`M${x+20} ${y+26}Q${x+60} 60 74 128`,'#ffc541',5)+at(x,y,`<circle r="37" fill="#dff6ff" fill-opacity=".3" stroke-width="17"/><circle r="37" fill="none" stroke="#ffc541" stroke-width="7"/>`+line('M-18 -10L-6 -22','#fff',6)+(cr?line('M-8 -30L4 -8L-10 4L6 30',null,5):''),r);
      return m==='sweat'?g(66,84,20):m==='mad'?at(128,-112,`<circle r="37" fill="#dff6ff" fill-opacity=".5" stroke-width="17"/><circle r="37" fill="none" stroke="#ffc541" stroke-width="7"/>`+line('M-8 -30L4 -8L-10 4L6 30M4 -8L26 -18M-50 28l-10 10M-20 50l-4 14',null,5),14):g(x,0,0)},
    over:()=>P('M-60 -26Q0 22 62 -26Q92 6 74 40Q0 78 -72 40Q-92 6 -60 -26Z','#f95348')+P('M22 44L70 34L92 170L36 180Z','#f95348')+line('M-62 4Q0 46 66 4M36 78L82 70M42 112L88 104M44 146L92 138','#ffc541',8)+line('M42 180l2 16M58 178l3 16M76 174l3 16',null,6)},
  star:{name:'The Star',w:80,b:68,shape:'oval',skin:'#c98560',nose:'sharp',liner:1,lash:1,lip:'#ff4fa0',top:'hoodie',c:'#4a3f9e',c2:'#ffe27a',es:.95,
    headBack:()=>P('M-120 118Q-152 -60 -84 -132Q0 -186 90 -132Q156 -60 124 118Q0 170 -120 118Z','#2f2870'),
    headMid:()=>P('M-118 116Q-150 -60 -82 -130Q0 -182 88 -130Q154 -60 122 116Q104 112 94 84Q112 -30 66 -82Q4 -118 -62 -82Q-106 -30 -90 84Q-100 112 -118 116Z','#4a3f9e')+line('M-104 -30Q-98 -92 -54 -120','#8a7fe0',9)+P('M5 -26Q46 -52 104 -46Q104 24 58 36Q24 38 5 16Q-14 38 -48 36Q-94 24 -94 -46Q-36 -52 5 -26Z','#ffc541')+[[-76,-26],[-80,2],[88,-28],[84,6],[-60,28],[70,28],[5,-6]].map((a,i)=>i%2?spark(a[0],a[1],.38,'#fff'):dot(a[0],a[1],5,'#ff4fa0')).join(''),
    loveFx:()=>spark(-150,-104,1.2)+spark(150,-110,1)+spark(154,-30,.8,'#ff9ad0')+spark(-156,-30,.7,'#ff9ad0')},
  grub:{name:'Mr Grub',age:1,bald:1,dy:16,w:112,b:142,hs:.94,shape:'wide',skin:'#eaa483',hc:'#5b3428',nose:'round',bw:15,stache:1,my:12,es:.88,top:'suit',c:'#94753f',tie:'#c8353f',gap:44,
    headMid:()=>P('M-100 14Q-116 -24 -98 -50L-86 -20L-88 14ZM102 14Q118 -24 100 -50L88 -20L90 14Z','#5b3428')+line('M-90 -56Q-30 -128 76 -78M-92 -44Q-40 -108 62 -94M-86 -70Q-20 -136 60 -106','#5b3428',8)+line('M40 -82Q56 -80 66 -68',"#ffd2b8",8),
    madFx:()=>steam(-1,-30)+steam(1,-30)+at(0,-52,steam(-1,0)+steam(1,0),0,.8),
    bodyTop:()=>P('M-34 150Q0 142 34 150L22 176Q0 170 -22 176Z','#fff5e2','stroke-width="5"')+dot(0,158,10,'#ffc541',5)+line('M-20 158L-62 144M-20 164L-64 178M20 158L62 144M20 164L64 178',null,5),
    prop:[-92,64,L=>`<circle cx="2" cy="34" r="27" fill="none" stroke-width="19"/><circle cx="2" cy="34" r="27" fill="none" stroke="#c9c4d2" stroke-width="7"/>`+[[-22,52,26,'#ff9b3d'],[30,50,-26,'#67dcd3'],[4,60,0,'#ffc541']].map(k=>at(k[0],k[1],P('M-7 8H7V78H26V64H14V54H7Z',k[3],'stroke-width="6"')+dot(0,2,18,k[3],6)+dot(0,-2,5,INK),k[2])).join('')+fist(L.skin)]},
  dex:{name:'Dex',w:88,b:74,dy:-10,shape:'heart',skin:'#f2c19c',hair:'quiff',hc:'#ffe9a8',bc:'#4a3038',bw:11,nose:'sharp',top:'jacket',c:'#2f2838',c2:'#4a4058',uc:'#1f1926',ex:['studs'],liner:0,
    headMid:()=>line('M-84 -28L-80 -50M-68 -42L-62 -58M82 -30L82 -52M70 -52L66 -62M-40 -58L-34 -68M-6 -62L0 -72M34 -64L38 -72','#5b4040',9),
    face:(m,stock)=>m==='happy'||m==='love'?sides(s=>eye(prep(LOOKS.dex),m==='love'?'love':'meh',s))+line('M-66 -30Q-40 -36 -14 -26',INK,20)+line('M-66 -30Q-40 -36 -14 -26','#4a3038',11)+line('M20 -46Q48 -70 78 -44',INK,20)+line('M20 -46Q48 -70 78 -44','#4a3038',11)+(m==='love'?mouth(prep(LOOKS.dex),m):P('M-22 72Q22 86 58 46Q56 84 14 88Q-6 86 -22 72Z',TEETH)+line('M52 42Q62 44 64 54',null,7)):stock(),
    loveFx:()=>spark(-130,-70,1,'#fff')+spark(136,-90,1.1)+spark(128,-26,.7,'#fff'),
    bodyTop:()=>P('M-70 92H70V138H-70Z','#fff1d6','stroke-width="6"')+text(0,129,38,'VANTA',INK)+line('M0 52V88M0 142V320','#a6a0b0',6)},
  kloud:{name:'Kloud Boys',w:78,b:76,hs:.74,shape:'oval',skin:'#8a5538',hair:'locs',hc:'#33222e',nose:'broad',top:'puffer',c:'#ff8a2a',uc:'#2b1b33',hat:'back',hatc:'#c8353f',dx:-80,dy:34,tilt:7,hy:4,
    duo:c=>figure(prep(KLOUD2),{...c,gest:false,side:1})+figure(prep(LOOKS.kloud),{...c,side:-1}),
    duoHead:one=>one(KLOUD2,144,96,.44)+one(LOOKS.kloud,64,112,.46),
    headTop:()=>sides(s=>P(`M${5+s*40-34} -78H${5+s*40+34}L${5+s*40+26} -48H${5+s*40-26}Z`,'#67dcd3','stroke-width="6"'))+line('M-4 -70H14',null,8)},
  moreau:{name:'Madame Moreau',age:2,dy:12,w:88,b:84,shape:'long',hs:.86,skin:'#b0744f',hair:'updo',hc:'#efe9f2',bc:'#cfc6d6',bw:7,nose:'hook',lash:1,liner:1,lip:'#c8353f',ex:['mole'],top:'coat',c:'#8c2f55',uc:'#8c2f55',fy:-4,
    headTop:()=>sides(s=>line(`M${s*84} 32V40`)+dot(s*84,50,11,'#fff8ec',6))+at(-52,-112,P('M0 -20L10 -4L26 0L10 6L0 22L-8 6L-24 0L-8 -4Z','#67dcd3','stroke-width="5"')),
    over:()=>P(bumps(0,22,112,44,-160,-20,1).split('A')[0]+'Q-150 10 -122 44'+'A26 26 0 0 0 -84 70A28 28 0 0 0 -38 86A28 28 0 0 0 8 92A28 28 0 0 0 54 82A28 28 0 0 0 98 62A26 26 0 0 0 122 28Q138 0 104 -4Q66 -30 38 -26Q0 30 -38 -26Q-70 -26 -105 7Z','#f3dcb4')+line('M-96 34l8 14M-62 48l6 14M-20 58l3 14M26 56l-2 14M66 42l-6 14M98 22l-8 12','#c9a877',6)+[-34,-24,-9,9,24,34].map((x,i)=>dot(x,[2,18,28,28,18,2][i],9,'#fff8ec',5)).join(''),
    prop:[-66,152,L=>at(-6,-22,dog(),0,1.2)+at(26,40,fist(L.skin))],
    pet:m=>at(-79.2,130,dogFace(m),0,1.2)},
  mega:{name:'Mr Mega',w:98,b:90,hs:.92,shape:'square',skin:'#f5bf95',hair:'part',hc:'#6b3a24',nose:'sharp',bw:13,top:'suit',c:'#8b8fa3',tie:'#ff4f3d',
    face:(m,stock)=>m==='mad'||m==='meh'?stock():(m==='happy'?sides(s=>eye(prep(LOOKS.mega),'happy',s)):sides(s=>eye(prep(LOOKS.mega),m,s)))+sides(s=>brow(prep(LOOKS.mega),m,s))+(d=>P(d,TEETH)+line('M-44 72Q6 '+(m==='sweat'?'84 58 68':'92 60 68')+'M-26 58V84M-8 62V92M12 63V94M32 61V90M48 57V80',null,4)+line('M-60 50Q-54 42 -44 46M56 42Q66 42 70 52',null,7)+(m==='sweat'?line('M44 84l8 12',null,5):''))(m==='sweat'?'M-50 56Q-24 50 -8 58T28 56T62 52Q58 84 40 90T4 88T-26 92Q-46 82 -50 56Z':'M-54 50Q6 66 64 46Q58 102 8 104Q-44 102 -54 50Z'),
    headTop:()=>at(-60,-96,P('M-34 -18H34V18H-34Z','#ffe27a','stroke-width="6"')+text(0,10,27,'$9',INK),-16),
    loveFx:()=>at(-138,-52,P('M0 -34L10 -14L32 -20L22 0L34 18L10 16L0 36L-10 16L-34 18L-22 0L-32 -20L-10 -14Z','#ffc541','stroke-width="6"')+text(0,8,21,'$$',INK))+heart(134,-92,1)+spark(130,-30,.7),
    bodyTop:()=>[[-66,92,-14,'#ffe27a','SALE'],[70,74,12,'#67dcd3','$5'],[-58,166,8,'#ff8fa3','2 for 1'],[66,150,-10,'#ffe27a','$1.99']].map(a=>at(a[0],a[1],P(`M${a[4].length>3?-38:-28} -17H${a[4].length>3?38:28}V17H${a[4].length>3?-38:-28}Z`,a[3],'stroke-width="6"')+text(0,8,a[4].length>5?20:24,a[4],INK),a[2])).join('')}
};

// ---------- the twelve newcomers ----------
// Extra hooks: headArt(each,L) draws a whole non-human head, torso(L,N) a whole body, hand(c) replaces the fist.
// rig = how the full-body puppet in hero.js treats them: {fur, leg, TH, shoe, hand, handK, legs:[trousers,shoes], long, tail, ride, front, pose, sit, bob}.
const paw=c=>P('M-24 -6Q-24 -30 0 -30Q26 -30 25 -6Q24 18 0 18Q-24 18 -24 -6Z',c)+line('M-8 -29V-16M8 -29V-16',null,5);
const wing=c=>P('M-24 14Q-34 -16 -16 -36Q-10 -24 -8 -20Q-6 -36 6 -42Q12 -30 12 -20Q20 -32 28 -30Q32 -4 22 16Z',c);
const tent=c=>P('M-20 18Q-26 -10 -8 -26Q8 -40 24 -30Q34 -18 22 -10Q12 -12 10 -4Q16 6 18 18Z',c)+[[-6,4],[-4,-12],[8,-22]].map(a=>dot(a[0],a[1],4.5,shade(c,-.3))).join('');
const button=(x,y,r,c,sw=5)=>dot(x,y,r,c,sw)+`<circle cx="${x}" cy="${y}" r="${R(r*.66)}" fill="none" stroke="${shade(c,-.3)}" stroke-width="${Math.max(2,r*.12)}"/>`+[[-1,-1],[1,-1],[-1,1],[1,1]].map(a=>dot(x+a[0]*r*.24,y+a[1]*r*.24,r*.12,INK)).join('');
// Animal eyes with a coloured iris. half = how far the lid hangs down in a good mood.
function petEye(m,x,y,iris,lid,slit){
  let g;const pu=(rx,ry)=>`<ellipse cx="2" cy="1" rx="${rx}" ry="${ry}" fill="${INK}" stroke="none"/>`;
  if(m==='love'||m==='sleep')g=line(m==='love'?'M-24 8Q0 -24 24 8':'M-24 0Q0 18 24 0',null,10);
  else if(m==='sweat')g=dot(0,0,27,iris,8)+pu(18,20)+dot(-4,-8,6,'#fff')+dot(8,6,3.5,'#fff');
  else{const cut=m==='mad'?(x<0?'M-34 -34H34V6L-34 -16Z':'M-34 -34H34V-16L-34 6Z'):m==='meh'?'M-34 -34H34V2H-34Z':'M-34 -34H34V-8Q0 -14 -34 -8Z',e=m==='mad'?(x<0?'M-27 -14L27 4':'M-27 4L27 -14'):m==='meh'?'M-28 2H28':'M-28 -8Q0 -14 28 -8';
    g=dot(0,0,27,iris,8)+pu(slit?7:12,slit?17:13)+dot(-3,m==='meh'?8:-3,4.5,'#fff')+`<clipPath id="pe${x<0?1:2}${m}"><circle r="27"/></clipPath><g clip-path="url(#pe${x<0?1:2}${m})">${P(cut,lid,'stroke="none"')}</g>`+line(e,null,8)+`<circle r="27" fill="none" stroke-width="8"/>`}
  return at(x,y,g);
}
Object.assign(LOOKS,{
  tina:{name:'Tina',age:2,tall:1,w:64,b:54,dy:30,shape:'heart',skin:'#efb996',hair:'updo',hc:'#e2702c',bc:'#8a3a16',bw:7,nose:'sharp',lash:1,liner:1,lip:'#c8353f',glass:'cat',glassc:'#2c8f92',top:'shirt',short:1,c:'#8f6fd8',rig:{legs:['#3b2f52','#c8353f','heel']},
    headTop:()=>at(56,-158,line('M-34 44L16 -24M-10 48L-6 -30','#c9c4d2',9)+`<circle cx="22" cy="-36" r="13" fill="none" stroke-width="17"/><circle cx="22" cy="-36" r="13" fill="none" stroke="#f95348" stroke-width="7"/><circle cx="-8" cy="-44" r="13" fill="none" stroke-width="17"/><circle cx="-8" cy="-44" r="13" fill="none" stroke="#f95348" stroke-width="7"/>`,22)+[[-44,-168,'#ffc541'],[-18,-186,'#67dcd3'],[-66,-138,'#ff7fa8']].map(a=>line(`M${a[0]} ${a[1]}L${a[0]*.6} ${a[1]*.8}`,null,5)+dot(a[0],a[1],9,a[2],5)).join(''),
    over:()=>line('M-34 230V20Q-30 -14 0 -8Q32 -14 36 20V176',INK,32)+line('M-34 230V20Q-30 -14 0 -8Q32 -14 36 20V176','#ffd23c',19)+line([40,64,88,112,136,160,184,208].map((y,i)=>`M-43 ${y}h${i%2?8:13}`+(y<170?`M45 ${y}h${i%2?-8:-13}`:'')).join(''),null,4)+P('M24 168H48V186H24Z','#c9c4d2','stroke-width="5"'),
    prop:[-66,116,L=>line('M-6 -30L-34 -150',INK,24)+line('M-6 -30L-34 -150','#ffd23c',13)+line('M-14 -52l12 -3M-20 -76l8 -2M-25 -100l12 -3M-31 -124l8 -2',null,4)+dot(2,-14,31,'#f95348')+dot(2,-14,15,'#ffd9d0',5)+at(6,18,fist(L.skin))]},
  chonk:{name:'Chonk',w:112,b:136,dy:58,hs:.96,skin:'#f2a14a',hc:'#c96f22',top:'fur',c:'#f2a14a',hand:paw,rig:{fur:'#f2a14a',leg:26,TH:104,b:60,shoe:'paw',pw:36,hip:25,noBlink:1,oneWay:1,
      tail:(p,k,t,hy)=>{const s=Math.sin(t*2.2)*14;p.limb(-34,hy-6,-92,hy+18,-84+s,hy-54,0,1,22,18,'#f2a14a',9.2);p.limb(-34,hy-6,-92,hy+18,-84+s,hy-54,.42,.56,20.5,20,'#c96f22');p.limb(-34,hy-6,-92,hy+18,-84+s,hy-54,.76,1,19,18,'#c96f22')}},
    headArt:each=>sides(s=>P(`M${s*36} -78L${s*92} -132Q${s*112} -84 ${s*108} -34Z`,'#f2a14a')+P(`M${s*58} -78L${s*86} -106Q${s*96} -78 ${s*92} -54Z`,'#ff9ca0','stroke-width="5"'))
      +P('M-122 22Q-128 -52 -78 -82Q0 -106 78 -82Q128 -52 122 22Q140 66 96 90Q50 116 0 114Q-50 116 -96 90Q-140 66 -122 22Z','#f2a14a')+flat('M116 -20Q134 66 92 88Q50 112 0 110Q80 92 96 30Z','#d98230')
      +flat('M-22 -92L-14 -44L0 -58L14 -44L22 -92Z','#c96f22')+line('M-58 -84L-46 -58M58 -84L46 -58','#c96f22',13)+line('M-120 18L-94 16M-118 44L-92 38M120 18L96 16M120 44L94 38','#c96f22',11)
      +flat('M-6 36Q-60 22 -66 62Q-58 96 0 98Q58 96 66 62Q60 22 6 36Z','#fff1d6')+each(m=>petEye(m,-46,-4,'#c6e06a','#e08f38',1)+petEye(m,46,-4,'#c6e06a','#e08f38',1)
      +(m==='love'?P('M-26 58Q0 68 26 58Q22 90 0 90Q-22 90 -26 58Z','#5b1c34','stroke-width="6"')+flat('M-12 84Q0 68 12 84Q0 90 -12 84Z','#ff7384'):m==='mad'?line('M-24 74Q0 54 24 74',null,7)+flat('M-15 64l7 12l5 -13ZM15 64l-7 12l-5 -13Z','#fff'):m==='meh'||m==='sleep'?line('M-16 68Q0 62 16 68',null,7):line('M-28 54Q-14 74 0 56Q14 74 28 54',null,7)))
      +P('M-13 34Q0 28 13 34Q8 50 0 50Q-8 50 -13 34Z','#ff8fa3','stroke-width="6"')+line('M-72 54L-128 44M-72 68L-126 76M72 54L128 44M72 68L126 76',null,4),
    torso:(L,N)=>sides(k=>bareArm(L,k))+P(torso(L.w,L.b),L.skin)+flat(`M${L.w-6} 34Q${L.b-4} 130 ${L.b-4} 320H${L.b-46}Q${L.b-10} 150 ${L.w-34} 60Z`,'#d98230')+flat('M0 44Q-84 60 -88 190Q-84 300 0 320Q84 300 88 190Q84 60 0 44Z','#fff1d6')+line('M-128 116L-98 122M-134 156L-102 160M-134 196L-104 196M128 116L98 122M134 156L102 160M134 196L104 196','#c96f22',14)
      +line('M-66 14Q0 54 66 14',INK,27)+line('M-66 14Q0 54 66 14','#46c5bd',15)+at(0,66,P('M0 -26L8 -8L27 -8L12 5L18 24L0 13L-18 24L-12 5L-27 -8L-8 -8Z','#ffc541','stroke-width="6"'),0,1.2)},
  // Aida: a gray Scottish Fold. Round head, ears folded flat to the skull, big round yellow eyes.
  aida:{name:'Aida',w:98,b:116,dy:50,hs:.96,skin:'#98a3b3',hc:'#7a8697',top:'fur',c:'#98a3b3',hand:paw,rig:{fur:'#98a3b3',leg:30,TH:98,b:56,shoe:'paw',pw:33,hip:24,noBlink:1,oneWay:1,
      tail:(p,k,t,hy)=>{const s=Math.sin(t*1.7)*16;p.limb(-32,hy-6,-88,hy+16,-82+s,hy-62,0,1,24,20,'#98a3b3',9.2);p.limb(-32,hy-6,-88,hy+16,-82+s,hy-62,.76,1,21,20,'#7a8697')}},
    headArt:each=>P('M-124 20Q-126 -58 -72 -88Q-38 -104 0 -104Q38 -104 72 -88Q126 -58 124 20Q138 62 98 88Q54 114 0 114Q-54 114 -98 88Q-138 62 -124 20Z','#98a3b3')+flat('M119 -14Q134 62 92 86Q50 110 0 110Q82 92 98 28Z','#7f8b9c')
      +sides(s=>P(`M${s*36} -101Q${s*64} -124 ${s*100} -98Q${s*122} -80 ${s*122} -58L${s*104} -32Q${s*84} -58 ${s*62} -68Q${s*42} -78 ${s*36} -101Z`,'#8591a2')+line(`M${s*54} -101Q${s*88} -100 ${s*108} -66`,'#b3bdca',7))
      +line('M-17 -86L-13 -62M0 -90V-60M17 -86L13 -62','#7a8697',9)+line('M-112 32L-96 30M112 32L96 30','#7a8697',9)
      +flat('M-4 36Q-58 24 -64 62Q-56 98 0 100Q56 98 64 62Q58 24 4 36Z','#d5dbe4')+each(m=>at(0,-4,m==='happy'?sides(k=>at(k*43,0,dot(0,0,28,'#ffd02e',8)+flat('M-24 8Q0 34 24 8Q18 26 0 26Q-18 26 -24 8Z','#ffb01f')+`<ellipse cx="${-k*2}" cy="1" rx="14" ry="16" fill="${INK}" stroke="none"/>`+dot(-5,-6,5.5,'#fff')+dot(6,7,2.8,'#fff')+line('M-27 -13Q0 -36 27 -13',null,10))):petEye(m,-43,0,'#ffd02e','#8490a1')+petEye(m,43,0,'#ffd02e','#8490a1'),0,1.2)
      +(m==='love'?P('M-22 62Q0 70 22 62Q18 88 0 88Q-18 88 -22 62Z','#5b1c34','stroke-width="6"')+flat('M-10 82Q0 70 10 82Q0 87 -10 82Z','#ff7384'):m==='mad'?line('M-22 76Q0 58 22 76',null,7):m==='meh'||m==='sleep'?line('M-14 70Q0 65 14 70',null,7):line('M-25 58Q-13 74 0 59Q13 74 25 58',null,7)))
      +P('M-12 38Q0 33 12 38Q8 52 0 52Q-8 52 -12 38Z','#ff9fb0','stroke-width="6"')+line('M-74 58L-130 50M-74 71L-128 80M74 58L130 50M74 71L128 80',null,4),
    torso:(L,N)=>sides(k=>bareArm(L,k))+P(torso(L.w,L.b),L.skin)+flat(`M${L.w-6} 34Q${L.b-4} 130 ${L.b-4} 320H${L.b-42}Q${L.b-10} 150 ${L.w-32} 60Z`,'#7f8b9c')+flat('M0 44Q-68 62 -70 180Q-66 290 0 312Q66 290 70 180Q68 62 0 44Z','#d5dbe4')
      +line('M-60 14Q0 52 60 14',INK,27)+line('M-60 14Q0 52 60 14','#8a5cf0',15)+sides(s=>P(`M0 40Q${s*26} 14 ${s*56} 20Q${s*62} 42 ${s*54} 66Q${s*26} 66 0 44Z`,'#a77bff','stroke-width="7"'))+dot(0,48,17,'#ffc541',6)+line('M-9 48H9M0 50V59',null,4.5)},
  gerald:{name:'Gerald',w:78,b:86,dy:34,hs:.92,skin:'#8f9bc4',hc:'#6f7aa6',top:'suit',c:'#33407a',tie:'#f95348',hand:wing,rig:{legs:['#33407a','#ff8a6a'],leg:64,TH:88,shoe:'bird',pw:24,handK:'wing',noBlink:1,b:44,
      tail:(p,k,t,hy)=>p.path(`M-26 ${hy-30}L-84 ${hy+14}L-70 ${hy+18}L-74 ${hy+28}L-56 ${hy+26}L-54 ${hy+36}L-18 ${hy+6}Z`,'#6f7aa6',4.6)},
    headArt:each=>P('M-62 44Q-88 -4 -76 -54Q-54 -112 6 -112Q72 -110 84 -46Q90 4 66 50L76 128H-72Z','#8f9bc4')+flat('M80 -40Q88 4 64 50L74 126H14Q58 40 50 -80Q76 -74 80 -40Z','#7480ae')+flat('M-66 50Q0 92 68 50L74 126H-70Z','#4fae7a')+flat('M-68 78Q0 118 70 78L74 126H-70Z','#8f5be0')+line('M-58 66q12 14 24 6q12 14 26 8q14 8 26 -2q14 6 28 -10','#a8f0c0',5)
      +P('M-10 -112Q-12 -136 8 -146Q6 -130 14 -126Q26 -140 38 -136Q28 -122 22 -108Z','#6f7aa6')
      +each(m=>petEye(m,-32,-22,'#ff8a2a','#7480ae')+petEye(m,54,-22,'#ff8a2a','#7480ae')+(m==='mad'?line('M-66 -66L-14 -46M88 -66L38 -46',null,12):m==='happy'||m==='meh'?line('M-62 -56Q-36 -68 -8 -58M34 -62Q60 -74 82 -58',null,9):'')
      +(m==='love'||m==='mad'?P('M-12 26Q14 8 44 26L20 78Z','#5b1c34')+P('M-16 26Q14 -2 48 26Q34 40 16 40Q-2 40 -16 26Z','#ffc541')+P('M4 60L30 60L19 84Z','#e0912a','stroke-width="6"'):P('M-14 20Q14 -4 46 20Q36 58 18 72Q-2 56 -14 20Z','#ffc541')+line('M-10 34Q16 42 42 32',null,6)))+P('M-12 18Q-4 2 14 6Q36 0 44 18Q28 26 16 18Q2 26 -12 18Z','#fffaf2','stroke-width="6"'),
    prop:[-84,138,()=>at(0,24,line('M-16 -26V-40H18V-26',null,20)+line('M-16 -26V-40H18V-26','#c98a4a',7)+at(30,-34,P('M-9 20V-46Q0 -60 10 -46V20Z','#f0c070')+line('M-5 -34L6 -40M-5 -16L6 -22','#fff1d6',5),16)+P('M-50 -28H52V44H-50Z','#8a5232')+line('M-50 0H52','#5b3422',6)+P('M-8 -8H10V10H-8Z','#ffc541','stroke-width="5"'))+at(0,-14,wing('#8f9bc4'),180)]},
  ninja:{name:'Loud Ninja',w:82,b:70,shape:'oval',skin:'#e0a070',hc:'#2c2230',bw:14,nose:'button',top:'turtle',c:'#ff4fa0',hand:()=>fist0('#2b1b33'),rig:{legs:['#d8368a','#2b1b33','boot'],hand:'#2b1b33'},
    headBack:()=>P('M-84 -40L-168 -62L-146 -36L-176 -8L-84 -16Z','#ffd23c')+line('M-150 -34L-96 -28','#c9942a',5),
    headMid:()=>P('M-98 26Q-116 -128 0 -134Q118 -128 102 26Q100 92 40 118Q0 128 -38 118Q-98 92 -98 26ZM-76 -28Q-80 24 -62 26H74Q88 22 82 -30Q0 -46 -76 -28Z','#ff4fa0','fill-rule="evenodd"')+flat('M98 26Q98 92 40 114Q74 80 78 30Q92 20 86 -30L70 -80Q104 -60 98 26Z','#c92f7c')+P('M-104 -60Q0 -92 106 -60L104 -28Q0 -58 -102 -28Z','#ffd23c')+text(2,-46,30,'SHH!',INK)+line('M-70 -100Q-46 -120 -16 -122','#ffa0cc',9),
    face:(m,stock)=>{const L=prep(LOOKS.ninja);return sides(s=>eye(L,m,s))+sides(s=>brow(L,m,s))+(m==='meh'||m==='sleep'?line('M-16 80Q8 74 34 78',null,8):at(4,2,P('M-46 44Q4 30 54 42Q62 104 6 108Q-48 104 -46 44Z',DARK)+flat('M-26 98Q4 72 38 96Q22 104 6 104Q-12 104 -26 98Z',TONGUE)+P('M-43 45Q4 31 51 43L49 57Q4 46 -42 60Z',TEETH,'stroke-width="5"')))},
    bodyTop:()=>line('M-70 14L60 230M70 14L-60 230',INK,24)+line('M-70 14L60 230M70 14L-60 230','#2b1b33',12)+line('M-84 170Q0 190 84 170','#ffd23c',24)+sides(s=>dot(s*30,196,13,'#ffd23c',6)+line(`M${s*30} 198v8`,null,5)),
    prop:[-74,96,()=>at(-4,-36,P('M-16 -16L-70 -52V44L-16 14Z','#fff1d6')+P('M-16 -18H26Q36 -2 26 16H-16Z','#f95348')+P('M-76 -58H-64V50H-76Z','#ffd23c','stroke-width="6"')+line('M-92 -30L-110 -40M-94 -4H-116M-92 22L-110 32',null,7))+at(8,8,fist('#2b1b33'))]},
  turbo:{name:'Grandpa Turbo',age:2,w:82,b:80,dy:22,shape:'long',skin:'#f0b896',hair:'bald',hc:'#f4f1ea',bc:'#f4f1ea',bw:15,nose:'round',stache:1,beardc:'#f4f1ea',my:12,top:'jacket',c:'#2747a8',c2:'#fff1d6',uc:'#fff1d6',ustripe:'#f95348',rig:{sit:1,leg:64,TH:80,noBlink:1,
      pose:(j,k,ps,t)=>{if(ps==='cheer'||ps==='wave'||ps==='sew'||ps==='carry'||ps==='sleep')return;const v=Math.sin(t*31)*(ps==='walk'?1.3:.4);j.front=2;j.by=v;j.lean=ps==='walk'?.13:.03;j.nhx=38;j.nhy=-104+v;j.nex=-10;j.ney=-76;j.nr=-1.5;j.fhx=52;j.fhy=-106+v;j.fex=50;j.fey=-80;j.fr=-1.5},
      ride:(p,k,t,ps)=>{const v=ps==='walk'?Math.sin(t*31)*1.2:0;p.push(0,v,0);p.path('M-52 -26L-62 -112Q-60 -122 -48 -120L-36 -60H34V-44H-40Z','#3b2f52',4.6);p.path('M-46 -70H24Q32 -68 30 -56H-46Z','#f95348',4.6);p.pop();if(ps==='walk')for(let i=0;i<3;i++){const q=(t*2.2+i/3)%1;p.disc(-66-q*46,-12-q*16,4+q*8,'#fffaf2',3)}},
      front:(p,k,t,ps,SY)=>{const v=ps==='walk'?Math.sin(t*31)*1.2:0;
        p.push(0,v,0);p.limb(-6,-62,34,-66,40,-22,0,1,27,22,'#8a6a4a',9.2);p.path('M24 -20Q26 -34 40 -32Q58 -30 60 -18V-12H24Z','#fffaf2',4.4);
        p.limb(78,-24,68,-70,56,-112,0,1,11,9,'#c9c4d2',9.2);p.path('M-60 -14Q-62 -36 -34 -38Q-18 -36 -14 -20H54Q56 -58 74 -72Q92 -62 94 -14Z','#f95348',4.6);p.path('M-52 -18Q-40 -34 -22 -20ZM62 -20Q64 -44 76 -56L74 -40L84 -46L80 -30L88 -30L84 -18Z','#ffd23c',0);
        p.path('M44 -116L72 -106',null,13);p.path('M44 -116L72 -106',null,5,'#3b2f52');p.disc(92,-52,8,'#fff6b0',4);p.pop();
        for(const x of WHEELS){p.push(x,-11,ps==='walk'?t*14:0);p.path('M-15 0A15 15 0 1 0 15 0A15 15 0 1 0 -15 0Z','#33283f',4.6);p.path('M-7 0A7 7 0 1 0 7 0A7 7 0 1 0 -7 0Z','#c9c4d2',3);p.path('M-5 0H5M0 -5V5',null,2.4);p.pop()}}},
    headMid:()=>P('M-100 -6Q-120 -142 0 -148Q122 -142 104 -6L90 -4Q92 -46 78 -50Q0 -68 -78 -46Q-88 -40 -86 -4Z','#f95348')+flat('M100 -20Q112 -120 40 -140Q78 -110 78 -54Q90 -46 90 -10Z','#c93640')+P('M-26 -146Q-34 -100 -28 -56L32 -56Q38 -100 28 -146Z','#fff1d6')+text(2,-84,48,'90',INK)
      +P('M-84 -66Q-46 -92 2 -78Q50 -92 90 -66Q94 -34 54 -30Q22 -28 4 -46Q-14 -28 -48 -30Q-88 -34 -84 -66Z','#3b2f52')+flat('M-68 -62Q-40 -76 -14 -66Q-16 -40 -48 -40Q-70 -44 -68 -62ZM22 -66Q50 -76 76 -62Q76 -42 54 -40Q26 -42 22 -66Z','#7be0ff')+line('M-54 -46L-40 -62M40 -46L54 -62','#fff',6)},
  mime:{name:'Pascal',w:74,b:62,shape:'oval',skin:'#fbf7f4',hair:'slick',hc:'#2c2230',bw:6,nose:'button',lip:'#e2314f',hat:'beret',hatc:'#e2314f',top:'turtle',c:'#fffaf2',stripe:'#2c2230',rig:{legs:['#2b1b33','#2b1b33','flat'],hand:'#fffaf2',b:29,
      pose:(j,k,ps,t)=>{if(ps!=='idle')return;const q=Math.sin(t*1.7),z=Math.sin(t*3.4);j.front=0;j.nhx=-k.tw-28;j.nhy=-(k.leg+k.TH)+24+q*9;j.nex=-k.tw-26;j.ney=-(k.leg+k.TH)+68;j.nr=3;j.fhx=k.tw+26;j.fhy=-(k.leg+k.TH)+24-q*9;j.fex=k.tw+22;j.fey=-(k.leg+k.TH)+66;j.fr=-3;j.nk=j.fk='open';j.tilt=z*.03}},
    headTop:()=>sides(s=>P(`M${5+s*42} 24L${5+s*42+9} 40L${5+s*42} 62L${5+s*42-9} 40Z`,INK,'stroke="none"')),
    bodyTop:()=>sides(s=>line(`M${s*50} 2L${s*42} 320`,INK,24)+line(`M${s*50} 2L${s*42} 320`,'#e2314f',12))+P('M-34 -34Q0 -14 34 -34L36 4Q0 24 -36 4Z','#e2314f')+P('M20 6L44 60L18 66L4 14Z','#e2314f'),
    over:()=>'',prop:[-86,60,()=>P('M-24 18Q-30 -4 -26 -12L-34 -34Q-28 -42 -20 -34L-14 -20L-16 -48Q-8 -56 -2 -48L2 -22L8 -48Q18 -52 20 -42L16 -18L28 -30Q38 -30 34 -20L22 2Q22 14 16 20Z','#fffaf2')+line('M-54 -60V70M-54 -60L-40 -72M-62 -20L-48 -34','#7be0ff',5)]},
  wifi:{name:'Wi-Fi Wizard',age:2,tall:.44,w:86,b:92,dy:46,hs:.84,shape:'long',skin:'#eebd97',hair:'bald',hc:'#dfe6f5',bc:'#dfe6f5',beard:'big',bw:15,nose:'hook',top:'coat',c:'#4a55c0',c2:'#67dcd3',uc:'#2f2870',rig:{legs:['#2f2870','#8a5232','flat'],long:34,b:46,TH:84,
      front:(p,k,t,ps,SY)=>{if(ps!=='idle'&&ps!=='walk'&&ps!=='meh')return;const x=J_().fhx+4,y=J_().fhy;p.limb(x+1,4,x+3,y,x-1,y-104,0,1,8,8,'#a8693f',9.2);p.push(x-1,y-116,0);p.path('M-15 -10L-22 -38M15 -10L22 -38',null,8);p.path('M-15 -10L-22 -38M15 -10L22 -38',null,3,'#c9c4d2');p.path('M-26 -12H26Q29 -12 29 -8V8Q29 12 26 12H-26Q-29 12 -29 8V-8Q-29 -12 -26 -12Z','#fffaf2',4.4);for(let i=0;i<3;i++)p.disc(-15+i*15,0,4,(t*3+i|0)%3?'#5fce86':'#ffd23c',0);p.pop()}},
    headTop:()=>P('M-124 -30Q-60 -66 0 -66Q64 -66 128 -30Q120 -8 96 -14Q0 -46 -92 -14Q-120 -8 -124 -30Z','#6d4fd0')+P('M-82 -46Q-46 -170 -2 -232Q26 -262 74 -236Q46 -224 42 -196Q66 -110 86 -46Q0 -78 -82 -46Z','#6d4fd0')+flat('M74 -236Q46 -224 42 -196Q66 -110 82 -48L46 -58Q36 -140 14 -206Q36 -248 74 -236Z','#5238a8')+line('M-79 -54Q0 -84 83 -54','#ffd23c',12)
      +line('M-36 -118Q2 -150 40 -118M-20 -98Q2 -116 24 -98',INK,17)+line('M-36 -118Q2 -150 40 -118M-20 -98Q2 -116 24 -98','#8ff5ff',8)+dot(2,-82,8,'#8ff5ff',5),
    bodyTop:()=>line('M20 110Q60 150 30 190T50 250',INK,14)+line('M20 110Q60 150 30 190T50 250','#ffd23c',6),
    prop:[-80,120,L=>line('M0 190V-120',INK,27)+line('M0 190V-120','#a8693f',14)+at(0,-140,line('M-24 -14L-38 -62M24 -14L38 -62',INK,14)+line('M-24 -14L-38 -62M24 -14L38 -62','#c9c4d2',5)+P('M-50 -20H50Q54 -20 54 -14V14Q54 20 50 20H-50Q-54 20 -54 14V-14Q-54 -20 -50 -20Z','#fffaf2')+dot(-28,0,7,'#5fce86',4)+dot(-4,0,7,'#5fce86',4)+dot(20,0,7,'#ffd23c',4))+fist(L.skin)]},
  sock:{name:'Sir Oddsock',w:88,b:74,dy:34,hs:.9,tall:.5,skin:'#a9b2c6',top:'turtle',c:'#c4ccdc',sl:'#f95348',hc:'#f95348',rig:{legs:['#46c5bd','#ffd23c'],hand:'#a9b2c6',noBlink:1,front:0},
    headArt:each=>P('M-74 128V-10Q-86 -96 -10 -106Q86 -112 100 -30Q106 26 74 44V128Z','#fffaf2')+`<clipPath id="skc"><path d="M-74 128V-10Q-86 -96 -10 -106Q86 -112 100 -30Q106 26 74 44V128Z"/></clipPath><g clip-path="url(#skc)" stroke="none">`+[-84,-34,66,112].map((y,i)=>`<rect x="-110" y="${y}" width="230" height="20" fill="${i%2?'#46c5bd':'#f95348'}"/>`).join('')+`<path d="M84 -80Q110 -20 74 44V130H48Q60 60 66 20Q76 -40 56 -90Z" fill="${INK}" opacity=".16"/></g>`
      +each(m=>(m==='love'||m==='sleep'?petEye(m,-30,-22,'#fff','#fff')+petEye(m,46,-22,'#fff','#fff'):button(-30,-20,m==='sweat'?30:26,'#5b7be8',7)+button(46,-20,m==='sweat'?24:20,'#ff6fae',7)+(m==='mad'?line('M-62 -60L-6 -42M80 -58L30 -40',null,13):m==='meh'?line('M-60 -48H-4M24 -44H72',null,12):line('M-60 -58Q-34 -72 -6 -60M26 -56Q48 -70 72 -56',null,10)))
        +(m==='love'||m==='mad'||m==='sweat'?P('M-52 38Q10 26 88 34Q80 92 14 94Q-46 92 -52 38Z','#5b1c34')+P('M-12 72Q16 60 46 72L40 104Q16 116 -6 104Z','#ff7384','stroke-width="6"'):line('M-54 44Q10 '+(m==='meh'||m==='sleep'?'46':'76')+' 90 36',null,9)+(m==='happy'?P('M8 58L38 54Q42 82 26 84Q12 84 8 58Z','#ff7384','stroke-width="6"'):'')))
      +P('M-96 -14Q-108 -138 6 -146Q122 -138 116 -14L88 -12Q92 -56 74 -62Q6 -80 -62 -60Q-76 -52 -72 -12Z','#c4ccdc')+flat('M112 -20Q116 -116 52 -138Q86 -100 84 -58Q92 -50 92 -16Z','#98a2ba')+line('M-70 -92Q-50 -120 -18 -126','#fff',8)+sides(s=>dot(6+s*84,-46,7,'#ffd23c',5))+P('M-72 -64Q6 -92 88 -64L86 -48Q6 -74 -70 -46Z','#98a2ba')
      +P('M-6 -142Q-20 -178 0 -196Q30 -218 70 -200Q104 -186 122 -200Q140 -186 122 -164Q92 -146 58 -164Q34 -172 26 -142Z','#ffd23c')+line('M40 -204L36 -168M78 -196L72 -158M106 -192L100 -156','#f95348',11),
    bodyTop:()=>flat('M-30 -34H30V6H-30Z','#fffaf2')+P('M-46 -14Q0 18 46 -14L52 14Q0 44 -52 14Z','#98a2ba')+at(0,110,P('M-30 -40H6V6Q8 14 22 18Q40 26 30 44Q10 52 -16 40Q-30 32 -30 10Z','#ffd23c')+line('M-30 -24H6M-30 -8H6','#f95348',8))+sides(s=>dot(s*62,60,6,'#ffd23c',4)+dot(s*58,150,6,'#ffd23c',4)),
    prop:[-92,110,()=>line('M0 170V-150',INK,24)+line('M0 170V-150','#a8693f',11)+at(4,-118,P('M-2 -36L62 -30V-2Q66 12 80 18Q90 34 72 40Q46 40 40 20V4L-2 2Z','#8f5be0')+line('M20 -34V4M44 -32V8','#ffd23c',9))+fist('#a9b2c6')]},
  baron:{name:'Baron von Button',age:1,tall:.5,w:94,b:96,dy:40,shape:'oval',skin:'#f3bd9c',hair:'slick',hc:'#3a2436',bw:11,nose:'hook',top:'coat',c:'#6a2f7c',c2:'#ffc541',my:14,rig:{legs:['#3b2f52','#2b1b33','flat'],long:14},
    headTop:()=>P('M-70 -58L-80 -186Q0 -204 82 -186L72 -58Z','#4a2358')+flat('M78 -184L70 -60H36L42 -192Z','#351640')+line('M-72 -84Q0 -98 73 -84','#f95348',24)+line('M-60 -168L-56 -118','#7d4a90',9)+P('M-114 -58Q0 -92 118 -58Q122 -40 104 -38Q0 -66 -100 -38Q-118 -40 -114 -58Z','#4a2358')+button(4,-92,24,'#ffd23c',6)+line('M77 26Q104 70 92 118',null,4)+`<circle cx="47" cy="0" r="37" fill="none" stroke-width="19"/><circle cx="47" cy="0" r="37" fill="none" stroke="#46c5bd" stroke-width="9"/>`+[[47,-37],[47,37],[10,0],[84,0]].map(a=>dot(a[0],a[1],3.5,INK)).join('')
      +line('M4 50Q-24 66 -46 52Q-72 34 -62 20Q-50 12 -46 26M8 50Q34 66 56 54Q84 38 76 22Q64 12 58 28',INK,17)+line('M4 50Q-24 66 -46 52Q-72 34 -62 20Q-50 12 -46 26M8 50Q34 66 56 54Q84 38 76 22Q64 12 58 28','#7a4a2c',6),
    torso:(L,N)=>P(torso(L.w,L.b),L.skin)+flat(`M${L.w-6} 34V320H20Q70 180 ${L.w-34} 60Z`,shade(L.skin,-.18))+N+line('M-34 72Q-14 86 6 74M8 74Q26 86 44 72',shade(L.skin,-.35),6)+[[-14,40,9,'#46c5bd'],[14,52,8,'#ff6fae'],[0,104,10,'#ffd23c'],[-20,132,8,'#f95348'],[20,136,9,'#5b7be8'],[0,176,13,'#8f5be0']].map(b=>button(b[0],b[1],b[2],b[3],4)).join('')
      +sides(k=>sleeve(L,k,L.c))+panels({...L,gap:46},L.c)+sides(k=>P(`M${k*28} -24Q${k*70} -40 ${k*78} 6L${k*60} 110L${k*30} 40Z`,'#8a4a9c'))+sides(k=>[[62,14,10,'#ffd23c'],[56,46,9,'#46c5bd'],[50,78,8,'#ff6fae'],[72,130,9,'#f95348'],[74,168,9,'#ffd23c'],[74,206,9,'#5fce86']].map(b=>button(k*b[0],b[1],b[2],b[3],4)).join('')).replace(/^/,'')},
  yeti:{name:'Kevin',w:122,b:128,dy:18,hs:1,skin:'#9fd0ee',hc:'#eef6ff',bc:'#c4d8ea',bw:16,sp:1,es:1.06,nose:'round',my:4,top:'fur',c:'#eef6ff',hand:()=>paw('#9fd0ee'),rig:{fur:'#eef6ff',hand:'#9fd0ee',leg:66,TH:106,b:58,pw:40,hip:25,shoe:'paw',lids:1,oneWay:1},
    headArt:(each,L)=>sides(s=>P(`M${s*66} -96Q${s*70} -138 ${s*104} -150Q${s*112} -112 ${s*92} -76Z`,'#ffe2a0')+line(`M${s*80} -116l${s*20} 4`,'#d9a850',6))+P(bumps(0,-4,122,118,0,360,17)+'Z','#eef6ff')+flat('M112 -30Q124 60 52 104Q20 116 -10 114Q86 90 92 -20Z','#c4d8ea')
      +P('M-82 -14Q-84 -64 -40 -62Q-14 -62 4 -46Q24 -64 50 -62Q92 -60 88 -10Q94 66 44 88Q4 98 -38 88Q-88 66 -82 -14Z','#9fd0ee')+flat('M84 -20Q92 66 44 85Q14 92 -8 90Q62 66 66 -40Z','#7fb4d8')+P('M-40 -100Q-30 -78 -36 -58Q-14 -66 -8 -86Q0 -60 22 -58Q18 -82 28 -98','#eef6ff')
      +each(m=>sides(s=>eye(L,m,s))+sides(s=>brow(L,m,s))+(m==='mad'||m==='love'?mouth(L,m):m==='sleep'?mouth(L,m):line('M-30 '+(m==='meh'?'70':'60')+'Q6 '+(m==='meh'||m==='sweat'?'66':'84')+' 46 '+(m==='meh'?'68':'56'),null,8))+(m!=='sleep'?P('M-18 74L-12 52L-4 74ZM26 73L32 51L40 71Z','#fffaf2','stroke-width="5"'):''))+P('M-14 18Q6 4 26 18Q24 38 6 38Q-10 38 -14 18Z','#4a7fb0','stroke-width="6"'),
    torso:(L,N)=>sides(k=>P(`M${k*(L.w-16)} 30L${k*(L.w+24)} 46L${k*(L.w+30)} 170V320H${k*(L.w-14)}Z`,L._na?'none':'#eef6ff',L._na?'stroke="none"':''))+P(torso(L.w,L.b),'#eef6ff')+flat(`M${L.w-6} 34Q${L.b-4} 130 ${L.b-4} 320H${L.b-46}Q${L.b-10} 150 ${L.w-34} 60Z`,'#c4d8ea')+line('M-70 84q8 16 18 4q8 14 18 2M20 120q8 16 18 4q8 14 18 2M-60 176q8 16 18 4q8 14 18 2M-90 130q8 12 14 4M40 190q8 14 16 4q8 12 16 2','#a9c2d8',7),
    over:()=>P('M-92 -14Q0 40 92 -14Q112 20 88 38Q0 82 -88 38Q-112 20 -92 -14Z','#f95348')+P('M-66 44L-26 56L-34 150L-76 142Z','#f95348')+line('M-80 6Q0 52 80 6M-68 78L-32 86M-70 110L-34 118','#ffd23c',8),
    prop:[-92,160,()=>line('M0 60V-70',INK,24)+line('M0 60V-70','#a8693f',11)+at(-46,-64,P('M-52 -40H52V38H-52Z','#ffe2a0')+text(0,-6,27,'HOODIE',INK)+text(0,26,30,'PLZ','#f95348'),-5)+paw('#9fd0ee')]},
  baby:{name:'Baby CEO',age:0,w:60,b:60,dy:86,hs:1.12,shape:'round',skin:'#ffd9bd',hair:'none',hc:'#8a5232',bc:'#8a5232',bald:1,bw:9,nose:'button',es:1.1,top:'suit',c:'#3b3f63',tie:'#f95348',rig:{sit:1,leg:88,TH:56,legs:['#3b3f63','#2b1b33','flat'],b:30,
      pose:(j,k,ps,t)=>{j.jump=0;if(ps==='idle'||ps==='walk'){j.by=Math.sin(t*(ps==='walk'?9:2))*(ps==='walk'?1.5:.6);j.lean=0;const y=-(k.leg+k.TH);j.nhx=-k.tw-8;j.nhy=y+46;j.nex=-k.tw-24;j.ney=y+34;j.nr=-.5;j.fhx=k.tw+14;j.fhy=y+34+Math.max(0,Math.sin(t*3))*-14;j.fex=k.tw+22;j.fey=y+44;j.fr=-2}},
      ride:(p,k,t,ps)=>{p.limb(0,-26,0,-40,0,-66,0,1,10,10,'#c9c4d2',9.2);p.path('M-44 -20Q0 -36 44 -20L42 -11Q0 -24 -42 -11Z','#3b2f52',4.6);for(const x of CASTERS){p.disc(x,-8,8,'#33283f',9);p.disc(x,-8,3,'#c9c4d2',0)}
        p.path('M-56 -78L-62 -196Q-58 -222 0 -224Q58 -222 62 -196L56 -78Z','#8a4a34',4.8);p.path('M-46 -86L-51 -190Q-48 -209 0 -211Q48 -209 51 -190L46 -86Z','#a85f42',0);p.disc(-26,-176,3.4,'#5b2f22');p.disc(26,-176,3.4,'#5b2f22');p.disc(-26,-130,3.4,'#5b2f22');p.disc(26,-130,3.4,'#5b2f22')},
      front:(p,k,t,ps)=>{p.path('M-54 -92Q0 -104 54 -92Q62 -80 54 -66Q0 -58 -54 -66Q-62 -80 -54 -92Z','#a85f42',4.8);const s=Math.sin(t*5)*.18;for(let i=0;i<2;i++){p.push(i?15:-15,-84,i?s-.12:.12-s);p.path('M-9 -10H9V16H-9Z','#3b3f63',4.4);p.path('M-10 14H10Q14 24 8 28H-8Q-14 24 -10 14Z','#fffaf2',4.4);p.pop()}p.path('M-66 -118H-46Q-42 -118 -42 -112V-104H-70V-112Q-70 -118 -66 -118ZM46 -118H66Q70 -118 70 -112V-104H42V-112Q42 -118 46 -118Z','#5b2f22',4.4)}},
    headTop:()=>line('M4 -96Q-10 -132 16 -138Q40 -138 32 -118Q22 -108 14 -120',null,15)+line('M4 -96Q-10 -132 16 -138Q40 -138 32 -118Q22 -108 14 -120','#8a5232',6),
    face:(m,stock)=>{const L=prep(LOOKS.baby);if(m==='love'||m==='mad')return stock();return sides(s=>eye(L,m==='happy'?'meh':m,s))+(m==='happy'?line('M-70 -44Q-44 -46 -16 -26M80 -44Q54 -46 26 -26',null,9):sides(s=>brow(L,m,s)))+P('M-26 58Q8 44 42 58Q50 80 34 90Q8 98 -18 90Q-34 80 -26 58Z','#46c5bd')+dot(8,74,14,'#ffd23c',6)+(m==='sweat'?line('M-40 52L-50 46M56 52L66 46',null,5):'')},
    prop:[-52,110,L=>P('M-22 -30H22V20H-22Z','#fff')+P('M-26 -70H26V20H-26Z','#dff6ff')+flat('M-22 -34H22V16H-22Z','#fff')+P('M-30 -86H30V-68H-30Z','#f95348')+P('M-14 -88Q0 -128 14 -88Z','#f0c090')+line('M-18 -52H-4M-18 -36H-4M-18 -20H-4',null,4)+at(0,14,fist(L.skin))]},
  human:{name:'Definitely Human',tall:.5,w:84,b:80,dy:26,shape:'heart',skin:'#8bd45f',hair:'none',hc:'#8bd45f',nose:'button',top:'coat',c:'#d0b178',c2:'#8a5232',uc:'#fff5e2',hand:tent,rig:{legs:['#8bd45f','#8bd45f'],long:40,b:42,shoe:'slime',handK:'tent',noBlink:1},
    headBack:()=>sides(s=>line(`M${s*34} -100Q${s*40} -160 ${s*66} -178`,INK,17)+line(`M${s*34} -100Q${s*40} -160 ${s*66} -178`,'#8bd45f',7)+dot(s*70,-184,15,'#ff6fae',7)+dot(s*70-4,-189,4,'#fff')),
    headMid:()=>P('M-74 -56Q-86 -134 -30 -132Q4 -120 38 -132Q90 -134 78 -56Z','#8a6a4a')+line('M-74 -70Q0 -92 78 -70','#3b2f52',18)+P('M-120 -48Q0 -96 124 -48Q130 -28 108 -28Q0 -58 -104 -28Q-126 -28 -120 -48Z','#8a6a4a')+line('M-60 -112Q-44 -122 -28 -118','#b08a62',7),
    face:(m,stock)=>{const e=(x,y,s,k)=>at(x,y,m==='love'?line('M-24 8Q0 -24 24 8',null,10):m==='sleep'?line('M-24 0Q0 18 24 0',null,10):`<ellipse rx="26" ry="${m==='meh'?14:m==='sweat'?30:25}" fill="${INK}" transform="rotate(${k*14})"/>`+dot(-7,m==='meh'?-4:-9,7,'#fff')+dot(9,m==='meh'?4:8,4,'#b9f58f')+(m==='mad'?P(`M${-30*k} -34L${32*k} -34L${32*k} -22L${-30*k} 2Z`,'#8bd45f','stroke="none"')+line(`M${32*k} -22L${-28*k} 1`,null,9):''),0,s);
      return e(-37,0,1,1)+e(47,0,1,-1)+sides(s=>`<circle cx="${5+s*42}" cy="0" r="39" fill="#dff6ff" fill-opacity=".12" stroke-width="10"/>`)+line('M-2 -6Q5 -14 12 -6',null,9)+line('M-68 -44Q-40 -62 -10 -46M20 -46Q50 -62 78 -44',null,15)
        +(m==='love'||m==='sweat'||m==='mad'?P('M-34 74Q6 66 46 72Q38 100 6 100Q-26 100 -34 74Z','#fffaf2')+line('M-14 73V98M6 71V99M26 72V97',null,4):line('M-36 78Q6 '+(m==='meh'?'78':'100')+' 48 76',null,8))
        +P('M6 34Q-24 40 -44 64Q-22 72 5 58Q34 72 56 62Q36 38 6 34Z','#5b3422')+P('M-6 0Q-26 30 -16 42Q6 56 30 40Q38 28 18 0Q6 -6 -6 0Z','#f7c39c')},
    bodyTop:()=>at(26,112,P('M-38 -24H38V28H-38Z','#fffaf2','stroke-width="6"')+P('M-38 -24H38V-4H-38Z','#f95348','stroke-width="6"')+text(0,-8,16,'HELLO I AM','#fff')+text(0,21,24,'HUMAN',INK),-4)+line('M-80 190Q0 204 80 190',INK,28)+line('M-80 190Q0 204 80 190','#8a6a4a',16)+P('M-14 176H18V212H-14Z','#ffc541','stroke-width="6"'),
    prop:[-72,92,()=>at(-4,-40,P('M-6 44Q-52 10 -40 -52L-46 -66L-32 -68L-28 -54Q-20 0 20 28Q14 46 -6 44Z','#ffd23c')+line('M-24 -26Q-14 6 8 28','#c9942a',5),6)+tent('#8bd45f')]}
});
// ---------- the parody crew ----------
// Small shared parts. ring = moustache and goatee with bare skin around the mouth.
const ring=c=>P('M4 44Q46 38 58 62Q60 112 34 126Q6 138 -24 126Q-50 112 -48 62Q-38 38 4 44ZM4 60Q-24 56 -30 68Q-32 90 -18 98Q6 104 30 98Q42 90 40 68Q34 56 4 60Z',c,'fill-rule="evenodd" stroke-width="6"');
const spool=(x,y,s,r=0)=>at(x,y,P('M-20 -26H20V26H-20Z','#7be03a','stroke-width="7"')+line('M-16 -14L16 -20M-16 -2L16 -8M-16 10L16 4M-16 22L16 16','#3f9c1e',5)+P('M-28 -38H28V-24H-28Z','#e0a860','stroke-width="7"')+P('M-28 24H28V38H-28Z','#e0a860','stroke-width="7"'),r,s);
const mic=()=>P('M-9 -30H9L6 34H-6Z','#4a4752','stroke-width="6"')+dot(0,-48,23,'#c9c4d2',7)+line('M-14 -58L10 -36M-4 -66L18 -46M-18 -46L-2 -32M14 -60L-12 -36','#8f8a9c',4);
// Something held up in the far hand, for the small full-body people.
const heldUp=(on,d)=>(p,k,t,ps)=>{if(ps==='sew'||ps==='carry'||ps==='hold'||ps==='sleep')return;const j=J_();p.push(j.fhx+on[0],j.fhy+on[1],on[2]||0);d(p,t);p.pop()};
const raise=(j,k,ps,t)=>{if(ps!=='idle')return;const y=-(k.leg+k.TH);j.fhx=k.tw+24;j.fhy=y+22+j.br;j.fex=k.tw+26;j.fey=y+56;j.fr=-2.7};
const inkRim=(d,c,w=6)=>line(d,INK,w+8)+line(d,c,w);
Object.assign(LOOKS,{
  walter:{name:'Walter Black',w:84,b:82,shape:'long',skin:'#f0bd93',hair:'bald',hc:'#5a3a30',bc:null,bw:13,nose:'sharp',top:'shirt',short:1,c:'#a9cdf2',hand:()=>fist0('#a45fd0'),
    rig:{legs:['#565a72','#2b2734','boot'],hand:'#a45fd0',noBlink:1},
    headMid:()=>ring('#5a3a30')+line('M-34 -78Q-6 -88 24 -80M-22 -64Q0 -70 20 -65',shade('#f0bd93',-.25),5),
    headTop:()=>sides(s=>`<rect x="${FX+s*XE-35}" y="-24" width="70" height="46" rx="9" fill="#eaf7ff" fill-opacity=".25" stroke-width="5"/>`)+line('M-3 -6H13M-72 -8L-80 -11M82 -8L88 -11',null,6),
    bodyTop:()=>line('M-46 78L-58 -2M46 78L58 -2',INK,20)+line('M-46 78L-58 -2M46 78L58 -2','#33375e',9)+P('M-54 66H54L62 150Q88 160 88 196V320H-88V196Q-88 160 -62 150Z','#33375e')+dot(-46,78,8,'#ffc531',5)+dot(46,78,8,'#ffc531',5)
      +P('M-22 158Q-38 142 -48 130Q-52 118 -42 120L-26 132L-30 104Q-26 94 -18 104L-10 126L-4 96Q4 88 10 98L10 126L24 102Q34 98 34 108L26 134L42 130Q50 134 42 142L22 160Q0 176 -22 158Z','#b56fe0','stroke="none"')+dot(-44,102,5,'#b56fe0')+dot(46,162,6,'#b56fe0')+line('M-60 210H60M0 210V300','#565c92',5)},
  monty:{name:'Monty Fontana',w:78,b:68,dy:30,shape:'heart',skin:'#f4c39c',hair:'none',hc:'#38222e',bw:11,nose:'sharp',ex:['studs'],tall:.5,top:'suit',c:'#f0705f',rig:{legs:['#f0705f','#fff1d6']},
    headMid:()=>P('M-88 16Q-110 -10 -100 -52Q-118 -84 -90 -108Q-104 -150 -52 -158Q-10 -196 54 -182Q120 -172 116 -116Q112 -76 90 -52Q100 -10 90 14L82 -8L80 -44Q40 -34 4 -58Q-40 -42 -74 -46L-80 -4Z','#38222e')+P('M-22 -72Q-28 -132 40 -160Q14 -124 26 -88Q36 -138 82 -150Q52 -118 60 -76Q24 -58 -22 -72Z','#fff8ee','stroke-width="5"')+line('M-72 -118Q-54 -142 -22 -148','#6b4456',8),
    headTop:()=>line('M52 -62L62 -30M66 26L54 72M52 42L70 48','#9c2f38',9)+line('M52 -62L62 -30M66 26L54 72','#f08a84',3),
    bodyTop:()=>P('M-40 96L0 72L34 96L40 320H-46Z','#f0705f','stroke="none"')+line('M-4 78L22 120V320',null,6)+P('M-30 -20L-56 -12L-40 44L-4 74Q-18 30 -30 -20ZM30 -20L56 -12L40 44L4 74Q18 30 30 -20Z','#1fa39a','stroke-width="6"')+line('M-22 14Q-14 50 0 66M22 14Q14 50 0 66','#ffc531',4)+inkRim('M0 66Q12 62 8 54Q0 48 -6 56M0 66L-26 88H26Z','#ffc531',5)+[[-26,136],[44,136],[-26,184],[44,184]].map(a=>dot(a[0],a[1],8,'#ffc531',5)).join('')+P('M48 92L58 80L64 90L72 82L74 96Z','#fff8ee','stroke-width="4"')},
  tyke:{name:'Tyke Bison',w:116,b:96,hs:.94,dy:6,shape:'wide',skin:'#a5683f',hair:'none',hc:'#2c1f2b',bw:15,nose:'broad',tooth:'gap',top:'tank',c:'#33375e',
    hand:()=>at(2,-6,P('M-38 10Q-46 -44 0 -48Q48 -46 44 4Q42 30 20 34H-18Q-34 32 -38 10Z','#e8343c')+P('M-34 -10Q-54 -14 -50 8Q-46 24 -26 18Q-14 6 -34 -10Z','#e8343c')+line('M4 -36Q26 -34 30 -14','#ff8a86',7)+P('M-20 30H22V44H-20Z','#fffaf2','stroke-width="6"')),
    rig:{legs:['#33375e','#ffc531','boot'],hand:'#e8343c',handK:'glove',short:1,lw:24,pw:38,hip:22,noBlink:1},
    headMid:()=>P('M-96 -2Q-106 -62 -80 -94Q-44 -120 0 -118Q46 -120 82 -94Q108 -62 98 -2L88 -16L84 -52Q40 -62 0 -58Q-44 -62 -84 -50L-88 -14Z','#2c1f2b')+line('M-58 -86Q-34 -98 -8 -98','#5b4456',7)+line('M58 -52L66 -30',shade('#a5683f',.1),6),
    face:(m,stock)=>m!=='happy'?stock():sides(s=>at(5+s*42,0,line('M-26 8Q0 -24 26 8',null,10)))+sides(s=>line(`M${5+s*74} -34Q${5+s*42} -54 ${5+s*14} -38`,null,15))+mouth(LOOKS.tyke,'love')+sides(s=>`<ellipse cx="${5+s*66}" cy="38" rx="18" ry="12" fill="#ff6d70" stroke="none" opacity=".5"/>`),
    bodyTop:()=>line('M-52 -4Q-44 62 -110 86M52 -4Q44 62 110 86M-34 -10Q0 74 34 -10','#ffc531',8)+line('M-96 206Q0 220 96 206',INK,42)+line('M-96 206Q0 220 96 206','#ffc531',30)},
  labdex:{name:'Lab Dex',w:76,b:62,dy:-4,hs:.86,shape:'heart',skin:'#f4c39c',hair:'none',hc:'#8a3f2c',bc:null,bw:10,nose:'sharp',top:'tee',c:'#3f5a43',c2:'#5b7a5e',hand:()=>fist0('#5aa2ee'),rig:{legs:['#565365','#33283f'],hand:'#5aa2ee'},
    headMid:()=>P('M-90 14Q-112 -22 -100 -62L-120 -58Q-112 -92 -84 -104L-98 -118Q-50 -146 -8 -132Q40 -156 74 -122L96 -124L92 -104Q118 -70 100 -26L92 12L82 -8L80 -40Q58 -34 42 -54Q34 -30 6 -34Q12 -48 2 -58Q-24 -26 -60 -34L-50 -50Q-72 -38 -80 -4Z','#8a3f2c')+line('M-66 -84Q-34 -114 6 -104M20 -112Q58 -112 78 -84M-20 -74Q0 -82 16 -78','#c46a48',7),
    bodyTop:()=>P('M-13 24H13V104H-13Z','#4b6a4f','stroke-width="5"')+[44,66,88].map(y=>dot(0,y,5,'#f3dcb4',3.5)).join('')},
  weeknight:{name:'The Weeknight',w:84,b:70,dy:34,hs:.84,tall:.46,shape:'oval',skin:'#8f5636',hair:'afro',hc:'#33202c',bw:12,nose:'broad',top:'coat',c:'#7d2444',c2:'#2b2230',uc:'#2b2230',rig:{legs:['#33303c','#2b2230','flat'],long:0,noBlink:1,pose:(j,k,ps,t)=>raise(j,k,ps,t),
      front:heldUp([2,-4,.22],p=>{p.path('M-4 -24H4L3 16H-3Z','#4a4752',4.4);p.disc(0,-32,10,'#c9c4d2',9);p.path('M-6 -36L4 -27M-1 -40L7 -32',null,2,'#8f8a9c')})},
    headMid:()=>ring('#33202c'),
    face:(m,stock)=>(m==='love'||m==='sweat'||m==='mad'||m==='sleep'?mouth(LOOKS.weeknight,m):m==='meh'?mouth(LOOKS.weeknight,m):line('M-16 76Q12 90 36 68',null,8))+sides(s=>brow(LOOKS.weeknight,m,s))+at(0,m==='sweat'?16:m==='love'?-4:0,P('M-78 -26Q-36 -32 0 -20Q6 -16 12 -20Q48 -32 90 -26L86 6Q80 34 52 34Q22 34 14 4Q6 -4 -2 4Q-10 34 -40 34Q-70 34 -74 6Z','#241a30')+flat('M-62 -14L-34 -18L-50 16Q-64 8 -62 -14ZM28 -16L56 -18L40 16Q28 8 28 -16Z','#7f9ee8',.8)),
    bodyTop:()=>line('M0 40V300','#4a4052',5)+[70,110,150].map(y=>dot(0,y,5,'#5b5068',3)).join('')+P('M-68 98L-60 84L-52 94L-44 84L-40 100Z','#fff8ee','stroke-width="4"'),
    prop:[-78,64,L=>at(6,-22,mic(),16)+fist(L.skin)]},
  blake:{name:'Blake',w:108,b:104,hs:.92,shape:'square',skin:'#c98a5c',hair:'none',hc:'#2b1f2a',bw:14,nose:'broad',ex:['studs'],top:'puffer',c:'#86bdf0',uc:'#fff8ee',rig:{legs:['#33303c','#fff8ee']},
    headMid:()=>flat('M-86 10L-90 -40L-74 -70L-66 -30L-76 8ZM88 10L92 -40L76 -70L68 -30L78 8Z','#6d4638',.75)+P('M-90 -34Q-100 -84 -76 -104Q-40 -122 0 -120Q46 -122 80 -104Q104 -84 92 -34L82 -52Q80 -58 70 -58H-68Q-78 -58 -80 -50Z','#2b1f2a')+line('M-56 -92Q-30 -104 0 -104','#5b4456',7)
      +P('M-84 8Q-74 32 -62 40Q-40 34 -22 46Q4 38 30 46Q48 34 70 40Q80 30 86 8Q90 66 76 98Q46 128 4 128Q-40 128 -72 98Q-88 66 -84 8ZM4 58Q-26 52 -36 64Q-34 92 -16 98Q8 102 32 98Q48 90 48 62Q34 52 4 58Z','#2b1f2a','fill-rule="evenodd" stroke-width="6"'),
    bodyTop:()=>Array.from({length:9},(_,i)=>{const a=Math.PI*(1-i/8);return dot(R(Math.cos(a)*40),R(18+Math.sin(a)*46),11,'#ffc531',6)}).join('')},
  trevor:{name:'Trevor',w:92,b:84,dy:4,shape:'square',skin:'#e9ad84',bald:1,hair:'none',hc:'#4a3038',bw:15,nose:'hook',beard:'stubble',es:.95,torso:(L,N)=>sides(k=>bareArm(L,k)+sleeve(L,k,L.c,92))+under(L,N)+panels(L,L.c)+lapels(shade(L.c,.2),110),top:'vest',c:'#b3474a',uc:'#ecd3a0',arm:'s',sl:'#b3474a',rig:{legs:['#5d5866','#8a5232','boot']},
    headBack:()=>P('M-74 -40L-112 -62L-98 -72L-116 -96L-88 -92L-84 -120L-62 -104L0 -110L66 -104L82 -122L88 -92L118 -98L100 -70L116 -58L78 -36Z','#4a3038'),
    headMid:()=>P('M-88 14L-108 -8L-98 -18L-112 -44L-94 -48L-76 -66L-72 -30L-80 8ZM90 14L110 -8L100 -18L114 -44L96 -48L78 -66L74 -30L82 8Z','#4a3038')+line('M-44 -104Q-34 -130 -20 -132M-14 -108Q-2 -136 12 -138M18 -108Q34 -132 48 -130',INK,11)+line('M-44 -104Q-34 -130 -20 -132M-14 -108Q-2 -136 12 -138M18 -108Q34 -132 48 -130','#4a3038',4)+line('M-42 -76Q0 -86 46 -76M-34 -62Q2 -70 40 -62',shade('#e9ad84',-.25),5),
    bodyTop:()=>sides(s=>line(`M${s*62} 96h${s*-22}v26h${s*22}`,shade('#b3474a',-.35),5))+flat('M-10 96q14 -8 20 6q-4 14 -18 8ZM8 152q12 -4 14 8q-10 10 -18 0Z','#c9a468')+line('M-70 188l8 14l8 -12M66 200l-8 12l-10 -10',shade('#b3474a',-.35),5)},
  jason:{name:'Jason Lorito',w:106,b:86,hs:.86,dy:6,shape:'square',skin:'#e9ad84',hair:'buzz',hc:'#4a3038',hat:'cap',hatc:'#7d7a45',hatc2:'#7d7a45',bw:14,nose:'sharp',beard:'stubble',es:.94,top:'tank',c:'#b3aba6',rig:{legs:['#3a4a78','#8a5232','boot']},
    bodyTop:()=>line('M-44 90V230M-22 100V236M22 100V236M44 90V230','#918a88',5)+line('M-26 -10Q-20 50 0 84Q20 50 26 -10',INK,9)+line('M-26 -10Q-20 50 0 84Q20 50 26 -10','#d9d5e0',4)+P('M-15 82H15Q18 82 18 86V116Q18 122 12 122H-12Q-18 122 -18 116V86Q-18 82 -15 82Z','#d9d5e0','stroke-width="6"')+line('M-8 96H8M-8 106H8','#8f8a9c',4)},
  profzip:{name:'Prof. Zip',age:2,w:74,b:72,dy:44,hs:.84,tall:.46,shape:'long',skin:'#ecc6a6',hair:'none',hc:'#a5e8d8',bc:'#dff8f0',bw:12,nose:'hook',top:'coat',c:'#d3b0ec',c2:'#a45fd0',uc:'#33375e',rig:{legs:['#8a4fc0','#8a5232','flat'],long:38,b:44,noBlink:1,pose:(j,k,ps,t)=>raise(j,k,ps,t),
      front:heldUp([4,-16],(p,t)=>{p.disc(0,0,19+Math.sin(t*4)*2,'rgba(140,240,70,.3)',0);p.path('M-9 -10H9V10H-9Z','#7be03a',4.4);p.path('M-7 -3L7 -6M-7 4L7 1',null,2.4,'#3f9c1e');p.path('M-12 -15H12V-9H-12ZM-12 9H12V15H-12Z','#e0a860',4)})},
    headBack:()=>P('M-70 30L-128 44L-98 10L-152 2L-108 -26L-166 -56L-112 -64L-150 -118L-92 -98L-108 -164L-52 -118L-44 -186L0 -122L34 -178L48 -114L104 -138L82 -80L112 -64L78 -30Z','#8fdccb'),
    headMid:()=>P('M-84 12L-104 -8L-92 -18L-116 -46L-90 -50L-106 -86L-74 -78L-72 -114L-42 -94L-22 -134L0 -98L32 -128L40 -92L78 -104L70 -74L100 -66L82 -44Q40 -72 0 -66Q-46 -66 -76 -38L-78 6Z','#a5e8d8')+line('M-92 -26L-70 -46M-78 -62L-58 -72M-36 -80L-22 -104M30 -82L32 -102','#e6fbf5',7)+line('M-62 26Q-42 38 -20 28M30 28Q52 38 72 24','#c98f86',5),
    bodyTop:()=>P('M-28 -26Q0 -10 28 -26L32 6Q0 22 -32 6Z','#33375e','stroke-width="6"')+inkRim('M0 14V44','#c9c4d2',5)+P('M-9 44H9V70H-9Z','#ffc531','stroke-width="5"')+line('M50 118V94M62 118V98','#4a4752',8)+P('M40 114H72V148H40Z',shade('#d3b0ec',-.1),'stroke-width="5"'),
    prop:[-64,76,L=>`<circle cx="0" cy="-46" r="54" fill="#8cf046" fill-opacity=".28" stroke="none"/>`+spool(0,-46,.95,-6)+fist(L.skin)]},
  milo:{name:'Milo',age:0,w:62,b:56,dy:88,hs:.94,shape:'kid',skin:'#f8cda6',hair:'none',hc:'#8a4a34',bc:null,bw:7,nose:'button',top:'tee',c:'#ffc531',c2:'#e0a020',rig:{legs:['#3f7378','#3f8fd0'],noBlink:1},
    headMid:()=>P('M-88 18Q-116 2 -106 -48Q-92 -126 0 -126Q96 -126 108 -48Q116 2 90 18L84 -14Q78 -34 62 -44Q36 -24 2 -36L10 -48Q-30 -30 -58 -44Q-78 -34 -82 -12Z','#8a4a34')+line('M-76 -58Q-60 -94 -24 -102','#b8704e',8),
    // Always a little worried: round eyes that never quite agree on a direction.
    face:(m,stock)=>m!=='happy'&&m!=='meh'?stock():sides(s=>at(5+s*40,-2,dot(0,0,32,'#fffaf0',8)+(m==='meh'?flat('M-31 -6A32 32 0 0 1 31 -6Z',shade('#f8cda6',-.18))+line('M-31 -6H31',null,7):'')+dot(s<0?-8:11,m==='meh'?8:-3,7,INK)))+sides(s=>line(`M${5+s*66} -52Q${5+s*44} -62 ${5+s*22} -56`,null,8))+(m==='happy'?line('M-22 66Q6 84 34 62',null,8)+drop(80,48,.62):line('M-18 74Q-6 66 4 74T28 72',null,8)),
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
const CL=['#f95348','#ff8a2a','#ffc541','#4fae7a','#2f8f8a','#67dcd3','#3f8fd0','#3a55a8','#7a5bd0','#c05bb0','#ff7fa8','#a8693f','#4a4058','#fff1d6','#d8c39a','#6f7a3c'];
const PH=['tote','coffee','phone','book','plant','bread','umbrella','flowers'];
const PROPS={
  tote:c=>[-70,128,L=>line('M-18 0Q-16 60 -22 80M18 0Q16 60 22 80',c,7)+P('M-44 70H40V190H-44Z',c)+line('M-20 116Q0 140 18 116',null,6)+fist(L.skin)],
  coffee:c=>[-56,96,L=>P('M-24 -60H26L20 24H-18Z','#fff1d6')+P('M-23 -34H25L22 -4H-20Z',c,'stroke-width="5"')+P('M-30 -72H32V-56H-30Z','#7a4a34','stroke-width="6"')+at(0,10,fist(L.skin))],
  phone:c=>[-56,84,L=>P('M-27 -76H27V20H-27Z',c)+dot(-12,-58,8,INK)+at(0,14,fist(L.skin))],
  book:c=>[-56,96,L=>at(0,-30,P('M-42 -50H40V46H-42Z',c)+line('M-26 -50V46')+P('M-10 -30H26V-8H-10Z','#fff1d6','stroke-width="5"'),-8)+at(4,14,fist(L.skin))],
  plant:c=>[-56,104,L=>P('M0 -44Q-46 -60 -44 -104Q-10 -96 0 -60Q6 -108 42 -112Q46 -66 0 -44Z','#4fae7a')+line('M-28 -86L0 -46L28 -92',null,5)+P('M-30 -46H30L22 14H-22Z',c)+at(0,8,fist(L.skin))],
  bread:()=>[-60,120,L=>at(0,-50,P('M-22 60L-26 -70Q-20 -104 2 -104Q26 -100 24 -70L20 60Z','#e2a04c')+line('M-14 -70L10 -82M-14 -42L12 -54M-14 -14L12 -26','#fff1d6',7),-12)+P('M-34 -50L22 -60L30 30H-28Z','#d8c39a')+at(0,4,fist(L.skin))],
  umbrella:c=>[-66,120,L=>P('M-24 -28L0 -150L24 -28Q0 -14 -24 -28Z',c)+line('M0 -148V-164M-8 -34L0 -140',null,6)+line('M0 -20V46Q0 66 20 60',null,9)+fist(L.skin)],
  flowers:c=>[-56,110,L=>[[-24,-78],[20,-90],[-2,-112],[34,-60]].map((a,i)=>line(`M0 -20L${a[0]} ${a[1]}`,'#2c7a50',6)+P(bumps(a[0],a[1],16,16,0,360,5)+'Z',i%2?'#ffc541':c,'stroke-width="6"')+dot(a[0],a[1],5,INK)).join('')+P('M-36 -48L40 -44L14 26H-14Z','#fff1d6')+at(0,6,fist(L.skin))]
};
const HAIRS=Object.keys(HAIR),TOPK=['tee','tee','hoodie','hoodie','jacket','coat','shirt','shirt','cardi','puffer','vest','overalls','tank','turtle'];
function randomLook(seed){
  let a=typeof seed==='number'?seed|0:[...String(seed)].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261);
  a=Math.imul(a^0x9e3779b9,0x85ebca6b);
  const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=l=>l[r()*l.length|0],p=x=>r()<x,span=(x,y)=>R(x+r()*(y-x));
  const ar=r(),age=ar<.14?0:ar<.8?1:2,skin=pick(SKIN),fem=p(.5),w=age?span(68,112):span(54,62);
  const other=(...no)=>{let c;do c=pick(CL);while(no.some(n=>n&&cdist(n,c)<90));return c};
  const c=other(),c2=other(c),uc=other(c,c2);
  const hc=age>1?(p(.88)?pick(GREY):pick(DYES)):p(.16)?pick(DYES):pick(HC),dyed=DYES.includes(hc)||lum(hc)>.7;
  let hair=pick(HAIRS);if(age===0&&['bald','updo'].includes(hair))hair='curls';
  const L={age,skin,hair,hc:hair==='wrap'?other(c):hc,w,b:Math.max(50,w+span(-16,age?24:0)),dy:age===0?span(84,112):span(-22,44),hs:age===0?.9:span(82,92)/100,
    shape:age===0?'kid':pick(['oval','long','square','heart','round','wide']),nose:age===0?pick(['button','round']):pick(Object.keys(NOSE)),
    bw:age===0?8:span(7,14),es:span(92,112)/100,top:pick(TOPK),c,c2,uc,pc:other(c),print:p(.6)?pick(Object.keys(PRINT)):'none',ex:[]};
  if(L.dy<10&&['mohawk','flattop','updo','quiff','bun','afro'].includes(hair))L.dy+=26;
  if(dyed||hair==='wrap')L.bc=hair==='wrap'?undefined:shade(hc,-.3);
  if(fem){L.lash=p(.75);if(age&&p(.5))L.lip=pick(['#d6336c','#c8353f','#a8486a','#e8607a','#7d2f5c']);if(age&&p(.35))L.liner=1}
  else if(age&&hair!=='wrap'&&p(.5)){const k=pick(['full','goatee','stubble','big','full','stache']);if(k==='stache')L.stache=1,L.my=8;else L.beard=k}
  if(p(age>1?.6:.28)){L.glass=pick(Object.keys(GLASS));L.glassc=pick([INK,INK,'#c8353f','#2f6f8f','#8a5232','#7a4fb0'])}
  if(!['wrap','mohawk','afro','updo','buns','flattop'].includes(hair)&&p(.27)){L.hat=pick(Object.keys(HATS));L.hatc=other(L.hc,skin);L.hatc2=other(L.hatc)}
  for(const[k,q]of[['freckles',.15],['mole',.08],['aid',.06],['nosering',age===1?.1:0],[fem?pick(['hoops','studs','drops']):'studs',fem?.5:.14],['plaster',age?0:.2]])if(p(q)&&!(hair==='wrap'&&!['freckles','mole','nosering'].includes(k)))L.ex.push(k);
  if(p(.12))L.tooth=pick(['gap','gap','gold']);
  if(['tee','shirt','turtle'].includes(L.top)&&p(.4)){L.stripe=other(c);L.print='none'}
  if(L.top==='shirt')L.short=p(.4);
  if(L.top==='suit')L.tie=c2;
  if(['jacket','puffer','vest','cardi'].includes(L.top)){if(p(.4))L.uprint=pick(['bolt','star','smile','heart','wave']);else if(p(.5))L.ustripe=other(uc)}
  if(p(.55))L.prop=PROPS[pick(PH)](other(c));
  const acc=r();
  if(acc<.14){const k=other(c,skin);L.over=()=>P('M-52 -22Q0 20 54 -22Q80 4 64 34Q0 68 -62 34Q-80 4 -52 -22Z',k)+P('M-46 38L-8 48L-18 146L-60 138Z',k)+line('M-50 6Q0 44 54 6M-42 80L-14 86M-48 112L-18 118',shade(k,.35),7)}
  else if(acc<.24)L.bodyTop=()=>line('M-30 24Q0 100 32 24',INK,13)+line('M-30 24Q0 100 32 24','#ffc541',6)+dot(1,66,11,'#ffc541',6);
  else if(acc<.38){const k=other(c);L.bodyTop=()=>tube(`M${-L.w+22} 8L${L.b-26} 230`,14,k)}
  else if(acc<.5){const k=other(c);L.bodyTop=()=>sides(s=>tube(`M${s*(L.w-26)} 8Q${s*(L.w-16)} 90 ${s*(L.b-16)} 170`,14,k))}
  return L;
}
return{LOOKS,randomLook,personSVG,personHead,personArt};
})();
