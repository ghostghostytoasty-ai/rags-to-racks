// PEOPLE IN MOTION. The hero (face, hair, outfit) and one puppet rig that moves every person in the game.
//   drawPerson(ctx,o)  animated person on the world canvas      heroSVG(o)  big hero as SVG      heroHead(o)  only the head
//   bodySVG(who,o)     full-length SVG of any crew member       HERO        choices for the wardrobe
// Heads, shirts, hands and shoes are cached bitmaps (sprite); arms and legs are plain strokes, so a crowd stays cheap.
const {HERO,drawPerson,heroSVG,heroHead,bodySVG}=(()=>{
// ---------- small drawing kit ----------
const P=(d,f='none',x='')=>`<path d="${d}" fill="${f}"${x?' '+x:''}/>`;
const flat=(d,f,o)=>P(d,f,'stroke="none"'+(o?` opacity="${o}"`:''));
const line=(d,c,w=5)=>P(d,'none',`stroke-width="${w}"`+(c?` stroke="${c}"`:''));
const dot=(x,y,r,f,sw)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${sw?`stroke-width="${sw}"`:'stroke="none"'}/>`;
const at=(x,y,art,r=0,s=1)=>`<g transform="translate(${x} ${y})${r?` rotate(${r})`:''}${s!==1?` scale(${s})`:''}">${art}</g>`;
const sides=f=>f(-1)+f(1);
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v+(y[i]-v)*t))};
// Scalloped outline for curls and afros, clockwise from angle a to b.
function bumps(cx,cy,rx,ry,a,b,n,k=.56){let d='',px,py;for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*Math.PI/180,x=Math.round(cx+rx*Math.cos(t)),y=Math.round(cy+ry*Math.sin(t));
 if(i){const r=Math.round(Math.hypot(x-px,y-py)*k);d+=`A${r} ${r} 0 0 1 ${x} ${y}`}else d=`M${x} ${y}`;px=x;py=y}return d}

// ---------- hero hair ----------
// Head space: origin between the eyes, chin at y=104, skull top at y=-98. b is behind the head, f in front.
const warm=(h,t)=>lum(h)>.45&&rgb(h)[1]>rgb(h)[2]+24?mix(shade(h,-.12),'#a8501e',t):shade(h,-.3);   // blond goes to honey, not to mud
const D=h=>warm(h,.34),Lt=h=>lum(h)<.25?shade(h,.24):shade(h,.36);
const fadeSides=(h,sk)=>{const c=mix(h,sk,.3),k=mix(h,sk,.62);return P('M-86 10C-94 -42 -86 -78 -58 -92L-46 -70Q-66 -52 -70 -26L-74 -14Z',c)+flat('M-83 6Q-88 -20 -85 -34L-70 -28L-74 -14Z',k)+P('M87 10C95 -42 88 -78 60 -92L50 -70Q68 -54 72 -28L76 -14Z',c)+flat('M84 6Q89 -20 86 -34L72 -30L76 -14Z',k)};
const loc=(d,h,w=17)=>line(d,INK,w+13)+line(d,h,w)+line(d,Lt(h),3);
const HAIR={
 fade:(h,sk)=>({f:fadeSides(h,sk)+at(0,-9,P(bumps(4,-88,92,50,166,388,9)+'Q86 -48 64 -46A20 20 0 0 1 34 -44A19 19 0 0 1 2 -46A19 19 0 0 1 -30 -46A20 20 0 0 1 -62 -48Q-82 -54 -85 -76Z',h)
  +flat('M-76 -66Q-60 -52 -34 -58Q-6 -48 22 -56Q58 -48 84 -70Q80 -50 64 -50Q48 -40 34 -48Q18 -38 2 -50Q-14 -40 -30 -50Q-50 -42 -62 -52Q-74 -54 -76 -66Z',D(h))
  +line('M-62 -92Q-58 -112 -38 -112M-22 -122Q-4 -134 12 -122M-14 -92Q-4 -106 14 -100M32 -118Q52 -122 60 -106M40 -84Q56 -92 68 -80M-46 -78Q-36 -88 -24 -82',Lt(h),7))}),
 messy:h=>({f:P('M-86 16Q-106 -24 -98 -66L-114 -72Q-96 -84 -88 -100Q-92 -116 -106 -124Q-72 -126 -58 -132Q-30 -156 2 -148L-2 -162Q28 -160 44 -142Q92 -138 100 -96L114 -92Q106 -80 104 -66Q108 -24 88 16L80 -14Q82 -34 74 -48L66 -30L46 -56L36 -32L10 -60L-4 -30L-26 -62L-44 -30L-56 -52Q-74 -36 -78 -14Z',h)
  +flat('M-80 -40Q-70 -62 -58 -70L-44 -44L-26 -76L-4 -44L10 -74L36 -46L46 -70L66 -44L74 -62Q84 -50 82 -28L74 -46L66 -30L46 -56L36 -32L10 -60L-4 -30L-26 -62L-44 -30L-56 -52Q-72 -40 -80 -40Z',D(h))
  +line('M-70 -92Q-46 -128 -6 -124M-34 -94Q-6 -118 34 -112M22 -90Q56 -104 78 -76',Lt(h),8)}),
 curtains:h=>({f:P('M-84 26Q-112 0 -106 -48Q-102 -112 -46 -132Q-8 -150 10 -128Q36 -148 72 -124Q112 -98 108 -42Q108 6 86 26Q80 12 82 -6Q34 -26 12 -86Q-18 -26 -78 -8Q-78 12 -84 26Z',h)
  +flat('M12 -86Q-14 -34 -78 -10L-80 14Q-90 6 -94 -14Q-30 -42 4 -108ZM12 -86Q34 -30 82 -8L84 12Q96 4 98 -16Q48 -40 20 -108Z',D(h))+line('M10 -126Q8 -112 12 -92',null,6)
  +line('M-78 -52Q-64 -92 -26 -110M-56 -44Q-36 -66 -22 -84M46 -106Q80 -90 86 -50',Lt(h),8)}),
 quiff:(h,sk)=>({f:fadeSides(h,sk)+P('M-80 -46Q-104 -84 -82 -114Q-88 -134 -72 -148Q-54 -140 -40 -148Q-26 -168 -2 -166Q16 -162 30 -170Q62 -166 70 -146Q100 -140 106 -108Q108 -74 84 -46Q66 -66 30 -68Q-34 -74 -80 -46Z',h)
  +flat('M-80 -50Q-34 -78 30 -72Q66 -70 84 -50Q98 -66 98 -86Q66 -92 24 -92Q-44 -92 -86 -74Q-88 -62 -80 -50Z',D(h))
  +line('M-62 -104Q-38 -134 10 -138M-28 -100Q16 -124 62 -118M44 -140Q70 -134 82 -114',Lt(h),8)}),
 locs:h=>({b:['M-78 -62Q-112 -20 -100 34','M80 -62Q116 -18 104 36'].map(d=>loc(d,h,20)).join(''),f:P('M-88 -8Q-112 -78 -66 -112Q0 -146 70 -112Q114 -78 90 -8L80 -26Q70 -54 0 -60Q-70 -54 -80 -24Z',h)
  +['M-60 -88Q-98 -54 -92 6','M-44 -100Q-76 -66 -64 -22','M-18 -108Q-44 -74 -34 -34','M66 -86Q102 -50 94 8','M46 -102Q80 -66 70 -22','M24 -108Q56 -76 42 -32','M2 -112Q14 -78 4 -40'].map(d=>loc(d,h)).join('')+dot(-34,-44,8,'#ffc531',5)+dot(70,-34,8,'#ffc531',5)}),
 afro:h=>({b:P(bumps(0,-54,128,112,146,394,13)+'Z',h),f:P(bumps(0,-42,102,90,176,364,9)+'L84 -30Q74 -56 40 -54Q0 -60 -40 -54Q-72 -56 -82 -28Z',h)+flat('M-82 -30Q-72 -58 -40 -56Q0 -62 40 -56Q74 -58 84 -32Q92 -40 94 -54Q60 -78 0 -78Q-60 -78 -94 -52Q-92 -38 -82 -30Z',D(h))
  +line('M-92 -84Q-86 -108 -66 -120M-36 -136Q-10 -148 14 -142M52 -128Q74 -118 84 -98M-40 -100Q-26 -112 -8 -108M28 -100Q44 -104 54 -92',Lt(h),8)}),
 buzz:(h,sk)=>({f:P('M-87 8Q-100 -58 -70 -90Q-36 -116 2 -114Q42 -116 74 -90Q102 -58 88 8L80 -12Q82 -38 72 -52Q40 -62 0 -60Q-40 -62 -72 -50Q-80 -38 -80 -10Z',mix(h,sk,.12))+flat('M-80 -14Q-80 -40 -72 -52Q-40 -64 0 -62Q40 -64 72 -54Q82 -40 80 -16Q92 -30 90 -46Q70 -78 0 -78Q-70 -78 -90 -44Q-92 -28 -80 -14Z',D(h))
  +line('M-52 -90Q-28 -102 -4 -102',Lt(h),8)+line('M70 -84L60 -66M86 -66L72 -56',sk,6)}),
 topknot:(h,sk)=>({b:at(6,-134,P('M-42 20Q-62 -20 -28 -40Q4 -58 36 -36Q60 -8 40 22Q0 40 -42 20Z',h)+flat('M-42 14Q0 34 42 14Q34 30 0 32Q-30 32 -42 14Z',D(h))+line('M-26 -14Q-8 -36 18 -30',Lt(h),7)),f:fadeSides(h,sk)+P('M-80 -44Q-86 -88 -46 -108Q4 -126 52 -108Q92 -88 86 -44Q64 -66 2 -68Q-58 -66 -80 -44Z',h)+P('M-28 -116Q4 -128 40 -114L36 -102Q4 -112 -24 -102Z','#f95348','stroke-width="6"')
  +line('M-60 -62Q-54 -84 -34 -96M-18 -74Q-14 -88 -6 -98M34 -74Q34 -88 26 -98M70 -62Q66 -82 50 -94',Lt(h),6)}),
 wolf:h=>({b:P('M-92 -50Q-124 10 -104 58L-122 88Q-86 92 -66 78L-60 104Q0 90 62 104L70 78Q92 92 126 86L106 56Q126 10 94 -50Z',D(h)),f:P('M-82 44Q-104 54 -118 48Q-100 22 -108 -18Q-116 -80 -80 -110Q-44 -146 6 -138Q66 -144 96 -106Q120 -72 110 -16Q106 22 122 46Q104 54 86 44Q92 4 80 -26L66 -20L58 -48L42 -26L22 -54L4 -26L-14 -54L-34 -24L-48 -48L-60 -20L-76 -26Q-88 4 -82 44Z',h)
  +flat('M-76 -28Q-68 -58 -52 -70L-34 -42L-14 -70L4 -42L22 -70L42 -44L58 -66Q78 -52 80 -28L66 -20L58 -48L42 -26L22 -54L4 -26L-14 -54L-34 -24L-48 -48L-60 -20Z',D(h))+line('M-80 -62Q-66 -100 -28 -112M-6 -108Q16 -118 40 -112M66 -98Q86 -80 88 -52',Lt(h),8)}),
 pony:h=>({b:P('M34 -112Q74 -172 132 -142Q176 -108 158 -30Q152 28 168 62Q122 58 108 16Q92 -36 64 -76Z',h)+flat('M64 -78Q92 -36 108 14Q122 54 164 60Q136 40 128 -4Q116 -60 60 -98Z',D(h))+line('M86 -138Q132 -134 138 -66',Lt(h),9),f:P('M-86 18Q-108 -42 -84 -84Q-44 -130 22 -124Q84 -120 96 -68Q104 -30 87 18L80 -10Q82 -44 56 -66Q18 -74 -14 -58Q-58 -40 -80 -8Z',h)
  +flat('M56 -68Q18 -76 -14 -60Q-58 -42 -80 -10Q-84 -26 -80 -40Q-50 -76 -6 -86Q40 -90 72 -66Q82 -46 80 -14Q80 -48 56 -68Z',D(h))+P('M38 -122Q56 -128 74 -112L64 -92Q52 -106 34 -108Z','#46c5bd','stroke-width="6"')+line('M-70 -66Q-46 -100 -4 -106M-34 -82Q-12 -96 18 -98',Lt(h),7)}),
 long:h=>({b:P('M-92 -60Q-134 0 -116 64Q-136 110 -112 158Q-74 176 -40 158Q0 168 44 158Q80 178 116 156Q138 108 120 64Q136 0 94 -60Z',D(h)),f:P('M-82 34Q-82 70 -100 96Q-124 60 -112 14Q-122 -84 -70 -118Q-20 -150 40 -132Q108 -112 110 -36Q114 20 118 58Q112 84 98 98Q82 70 86 30Q88 0 78 -26Q14 -34 -24 -92Q-32 -44 -78 -20Q-84 4 -82 34Z',h)
  +flat('M-24 -92Q14 -34 78 -28Q88 0 86 30Q98 0 94 -40Q30 -52 -14 -108ZM-24 -92Q-32 -44 -78 -22L-84 6Q-94 -10 -92 -32Q-52 -52 -36 -100Z',D(h))+line('M-92 -40Q-86 -88 -50 -110M8 -116Q62 -112 88 -68M100 -10Q102 28 104 54',Lt(h),9)}),
 bob:h=>({b:P('M-90 -56Q-130 10 -110 72Q-60 92 0 80Q62 92 114 72Q134 10 92 -56Z',D(h)),f:P('M-82 74Q-112 86 -118 66Q-106 34 -110 -6Q-116 -84 -72 -112Q0 -150 76 -112Q118 -84 112 -6Q108 34 122 64Q116 86 86 74Q90 26 80 -16Q50 -26 40 -26L30 -36L22 -26Q-10 -28 -32 -24L-42 -34L-48 -24Q-66 -22 -78 -14Q-88 26 -82 74Z',h)
  +flat('M-78 -16Q-66 -24 -48 -26L-42 -36L-32 -26Q-10 -30 22 -28L30 -38L40 -28Q50 -28 80 -18Q80 -40 72 -52Q0 -66 -70 -50Q-80 -36 -78 -16Z',D(h))+line('M-90 -36Q-88 -84 -52 -104M-30 -110Q10 -122 48 -106M96 -30Q96 8 100 40',Lt(h),9)}),
 buns:h=>({b:sides(s=>at(s*76,-112,P('M-38 12Q-50 -24 -16 -36Q20 -44 38 -14Q46 24 14 34Q-24 38 -38 12Z',h)+line('M-22 -4Q-14 -24 10 -22Q24 -14 18 4Q8 14 -4 6',Lt(h),6))),f:P('M-86 34Q-92 60 -104 66Q-112 20 -106 -30Q-104 -92 -58 -114Q0 -134 60 -114Q108 -92 110 -30Q114 20 108 66Q94 60 88 34Q92 0 80 -24Q30 -34 2 -88Q-26 -34 -78 -22Q-88 0 -86 34Z',h)
  +flat('M2 -88Q-26 -34 -78 -24L-86 2Q-96 -18 -92 -36Q-36 -56 -10 -108ZM2 -88Q30 -34 80 -26L88 2Q98 -18 94 -38Q40 -56 14 -108Z',D(h))+line('M2 -118V-92',null,6)+line('M-88 -44Q-76 -88 -40 -102M46 -102Q80 -88 90 -46',Lt(h),8)}),
 braids:h=>({b:sides(s=>[0,1,2,3,4].map(i=>P(`M${s*94-23} ${22+i*32}q23 -22 46 0q-2 32 -23 38q-21 -6 -23 -38Z`,i===4?'#ffc531':h)+(i<4?line(`M${s*94-8} ${26+i*32}q8 8 8 18`,Lt(h),5):'')).join('')),f:P('M-86 34Q-116 -40 -84 -88Q-46 -126 2 -118Q52 -126 88 -88Q118 -40 90 34L81 -4Q78 -46 2 -90Q-76 -46 -80 -2Z',h)
  +flat('M2 -90Q-76 -46 -80 -4Q-92 -20 -90 -40Q-60 -80 -8 -108ZM2 -90Q78 -46 81 -6Q94 -22 92 -42Q64 -80 14 -108Z',D(h))+line('M2 -116V-92',null,6)+line('M-76 -72Q-54 -98 -26 -106M78 -72Q58 -98 32 -106',Lt(h),7)}),
 puffs:h=>({b:sides(s=>P(bumps(s*88,-100,52,48,0,360,9)+'Z',h)+line(s<0?'M-116 -108Q-110 -128 -92 -130M-96 -96Q-88 -108 -74 -104':'M72 -124Q90 -134 104 -122M84 -100Q98 -108 108 -96',Lt(h),7)),f:P('M-86 14Q-104 -46 -78 -84Q-42 -116 2 -112Q46 -116 80 -84Q106 -46 88 14L80 -8Q78 -46 40 -62Q2 -74 -38 -62Q-76 -46 -80 -6Z',h)
  +flat('M-80 -10Q-76 -48 -38 -64Q2 -76 40 -64Q78 -48 80 -12Q94 -30 88 -50Q50 -86 2 -86Q-48 -86 -86 -48Q-92 -28 -80 -10Z',D(h))+sides(s=>P(`M${s*56} -96Q${s*70} -92 ${s*80} -76L${s*68} -66Q${s*60} -80 ${s*46} -86Z`,'#ff5d7a','stroke-width="6"'))+line('M-40 -92Q-20 -100 0 -100',Lt(h),7)}),
 mohawk:(h,sk)=>({f:fadeSides(h,sk)+P('M-50 -52Q-72 -92 -58 -112L-76 -124L-48 -132L-52 -158L-22 -148L-10 -176L12 -152L40 -168L42 -140L70 -140L58 -114Q74 -90 54 -52Q28 -64 0 -58Q-26 -64 -50 -52Z',h)+flat('M-50 -54Q-26 -66 0 -60Q28 -66 54 -54Q64 -68 62 -82Q30 -88 2 -84Q-32 -88 -58 -80Q-58 -66 -50 -54Z',D(h))+line('M-34 -92Q-32 -118 -22 -132M2 -92Q0 -122 2 -144M34 -92Q36 -114 32 -132',Lt(h),8)})
};
const HAIRS=[['fade','Curly Fade'],['messy','Messy'],['curtains','Curtains'],['quiff','Quiff'],['locs','Locs'],['afro','Afro'],['buzz','Buzz'],['topknot','Top Knot'],['wolf','Wolf Cut'],['pony','Ponytail'],['long','Long Waves'],['bob','Bob'],['buns','Space Buns'],['braids','Braids'],['puffs','Puffs'],['mohawk','Mohawk']];

// ---------- hero face ----------
const EX=[-33,46],EY=12;   // eye centres: the face looks slightly to the right
const EYEC={a:'#6b3d22',b:'#4d6b3a'};
function heye(b,m,i){
 const s=i?1:-1,lash=b==='b';let g;            // s = outer side
 if(m==='sleep')g=line('M-23 2Q0 18 23 2',null,9)+(lash?line(`M${s*23} 2l${s*10} 4M${s*17} 9l${s*8} 7`,null,6):'');
 else if(m==='love')g=line('M-24 8Q0 -26 24 8',null,11)+(lash?line(`M${s*24} 6l${s*11} -5`,null,7):'');
 else{
  const wide=m==='sweat',low=m==='meh',mad=m==='mad';
  const up=mad?(s>0?'M-25 -1Q2 -8 25 -17':'M-25 -17Q-2 -8 25 -1'):low?'M-26 -3Q0 -10 26 -3':wide?'M-24 -4Q0 -34 24 -4':lash?'M-25 0C-17 -20 16 -21 25 -4':'M-24 -5C-15 -19 14 -20 24 -7';
  const lo=mad||low?'Q22 21 0 21Q-22 21 ':wide?'Q26 24 0 24Q-26 24 ':'C23 14 12 18 0 18C-14 18 -23 13 ';
  const x0=up.match(/^M(-?[\d.]+) (-?[\d.]+)/);
  const id='he'+(++UID);
  g=`<clipPath id="${id}"><path d="${up}${lo}${x0[1]} ${x0[2]}Z"/></clipPath>`+flat(`${up}${lo}${x0[1]} ${x0[2]}Z`,'#fffaf2')
   +`<g clip-path="url(#${id})">`+(wide?dot(3,-2,9,INK):lash?`<ellipse cx="4" cy="0" rx="14.5" ry="16" fill="${EYEC[b]}" stroke="none"/><ellipse cx="4" cy="-1" rx="10" ry="11.5" fill="${INK}" stroke="none"/>`+dot(-.5,-5,4.8,'#fff')+dot(9,7,2.8,'#fff'):dot(3,1,13.5,EYEC[b])+dot(3,.5,8.5,INK)+dot(-1.5,-4.5,4.2,'#fff'))
   +flat(up+`L26 -40H-26Z`,'#000',0)+line(up,'#3a2440" opacity=".28',18)+'</g>'
   +(lash?line(`M-18 ${low||mad||wide?18:15}Q0 ${low||mad||wide?25:22} 18 ${low||mad||wide?17:14}`,null,4.5):'')+line(up,null,lash?10.5:9)+(lash?line(`M${s*25} ${mad?-15:-2}l${s*13} -8M${s*20} ${mad?-15:-11}l${s*9} -11`,null,7):'');
 }
 return at(EX[i],EY,g,0,i?.96:1);
}
// Tapered brows: friendly by default, the right one a touch higher. That is the whole attitude.
const HB={happy:[[-58,-24,-38,-39,-12,-29],[26,-33,50,-49,74,-30]],love:[[-58,-30,-38,-46,-12,-37],[26,-39,50,-54,74,-37]],meh:[[-60,-18,-38,-24,-12,-21],[26,-27,50,-46,74,-26]],
 sweat:[[-60,-22,-40,-38,-14,-44],[28,-46,52,-42,74,-24]],mad:[[-62,-30,-38,-28,-10,-12],[24,-12,50,-28,76,-32]],sleep:[[-58,-16,-38,-28,-12,-21],[26,-23,50,-32,74,-18]]};
const HBA={happy:[[-62,-23,-38,-33,-10,-23],[24,-26,50,-41,78,-26]],meh:[[-62,-18,-38,-23,-10,-18],[24,-24,50,-40,78,-24]]};   // him: lower, straighter, heavier
function hbrow(b,m,i,c){const [x0,y0,x1,y1,x2,y2]=(b==='a'&&HBA[m]||HB[m]||HB.happy)[i],w=b==='b'?8:16;
 if(b==='a'){const l=i?[x2,y2]:[x0,y0],n=i?[x0,y0]:[x2,y2];return flat(`M${n[0]} ${n[1]-w/2}Q${x1} ${y1-w*.7} ${l[0]} ${l[1]-w*.16}L${l[0]} ${l[1]+w*.26}Q${x1} ${y1+w*.62} ${n[0]-(i?-3:3)} ${n[1]+w/2}Q${n[0]+(i?-3:3)} ${n[1]+w/2} ${n[0]+(i?-3:3)} ${n[1]+2}Q${n[0]+(i?-4:4)} ${n[1]-w/2+1} ${n[0]} ${n[1]-w/2}Z`,c)}
 // thick at the nose side, thin at the temple
 const inn=i?[x0,y0]:[x2,y2],out=i?[x2,y2]:[x0,y0];
 return flat(`M${inn[0]} ${inn[1]-w/2}Q${x1} ${y1-w*.8} ${out[0]} ${out[1]}Q${x1} ${y1+w*.55} ${inn[0]} ${inn[1]+w/2}Q${inn[0]-(i?4:-4)} ${inn[1]} ${inn[0]} ${inn[1]-w/2}Z`,c)}
function hmouth(b,m){const lip=b==='b'?'#c9405c':null;
 if(m==='love')return P('M-22 58Q10 68 46 54Q46 92 12 94Q-18 92 -22 58Z','#5b1c34','stroke-width="7"')+flat('M-4 86Q12 74 32 84Q24 91 12 91Q2 91 -4 86Z','#ff7384')+flat('M-18 61Q10 71 43 58Q42 68 38 71Q12 78 -14 72Z','#fffaf2');
 if(m==='meh')return line('M-8 74Q12 68 34 72',null,8);
 if(m==='sweat')return line('M-14 74Q-4 66 6 73T26 73T42 70',null,8);
 if(m==='mad')return line('M-14 78Q12 62 40 74',null,9);
 if(m==='sleep')return P('M6 74Q14 66 22 74Q22 84 14 84Q6 84 6 74Z','#5b1c34','stroke-width="6"');
 if(!lip)return line('M-18 68Q12 82 43 62',null,8.5)+line('M41 58Q46 60 46 65',null,5)+line('M4 91Q15 94 26 90','#000" opacity=".2',5);
 return (lip?flat('M-14 66Q14 80 40 62Q34 88 14 88Q-6 86 -14 66Z',lip,.55):'')+line('M-20 64Q12 86 44 58',null,8)+line('M-23 67Q-23 62 -18 61M42 54Q47 56 47 61',null,6);
}
const JAW={a:'L86 24C86 54 80 74 62 88Q46 101 30 105Q6 109 -18 105Q-38 101 -56 88C-76 73 -84 52 -85 24Z',b:'L83 16C82 54 52 90 14 103Q4 107 -6 103C-50 90 -80 54 -82 16Z'};
const FACEP=b=>`M-84 -12C-94 -126 96 -126 85 -12`+JAW[b];

// ---------- extras ----------
// S.hero = {base:'a'|'b', skin, hair, hc, top, pants, hat, extra:[ids]}. top/pants/hat hold a design object, a garment id or null.
// extra holds ids from this list. One per slot makes sense (slot = where it sits); if two share a slot the last one wins.
const EXTRAS=[
 {id:'plaster', n:'Cool Bandage',   gems:40, slot:'cheek'},
 {id:'hoops',   n:'Gold Hoops',     gems:50, slot:'ears'},
 {id:'round',   n:'Round Glasses',  gems:60, slot:'eyes'},
 {id:'gum',     n:'Bubble Gum',     gems:60, slot:'mouth'},
 {id:'bandana', n:'Neck Bandana',   gems:80, slot:'neck'},
 {id:'shades',  n:'Night Shades',   gems:90, slot:'eyes'},
 {id:'chain',   n:'Gold Chain',     gems:110,slot:'chest'},
 {id:'hearts',  n:'Heart Shades',   gems:120,slot:'eyes'},
 {id:'bag',     n:'Crossbody Bag',  gems:140,slot:'bag'},
 {id:'phones',  n:'Big Headphones', gems:160,slot:'head'},
 {id:'kicks',   n:'Gold Sneakers',  gems:200,slot:'shoes'},
 {id:'pigeon',  n:'Shoulder Pigeon',gems:240,slot:'shoulder'},
 {id:'crown',   n:'Drip Crown',     gems:300,slot:'head'}
];
const EXBY=Object.fromEntries(EXTRAS.map(e=>[e.id,e]));
// Keep one extra per slot.
const wear=list=>{const s={};for(const id of list||[]){const e=EXBY[id];if(e)s[e.slot]=id}return Object.values(s)};
const HX={
 plaster:()=>at(60,44,P('M-20 -8Q-24 0 -20 8H20Q24 0 20 -8Z','#ffd9a8','stroke-width="5"')+line('M-6 -6V6M6 -6V6','#c98a5a',4),-20),
 hoops:()=>sides(s=>line(`M${s*92} 40a14 14 0 1 0 .1 0`,INK,14)+line(`M${s*92} 40a14 14 0 1 0 .1 0`,'#ffc531',6)),
 round:()=>EX.map((x,i)=>`<circle cx="${x+(i?2:0)}" cy="${EY+1}" r="34" fill="#dff6ff" fill-opacity=".2" stroke-width="8"/>`+line(`M${x-18} ${EY-6}L${x-6} ${EY-18}`,'#fff',5)).join('')+line('M1 8Q7 2 14 8M-67 10L-86 4M82 10L88 6',null,8),
 shades:()=>P('M-72 -10Q-34 -18 0 -8Q7 -4 14 -8Q48 -18 86 -10L84 6Q80 40 50 40Q22 40 14 10Q7 4 0 10Q-10 40 -36 40Q-68 40 -70 6Z','#2b1b3b')+flat('M-60 0L-34 -4L-54 26Q-62 16 -60 0ZM24 -2L50 -5L32 26Q24 14 24 -2Z','#8a6ff0',.75)+line('M-72 -4L-88 0M86 -4L90 0',null,8),
 hearts:()=>EX.map((x,i)=>at(x+(i?3:-2),EY+2,P('M0 36C-52 6 -38 -34 -8 -26Q-1 -22 0 -14Q2 -22 10 -26C40 -34 50 6 0 36Z','#ff5d7a')+line('M-22 -8Q-18 -18 -8 -16','#ffc2d0',7),0,.98)).join('')+line('M4 6Q8 2 12 6M-70 6L-88 2M84 6L90 4',null,8),
 gum:()=>dot(18,78,26,'#ff8fc4',7)+line('M4 72Q6 60 18 58','#ffe0f0',7),
 phones:()=>line('M-92 6Q-112 -148 2 -150Q116 -148 94 6',INK,28)+line('M-92 6Q-112 -148 2 -150Q116 -148 94 6','#46c5bd',14)+line('M-76 -104Q-46 -138 -4 -140','#a8f0ea',5)+sides(s=>P(`M${s*82} -26Q${s*124} -34 ${s*124} 12Q${s*124} 58 ${s*82} 50Z`,'#46c5bd')+P(`M${s*78} -24Q${s*94} 12 ${s*78} 48Q${s*68} 12 ${s*78} -24Z`,INK)+dot(s*106,12,8,'#ffc531',5)),
 crown:hat=>at(4,hat?-138:-118,P('M-62 26L-74 -34L-40 -10L-22 -52L0 -14L24 -52L40 -10L74 -34L62 26Q0 42 -62 26Z','#ffc531')+flat('M-60 14Q0 32 60 14L62 26Q0 42 -62 26Z','#e0912a')+dot(-22,-54,8,'#ff5d7a',5)+dot(24,-54,8,'#46c5bd',5)+dot(0,8,9,'#ff5d7a',5)+line('M-52 -6L-46 10','#fff2b8',7),-6)
};

// ---------- the player's hat on a head (also used for crew and shoppers) ----------
// The crown is the real garment picture, the brim is redrawn so it points where the head looks. flip keeps words readable when the person faces left.
function hatArt(d,flip){
 const cap=d.garment==='cap',c=d.color,id='hc'+(++UID),f=flip?-1:1;
 const [sx,sy,ox,oy]=cap?[1.07,.68,-214,-222]:[1.03,.46,-206,-198];
 const body=cap?'M108 266 C104 172 140 114 200 112 C260 114 296 172 292 266 Q200 246 108 266Z':'M112 300 C108 186 146 104 200 102 C254 104 292 186 288 300 Z M100 272 Q200 262 300 272 Q308 322 300 372 Q200 380 100 372 Q92 322 100 272Z';
 const o=xf(body,x=>x).replace(/-?\d*\.?\d+/g,m=>m);
 const base=garmentSVG({...d,logoOn:false,stk:[]},{lite:true,x:0,y:0,w:400,h:440});
 const box=shapeOf(d).boxes,b=box[d.place]||Object.values(box)[0],art=decals(d,b,1);
 return `<g transform="translate(4 0)"><g transform="scale(${f} 1)"><clipPath id="${id}"><path d="${body}" clip-rule="nonzero"/></clipPath><g transform="translate(${ox} ${oy}) scale(${sx} ${sy})"><path d="${o}" fill="${c}" stroke-width="${cap?20:22}"/><g clip-path="url(#${id})" stroke="none">${base}</g></g>
 ${art.map(a=>at(a.x*sx+ox,a.y*sy+oy-(cap?15:2),a.svg,0,a.s*(cap?.96:1.15))).join('')}</g>
 ${cap?P('M-92 -44C-40 -72 60 -74 98 -46C150 -34 156 -8 128 -8C84 -32 -24 -34 -82 -20Q-104 -26 -92 -44Z',shade(c,lum(c)<.2?.12:-.14))+line('M-70 -40Q14 -66 92 -36',shade(c,lum(c)<.2?.4:.3),5)
 :line('M-98 -52Q0 -66 98 -52M-102 -30Q0 -42 102 -30','#000" opacity=".0',2)}</g>`;
}
// Logo, stickers and rips as separate pictures, each in its own 1:1 space, so squashing the cloth never squashes the print.
// Returns [{x,y,svg,s}] with x,y in garment space.
function decals(d,box,uid){
 const out=[],id='dc'+(++UID);
 if(d.logoOn&&d.logo){
  if(d.place==='free'){const L=d.logo,F=FONTS.find(f=>f[0]===L.font)||FONTS[0],a=d.la||{x:200,y:150,s:1},t=d.lt||{x:200,y:215,s:1,r:0};
   const k=freeLogo({...d,la:{...a,x:.001,y:.001},lt:{x:.001,y:-900,s:.2}}),w=freeLogo({...d,logo:{...L,icon:'none'},lt:{...t,x:.001,y:.001}});
   if(L.icon!=='none'){const g=freeLogo({...d,logo:{...L,text:''},la:{...a,x:.001,y:.001}});if(g)out.push({x:+a.x,y:+a.y,svg:g,s:1})}
   if(w)out.push({x:+t.x,y:+t.y,svg:w,s:1})}
  else if(box){const s=d.size||1,w=box.w*s,h=box.h*s;out.push({x:box.x+box.w/2,y:box.y+box.h/2,svg:`<svg x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" viewBox="0 0 200 200" overflow="visible">${logoInner(d.logo,id)}</svg>`,s:1})}}
 (d.stk||[]).forEach(k=>{const g=stkSVG({...d,stk:[{...k,x:.001,y:.001}]},id+'s'+out.length);if(g)out.push({x:+k.x||200,y:+k.y||200,svg:g,s:1})});
 return out.map(a=>({...a,svg:`<g stroke="none">${a.svg}</g>`}));
}

// ---------- hero head, in head space ----------
function headArt(L){
 const {base:b,skin:s,hc:h,hat,mood:m}=L,H=(HAIR[L.hair]||HAIR.fade)(h,s),sh=shade(s,-.17),ex=wear(L.extra),has=k=>ex.includes(k),bc=lum(h)>.45?mix(shade(h,-.3),'#7a3a16',.5):lum(h)<.18?INK:shade(h,-.3);
 const hid='hh'+(++UID),under=a=>hat?`<clipPath id="${hid+a}"><path d="M-240 -44H240V260H-240Z"/></clipPath><g clip-path="url(#${hid+a})">`:'<g>';
 const cid='fc'+(++UID),capHair=hat&&['topknot','buns','pony','puffs'].includes(L.hair);
 const back=H.b?(hat&&L.hair==='topknot'?'':hat&&L.hair==='afro'?at(0,34,H.b,0,.9):capHair&&L.hair!=='pony'?at(0,L.hair==='buns'?62:40,H.b):hat&&L.hair==='pony'?at(0,30,H.b):under('b')+H.b+'</g>'):'';
 if(L.part==='back')return H.b?`<g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">${back}</g>`:'';
 const blush=m==='mad'?.5:b==='a'?(m==='love'?.3:0):m==='love'?.55:.26;
 return `<g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">${L.part?'':back}
 ${sides(k=>P(`M${k*80} -6Q${k*108} -14 ${k*106} 14Q${k*102} 40 ${k*80} 34Z`,s)+line(`M${k*88} 6Q${k*98} 4 ${k*95} 18`,sh,5))}
 ${has('hoops')?HX.hoops():b==='b'?line('M-93 32v.1',INK,13)+line('M-93 32v.1','#ffc531',6):''}
 <clipPath id="${cid}"><path d="${FACEP(b)}"/></clipPath>${P(FACEP(b),s,'stroke="none"')}
 <g clip-path="url(#${cid})" stroke="none"><path d="M90 -60V120H-30Q50 104 66 50Q76 6 70 -60Z" fill="${sh}"/><path d="M-96 -20Q0 ${hat?-14:FRINGE.includes(L.hair)?-26:-50} 96 -20V-120H-96Z" fill="${sh}"/>
 <ellipse cx="-52" cy="46" rx="19" ry="12" fill="${m==='mad'?'#ff2a1a':'#ff5a55'}" opacity="${blush}"/><ellipse cx="64" cy="46" rx="16" ry="12" fill="${m==='mad'?'#ff2a1a':'#ff5a55'}" opacity="${blush}"/><path d="M-70 40Q-66 74 -38 88" fill="none" stroke="${shade(s,.35)}" stroke-width="6" stroke-linecap="round" opacity=".5"/></g>
 ${P(FACEP(b))}
 ${has('plaster')?HX.plaster():''}${line(b==='a'?'M13 26L24 45Q16 52 2 48':'M10 34Q22 44 10 49',shade(s,-.5),7)}
 ${has('gum')&&m!=='sleep'?HX.gum():hmouth(b,m)}${heye(b,m,0)}${heye(b,m,1)}${hbrow(b,m,0,bc)}${hbrow(b,m,1,bc)}
 ${under('f')}${hat&&L.hair==='afro'?'':H.f}</g>
 ${has('round')?HX.round():has('shades')?HX.shades():has('hearts')?HX.hearts():''}
 ${hat?hatArt(hat,L.flip):''}${has('crown')?HX.crown(!!hat):has('phones')?HX.phones():''}
 ${m==='sweat'?P('M92 -74Q108 -48 98 -38Q88 -32 80 -40Q74 -50 92 -74Z','#7be0ff','stroke-width="6"'):''}</g>`;
}
const FRINGE=['messy','locs','bob','wolf'];
const HV=[-175,-196,350,400];   // head picture box: x y w h
function heroHead(o={}){
 const L=look(o);return `<svg viewBox="${o.vb||'-150 -196 332 316'}" class="hhead${o.cls?' '+o.cls:''}" aria-hidden="true">${headArt(L)}</svg>`}
function look(o){const H=(typeof S!=='undefined'&&S.hero)||{};const d=(k)=>o[k]!==undefined?o[k]:H[k];
 return{base:d('base')||'a',skin:d('skin')||'#eab58a',hair:d('hair')||'fade',hc:d('hc')||'#2c2230',extra:d('extra')||[],mood:o.mood||'happy',hat:design(d('hat')),top:design(d('top')),pants:design(d('pants')),flip:o.flip}}
const design=d=>!d?null:typeof d==='string'?(typeof S!=='undefined'&&S.designs?.[d])||null:d.garment?d:null;

// ================= THE RIG =================
// One figure routine, two pens: C draws on the world canvas, V writes SVG for the big hero. So both are always the same person.
// Rig space: soles at y=0, up is negative, an adult is about 300 tall. The person looks to +x.
const LW=4.6;                       // ink width in rig units
const PC=new Map(),path2=d=>{let p=PC.get(d);if(!p)PC.set(d,p=new Path2D(d));return p};
const sub=(a,b,c,t)=>{const u=1-t;return u*u*a+2*u*t*b+t*t*c};
// Outline of a tapered limb: part t0..t1 of the curve a-b-c, w0 wide at the start and w1 at the end. Result in E, no allocation.
const E=new Float64Array(12);
function edge(ax,ay,bx,by,cx,cy,t0,t1,w0,w1,o){
 const m=(t0+t1)/2,x0=sub(ax,bx,cx,t0),y0=sub(ay,by,cy,t0),x1=sub(ax,bx,cx,t1),y1=sub(ay,by,cy,t1),qx=2*sub(ax,bx,cx,m)-(x0+x1)/2,qy=2*sub(ay,by,cy,m)-(y0+y1)/2;
 let ux=qx-x0,uy=qy-y0,l=Math.hypot(ux,uy)||1;const nx0=-uy/l,ny0=ux/l;ux=x1-qx;uy=y1-qy;l=Math.hypot(ux,uy)||1;const nx1=-uy/l,ny1=ux/l;
 ux=nx0+nx1;uy=ny0+ny1;l=Math.hypot(ux,uy)||1;const k=1/Math.max(.6,(ux*nx0+uy*ny0)/l),nxm=ux/l*k,nym=uy/l*k,wm=(w0+w1)/2;
 // o shifts the strip sideways, as a share of the width (used for the shadow side)
 const a0=w0*(.5+o),a1=w1*(.5+o),am=wm*(.5+o),b0=-w0*(.5-o),b1=-w1*(.5-o),bm=-wm*(.5-o);
 E[0]=x0+nx0*a0;E[1]=y0+ny0*a0;E[2]=qx+nxm*am;E[3]=qy+nym*am;E[4]=x1+nx1*a1;E[5]=y1+ny1*a1;E[6]=x1+nx1*b1;E[7]=y1+ny1*b1;E[8]=qx+nxm*bm;E[9]=qy+nym*bm;E[10]=x0+nx0*b0;E[11]=y0+ny0*b0;
}
const C={ctx:null,
 limb(ax,ay,bx,by,cx,cy,t0,t1,w0,w1,fill,lw,o=0){edge(ax,ay,bx,by,cx,cy,t0,t1,w0,w1,o);const c=this.ctx;c.beginPath();c.moveTo(E[0],E[1]);c.quadraticCurveTo(E[2],E[3],E[4],E[5]);c.lineTo(E[6],E[7]);c.quadraticCurveTo(E[8],E[9],E[10],E[11]);c.closePath();
  if(lw){c.lineJoin='round';c.lineWidth=lw;c.strokeStyle=INK;c.stroke()}c.fillStyle=fill;c.fill()},
 disc(x,y,r,fill,lw){const c=this.ctx;c.beginPath();c.arc(x,y,r,0,7);if(lw){c.lineWidth=lw;c.strokeStyle=INK;c.stroke()}c.fillStyle=fill;c.fill()},
 push(x,y,r,sx=1,sy=1){const c=this.ctx;c.save();c.translate(x,y);if(r)c.rotate(r);if(sx!==1||sy!==1)c.scale(sx,sy)},pop(){this.ctx.restore()},
 // part t0..t1 of the curve a-b-c as a thick stroke
 q(ax,ay,bx,by,cx,cy,t0,t1,w,col,round){const c=this.ctx,m=(t0+t1)/2,x0=sub(ax,bx,cx,t0),y0=sub(ay,by,cy,t0),x1=sub(ax,bx,cx,t1),y1=sub(ay,by,cy,t1);
  c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(2*sub(ax,bx,cx,m)-(x0+x1)/2,2*sub(ay,by,cy,m)-(y0+y1)/2,x1,y1);c.lineCap=round?'round':'butt';c.lineWidth=w;c.strokeStyle=col;c.stroke()},
 path(d,fill,lw,stroke){const c=this.ctx,p=path2(d);if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.lineCap=c.lineJoin='round';c.lineWidth=lw;c.strokeStyle=stroke||INK;c.stroke(p)}},
 // cached picture. k = bitmap size per rig unit. keep[slot] remembers the last good one, so a change of mood never flashes.
 img(key,make,x,y,w,h,k,keep,slot,fb,fc){let i=sprite(key,make,Math.ceil(w*k),Math.ceil(h*k));if(i)keep[slot]=i;else i=keep[slot];if(i)this.ctx.drawImage(i,x,y,w,h);else if(fb)this.path(fb,fc,LW);return !!i}
};
const f1=n=>Math.round(n*10)/10;
const V={s:'',
 limb(ax,ay,bx,by,cx,cy,t0,t1,w0,w1,fill,lw,o=0){edge(ax,ay,bx,by,cx,cy,t0,t1,w0,w1,o);const e=[...E].map(f1);this.s+=`<path d="M${e[0]} ${e[1]}Q${e[2]} ${e[3]} ${e[4]} ${e[5]}L${e[6]} ${e[7]}Q${e[8]} ${e[9]} ${e[10]} ${e[11]}Z" fill="${fill}"${lw?` stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round" paint-order="stroke"`:''}/>`},
 disc(x,y,r,fill,lw){this.s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}"${lw?` stroke="${INK}" stroke-width="${lw}" paint-order="stroke"`:''}/>`},
 push(x,y,r,sx=1,sy=1){this.s+=`<g transform="translate(${f1(x)} ${f1(y)})${r?` rotate(${f1(r*57.3)})`:''}${sx!==1||sy!==1?` scale(${sx} ${sy})`:''}">`},pop(){this.s+='</g>'},
 q(ax,ay,bx,by,cx,cy,t0,t1,w,col,round){const m=(t0+t1)/2,x0=sub(ax,bx,cx,t0),y0=sub(ay,by,cy,t0),x1=sub(ax,bx,cx,t1),y1=sub(ay,by,cy,t1);
  this.s+=`<path d="M${f1(x0)} ${f1(y0)}Q${f1(2*sub(ax,bx,cx,m)-(x0+x1)/2)} ${f1(2*sub(ay,by,cy,m)-(y0+y1)/2)} ${f1(x1)} ${f1(y1)}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="${round?'round':'butt'}"/>`},
 path(d,fill,lw,stroke){this.s+=`<path d="${d}" fill="${fill||'none'}"${lw?` stroke="${stroke||INK}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`},
 img(key,make,x,y,w,h){return this.s+=make().replace(/^\s*<svg/,`<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="visible"`)}
};

// ---------- body parts as small pictures ----------
const SHOE='M-15 -27Q-4 -23 7 -28Q9 -17 20 -14Q35 -12 35 -2V3H-16V-9Q-18 -17 -15 -27Z';
const shoeArt=(c,k)=>{
 if(k==='gold')c='#ffc531';const d=lum(c)<.5?shade(c,-.3):mix(shade(c,-.14),'#a8501e',.24),w=k==='gold'?'#fff2b8':'#fffaf2',dark=k==='boot'||k==='heel'||k==='flat';
 return `<svg viewBox="-24 -35 66 46"><g stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">${k==='boot'?P('M-15 -34H9V-17Q34 -15 35 -2V3H-16Z',c)+flat('M-13 -10H33V1H-14Z',d)+line('M-7 -26H5M-7 -19H5',shade(c,.4),3.4)
  :dark?P('M-15 -14Q0 -18 13 -13Q34 -10 34 0V3H-16Z',c)+flat('M-13 -6H31V1H-14Z',d)
  :P(SHOE,c)+flat('M-14 -12Q2 -6 15 -11L12 0H-14Z',d)+flat('M17 -12Q34 -11 33 0H14Q12 -8 17 -12Z',w)+line('M0 -22L9 -20M3 -16L13 -14',w,3.6)+flat('M-11 -18Q-2 -15 -4 -6L-9 -9Z',w,.95)}
 ${P('M-17 -2H35Q38 7 31 8H-14Q-20 6 -17 -2Z',dark?shade(c,-.5):w,'stroke-width="4"')}${dark?'':line('M-9 3H27','#23172c" opacity=".16',2.6)}</g></svg>`};
const pawArt=c=>`<svg viewBox="-24 -35 66 46"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${P('M-14 -20H10Q30 -16 30 -2Q30 6 20 6H-12Q-18 4 -16 -6Z',c)+line('M12 5V-2M21 5V-2',null,3.4)}</g></svg>`;
const birdArt=()=>`<svg viewBox="-24 -35 66 46"><g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M0 -24V-2L24 3M0 -2L16 -6M0 -2L-12 3" stroke-width="10"/><path d="M0 -24V-2L24 3M0 -2L16 -6M0 -2L-12 3" stroke="#ff8a6a" stroke-width="4"/></g></svg>`;
const slimeArt=c=>`<svg viewBox="-24 -35 66 46"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${P('M-10 -26H8Q8 -8 24 -8Q34 -4 28 4Q18 8 10 4Q0 8 -12 4Q-18 -8 -10 -26Z',c)+dot(16,-2,2.6,shade(c,-.4))+dot(5,-3,2.6,shade(c,-.4))}</g></svg>`;
// Hands hang down from the wrist at 0,0. kinds: fist, open, peace, wing, glove colours come in as c.
const handArt=(c,k)=>{const sh=shade(c,-.3);return `<svg viewBox="-18 -12 36 38"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${
 k==='open'?P('M-8 -5Q-10 2 -14 1Q-17 5 -13 9L-9 11Q-11 22 -6 22Q-3 22 -3 15Q-2 25 2 24Q5 23 3 15Q7 23 10 20Q12 17 8 11Q14 13 14 9Q14 5 9 3L8 -5Z',c)
 :k==='peace'?P('M-6 7L-11 21Q-9 26 -5 23L0 11L5 23Q10 25 10 20L6 7Z',c)+P('M-9 -5Q-12 6 -7 11Q0 15 8 11Q12 5 9 -5Z',c)+line('M-1 5Q4 3 6 7',null,3)
 :k==='tent'?P('M-8 -7Q-14 6 -8 16Q0 26 10 20Q15 14 9 10Q5 13 3 8Q9 2 8 -7Z',c)+dot(-3,2,1.8,sh)+dot(-3,9,1.8,sh)
 :k==='glove'?P('M-11 2Q-17 12 -12 21Q-2 27 8 22Q15 14 10 2Z',c)+P('M8 6Q15 5 14 12Q12 17 7 14Z',c)+line('M-8 11Q-8 17 -4 19','#ffffff" opacity=".45',2.4)+P('M-10 -4H9V3H-10Z','#fffaf2')
 :k==='wing'?P('M-9 -8Q-14 8 -8 22Q-3 20 -2 15Q1 24 5 22Q7 18 6 13Q11 17 12 13Q13 2 9 -8Z',c)
 :P('M-9 -6Q-13 5 -10 13Q-4 20 4 18Q12 15 11 5L9 -6Z',c)+line('M9 1Q13 6 8 11M-3 18Q-5 14 -3 11M3 18Q2 14 3 11',null,3)}</g></svg>`};

// Torso outline: w shoulders, b hips, H length, puff = quilted bumps.
const torsoD=(w,b,H,puff)=>{const s=k=>puff?[0,1,2].map(i=>{const y0=24+(H-24)*i/3,y1=24+(H-24)*(i+1)/3;return `Q${k*(w+7)} ${f1((y0+y1)/2)} ${k*(w-1+(b-w)*(i+1)/3)} ${f1(y1)}`}).join(''):`Q${k*(w+1)} ${f1(H*.55)} ${k*b} ${f1(H-3)}`;
 const right=s(1).match(/Q[^Q]+/g).map(q=>q.slice(1).split(' ').map(Number));
 let d=`M-15 -7Q-32 -5 -${w-3} 6Q-${w+2} 12 -${w-1} 24`+s(-1)+`Q0 ${f1(H+4)} ${b} ${f1(H-3)}`;
 // walk back up the right side
 for(let i=right.length-1;i>=0;i--){const e=i?right[i-1]:[0,0,w-1,24];d+=`Q${right[i][0]} ${right[i][1]} ${e[2]} ${e[3]}`}
 return d+`Q${w+2} 12 ${w-3} 6Q32 -5 15 -7Q0 2 -15 -7Z`};
const TBOX=[-78,-44,156,190];      // torso picture box around the shoulder line

// What a player design does to the body.
function topKit(d){
 const g=d.garment,half=200-wx(126,1.2*({Regular:1,Oversized:1.12,Cropped:1.03}[d.fit]||1)*({puffer:1.1,vest:1.06,denimj:1.04,bomber:1.04}[g]||1)),puff=g==='puffer'||g==='vest';
 return{len:g==='tee'?'s':g==='vest'?'n':'l',col:d.color,cuff:g==='bomber'?d.accent:g==='puffer'?shade(d.color,-.45):g==='tee'||g==='vest'?null:shade(d.color,lum(d.color)<.25?.14:-.14),
  tw:Math.min(48,half*.445),puff,H:d.fit==='Cropped'?-13:d.fit==='Oversized'?5:0,sw:puff?30:g==='tee'?27:d.fit==='Oversized'?27:23.5,denim:g==='denimj'};
}
function bodyExtras(ex,w,H){let a='',b='';
 if(ex.includes('bag')){a+=line(`M${w-9} 0L${-w+4} ${H-22}`,INK,14)+line(`M${w-9} 0L${-w+4} ${H-22}`,'#46c5bd',7);b+=at(-w+2,H-8,P('M-23 -17H21Q25 -17 25 -12V14Q24 20 18 20H-18Q-24 20 -24 14Z','#46c5bd')+P('M-24 -12Q0 6 25 -12V-14Q24 -18 20 -18H-20Q-24 -18 -24 -12Z','#2f9d97')+dot(1,-2,4.5,'#ffc531',3),4)}
 if(ex.includes('chain'))a+=line('M-19 -2Q0 58 19 -2',INK,10.5)+line('M-19 -2Q0 58 19 -2','#ffc531',5.5)+line('M-17 4Q-13 16 -7 22','#fff2b8',2.5)+at(0,34,P('M0 -11L3 -3L11 -3L5 3L7 11L0 6L-7 11L-5 3L-11 -3L-3 -3Z','#ffc531','stroke-width="4"'));
 if(ex.includes('bandana'))a+=P('M-30 -6Q0 12 30 -6Q34 4 26 10L2 36L-24 10Q-34 4 -30 -6Z','#f95348')+line('M-20 5Q0 16 22 5','#c93640',3)+[[-11,14],[2,24],[13,14]].map(q=>dot(q[0],q[1],2.6,'#fffaf2')).join('');
 return[a,b]}
// The top as it is worn: real cloth picture fitted to the body, prints at true shape, then collar, light and ink.
function topArt(d,skin,tw,H,ex){
 const sh=shapeOf(d),GH={tee:372,crew:370,hoodie:378,zip:378,denimj:350,bomber:350,vest:360,puffer:372}[d.garment]-(d.fit==='Cropped'?(d.garment==='tee'?70:56):0);
 const sx=.45,sy=(H+2)/(GH-78),oy=-80*sy+1,id='tt'+(++UID),c=d.color,g=d.garment,k=topKit(d),bw=tw-3,D=torsoD(tw,bw,H,k.puff),dk=lum(c)<.2;
 const box=sh.boxes[d.place]||sh.boxes[sh.places[0][0]],big=d.place==='big';
 const base=garmentSVG({...d,logoOn:false,stk:[]},{lite:true,x:0,y:0,w:400,h:440});
 const art=decals(d,box).map(a=>at(f1((a.x-200)*sx),f1(big?clamp(a.y*sy+oy+1,0,H-24):a.y*sy+oy+2),a.svg,0,sx*(big?.8:.86))).join('');
 const N=P('M-12 -26V-4Q0 12 12 -4V-26Z',skin,'stroke-width="4"')+flat('M-10 -26H10V-6Q0 2 -10 -8Z',shade(skin,-.3));
 const col=g==='tee'||g==='crew'||g==='bomber'?P('M-19 -8Q0 20 19 -8L13 -11Q0 8 -13 -11Z',g==='bomber'?d.accent:shade(c,dk?.16:-.1),'stroke-width="3.6"')
  :g==='hoodie'||g==='zip'?P('M-33 -10Q-40 6 -20 14Q0 24 20 14Q40 6 33 -10Q26 -16 17 -12Q0 14 -17 -12Q-26 -16 -33 -10Z',shade(c,dk?.12:.1),'stroke-width="4"')+line('M-24 2Q-16 8 -8 11',shade(c,dk?.3:.35),3)+(ex.includes('chain')||ex.includes('bandana')?'':sides(q=>line(`M${q*13} 15Q${q*15} 21 ${q*14} 27`,INK,6.5)+line(`M${q*13} 15Q${q*15} 21 ${q*14} 27`,okHex(d.accent)?d.accent:'#fffaf2',3)))
  :k.puff?P('M-26 -20Q-30 4 -18 12Q0 18 18 12Q30 4 26 -20Q20 -22 15 -18Q0 4 -15 -18Q-20 -22 -26 -20Z',shade(c,dk?.14:.08),'stroke-width="4"')+line('M0 0V14',null,3)
  :sides(q=>P(`M${q*2} 6L${q*15} -13L${q*27} -7L${q*17} 18Z`,shade(c,dk?.14:.1),'stroke-width="3.6"'));
 const e=bodyExtras(ex,tw,H),hood=g==='hoodie'||g==='zip'?P('M-38 4Q-46 -26 -20 -34H20Q46 -26 38 4Z',shade(c,-.2),'stroke-width="4.6"'):'';
 return `<svg viewBox="${TBOX.join(' ')}"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${hood}
 <clipPath id="${id}"><path d="${D}"/></clipPath><path d="${D}" fill="${c}" stroke="none"/><g clip-path="url(#${id})"><g stroke="none"><g transform="translate(${f1(-200*sx)} ${f1(oy)}) scale(${sx} ${sy.toFixed(4)})">${base}</g>${art}
 <path d="M${tw+6} -10V${H+8}H${bw*.42}Q${bw*.8} ${H*.6} ${tw-9} 18Z" fill="${INK}" opacity="${dk?.3:.17}"/><path d="M-26 -8Q0 26 34 -8V-20H-26Z" fill="${INK}" opacity=".2"/><path d="M${-tw+7} 26Q${-tw+5} 44 ${-tw+8} 58" stroke="#fff" stroke-opacity=".32" stroke-width="4" fill="none"/></g></g>
 ${N}${col}<path d="${D}" fill="none" stroke-width="${LW}"/>${e[0]}${e[1]}</g></svg>`;
}
function crewTorso(L,w,b,H,long){const B=personArt.body(L),s=w/L.w,D=torsoD(w,b,H+long),id='tc'+(++UID);
 return `<svg viewBox="${TBOX.join(' ')}"><g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(0 -4) scale(${s.toFixed(3)})">${B.back}</g><clipPath id="${id}"><path d="${D}"/><path d="M-20 -44H20V10H-20Z"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 -4) scale(${s.toFixed(3)})">${B.art}</g></g><path d="${D}" fill="none" stroke-width="${LW}"/></g></svg>`}
const overArt=(L,s)=>`<svg viewBox="${TBOX.join(' ')}"><g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(0 -4) scale(${s.toFixed(3)})">${personArt.body(L).over}</g></g></svg>`;

function pantsKit(d){const g=d.garment,f=d.fit,c=d.color,fab=fabOf(d),short=g==='shorts';
 return{col:c,short,w:{Baggy:33,Straight:28,Skinny:23,Flared:26,Joggers:29,Regular:32,Jorts:35}[f]||29,hem:f==='Flared'?35:f==='Joggers'?25:0,cuff:f==='Joggers'?shade(c,lum(c)<.25?.16:-.16):fab==='denim'&&!short?shade(c,.3):null,
  cargo:g==='cargo',side:fab==='fleece'&&!short&&cdist(d.accent||'#ffffff',c)>60?d.accent:null,seam:fab==='denim'?'#e0a04a':null,d}}
// Prints, stickers and rips that sit on one leg. part 0 = thigh, 1 = shin. Leg picture box: 44 x 60 around the middle of that half.
function legArt(d,leg,part){
 const sh=shapeOf(d),box=sh.boxes[d.place]||sh.boxes.thigh,xc=leg?248:152,y0=part?250:90,y1=part?428:250,all=decals(d,box);
 (d.rips||[]).forEach((r,i)=>{const g=ripSVG({...d,rips:Array(i).concat([{...r,x:.001,y:.001}]).map(q=>q||{t:'scuff',s:.4,x:9e3,y:9e3})},'lr'+(++UID));all.push({x:+r.x||200,y:+r.y||200,svg:`<defs><radialGradient id="lr${UID}fd"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`+g,s:1})});
 const a=all.filter(q=>(q.x>=200)===!!leg&&q.y>=y0&&q.y<y1);if(!a.length)return'';
 return `<svg viewBox="-22 -30 44 60">${a.map(q=>at(f1((q.x-xc)*.34),f1(((q.y-y0)/(y1-y0)-.5)*40),q.svg,0,.36)).join('')}</svg>`}

// ---------- who is it: everything that does not change per frame ----------
const did=new WeakMap(),dkeys=new Map();
// Small number for a design. Looked at again twice a second, because the studio may edit the same object.
function designId(d){if(!d)return 0;const n=performance.now(),h=did.get(d);if(h&&n-h.t<500)return h.id;const k=designKey(d);let id=dkeys.get(k);if(!id)dkeys.set(k,id=dkeys.size+1);if(h){h.id=id;h.t=n}else did.set(d,{id,t:n});return id}
const DEF={a:{top:{garment:'hoodie',fit:'Regular',color:'#ffb52e',accent:'#fffaf2',fab:0,logoOn:false},pants:{garment:'cargo',fit:'Straight',color:'#3a3560',accent:'#fffaf2',fab:0,logoOn:false}},
 b:{top:{garment:'bomber',fit:'Cropped',color:'#ff7a9c',accent:'#fffaf2',fab:0,finish:'matte',logoOn:false},pants:{garment:'cargo',fit:'Baggy',color:'#3a3560',accent:'#fffaf2',fab:0,logoOn:false}}};
const LEGC=['#3a4a78','#2f2838','#5b4031','#4a5a3a','#6d5a94','#2f6f8f','#8a5232'],SHOEC=['#f95348','#fffaf2','#46c5bd','#ffc531','#2f2838','#8f5be0'];
// Trousers and shoes for the first crew, who used to be cut off at the waist.
const CLEGS={nana:['#c9a0dc','#8a5232','flat'],toby:['#3a4a78','#46c5bd'],rex:['#2b1b33','#fffaf2'],prof:['#7a4a2c','#3a2436','flat'],chef:['#2f6f8f','#fffaf2'],coach:['#1f5f54','#ffc531'],mika:['#2b1b33','#ff6fae','boot'],dj:['#2f2838','#ff4fa0'],goth:['#2b2238','#4a3a66','boot'],biker:['#3a4a78','#2f2838','boot'],twin:['#3a4a78','#f95348'],critic:['#2b1b33','#c8353f','heel'],zed:['#f3dcb4','#2c1c3b'],star:['#2f2870','#ffc541'],grub:['#6e562c','#3a2436','flat'],dex:['#1f1926','#fffaf2'],kloud:['#3a2f52','#ffc531'],moreau:['#6d2443','#2b1b33','heel'],mega:['#6d7186','#2b1b33','flat']};
const kits=new Map();
function addKit(key,k){if(kits.size>260)kits.delete(kits.keys().next().value);let h=7;for(let i=0;i<key.length;i++)h=h*31+key.charCodeAt(i)|0;k.key=key;k.ph=(h>>>0)%628/100;k.keep={};kits.set(key,k);return k}
let heroSig='',heroAt=-1e9;
const looks=new Map();
function crewLook(who){if(typeof who==='string')return LOOKS[who]||LOOKS.toby;const s=who?.seed??0;let L=looks.get(s);if(!L){if(looks.size>200)looks.clear();looks.set(s,L=randomLook(s))}return L}

function kitFor(who,o,hero){
 const td=o.top,pd=o.pants,hd=o.hat,fl=o.dir<0&&hd?'L':'';
 let sig;if(hero){sig=hero.sig}else sig=typeof who==='string'?who:'~'+(who?.seed??0);
 const key=sig+'|'+designId(td)+'|'+designId(pd)+'|'+designId(hd)+fl;const hit=kits.get(key);if(hit)return hit;
 return addKit(key,hero?heroKit(hero.L,td,pd,hd,fl):crewKit(who,td,pd,hd,fl));
}
const limbCols=(k,c)=>{k.sl=c;k.slD=shade(c,lum(c)<.2?-.35:-.2);k.slH=shade(c,.45);k.slL=lum(c)<.12?'#4a4752':shade(c,-.42);k.slF=shade(c,lum(c)<.2?-.2:-.14)};
function dress(k,skin,td,pd,ex){
 if(td){const t=topKit(td);Object.assign(k,{len:t.len,cuff:t.cuff,sw:t.sw,tw:t.tw*(k.bs||1),puff:t.puff,TH:k.TH+t.H});limbCols(k,t.col);k.long=0;k.tart=()=>topArt(td,skin,k.tw,k.TH,ex);k.fbT=torsoD(k.tw,k.tw-3,k.TH);k.fbC=td.color}
 if(pd){const p=pantsKit(pd);k.pk=p;k.pc=p.col;k.pw=p.w;k.shortP=p.short;k.skirt=0;k.dec=pd.logoOn||pd.stk?.length||pd.rips?.length?[0,1,2,3].map(i=>legArt(pd,i>>1,i&1)?()=>legArt(pd,i>>1,i&1):null):null}
 k.pcD=shade(k.pc,lum(k.pc)<.2?-.35:-.22);k.pcF=shade(k.pc,-.16);k.skD=shade(skin,-.18);k.skF=shade(skin,-.12);k.skin=skin}
function heroKit(L,td,pd,hd,flip){
 const b=L.base==='b',ex=wear(L.extra),def=DEF[b?'b':'a'],k={hero:1,leg:86,TH:b?78:84,bs:b?.92:1,hs:.545,hy:-57,hip:b?14:15,aw:b?13.5:15.5,idle:1,shoe:ex.includes('kicks')?'gold':'kick',shoeC:b?'#46c5bd':'#f95348',hand:L.skin};
 dress(k,L.skin,td||def.top,pd||def.pants,ex);
 const HL={...L,hat:hd,flip:!!flip};
 k.head=(m,part)=>`<svg viewBox="${HV.join(' ')}">${headArt({...HL,mood:m,part})}</svg>`;k.back=!!headArt({...HL,mood:'happy',part:'back'});k.HB=HV;
 k.lids=ex.includes('shades')||ex.includes('hearts')?null:[EX[0],EX[1],EY,29,21];k.fbH='M-84 -12C-94 -146 96 -146 85 -12C84 60 58 100 0 104C-60 100 -82 60 -84 -12Z';k.fbHC=L.hc;k.pigeon=ex.includes('pigeon');
 return k}
function crewKit(who,td,pd,hd,flip){
 const L=crewLook(who),R=L.rig||{},id=typeof who==='string'?who:'',small=clamp(((L.dy||0)-20)/95,0,1),w=(L.w||86);
 const lg=CLEGS[id]||R.legs||L.legs||(R.fur?[R.fur,R.fur]:0)||[LEGC[(w*7+(L.dy||0)*3+400)%LEGC.length],SHOEC[(w*5+(L.b||80)+400)%SHOEC.length]],sl=personArt.sleeve(L),skin=R.fur||L.skin;
 const tw=clamp(w*.46,29,54),long=R.long??({coat:24,cardi:12}[L.top]||0);
 const k={leg:R.leg??Math.round(86-34*small),TH:R.TH??Math.round(84-16*small),bs:clamp(w/86,.8,1.24),hs:.53*(L.hs||.88)/.88,hy:-55,hip:R.hip??clamp(tw*.4,11,20),aw:clamp(w*.19,13,21),idle:L.prop?2:0,shoe:R.shoe||lg[2]||'kick',shoeC:lg[1],hand:R.hand||skin,handK:R.handK,
  len:sl.len,cuff:sl.len==='l'&&!R.fur?shade(sl.col,lum(sl.col)<.3?.2:-.2):null,sw:sl.len==='s'?26:clamp(w*.27,21,31),tw,long,stripe:sl.stripe,pc:lg[0],pw:R.pw??clamp(tw*.68,20,34),shortP:R.short,lw:R.lw,R};
 limbCols(k,sl.col);const b=R.b??clamp((L.b||80)*.46,26,62);
 k.tart=()=>crewTorso(L,tw,b,k.TH,long);if(personArt.body(L).over)k.over=()=>overArt(L,tw/w);k.fbT=torsoD(tw,b,k.TH+long);k.fbC=L.c||skin;
 dress(k,skin,td,pd,[]);
 const HL=hd?{...L,hat:null,_hat:hd}:L,F=personArt.prep(HL);
 k.head=(m,part)=>`<svg viewBox="-180 -270 360 485">${personArt.head(HL,m,part)}${hd&&part!=='back'?`<g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" transform="translate(-4 4)">${hatArt(hd,!!flip)}</g>`:''}</svg>`;
 k.back=/<path|<g t|<circle/.test(personArt.head(HL,'happy','back'));k.HB=[-180,-270,360,485];
 k.lids=L.glass||L.eyes||L.face||L.headArt&&!R.lids||R.noBlink?null:[5-42*(F.sp||1),5+42*(F.sp||1),-1,32*(F.es||1),28*(F.es||1)];
 k.fbH='M-84 -12C-94 -146 96 -146 85 -12C84 60 58 100 0 104C-60 100 -82 60 -84 -12Z';k.fbHC=L.hc&&L.hair!=='bald'?L.hc:skin;
 return k}

// ---------- posing ----------
// One reused set of joints, so nothing is allocated per frame. n = near side (viewer's left), f = far side.
const J={by:0,jump:0,lean:0,tilt:0,hx:0,hy:0,br:0, nhx:0,nhy:0,nex:0,ney:0,nr:0,nk:'fist', fhx:0,fhy:0,fex:0,fey:0,fr:0,fk:'fist', nfx:0,nfy:0,nfr:0,nkx:0,nky:0, ffx:0,ffy:0,ffr:0,fkx:0,fky:0, front:0,flip:0,fold:0};
const sin=Math.sin,cos=Math.cos,abs=Math.abs;
function pose(k,p,t){
 const j=J,sw=k.tw-4,SY=-(k.leg+k.TH)+14,HP=-k.leg,AL=k.TH*.8+4,h=k.hip;
 j.by=j.jump=j.lean=j.tilt=j.hx=j.hy=0;j.br=sin(t*2.1);j.nk=j.fk=k.handK||'fist';j.front=0;j.flip=0;j.fold=0;
 // relaxed stand, feet a little apart, near foot turned out
 j.nfx=-h-3;j.ffx=h+1;j.nfy=j.ffy=0;j.nfr=j.ffr=0;j.nkx=-h-3;j.fkx=h+3;j.nky=j.fky=HP/2;
 j.nhx=-sw-13;j.nhy=SY+AL;j.nex=-sw-20;j.ney=SY+AL*.5;j.nr=.12;j.fhx=sw+12;j.fhy=SY+AL;j.fex=sw+20;j.fey=SY+AL*.5;j.fr=-.12;
 const walk=p==='walk'||p==='carry';
 if(walk){
  const a=t*9.2,s=sin(a),c=cos(a),st=clamp(k.leg*.36,8,31),li=k.leg*.2;
  j.nfx=-3+s*st;j.nfy=-Math.max(0,c)*li;j.nfr=c>0?.16-s*.42:s<-.5?(-s-.5)*.9:0;
  j.ffx=5-s*st;j.ffy=-Math.max(0,-c)*li;j.ffr=c<0?.16+s*.42:s>.5?(s-.5)*.9:0;
  j.by=-abs(c)*5.5+2.5;j.lean=.045;j.tilt=sin(a*2+.8)*.028;j.hy=sin(a*2+1.2)*1.6;j.hx=3;
  j.nkx=j.nfx*.5-4+9+Math.max(0,c)*13;j.nky=HP*.5+j.nfy*.4;j.fkx=j.ffx*.5+4+9+Math.max(0,-c)*13;j.fky=HP*.5+j.ffy*.4;
  const g=s>0?-s*.8:-s*.5,g2=s>0?s*.62:s*.8;   // swing back further than forward, so the print stays visible
  j.nhx=-sw-4+sin(g)*AL*.95;j.nhy=SY+cos(g)*AL*.92-Math.max(0,sin(g))*10;j.nex=-sw-12+sin(g)*AL*.2;j.ney=SY+AL*.62;j.nr=-g*.9;
  j.fhx=sw+1+sin(g2)*AL*.95;j.fhy=SY+cos(g2)*AL*.92-Math.max(0,sin(g2))*10;j.fex=sw-2+sin(g2)*AL*.2;j.fey=SY+AL*.62;j.fr=-g2*.9;
 }
 if(p==='carry'||p==='hold'){const y=SY+k.TH*.1+j.br;j.front=1;j.nhx=-14;j.nhy=y+3;j.nex=-sw-18;j.ney=SY+AL*.72;j.nr=-2;j.fhx=sw+17;j.fhy=y;j.fex=sw+19;j.fey=SY+AL*.62;j.fr=2.6;j.tilt-=.03;if(p==='hold')j.by=j.br*.6}
 else if(p==='idle'){
  j.hy=j.br*.9;j.tilt=sin(t*.83)*.02;
  if(k.idle===1){j.nhx=-sw+1;j.nhy=HP-8+j.br;j.nex=-sw-35;j.ney=SY+AL*.62;j.nr=-1.2;j.front=2;j.tilt+=.025;j.fhx=sw+13;j.fhy=SY+AL-1+j.br*.8;j.nfx=-h-6;j.ffx=h+3}
  else{j.nhy+=j.br*.8;j.fhy+=j.br*.8}
 }
 else if(p==='sew'){const a=t*11,b=sin(a),c=sin(a*.5);j.by=abs(b)*-1.2;j.lean=.07;j.tilt=.05+c*.015;j.hx=5;j.hy=2;j.front=1;
  j.nhx=sw*.6+c*5;j.nhy=SY+k.TH*.5+b*2.6;j.nex=-sw-16;j.ney=SY+AL*.86;j.nr=-1.3;j.fhx=sw+30-c*5;j.fhy=SY+k.TH*.52-b*2.6;j.fex=sw-1;j.fey=SY+AL*.84;j.fr=-1.45;j.fold=1}
 else if(p==='cheer'){const a=t*6.4,u=abs(sin(a)),q=sin(a*2);j.jump=-u*u*30;j.by=u<.3?(.3-u)*16:0;const y=SY-52-u*10;
  j.nhx=-sw-30+q*3;j.nhy=y;j.nex=-sw-32;j.ney=SY-2;j.nr=2.75;j.fhx=sw+30+q*3;j.fhy=y-2;j.fex=sw+32;j.fey=SY-2;j.fr=-2.75;j.nk=j.fk=k.handK||'open';
  j.nfy=j.ffy=u*5;j.nfx-=u*5;j.ffx+=u*5;j.nfr=u*.35;j.ffr=u*.35;j.nkx-=u*8;j.fkx+=u*8;j.tilt=q*.04}
 else if(p==='wave'){const q=sin(t*8.5);j.hy=j.br;j.tilt=.045;j.fhx=sw+30+q*7;j.fhy=SY-38;j.fex=sw+34;j.fey=SY+16;j.fr=-2.85+q*.28;j.fk=k.handK||'open';
  if(k.idle===1){j.nhx=-sw+1;j.nhy=HP-8;j.nex=-sw-35;j.ney=SY+AL*.62;j.nr=-1.2;j.front=2}}
 else if(p==='cool'){j.hy=j.br*.8;j.tilt=.06;j.nhx=-sw+1;j.nhy=HP-8+j.br;j.nex=-sw-36;j.ney=SY+AL*.62;j.nr=-1.2;j.front=2;j.fhx=sw+27;j.fhy=SY-22+j.br;j.fex=sw+30;j.fey=SY+36;j.fr=-2.9;j.fk=k.handK||'peace';j.nfx=-h-8;j.ffx=h+5}
 else if(p==='sleep'){const b=sin(t*1.6);j.by=2+b;j.tilt=.2+b*.03;j.hx=7;j.hy=7+b*1.5;j.lean=.03;j.nhy+=3;j.fhy+=3;j.nkx+=4;j.fkx+=5}
}

// ---------- drawing ----------
function shoe(p,k,x,y,r,flip,far){const kd=k.shoe,c=kd==='paw'||kd==='slime'?k.skin:k.shoeC;p.push(x,y-4,r,flip?-1:1,1);
 p.img('sh~'+kd+c,()=>kd==='paw'?pawArt(c):kd==='bird'?birdArt():kd==='slime'?slimeArt(c):shoeArt(c,kd),-24,-32,66,46,.6,k.keep,'sh',SHOE,c);p.pop()}
const LB=LW*2;   // limbs are inked first and filled on top, so the line shows outside only
function leg(p,k,hx,hy,kx,ky,fx,fy,r,flip,i){
 const y=fy-19,w=k.pw,ax=fx-(flip?-1:1)*2,far=i===1,c=far?k.pcF:k.pc,pk=k.pk;
 if(k.shoe==='bird'){p.limb(hx,hy,kx,ky,ax,y+8,0,1,4,4,'#ff8a6a',LB);shoe(p,k,fx,fy,r,flip);p.limb(hx,hy,kx,ky,ax,y,0,.45,w,w*.7,c,LB);return}
 if(k.shortP){const s=k.lw||16;p.limb(hx,hy,kx,ky,ax,y+6,.3,1,s+2,s-1,far?k.skF:k.skin,LB);p.limb(hx,hy,kx,ky,ax,y+6,.35,1,s*.34,s*.32,k.skD,0,-.9);p.limb(hx,hy,kx,ky,ax,y+8,.86,1,s+1,s+1,'#fffaf2',LB);shoe(p,k,fx,fy,r,flip);
  p.limb(hx,hy,kx,ky,ax,y,0,.56,w-2,w+4,c,LB);p.limb(hx,hy,kx,ky,ax,y,0,.56,(w-2)*.3,(w+4)*.3,k.pcD,0,-1.16);if(pk?.seam)p.limb(hx,hy,kx,ky,ax,y,.5,.525,w+2,w+3,pk.seam)}
 else{
  const h=pk?.hem||w*.92,cu=pk?.cuff;shoe(p,k,fx,fy,r,flip);
  p.limb(hx,hy,kx,ky,ax,y,0,1,w,h,c,LB);p.limb(hx,hy,kx,ky,ax,y,0,1,w*.3,h*.3,k.pcD,0,-1.17);
  if(pk?.side)p.limb(hx,hy,kx,ky,ax,y,0,.98,w*.13,h*.13,pk.side,0,3);
  if(cu)p.limb(hx,hy,kx,ky,ax,y,.87,1,h+1,h+1,cu,LW*1.5);
 }
 if(pk&&(pk.cargo||k.dec)){const a=Math.atan2(y-hy,ax-hx)-Math.PI/2;
  if(pk.cargo){p.push(sub(hx,kx,ax,.52)+(i?w*.16:-w*.16),sub(hy,ky,y,.52),a);p.path('M-9 -11H9V9Q9 11 7 11H-7Q-9 11 -9 9Z',far?k.pcF:k.pc,3.4);p.path('M-10 -12H10V-5L0 -1L-10 -5Z',shade2(k.pc),3.4);p.pop()}
  if(k.dec)for(let q=0;q<2;q++){const f=k.dec[i*2+q];if(f){const m=q?.72:.36;p.push(sub(hx,kx,ax,m),sub(hy,ky,y,m),a,J.flip?-1:1,1);p.img('lg~'+k.key+i+q,f,-22,-30,44,60,.7,k.keep,'l'+i+q);p.pop()}}}
}
const sh2=new Map(),shade2=c=>{let v=sh2.get(c);if(!v)sh2.set(c,v=shade(c,lum(c)<.25?.16:.12));return v};
function arm(p,k,sx,sy,ex,ey,hx,hy,r,kind,far){
 if(far&&J.fold){J.fold=0;const w=k.len==='l'?k.sw*.94:k.aw,c=k.len==='l'?k.slF:k.skF,q=.5;
  if(k.len!=='l'){p.disc(sx,sy,w*.5,c,LB);p.limb(sx,sy,(sx+ex)*q,(sy+ey)*q,ex,ey,0,1,w,w,c,LB)}
  const u=k.sw,uc=k.len==='n'?null:k.slF;if(uc){const e=k.len==='s'?.55:1;p.disc(sx,sy,u*.5,uc,LB);p.limb(sx,sy,(sx+ex)*q,(sy+ey)*q,ex,ey,0,e,u,k.len==='s'?u*1.04:w,uc,LB);p.disc(sx,sy,u*.5,uc)}
  p.push(hx,hy,r,kind==='glove'?-1.75:-1,kind==='glove'?1.75:1);p.img('hd~'+k.hand+kind,()=>handArt(k.hand,kind),-18,-12,36,38,.7,k.keep,'h'+kind,'M-9 -6Q-13 5 -10 13Q-4 20 4 18Q12 15 11 5L9 -6Z',k.hand);p.pop();
  p.disc(ex,ey,w*.5,c,LB);p.limb(ex,ey,(ex+hx)*q,(ey+hy)*q,hx,hy,0,k.cuff?.86:.96,w,w*.86,c,LB);p.disc(ex,ey,w*.5,c);
  if(k.cuff)p.limb(ex,ey,(ex+hx)*q,(ey+hy)*q,hx,hy,.74,.97,w*.8,w*.78,k.cuff,LW*1.7);return}
 const w=k.sw,aw=k.aw,c=far?k.slF:k.sl;
 const gl=kind==='glove'?1.75:1;p.push(hx,hy,r,far?-gl:gl,gl);p.img('hd~'+k.hand+kind,()=>handArt(k.hand,kind),-18,-12,36,38,.7,k.keep,'h'+kind,'M-9 -6Q-13 5 -10 13Q-4 20 4 18Q12 15 11 5L9 -6Z',k.hand);p.pop();
 if(k.len!=='l'){
  if(k.len==='n')p.disc(sx,sy,aw*.6,far?k.skF:k.skin,LB);
  p.limb(sx,sy,ex,ey,hx,hy,0,1,aw+1,aw-1.5,far?k.skF:k.skin,LB);if(k.len==='n')p.disc(sx,sy,aw*.6,far?k.skF:k.skin);p.limb(sx,sy,ex,ey,hx,hy,.05,1,aw*.3,aw*.28,k.skD,0,-1.15);
  if(k.len==='s'){p.disc(sx,sy,w*.46,c,LB);p.limb(sx,sy,ex,ey,hx,hy,0,.5,w*.92,w*1.06,c,LB);p.disc(sx,sy,w*.46,c);p.limb(sx,sy,ex,ey,hx,hy,.04,.5,w*.28,w*.32,k.slD,0,-1.14);p.limb(sx,sy,ex,ey,hx,hy,.43,.455,w,w,k.slD)}}
 else{
  p.disc(sx,sy,w*.5,c,LB);p.limb(sx,sy,ex,ey,hx,hy,0,k.cuff?.86:.96,w,w*.98,c,LB);p.disc(sx,sy,w*.5,c);p.limb(sx,sy,ex,ey,hx,hy,.04,k.cuff?.86:.96,w*.28,w*.28,k.slD,0,-1.25);
  if(k.puff)for(let i=0;i<4;i++){const a=.1+i*.2;p.limb(sx,sy,ex,ey,hx,hy,a+.13,a+.15,w,w,k.slL);if(i<2)p.limb(sx,sy,ex,ey,hx,hy,a+.02,a+.11,w*.12,w*.12,k.slH,0,2.2)}
  if(k.stripe)for(let i=0;i<4;i++)p.limb(sx,sy,ex,ey,hx,hy,.12+i*.2,.21+i*.2,w,w,k.stripe);
  if(k.cuff)p.limb(sx,sy,ex,ey,hx,hy,.85,.97,w*.8,w*.78,k.cuff,LW*1.7)}
}
const Z='M-5 -6H5L-5 6H5';
// The whole person. p is the pen; k the kit; everything else comes from J.
function figure(p,k,ps,mood,t,carry,o){
 pose(k,ps,t);k.R?.pose?.(J,k,ps,t);const j=J,SY=-(k.leg+k.TH),HP=-k.leg,sw=k.tw-4,R=k.R;j.flip=o.flip;
 const face=ps==='sleep'?'sleep':mood;
 p.push(0,j.jump+j.by*0,0);
 if(R?.ride)R.ride(p,k,t,ps,0);
 const by=j.by+(R?.bob?R.bob(t,ps):0),ft=!R?.sit;
 // legs hang from the moving hips, feet stay on the floor
 p.push(0,0,0);
 if(R?.tail)R.tail(p,k,t,HP+by);
 if(ft){const wk=ps==='walk'||ps==='carry',out=!wk&&!R?.oneWay&&ps!=='sew';
  leg(p,k,k.hip,HP+by,j.fkx,j.fky+by*.5,j.ffx,j.ffy,j.ffr,0,1);leg(p,k,-k.hip,HP+by,j.nkx,j.nky+by*.5,j.nfx,j.nfy,out?-j.nfr:j.nfr,out,0);
  const pw=k.hip+k.pw*.42;p.push(0,HP+by,0,pw/30,1);p.path('M-29 -12H29V1H-29Z',k.pc,0);p.pop()}
 p.pop();
 // upper body turns around the hips
 p.push(0,HP+by,j.lean,1,1+j.br*.006);p.push(0,-HP,0);
 const hx=j.hx,hy=SY+k.hy+j.hy,hs=k.hs,B=k.HB,K=o.k||.4;
 if(k.back){p.push(hx,hy,j.tilt,hs,hs);p.img('hb~'+k.key,()=>k.head('happy','back'),B[0],B[1],B[2],B[3],hs*K,k.keep,'hb');p.pop()}
 const inFront=j.front===1;
 if(!inFront)arm(p,k,sw,SY+15,j.fex,j.fey,j.fhx,j.fhy,j.fr,j.fk,1);
 p.push(0,SY,0,o.flip?-1:1,1);p.img('to~'+k.key,k.tart,TBOX[0],TBOX[1],TBOX[2],TBOX[3],K,k.keep,'to',k.fbT,k.fbC);p.pop();
 if(!inFront)arm(p,k,-sw,SY+15,j.nex,j.ney,j.nhx,j.nhy,j.nr,j.nk,0);
 if(k.over){p.push(0,SY,0,o.flip?-1:1,1);p.img('ov~'+k.key,k.over,TBOX[0],TBOX[1],TBOX[2],TBOX[3],K,k.keep,'ov');p.pop()}
 // head
 p.push(hx,hy,j.tilt,hs,hs);p.push(0,100,0);p.push(0,-100,0);
 const ok=p.img('he~'+k.key+face,()=>k.head(face,k.back?'front':undefined),B[0],B[1],B[2],B[3],hs*K,k.keep,'he',k.fbH,k.fbHC);
 if(!ok)p.path('M-78 0C-78 -44 78 -44 78 0C80 58 54 96 0 99C-54 96 -80 58 -78 0Z',k.skin);   // half a second of plain face while the picture loads
 else
 if(k.lids&&(face==='happy'||face==='meh'))o.lids?o.lids(p,k):lids(p,k,t);
 p.pop();p.pop();p.pop();
 if(k.pigeon){p.push(-sw-23,SY+9+j.br*.5,0);p.img('pig',pigeonArt,-26,-46,52,50,.6,k.keep,'pig');p.pop()}
  if(inFront){const c=carry&&ps!=='sew';
  if(c){arm(p,k,sw,SY+15,j.fex,j.fey,j.fhx,j.fhy,j.fr,j.fk,1);p.push((j.nhx+j.fhx)/2,j.nhy-9,sin(t*4.6)*.03,o.flip?-1:1,1);const W=74;
   p.img('ca~'+designId(carry),()=>garmentSVG(carry,{lite:true,worn:true}).replace(/<ellipse cx="200"[^>]*>/,''),-W/2,-8,W,W*1.1,.9,k.keep,'ca','M-26 0H26V50H-26Z',carry.color);p.pop();
   arm(p,k,-sw,SY+15,j.nex,j.ney,j.nhx,j.nhy,j.nr,j.nk,0)}
  else{arm(p,k,sw,SY+15,j.fex,j.fey,j.fhx,j.fhy,j.fr,j.fk,1);if(ps==='carry'||ps==='hold'){p.push((j.nhx+j.fhx)/2,j.nhy+16,sin(t*4.6)*.03);p.path('M-28 -22H28V22H-28Z','#d9a066',LW);p.path('M-7 -22H7V-6H-7Z','#f3dcb4',3);p.path('M-28 10H28V22H-28Z','#b97f48',0);p.path('M-28 -22H28V22H-28Z',null,LW);p.pop()}arm(p,k,-sw,SY+15,j.nex,j.ney,j.nhx,j.nhy,j.nr,j.nk,0)}}
 if(R?.front){p.push(0,0,0);R.front(p,k,t,ps,SY);p.pop()}
 if(ps==='sleep')for(let i=0;i<3;i++){const q=(t*.45+i/3)%1,s=.6+q*1.1;if(p.ctx)p.ctx.globalAlpha=q<.15?q/.15:q>.7?(1-q)/.3:1;p.push(50+q*30+sin(q*7)*5,hy-34-q*58,.15,o.flip?-s:s,s);p.path(Z,null,8);p.path(Z,null,3.6,'#fffaf2');p.pop();if(p.ctx)p.ctx.globalAlpha=1}
 p.pop();p.pop();p.pop();
}
// A blink every few seconds, sometimes a double one.
function lids(p,k,t){const q=(t+k.ph)%4.3;if(q<.11||(k.ph>3&&q>.24&&q<.34)){const L=k.lids;for(let i=0;i<2;i++){p.push(L[i],L[2],0,L[3]/10,L[4]/10);p.path('M-10 0A10 10 0 1 0 10 0A10 10 0 1 0 -10 0Z',k.skin,0);p.pop();p.push(L[i],L[2]+4,0);p.path('M-22 2Q0 14 22 2',null,8.5);p.pop()}}}
const lidsV=(p,k)=>{const L=k.lids,at0=`<animate attributeName="opacity" dur="4.3s" repeatCount="indefinite" calcMode="discrete" values="0;1;0;0" keyTimes="0;.6;.63;1"/>`;p.s+=`<g opacity="0">${at0}`;for(let i=0;i<2;i++)p.s+=`<ellipse cx="${L[i]}" cy="${L[2]}" rx="${L[3]}" ry="${L[4]}" fill="${k.skin}"/><path d="M${L[i]-22} ${L[2]+6}q22 12 44 0" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>`;p.s+='</g>'};
const pigeonArt=()=>`<svg viewBox="-26 -46 52 50"><g stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${line('M-2 -4V2M6 -4V2','#ff8a6a',3)}${P('M-22 -8Q-10 -30 4 -30L16 -24Q20 -6 4 -4Q-10 -2 -22 -8Z','#9aa4c4')}${P('M-16 -9Q-8 -22 6 -18Q4 -8 -16 -9Z','#7580a8','stroke-width="3"')}${P('M0 -24Q-2 -42 10 -43Q22 -42 19 -26Q14 -18 6 -19Z','#6f7aa6')}${flat('M2 -24Q10 -18 18 -25L16 -20Q9 -15 3 -20Z','#5fce86')}${P('M19 -35L27 -32L19 -29Z','#ffc531','stroke-width="3"')}${dot(12,-34,4.4,'#fff',2.4)+dot(13,-34,1.8,INK)}</g></svg>`;

// ---------- public ----------
const HLK={sig:'',L:null};
function heroNow(){const n=performance.now();if(n-heroAt>200||!HLK.L){heroAt=n;const H=S.hero||{};HLK.sig='H'+[H.base,H.skin,H.hair,H.hc,(H.extra||[]).join('.')].join();if(HLK.sig!==heroSig||!HLK.L){heroSig=HLK.sig;HLK.L=look({hat:null,top:null,pants:null})}HLK.top=design(H.top);HLK.pants=design(H.pants);HLK.hat=design(H.hat)}return HLK}
const OPT={top:null,pants:null,hat:null,dir:1},FO={flip:false,k:.4};
const MOODK={happy:1,love:1,meh:1,sweat:1,mad:1,sleep:1};
/* drawPerson(ctx,{who,x,y,h,dir,pose,t,mood,top,pants,hat,carry,seed})
   who: 'hero' | crew id | {seed:n}. y = soles. h = height of a normal adult; kids, cats and grannies come out shorter by themselves.
   For the hero, leaving top/pants/hat out (undefined) uses the outfit in S.hero; null forces the default clothes.
   Extra poses: 'hold' = carry while standing still, 'cool' = peace sign. shadow:false skips the floor shadow. */
function drawPerson(ctx,o){
 let who=o.who??(o.seed!=null?{seed:o.seed}:'hero');const hero=who==='hero'?heroNow():null,dir=o.dir<0?-1:1,t=o.t||0;
 OPT.top=o.top===undefined&&hero?hero.top:o.top||null;OPT.pants=o.pants===undefined&&hero?hero.pants:o.pants||null;OPT.hat=o.hat===undefined&&hero?hero.hat:o.hat||null;OPT.dir=dir;
 const s=(o.h||84)/300,ps=o.pose||'idle',mood=MOODK[o.mood]?o.mood:ps==='cheer'?'love':'happy';
 C.ctx=ctx;ctx.save();ctx.translate(o.x,o.y);ctx.scale(s,s);
 const L=hero?null:crewLook(who);
 if(o.shadow!==false){ctx.fillStyle='rgba(35,23,44,.22)';ctx.beginPath();ctx.ellipse(0,1,L?.duo&&L.mate?70:46,8,0,0,7);ctx.fill()}
 ctx.scale(dir,1);FO.flip=dir<0;FO.k=o.h>130?.62:.4;
 if(L?.mate){const m=kitMate(who,L);ctx.save();ctx.translate(30,-3);ctx.scale(.94,.94);figure(C,m,ps==='sew'||ps==='carry'?'idle':ps,mood,t+.35,null,FO);ctx.restore();ctx.translate(-22,0)}
 const k=kitFor(who,OPT,hero);figure(C,k,ps==='carry'&&o.still?'hold':ps==='walk'&&o.carry?'carry':ps,mood,t+k.ph,o.carry&&o.carry.garment?o.carry:null,FO);
 ctx.restore();
}
function kitMate(who,L){const key=who+'+mate';return kits.get(key)||(LOOKS[key]=L.mate,addKit(key,crewKit(key,null,null,null,'')))}
// Full-length picture of anybody as an SVG string. vb is 'full', 'bust', 'head' or a viewBox in rig units: soles at y=0, chin near -170, top of the head near -285.
const VB={full:'-98 -328 196 338',jump:'-98 -358 196 368',bust:'-86 -332 172 214',head:'-72 -320 144 160'};
function bodySVG(who,o={}){
 const hero=who==='hero';let H=null;if(hero){const L=look({...o,mood:'happy'});H={L:{...L,top:null,pants:null,hat:null},sig:'V'};o={...o,top:L.top,pants:L.pants,hat:L.hat}}
 const q={top:design(o.top),pants:design(o.pants),hat:design(o.hat),dir:1},k=hero?heroKit(H.L,q.top,q.pants,q.hat,''):crewKit(who,q.top,q.pants,q.hat,'');k.key='v';k.ph=0;k.keep={};
 const L=hero?null:crewLook(who);V.s='';const ps=o.pose||'idle',m=o.mood||(ps==='cheer'?'love':'happy'),t=o.t??(ps==='cheer'?.245:ps==='wave'?.1:.2),fo={flip:false,k:1,lids:o.still||calmMode()?()=>{}:lidsV};
 if(L?.mate){V.push(30,-3,0,.94,.94);const mk=kitMate(who,L);figure(V,mk,ps,m,t+.35,null,fo);V.pop();V.push(-22,0,0)}
 figure(V,k,ps==='carry'&&o.still?'hold':ps,m,t,design(o.carry),fo);if(L?.mate)V.pop();
 const s=V.s;V.s='';return `<svg viewBox="${VB[o.vb]||o.vb||(ps==='cheer'||L?.tall||L?.mate?VB.jump:VB.full)}" class="hbody${o.cls?' '+o.cls:''}" aria-hidden="true">${o.shadow===false?'':'<ellipse cx="0" cy="1" rx="52" ry="8" fill="#23172c" opacity=".22"/>'}${s}</svg>`}
const heroSVG=(o={})=>bodySVG('hero',o);
const HERO={bases:[{id:'a',n:'Him'},{id:'b',n:'Her'}],
 skins:['#ffe0c7','#f6c39c','#eab58a','#e0a372','#c68e63','#9c6242','#7a4a33','#553327'],
 hairs:HAIRS.map(([id,n])=>({id,n})),
 hairColors:['#2c2230','#4b2f2a','#7a4a2c','#c4622d','#f2cd72','#e9e4f0','#ff6fae','#5b7be8','#3fb6a8','#8f5be0'],
 extras:EXTRAS,slot:id=>EXBY[id]?.slot,wear};

personArt.joints(()=>J);return{HERO,drawPerson,heroSVG,heroHead,bodySVG};
})();
