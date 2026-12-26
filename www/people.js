// Customers and characters for the live drop. Same ink, same light as the player rig.
// Every look is plain data plus a few small drawing hooks, so nothing is drawn until somebody walks up.
//   personSVG(look|key,{cls,mood})  portrait with all five moods; CSS shows one: .person[data-mood=love] .f-love
//   personHead(look|key,{cls,mood}) head only, one face        randomLook(seed) same seed, same person
// A mood lives in more than one .f-* group (features, blush, sweat, arm), so toggle by class, not by first match.
// .p-head, .p-body and .p-arm carry their own transform-origin and no transform, so CSS can animate them freely.
// Head space: origin between the eyes, chin near y=108. Body space: origin at the base of the neck.
const {LOOKS,randomLook,personSVG,personHead}=(()=>{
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
  else if(m==='happy')g=P('M-28 8Q-28 -25 0 -25Q28 -25 28 8Q0 -2 -28 8Z','#fffaf0')+`<ellipse cx="3" cy="-8" rx="11" ry="12" fill="${INK}" stroke="none"/>`+dot(7,-13,4,'#fff')+line('M-22 16Q0 6 22 16',shade(L.skin,-.3),5);
  else if(m==='meh')g=`<ellipse rx="28" ry="25" fill="${lid}"/>`+P('M-28 -2H28Q25 25 0 25Q-25 25 -28 -2Z','#fffaf0')+P('M4 -1H26Q28 17 15 18Q3 16 4 -1Z',INK,'stroke="none"')+dot(18,5,3.5,'#fff');
  else if(m==='sweat')g=`<circle r="30" fill="#fffaf0"/>`+dot(2,2,6.5,INK)+line(`M${o*.7} 38Q0 46 ${i*.7} 38`,shade(L.skin,-.35),5);
  else g=P(`M${o} -20L${i} 4Q${i*.9} 24 0 24Q${o} 22 ${o} -20Z`,'#fffaf0')+dot(i*.18+2,7,7,INK)+line(`M${o*.7} 34Q0 38 ${i*.8} 28`,null,5);
  if(L.liner&&m!=='love')g+=line(m==='mad'?`M${o*1.15} -22L${i} 4`:m==='meh'?'M-30 -2H30':m==='sweat'?'M-28 -12Q0 -48 28 -12':'M-30 6Q-28 -26 0 -26Q28 -26 30 6',null,11);
  if(L.lash)g+=line(m==='mad'?`M${o} -20l${s*15} -6M${o*.7} -16l${s*11} -13`:m==='meh'?`M${o} -2l${s*15} -5M${o*.95} 6l${s*13} 5`:`M${o*.95} -8l${s*15} -9M${o*.7} -20l${s*11} -14`,null,6);
  return at(FX+s*XE*(L.sp||1),0,g,0,(L.es||1)*(s>0?.95:1));
}
const BROW={love:[-40,-60,-46],happy:[-33,-47,-39],meh:[-28,-32,-29],sweat:[-34,-40,-60],mad:[-46,-32,-9]};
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
  const w=L.w,a=k*(w-24),o=k*(w+20),i=k*(w-14);
  if(len<200)return P(`M${a} 6Q${k*(w+12)} 6 ${o} 50L${k*(w+30)} ${len}L${k*(w-18)} ${len+12}L${i} 60Z`,c);
  return P(`M${a} 6Q${k*(w+12)} 6 ${o} 56L${k*(w+31)} 170V320H${k*(w-14)}L${k*(w-13)} 120`,c)+(k>0?flat(`M${w+16} 60L${w+27} 170V320H${w+6}L${w+12} 170Z`,shade(c,-.22)):line(`M${-w+6} 130L${-w-8} 146M${-w+4} 160L${-w-4} 166`,null,5));
}
const bareArm=(L,k)=>P(`M${k*(L.w-16)} 40L${k*(L.w+20)} 50L${k*(L.w+26)} 170V320H${k*(L.w-10)}L${k*(L.w-14)} 120Z`,L.skin);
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
const fist=(s,x='')=>P('M-23 -8Q-24 -29 -4 -29Q24 -32 26 -8L23 16Q2 27 -20 18Z',s)+line('M-8 -27Q-4 -14 -9 -4M5 -28Q9 -16 4 -4M17 -25Q20 -14 15 -4M-22 2Q-4 -4 6 6Q10 14 0 18',null,5)+x;
// One arm bends up from an elbow that sits just out of frame, so it never reads as a third arm.
function reach(L,k,x,y,hand,bend=0){
  const ex=k*(L.w+8),wx=x+(ex-x)*.16,wy=y+(250-y)*.1,c=slc(L),d=`M${ex} 262Q${R((ex+x)/2+k*(24+bend))} ${R((250+y)/2)} ${R(wx)} ${R(wy+8)}`;
  const cx=R(x+(ex-x)*.26),cy=R(y+(250-y)*.2);
  return tube(d,30,c)+(longSleeve(L)?line(`M${cx-14*k} ${cy-8}L${cx+16*k} ${cy+6}`,shade(c,-.3),6):'')+at(x,y,hand);
}
function gesture(L,m){
  const s=L.skin,hy=(L.hy||0),w=L.w;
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
  return `<g transform="translate(${L.dx||0} ${L.dy})">${headG('back')}<g transform="translate(200 292)"><g class="p-body" style="transform-origin:0 230px">${L.bodyBack?L.bodyBack():''}${TOPS[L.top||'tee'](L,neck)}${L.bodyTop?L.bodyTop():''}</g>`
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
  const one=(l,x,y,s)=>at(x,y,head(prep(l),c),l.tilt||0,s);
  return tight(`<svg viewBox="0 0 200 200" class="phead${o.cls?' '+o.cls:''}" aria-hidden="true"><g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">${L.duoHead?L.duoHead(one):one(L,100,tall?126:112,tall?.54:.6)}</g></svg>`);
}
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
return{LOOKS,randomLook,personSVG,personHead};
})();
