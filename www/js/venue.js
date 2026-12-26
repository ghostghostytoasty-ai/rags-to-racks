// Backgrounds and counters for the live DROP scene. Everything is drawn in code: no images, no network.
// venueSVG(loc) is the 800x1200 scene. stallSVG(loc,brand,color) is the 800x300 counter in front of it.
// On a phone only x 100 to 700 is visible, so the good stuff lives there.
// Groups that CSS may animate: v-sway (hangs, swings), v-blink (lights), v-drift (floats).
const VENUES=['Thread Street','Pier Market','Neon Pop-Up','Rue Royale Flagship','Mega Arena']; // one per city, see CITYVENUE in drop.js
const [venueSVG,stallSVG]=(()=>{
  const K='#23172c', CREAM='#fff1d6', YEL='#ffc541', TOM='#f95348', TEAL='#67dcd3';

  // ---------- pencil box ----------
  let seed=7;
  const R=()=>(seed=seed*16807%2147483647)/2147483647;
  const J=a=>(R()-.5)*2*a;                       // wobble, always the same wobble
  const n=v=>Math.round(v*10)/10, i=Math.round;
  const each=(c,f)=>Array.from({length:c},(_,k)=>f(k)).join('');
  const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
  const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,k)=>i(v+(y[k]-v)*t).toString(16).padStart(2,'0')).join('')};
  const dk=(c,t=.3)=>mix(c,'#2c1244',t), lt=(c,t=.3)=>mix(c,'#ffe9b0',t);
  const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;                       // inked shape
  const F=(d,f,o=1)=>`<path d="${d}" fill="${f}" stroke="none"${o<1?` opacity="${o}"`:''}/>`; // paint only
  const L=(d,c=K,w=3,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
  const G=(t,s,x='')=>`<g transform="${t}" ${x}>${s}</g>`;
  const at=(x,y,k,s,x2='')=>G(`translate(${x} ${y})${k===1?'':` scale(${k})`}`,s,x2);
  // A line through points where no edge is quite straight.
  const W=(p,a=2,shut=1)=>{
    const q=p.map(([x,y])=>[x+J(a*.7),y+J(a*.7)]);if(shut)q.push(q[0]);
    return q.map(([x,y],k)=>{if(!k)return `M${i(x)} ${i(y)}`;const [u,v]=q[k-1];
      return `Q${i((x+u)/2+J(a))} ${i((y+v)/2+J(a))} ${i(x)} ${i(y)}`}).join('')+(shut?'Z':'');
  };
  const B=(x,y,w,h,a=2)=>W([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],a);
  const pipe=(d,c='#8d86a5',w=8)=>L(d,K,w+7)+L(d,c,w)+L(d,lt(c,.6),w*.3);
  const lin=(id,stops,v='x2="0" y2="1"')=>`<linearGradient id="${id}" ${v}>${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a==null?'':` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  const rad=(id,c,a=.9)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".45" stop-color="${c}" stop-opacity="${n(a*.38)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const glow=(id,x,y,rx,ry=rx)=>`<ellipse cx="${i(x)}" cy="${i(y)}" rx="${i(rx)}" ry="${i(ry)}" fill="url(#${id})" stroke="none"/>`;
  const shadow=(x,y,rx,ry,o=.4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${K}" stroke="none" opacity="${o}"/>`;
  const txt=(t,x,y,s,f=K,x2='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${/stroke=/.test(x2)?'':'stroke="none"'} text-anchor="middle" font-family="Lilita,'Arial Black',sans-serif" ${x2}>${t}</text>`;
  const bolt='M8 -30L-18 6L-3 5L-12 32L18 -8L3 -6L14 -30Z';
  const star=(r,q=.45)=>'M'+Array.from({length:10},(_,k)=>{const a=k*Math.PI/5-Math.PI/2,s=k%2?r*q:r;return n(Math.cos(a)*s)+' '+n(Math.sin(a)*s)}).join('L')+'Z';

  // ---------- props ----------
  const cloud=(x,y,k,c,hi)=>at(x,y,k,
    F('M0 80Q-8 60 20 56Q16 30 48 33Q58 3 95 12Q122 -16 152 8Q186 2 191 33Q224 30 226 56Q262 56 258 80Q196 92 128 85Q60 94 0 80Z',c)+
    F('M22 57Q20 34 50 38Q62 10 96 18Q124 -8 150 14Q180 10 184 36Q160 22 142 34Q112 14 92 38Q62 32 54 54Q36 48 22 57Z M196 52Q220 40 224 60Q210 54 196 52Z',hi)+
    F('M-40 92Q20 84 86 94Q30 100 -40 92ZM150 98Q230 88 300 96Q230 106 150 98Z',c,.7));
  const skyline=(x,end,base,hi,lo,step,c)=>{ // one ragged roofline
    let d=`M${x} ${base}`;
    while(x<end){const w=step*(.6+R()*.8),h=lo+(hi-lo)*R();
      d+=`L${i(x)} ${i(base-h)}`;
      if(R()>.55)d+=`h${i(w*.3)}v${i(-h*.09-6)}h${i(w*.3)}v${i(h*.09+7)}`;
      else if(R()>.6)d+=`h${i(w*.45)}l3 -34l3 34`;
      x+=w;d+=`L${i(x)} ${i(base-h+J(3))}`}
    return F(d+`L${i(x)} ${base}Z`,c)};
  const lights=(x,y,w,h,sx,sy,c,p=.5,s=1)=>{let d='';
    for(let b=y;b<y+h;b+=sy)for(let a=x;a<x+w;a+=sx)if(R()<p)d+=`M${i(a+J(1.4))} ${i(b)}h${i(6*s)}l1 ${i(9*s)}h${-i(6*s)}Z`;
    return F(d||'M0 0',c)};
  const tower=(x,y,k,c,rim)=>at(x,y,k,
    L('M-34 60L-42 138M34 60L42 138M-12 62V138M12 62V138M-38 98L36 74M-36 76L40 108',dk(c,.45),6)+
    P('M-42 0L-39 62Q0 74 39 62L42 0Z',c,'stroke-width="5"')+F('M12 -2L14 68Q30 66 37 60L40 0Z',rim)+
    L('M-41 18Q0 30 41 18M-40 42Q0 54 40 42M-22 6L-20 66M-2 8V68',dk(c,.5),3)+
    P('M-50 4Q0 18 50 4L3 -44Z',dk(c,.2),'stroke-width="5"')+F('M4 -38L43 3Q30 9 16 10Z',rim)+L('M3 -44V-58',K,5));
  const pigeon=(x,y,k)=>at(x,y,k,`<g stroke-width="5">`+
    L('M-6 34V52M-14 54L-6 50L4 55M10 34V52M2 55L10 50L20 54','#ef7c5b',5)+
    P('M-62 26L-34 6Q-20 -14 8 -12Q18 -20 16 -34Q14 -58 36 -58Q56 -56 54 -38Q58 0 34 24Q10 44 -24 32L-58 40Z','#8b93b8')+
    F('M17 -22Q34 -10 52 -24Q50 -6 40 6Q22 4 12 -10Z','#5fb7a0')+F('M20 -26Q34 -18 53 -30L52 -20Q34 -8 17 -20Z','#b36bc0')+
    P('M-40 10Q-14 -10 14 4Q8 26 -20 28Q-44 30 -56 36Z','#6a7099')+L('M-34 18Q-18 24 0 16M-28 26L-12 26',K,3)+
    P('M52 -44L70 -36L52 -32Z','#ffb347')+`<circle cx="40" cy="-42" r="8" fill="#ffb03b"/><circle cx="42" cy="-42" r="3" fill="${K}" stroke="none"/></g>`);
  // Clothes. The hook is at 0,0.
  const wear=(kind,c,hook=1)=>{const s=dk(c,.28),h=lt(c,.35);return (hook?L('M0 6V-6Q0 -16 9 -14','#d6cfe0',5):'')+(
    kind==='c'?P('M-14 8Q-40 16 -48 34L-56 142Q-57 160 -50 166L-37 166L-35 200Q0 210 36 200L37 166L50 166Q58 158 56 142L48 34Q40 16 14 8L0 26Z',c)+
      F('M20 14Q38 18 46 36L54 144Q54 158 46 163L38 163L34 60L36 197Q20 203 8 204L2 40Z',s)+P('M-14 8L-26 22L-14 40L1 78L16 40L27 22L14 8L0 26Z',h)+L('M0 78V204M-36 60L-36 166M36 60V166M-24 128h14M12 128h14')+F('M-5 98h5v6h-5ZM-5 122h5v6h-5ZM-5 146h5v6h-5Z',K)
    :kind==='t'?P('M-17 10Q-40 14 -58 40L-66 68L-40 78L-37 68L-38 140Q0 150 38 140L37 68L40 78L66 68L58 40Q40 14 17 10Q0 24 -17 10Z',c)+
      F('M20 14Q40 18 55 42L62 66L42 73L36 56L36 138Q18 144 6 144Q22 70 20 14Z',s)+L('M-37 68L-36 46M37 68L36 46M-20 14Q0 34 20 14')+F('M6 62L-12 88L-2 87L-8 108L12 80L2 81L10 62Z',CREAM,.9)
    :P('M-16 14Q-42 20 -50 36L-59 122Q-61 144 -55 151L-39 152L-35 142L-34 160Q0 169 34 160L35 142L39 152L55 151Q61 144 59 122L50 36Q42 20 16 14Z',c)+
      F('M20 18Q40 22 48 38L56 124Q57 142 51 148L41 148L36 60L33 157Q18 162 6 163Q24 90 20 18Z',s)+L('M-36 56L-35 142M36 56L35 142M-34 148Q0 156 34 148M-22 134L-17 102Q0 96 17 102L22 134')+
      P('M-24 22Q-22 0 0 2Q22 0 24 22Q12 38 0 40Q-12 38 -24 22Z',h)+F('M-14 20Q0 6 14 20Q8 32 0 34Q-8 32 -14 20Z',dk(c,.6))+L('M-7 38L-9 62M7 38L8 58',CREAM,4))};
  const rack=(x,y,k,list,w=190,h=300)=>at(x,y,k,shadow(w/2,h+8,w*.66,16,.35)+
    pipe(`M0 ${h}V8Q0 0 8 0H${w-8}Q${w} 0 ${w} 8V${h}`)+
    list.map(([t,c],m)=>G(`translate(${i(24+m*(w-48)/Math.max(1,list.length-1))} 14) rotate(${n(J(3))}) scale(.78 1.12)`,wear(t,c))).join('')+
    pipe(`M-4 ${h-26}H${w+4}`)+[0,w].map(a=>pipe(`M${a-22} ${h}H${a+22}`)+`<circle cx="${a-18}" cy="${h+13}" r="8" fill="#4c4160"/><circle cx="${a+18}" cy="${h+13}" r="8" fill="#4c4160"/>`).join(''));
  const leaf=(a,l,w,c)=>G(`rotate(${a})`,P(`M0 0Q${-w} ${-l*.5} 0 ${-l}Q${w} ${-l*.55} 0 0Z`,c)+F(`M1 -4Q${w*.85} ${-l*.55} 1 ${-l+6}Z`,dk(c,.25))+L(`M0 -4V${-l+14}`,dk(c,.5),2));
  const plant=(x,y,k,pot)=>at(x,y,k,shadow(0,72,62,12)+[[-72,92],[70,96],[-44,128],[46,126],[-16,148],[18,140]].map(([a,l],m)=>leaf(a,l,30,['#2f8a6b','#3aa277','#4bb983','#358f70','#62cb8c','#48b07e'][m])).join('')+
    P('M-42 0H42L32 70Q0 78 -32 70Z',pot)+F('M14 0H40L30 68Q20 73 10 73Z',dk(pot))+P('M-48 -8H48V10H-48Z',lt(pot,.25)));
  const vine=(x,y,k,pot)=>at(x,y,k,L('M0 -110L-34 -4M0 -110L34 -4',K,3)+each(7,m=>{const a=-48+m*16,l=70+((m*37)%50);
      return L(`M${a*.7} 8Q${a*1.3} ${l*.4} ${a} ${l}`,'#1f6f58',4)+each(4,q=>{const t=(q+1)/4,s=q%2?1:-1,px=i(a*(.75+t*.25)+s*3),py=i(12+l*t);return P(`M${px} ${py}q${s*16} -14 ${s*22} 4q${-s*8} 14 ${-s*22} -4Z`,['#3fae7b','#59c587','#2f936c'][(m+q)%3],'stroke-width="3"')})})+
    P('M-40 -8Q-38 34 0 36Q38 34 40 -8Z',pot)+F('M12 -6H36Q34 28 6 32Z',dk(pot))+P('M-44 -14H44V0H-44Z',lt(pot,.3)));
  const crate=(x,y,w,h,c='#c98246')=>P(B(x,y,w,h,2),dk(c,.55))+each(3,m=>P(B(x-2,y+m*h/3+2,w+4,h/3-6,2),m?c:lt(c,.18))+L(`M${i(x+14)} ${i(y+m*h/3+h/6)}q${i(w*.2)} ${i(J(5))} ${i(w*.42)} 1`,dk(c,.35),2))+
    P(B(x+2,y,13,h,1),lt(c,.1))+P(B(x+w-15,y,13,h,1),dk(c,.22));
  const pend=(x,y,l,k,c,g)=>`<g class="v-sway">${L(`M${x} ${y-l}V${y}`,K,5)}${at(x,y,k,glow(g,0,60,130,120)+P('M-12 -14H12V4H-12Z','#4a3a5c')+P('M-54 44Q-52 2 0 0Q52 2 54 44Z',c)+F('M16 4Q50 10 50 42H24Q26 20 16 4Z',dk(c,.35))+P('M-54 42Q0 58 54 42Q40 62 0 62Q-40 62 -54 42Z','#fff3b0')+L('M-38 30Q-34 14 -16 9',lt(c,.7),5))}</g>`;
  const head=(x,y,k,c,m)=>at(x,y,k,F(['M-62 90Q-60 40 -20 34L-19 22Q-36 4 -28 -22Q-20 -44 4 -42Q32 -40 32 -10Q32 12 20 22L21 34Q60 40 64 90Z','M-60 90Q-60 44 -34 36Q-46 -2 -30 -28Q-14 -50 10 -44Q38 -36 36 0Q38 22 32 38Q58 46 62 90Z','M-62 90Q-58 42 -20 34V22Q-34 8 -31 -14L-46 -18Q-30 -28 -26 -34Q0 -56 26 -32Q36 -12 28 10L20 22V34Q58 40 62 90Z','M-60 90Q-58 42 -20 34V22Q-34 6 -29 -20Q-26 -34 -16 -39Q-24 -62 2 -62Q26 -60 18 -38Q34 -28 31 -4Q30 12 20 22V34Q58 42 62 90Z'][m%4],c));
  const wrap=(cls,vb,defs,body)=>`<svg viewBox="${vb}" preserveAspectRatio="xMidYMin slice" class="${cls}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs><g stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

  // ---------- 0 street corner ----------
  function street(){
    const defs=lin('vn0sky',[[0,'#5a2f8c'],[.2,'#a8479b'],[.4,'#ee6a80'],[.56,'#ff9a55'],[.7,'#ffd27a']])+rad('vn0sun','#fff0a6',.95)+rad('vn0lamp','#ffe58a',.95)+
      lin('vn0wall',[[0,'#7c3a63'],[.5,'#a34a57'],[1,'#7d3553']])+lin('vn0shade',[[0,'#2c1244',.6],[.45,'#2c1244',0],[1,'#2c1244',.55]])+
      lin('vn0walk',[[0,'#f3a06b'],[.25,'#b9677a'],[1,'#56346b']])+lin('vn0side',[[0,'#e0705a'],[1,'#ffb05e']]);
    // the big brick wall on the left
    let joints='',odd='',odd2='';
    for(let r=0;r<34;r++){const y=r*25;joints+=`M0 ${y}q110 ${i(J(5))} 232 ${i(J(3))}`;
      for(let c=0;c<5;c++){const x=(r%2?14:40)+c*50;if(x<226)joints+=`M${i(x+J(4))} ${y+2}v21`;
        if(R()<.16)odd+=B(x+3,y+3,44,19,1);else if(R()<.12)odd2+=B(x+3,y+3,44,19,1)}}
    const paper=(x,y,rot,w,h,c,s)=>G(`translate(${x} ${y}) rotate(${rot})`,F(B(6,7,w,h,2),K,.35)+P(W([[0,0],[w*.5,-2],[w,2],[w+1,h*.7],[w-14,h],[w*.55,h-5],[w*.4,h+2],[0,h-3]],2),c)+s);
    return wrap('venue','0 0 800 1200',defs,
      F('M0 0H800V900H0Z','url(#vn0sky)')+glow('vn0sun',420,610,430,400)+`<circle cx="424" cy="560" r="78" fill="#fff0b0" stroke="none" opacity=".85"/>`+
      `<g class="v-drift">${cloud(270,205,.9,'#f58a86','#ffc987')}${cloud(520,330,.75,'#ff9c78','#ffd795')}</g><g class="v-drift">${cloud(395,120,.72,'#c65a9b','#f58d95')}${cloud(300,400,.62,'#ffa56e','#ffdf9a')}</g>`+
      // far, middle and near rooftops
      skyline(210,620,790,330,190,38,'#e57a78')+skyline(215,610,790,215,110,46,'#bd5a83')+lights(300,610,240,100,24,26,'#ffd27a',.4)+
      tower(322,300,.82,'#7b3f86','#e8745f')+
      P('M232 410L372 404L376 790H232Z','#74397f','stroke-width="5"')+F('M348 405L372 404L376 790H350Z','#e06d62')+P('M224 398L382 392V412L224 418Z','#8c4888','stroke-width="4"')+
      F('M262 446h22v34h-22ZM306 446h22v34h-22ZM262 510h22v34h-22ZM306 576h22v34h-22Z','#ffcf70')+`<g class="v-blink">${F('M306 510h22v34h-22ZM262 576h22v34h-22Z','#fff0a0')}</g>`+L('M262 463h22M306 463h22M262 527h22M306 527h22M273 446v34M317 446v34M273 510v34M317 510v34','#74397f',3)+
      tower(520,470,.56,'#84457f','#ef8462')+P('M478 548L566 552V790H478Z','#864684','stroke-width="4"')+F('M478 550H492V790H478Z','#ef8462')+lights(506,570,50,190,20,32,'#ffcf70',.6,1.3)+
      // road running into the sun
      F('M330 762H500L640 900H180Z','#9c5574')+F('M396 768h26l10 26h-46ZM382 806h66l12 40H366Z','#ffdf9a',.7)+
      // shop across the road, right
      P('M556 384L820 352V880H556Z','#8a4580','stroke-width="6"')+F('M556 384L584 381V880H556Z','url(#vn0side)')+L('M585 382V800',K,3)+
      each(6,m=>F(B(600+((m*61)%180),400+m*24,34,11,1),m%2?'#9c5389':'#73386f'))+
      P('M546 372L820 338V362L546 398Z','#b3608c','stroke-width="5"')+L('M552 377L814 345','#ffb46b',4)+
      [606,690].map((x,m)=>P(B(x,432,58,84,2),'#4b2a66')+`<g ${m?'':'class="v-blink"'}>${F(B(x+6,438,46,72,1),m?'#e98a5d':'#ffd676')}</g>`+L(`M${x+29} 436V512M${x+4} 472H${x+54}`,K,4)+P(B(x-7,514,72,12,2),'#d98a83')).join('')+
      P(B(590,626,230,176,2),'#3d2456','stroke-width="5"')+F(B(600,652,110,140,1),'#ffc868')+F('M600 652H640L604 792H600ZM662 652H684L650 792H628Z','#ffe9a6',.6)+
      at(640,672,.62,wear('h','#3f9ca0'))+at(688,672,.62,wear('t','#e8574e'))+L('M598 652H712M654 652V790',K,4)+
      P('M576 570L820 556V640L562 640Z','#fff1d6','stroke-width="6"')+each(5,m=>F(`M${612+m*50} ${568-m*3}h25L${m*51+632} 638h-27Z`,TOM))+P('M560 638H820V654'+each(9,m=>`q-14 16 -29 0`)+'Z',TOM,'stroke-width="5"')+F('M562 640L820 640V626H568Z',K,.25)+L('M578 573L562 638',"#ffd98a",5)+
      // pavement with the light raking over it
      F('M0 812Q400 796 800 806V1200H0Z','url(#vn0walk)')+F('M352 804H470L640 1200H190Z','#ffc983',.42)+L('M0 812Q400 796 800 806',K,5)+L('M0 832Q400 814 800 826','#ffcf96',4,'opacity=".7"')+
      L('M0 880Q400 868 800 878M0 968Q400 958 800 968M210 822L60 1000M330 815L268 1000M468 815L534 1000M590 820L740 1000','#5b2f61',3,'opacity=".55"')+
      // left corner building
      P('M-10 -10H234L240 868H-10Z','url(#vn0wall)','stroke-width="7"')+F(odd,'#c76659',.75)+F(odd2,'#59294f',.6)+L(joints,'#4f2349',2.5)+
      P('M234 -10L268 40V826L240 868Z','url(#vn0side)','stroke-width="6"')+L(each(33,m=>{const y=m*26,q=i(y+(640-y)*.09);return `M236 ${y}L267 ${q}`+(m<32?`M${m%2?246:257} ${i(y+(640-y)*(m%2?.03:.06))}v24`:'')}),'#b8525a',2)+F('M236 0L252 20V846L240 866Z','#7d2f5c',.22)+
      // lit window with a plant box
      P(B(84,190,120,172,3),'#d9a08e','stroke-width="6"')+`<g class="v-blink">${F(B(98,206,92,142,1),'#ffd16b')}</g>`+F('M98 206H146Q130 260 98 290ZM190 206H166Q176 250 190 270Z','#e8595d')+L('M120 208Q116 250 100 276M178 208Q180 240 188 256',dk('#e8595d'),3)+L('M144 208V346M98 276H190',K,6)+
      P(B(72,356,142,18,2),'#efc1a0','stroke-width="5"')+each(8,m=>P(`M${84+m*16} 352q-12 -16 ${m%2?-4:4} -${22+m*7%13}q14 8 6 24Z`,m%2?'#3aa277':'#62cb8c','stroke-width="3"'))+each(4,m=>`<circle cx="${92+m*32}" cy="${326+m%2*8}" r="7" fill="${m%2?YEL:'#ff8fa0'}" stroke-width="3"/>`)+P(B(76,344,134,26,2),'#8b4a45','stroke-width="5"')+
      // drainpipe
      pipe('M222 -10V200Q222 214 218 226V760','#8a6d95',10)+L('M211 150h22M208 420h22M208 640h22',K,8)+
      // posters
      paper(112,404,3,86,92,'#7a3fb0',F('M8 84L26 40L4 18L44 28L60 6L58 34L82 44L56 56L64 84L40 66Z','#ff6b7d')+at(44,44,.95,P(bolt,YEL,'stroke-width="4"')))+
      paper(112,512,-4,100,126,'#fff1d6',txt('LOST',50,27,26,TOM)+F('M10 34H90V92H10Z','#9fdcd6')+at(46,66,.44,pigeon(0,0,1).replace(/^<g transform="[^"]*" >/,'<g>'))+txt('PIGEON',50,109,20)+L('M16 117h60',K,2.5))+
      paper(142,652,5,74,88,TEAL,F('M0 0h74v26q-36 10 -74 0Z','#2b8f98')+txt('SALE',37,58,27,'#fff1d6','stroke="#23172c" stroke-width="5" paint-order="stroke"')+L('M12 70h48',K,3))+
      F('M96 640l30 6l-4 20l-20 10l-10 -14ZM98 480l14 -3l-6 16Z','#ecd3b4')+L('M96 640l30 6l-4 20l-20 10l-10 -14Z')+
      F('M0 0H234L240 868H0Z','url(#vn0shade)',.55)+F('M206 0H234L240 868H214Z','#ffb06a',.16)+
      // bin
      shadow(166,872,74,14)+P('M112 756L122 866Q164 880 206 866L214 756Z','#6e7696','stroke-width="6"')+F('M176 758L178 872Q196 870 205 864L212 758Z','#ffa566')+L('M134 766L140 864M156 768L158 870M182 768V868','#474a6d',5)+
      F('M108 742Q130 700 160 726Q190 702 214 744Z','#4b3a68')+L('M108 742Q130 700 160 726Q190 702 214 744',K,5)+G('rotate(-7 164 744)',P('M100 754Q104 732 164 730Q224 732 228 754Q164 768 100 754Z','#8a92b2','stroke-width="6"')+L('M112 746Q130 738 158 737','#e6e4f0',4)+L('M150 730Q164 712 178 730',K,6))+
      // wires with somebody's shoes on them
      L('M268 172Q460 306 700 176L830 110',K,4)+L('M268 150Q450 268 700 160L830 120',K,3)+
      `<g class="v-sway">${at(478,241,.8,L('M0 0Q-14 22 -16 38M0 0Q16 26 22 52',CREAM,4)+[[-36,36,-12,TOM],[8,52,10,YEL]].map(([x,y,a,c])=>G(`translate(${x} ${y}) rotate(${a})`,P('M0 0L24 0L34 14L56 22Q64 28 61 38H-2Z',c)+P('M-3 34H62Q62 46 54 46H2Q-5 44 -3 34Z',CREAM)+L('M22 8l12 -5M28 15l12 -5',CREAM,4))).join(''))}</g>`+
      // lamp post
      glow('vn0lamp',608,262,170)+L('M660 868L770 1010',K,26,'opacity=".3"')+shadow(660,868,42,10)+
      P('M640 868L646 800H676L682 868Z','#3d3560','stroke-width="6"')+pipe('M661 800V262Q661 196 616 200','#5a4d86',12)+L('M655 780V280','#ffb870',4)+P(B(646,560,30,14,1),'#3d3560')+P(B(646,300,30,12,1),'#3d3560')+
      `<g class="v-sway">${P('M592 212Q608 196 624 212L642 238H574Z','#463b6b','stroke-width="6"')}<g class="v-blink">${P('M580 240H636L626 290H590Z','#fff2ae','stroke-width="5"')}</g>${L('M608 242V288',K,3)}${P('M586 288H630L622 302H594Z','#463b6b','stroke-width="5"')}</g>`+
      G('rotate(-3 640 356)',P(B(566,336,146,40,2),'#1f8a7d','stroke-width="6"')+L('M573 343H705M573 369H705','#d9f5e4',2.5)+txt('THREAD ST',639,366,25,CREAM))+
      // hydrant and its owner
      shadow(596,878,52,11)+L('M596 878L672 980',K,44,'opacity=".28"')+
      P('M560 870Q560 856 570 854L572 760Q572 734 596 732Q620 734 620 760L622 854Q632 856 632 870Z','#ef4d3c','stroke-width="6"')+F('M606 736Q618 742 618 760L620 868H604Z','#a92a4a')+L('M579 768V850','#ffb36b',7)+
      P('M572 782H556Q548 782 548 798Q548 814 556 814H572Z','#ffc541','stroke-width="5"')+P('M620 782H636Q644 782 644 798Q644 814 636 814H620Z','#c98a30','stroke-width="5"')+`<circle cx="596" cy="800" r="15" fill="#ffc541" stroke-width="5"/><circle cx="596" cy="800" r="5" fill="${K}"/>`+P('M562 756Q596 766 630 756V744Q596 754 562 744Z','#ff7458','stroke-width="5"')+P(B(586,718,20,16,1),'#ffc541','stroke-width="5"')+P('M554 872Q596 882 638 872V858Q596 868 554 858Z','#d53b3d','stroke-width="5"')+
      pigeon(592,674,.86));
  }

  // ---------- 1 flea market ----------
  function tent(x,y,w,h,a,b,n1,id,lean=0){ // a big striped canopy: peak, roof stripes, scalloped front
    const px=x+w/2+lean,step=w/n1;let s='',v='';
    for(let m=0;m<n1;m++){const l=x+m*step,r=l+step,c=m%2?b:a,pl=px-26+m*52/n1,pr=pl+52/n1;
      s+=F(`M${i(pl)} ${y}Q${i((l+pl)/2+(l<px?14:-14))} ${i(y+h*.62)} ${i(l)} ${y+h}H${i(r)}Q${i((r+pr)/2+(r<px?14:-14))} ${i(y+h*.62)} ${i(pr)} ${y}Z`,c);
      v+=P(`M${i(l)} ${y+h}V${y+h+34}Q${i(l+step/2)} ${y+h+62} ${i(r)} ${y+h+34}V${y+h}Z`,dk(c,.12),'stroke-width="4"')}
    return s+P(`M${px-26} ${y}Q${i((x+px)/2)} ${i(y+h*.62)} ${x} ${y+h}H${x+w}Q${i((x+w+px)/2)} ${i(y+h*.62)} ${px+26} ${y}Z`,`url(#${id})`,'stroke-width="6"')+v+F(`M${x} ${y+h}H${x+w}V${y+h+12}H${x}Z`,K,.28)+L(`M${x} ${y+h}H${x+w}`,K,6);
  }
  function flea(){
    const defs=lin('vn1sky',[[0,'#1c6f92'],[.22,'#3fa9b0'],[.42,'#a5dcb9'],[.58,'#ffe6a1'],[.7,'#ffc47a']])+rad('vn1bulb','#fff0a0',.95)+rad('vn1sun','#fff6c4',.9)+
      lin('vn1l',[[0,'#fff3b0',.25],[.5,'#2c1244',0],[1,'#2c1244',.45]],'x1="1" x2="0" y2=".3"')+lin('vn1r',[[0,'#fff3b0',.25],[.5,'#2c1244',0],[1,'#2c1244',.45]],'x2="1" y2=".3"')+
      lin('vn1ground',[[0,'#f6c37c'],[.4,'#d4945f'],[1,'#8a5263']])+lin('vn1in',[[0,'#3a2050'],[1,'#7a4163']]);
    const bulbs=(x1,y1,x2,y2,sag,c,o)=>{const f=t=>[x1+(x2-x1)*t,y1+(y2-y1)*t+4*sag*t*(1-t)];const my=(y1+y2)/2+2*sag;
      return `<g class="v-sway">${L(`M${x1} ${y1}Q${(x1+x2)/2} ${i(my)} ${x2} ${y2}`,K,5)}${each(c,m=>{const [x,y]=f((m+.5)/c);return glow('vn1bulb',x,y+22,42)+P(`M${i(x-6)} ${i(y)}h12v11h-12Z`,'#4a3560','stroke-width="3"')})}<g ${o?'class="v-blink"':''}>${each(c,m=>{const [x,y]=f((m+.5)/c);const X=i(x),Y=i(y+11);return P(`M${X-6} ${Y}Q${X-17} ${Y+14} ${X-9} ${Y+24}Q${X} ${Y+31} ${X+9} ${Y+24}Q${X+17} ${Y+14} ${X+6} ${Y}Z`,['#fff3a8','#ffd95e','#fff3a8'][m%3],'stroke-width="3.5"')+L(`M${X-7} ${Y+17}q-1 -7 3 -10`,'#fff',3)})}</g></g>`};
    const ball=(x,y,k,c,a)=>G(`translate(${x} ${y}) rotate(${a}) scale(${k})`,P('M0 50Q-46 24 -42 -14Q-36 -52 0 -52Q36 -52 42 -14Q46 24 0 50Z',c,'stroke-width="6"')+F('M8 46Q46 20 39 -14Q34 -42 14 -48Q30 -10 8 46Z',dk(c,.25))+F('M-28 -14Q-26 -36 -10 -41Q-20 -26 -21 -8Z','#fff',.75)+P('M-7 50H7L10 62H-10Z',c,'stroke-width="4"'));
    const record=(x,y,c,r=34)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#33254a"/><circle cx="${x}" cy="${y}" r="${n(r*.7)}" fill="none" stroke="#6b5590" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${n(r*.52)}" fill="none" stroke="#6b5590" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${n(r*.32)}" fill="${c}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="2" fill="${K}"/>`+L(`M${x-r*.55} ${y-r*.5}q${n(r*.2)} ${-n(r*.25)} ${n(r*.5)} ${-n(r*.25)}`,'#cbb8e6',3);
    // far wheel
    let wheel='',cabs='';for(let m=0;m<12;m++){const a=m*Math.PI/6,x=i(Math.cos(a)*92),y=i(Math.sin(a)*92);wheel+=`M0 0L${x} ${y}`;cabs+=`M${x-9} ${y}h18l-3 16h-12Z`}
    return wrap('venue','0 0 800 1200',defs,
      F('M0 0H800V900H0Z','url(#vn1sky)')+glow('vn1sun',400,600,380,300)+
      `<g class="v-drift">${cloud(430,330,.8,'#d8efcb','#fffbe0')}${cloud(120,150,.8,'#5fbcbc','#9adcc7')}</g><g class="v-drift">${cloud(480,150,.95,'#66bfbd','#a9e2cb')}</g>`+
      at(330,440,1.1,L('M0 0L-46 190M0 0L46 190','#6db3a4',9)+L(wheel,'#6db3a4',3)+L('M92 0A92 92 0 1 1 -92 0A92 92 0 1 1 92 0','#5aa39b',7)+L('M74 0A74 74 0 1 1 -74 0A74 74 0 1 1 74 0','#6db3a4',3)+F(cabs,'#e88f6d')+`<circle r="12" fill="#5aa39b" stroke="none"/>`)+
      // trees, then the far row of tents
      F('M160 760V620Q190 570 230 600Q250 540 300 580Q330 550 366 596Q400 580 430 606Q460 540 510 576Q548 530 590 584Q640 560 660 620V760Z','#6bab8d')+F('M160 780V670Q200 620 250 656Q290 616 340 660Q400 630 440 664Q490 620 540 652Q590 620 660 668V780Z','#4b9080')+
      [[262,'#f08a6b'],[356,'#ffd98a'],[446,'#7fc9bb'],[534,'#ef8f8f']].map(([x,c],m)=>at(x,650+m%2*8,1,P('M0 48L42 0L88 48Z',c,'stroke="#8b5a5e" stroke-width="3"')+F('M20 48L42 2L38 48ZM56 48L43 2L74 48Z','#fff1d6',.85)+F('M4 48H84V104H4Z','#8f6468')+P('M0 48q11 18 22 0q11 18 22 0q11 18 22 0q11 18 22 0Z',c,'stroke="#8b5a5e" stroke-width="3"'))).join('')+
      // shoppers a long way off
      each(13,m=>head(236+m*28,738+(m*17)%26,.36,['#a86a68','#8f6072','#b67d6a'][m%3],m))+
      F('M0 790Q400 768 800 790V1200H0Z','url(#vn1ground)')+F('M330 784Q400 776 470 784L620 1200H180Z','#ffe0a0',.45)+
      L('M120 850q40 -8 90 2M560 842q60 -8 100 4M300 880q30 -6 70 0M640 900q30 -4 50 2','#9a5f58',4,'opacity=".6"')+
      bulbs(-30,196,830,180,78,11,1)+
      // ---- left stall
      F('M40 470H252V812H40Z','url(#vn1in)')+
      P(B(70,560,166,12,2),'#a5643f')+at(98,560,.9,P('M-18 0L-14 -44H16L20 0Z','#3f9ca0')+P('M-8 -44V-60H10V-44','#57b9b4'))+at(150,560,1,P(B(-24,-44,50,44,2),'#e8574e')+`<circle cx="-9" cy="-20" r="9" fill="#ffe3a0" stroke-width="3"/><circle cx="12" cy="-20" r="9" fill="#ffe3a0" stroke-width="3"/>`+L('M-18 -44V-54H20V-44'))+at(206,560,.9,P('M-14 0Q-26 -26 0 -34Q26 -26 14 0Z','#ffc541')+P('M-5 -34V-46H5V-34','#ffc541'))+
      `<g class="v-sway">${at(118,592,.72,wear('t','#ef7b4e'))}${at(178,592,.72,wear('h','#5a66b8'))}</g>`+
      pipe('M62 440V850','#b87848',12)+pipe('M244 448V842','#e09a58',11)+
      L('M140 240V176',K,8)+`<g class="v-sway">${P('M140 178Q164 170 192 188Q164 200 140 212Z',YEL,'stroke-width="5"')}</g>`+tent(-60,236,330,210,'#ee4f44','#fff1d6',7,'vn1l',34)+
      // table and record crates
      shadow(170,888,120,14)+P('M58 742L250 736L264 764L46 772Z','#ffd08a','stroke-width="6"')+P('M46 772L264 764V790L46 798Z','#c67a4a','stroke-width="6"')+F('M62 797L250 790V880H62Z','#4a2850')+pipe('M70 798V884','#a5643f',12)+pipe('M244 790V876','#c67a4a',12)+
      each(6,m=>G(`rotate(${-10+m*4} ${120+m*14} 740)`,P(B(100+m*17,664+m%2*6,58,76,2),[TEAL,YEL,'#a35bc0','#ff7f6b','#3f7fc0',CREAM][m],'stroke-width="4"')+(m===5?record(216,706,TOM,20):'')))+
      crate(98,706,136,58)+record(206,846,YEL,32)+record(168,856,TEAL,27)+
      // ---- right stall
      F('M556 540H780V830H556Z','url(#vn1in)')+rack(576,566,.74,[['h','#ffc541'],['c','#c05a8a'],['h','#3f9ca0'],['t','#ef7b4e']],190,320)+
      pipe('M560 520V850','#e09a58',11)+pipe('M752 520V850','#b87848',12)+tent(532,382,330,146,YEL,'#fff6e0',7,'vn1r',-34)+
      // mirror, crates and a boombox
      shadow(640,890,110,14)+crate(566,812,96,72)+crate(664,802,104,84,'#a5643f')+
      at(616,788,1,P(B(-46,-30,92,52,3),'#3f9ca0','stroke-width="5"')+F('M22 -28H44V20H24Z','#1f6275')+L('M-30 -30V-46H30V-30',K,6)+[-24,24].map(x=>`<circle cx="${x}" cy="-3" r="16" fill="#33254a"/><circle cx="${x}" cy="-3" r="7" fill="${YEL}" stroke-width="3"/>`).join('')+P('M-6 -20h12v8h-12Z',CREAM,'stroke-width="2"')+L('M-5 6h10M-5 12h10',CREAM,3))+
      plant(716,744,.62,'#ef7b4e')+
      // balloons tied to the crate
      `<g class="v-drift">${L('M590 334Q572 460 562 552M648 288Q600 440 562 552M626 380Q592 470 562 552M686 352Q640 470 562 552M562 552q-14 14 -6 30M562 552q12 12 6 34',K,3)}${ball(650,236,.96,'#ff6f7d',4)}${ball(590,280,.92,TEAL,-9)}${ball(690,302,.88,'#a35bc0',12)}${ball(628,330,.9,YEL,-2)}</g>`+
      bulbs(-30,122,830,108,68,10,0));
  }

  // ---------- 2 pop-up shop ----------
  const floorPt=(vy,h)=>(X,z)=>[400+X/z,vy+h/z];
  function popup(){
    const f=floorPt(520,700),zb=3;let tiles='';
    const Z=[1,1.18,1.4,1.68,2.03,2.46,3];
    for(let a=0;a<6;a++)for(let b=-9;b<9;b++)if((a+b)%2){const w=132,q=[f(b*w,Z[a]),f(b*w+w,Z[a]),f(b*w+w,Z[a+1]),f(b*w,Z[a+1])];if(q[2][0]>-20&&q[3][0]<820)tiles+='M'+q.map(p=>p.map(i).join(' ')).join('L')+'Z'}
    const defs=lin('vn2wall',[[0,'#1d5a70'],[.5,'#2f8a8c'],[1,'#25697c']])+lin('vn2sideL',[[0,'#15394f'],[1,'#2a7583']],'x2="1"')+lin('vn2sideR',[[0,'#2a7583'],[1,'#15394f']],'x2="1"')+lin('vn2out',[[0,'#6a3a9c'],[.45,'#e4689a'],[.8,'#ffab68'],[1,'#ffd483']])+
      lin('vn2floor',[[0,'#ffd9a0'],[.4,'#f2b48c'],[1,'#a86a86']])+rad('vn2lamp','#ffe48a',.8)+rad('vn2pink','#ff5f9a',.7)+rad('vn2yel','#ffcf4a',.75)+lin('vn2dim',[[0,'#1a0d2b',.55],[1,'#1a0d2b',0]]);
    const neon=(d,c,w=9)=>L(d,K,w+9)+L(d,c,w+2)+L(d,'#fff7ea',w*.42);
    const shoe=(x,y,c)=>at(x,y,.62,P('M0 0L24 0L34 14L56 22Q64 28 61 38H-2Z',c)+P('M-3 34H62Q62 46 54 46H2Q-5 44 -3 34Z',CREAM)+L('M22 8l12 -5M28 15l12 -5',CREAM,4));
    return wrap('venue','0 0 800 1200',defs,
      F('M0 0H800V800H0Z','url(#vn2wall)')+
      each(9,m=>L(`M${196+m*52} 60V750`,'#22707c',3))+
      // the shop window onto the street
      P(B(212,206,376,506,3),'#f3b27a','stroke-width="7"')+F(B(232,226,336,466,0),'url(#vn2out)')+
      cloud(250,280,.7,'#e07aa8','#ffb396')+cloud(400,360,.62,'#ff9d86','#ffd29a')+skyline(232,540,692,220,120,40,'#c65f8e').replace(/L5\d\d 692Z/,'L568 692Z')+
      F('M232 692V520L286 512V486H332V692ZM470 692V500H520V530L568 526V692Z','#8d4a8c')+lights(244,540,80,130,22,30,'#ffd27a',.6,1.2)+`<g class="v-blink">${lights(480,520,80,150,22,32,'#ffe08a',.55,1.2)}</g>`+
      F('M232 664Q400 650 568 664V692H232Z','#74406f')+
      F('M250 226H330L240 560V300ZM356 226H384L260 692H236Z','#fff',.16)+
      L('M400 224V694M230 392H570',K,14)+L('M400 226V692M232 392H568','#f3b27a',7)+L('M223 217H577V701H223Z','#f3b27a',15)+L('M232 226H568V692H232Z',K,4)+L('M216 210H584','#ffe0a8',5)+
      P(B(196,706,408,22,3),'#ffc98d','stroke-width="6"')+
      // striped valance over the window
      each(8,m=>P(`M${204+m*49} 176H${253+m*49}V222Q${228+m*49} 250 ${204+m*49} 222Z`,m%2?CREAM:'#ff6f7d','stroke-width="5"'))+F('M204 176H596V190H204Z',K,.25)+
      // side walls, skirting and floor
      P('M-10 -10L176 70V752L-10 890Z','url(#vn2sideL)','stroke-width="5"')+P('M810 -10L624 70V752L810 890Z','url(#vn2sideR)','stroke-width="5"')+
      F('M-10 900L176 752H624L810 900V1210H-10Z','url(#vn2floor)')+F(tiles,'#74426f',.85)+F('M330 752H480L640 1200H160Z','#ffe6a6',.3)+
      P('M176 728H624V754H176Z','#ffb27c','stroke-width="4"')+P('M-10 858L176 727V754L-10 892Z','#c06f6d','stroke-width="4"')+P('M810 858L624 727V754L810 892Z','#c06f6d','stroke-width="4"')+
      // neon arrow pointing at the customer
      `<g class="v-blink">${glow('vn2yel',640,330,150,170)}</g>`+P('M672 196Q716 250 690 330Q676 372 640 392L650 420L566 400L606 332L616 358Q650 330 654 286Q654 240 628 214Z','#4a2467','stroke-width="7"')+
      `<g class="v-blink">${neon('M666 212Q700 256 678 322Q664 360 624 382L634 404L584 392L608 350L616 370Q664 336 666 284Q666 246 644 218Z',YEL,7)}</g>`+
      // neon word on the left
      `<g class="v-blink">${glow('vn2pink',148,304,130,110)}</g>`+G('translate(2 36) rotate(-6 150 270)',P(B(96,214,108,108,3),'#4a2467','stroke-width="6"')+`<g class="v-blink">${txt('POP',150,262,44,'#ff6fa5','stroke="#ff6fa5" stroke-width="3"')}${txt('POP',150,262,44,'#fff0f4')}${txt('UP!',150,308,44,TEAL,'stroke="#67dcd3" stroke-width="3"')}${txt('UP!',150,308,44,'#f2fffb')}</g>`+L('M112 214L92 -80M188 214L164 -80'))+
      // shoe shelf
      F('M92 442L206 424V432L92 452Z',K,.35)+P('M88 428L206 410V424L88 444Z','#ffb27c','stroke-width="5"')+shoe(100,398,TOM)+shoe(152,390,YEL)+
      // rails
      F('M84 800L240 782L250 800L90 850Z',K,.25)+rack(92,488,1.02,[['h',YEL],['t','#ff7f6b'],['c','#7a55c2'],['h','#58c7b6']],150,322)+
      rack(566,500,1,[['c','#ff7f9c'],['h','#4f7fd0'],['t',CREAM],['h','#ff9a4a']],150,316)+
      // plants
      plant(258,772,.72,'#ff7f6b')+plant(548,762,.6,YEL)+`<g class="v-sway">${vine(232,128,.8,CREAM)}</g><g class="v-sway">${vine(566,124,.72,'#ff7f6b')}</g>`+
      F('M0 0H800V210H0Z','url(#vn2dim)')+pend(322,118,130,.9,TOM,'vn2lamp')+pend(480,100,110,.9,YEL,'vn2lamp'));
  }

  // ---------- 3 flagship store ----------
  function flagship(){
    const f=floorPt(560,640);let slabs='';for(const z of [1.2,1.5,1.9,2.4,3])slabs+=`M-10 ${i(f(0,z)[1])}H810`;for(let b=-7;b<8;b++){const p=f(b*170-0,1),q=f(b*170,3.4);slabs+=`M${i(p[0])} ${i(p[1])}L${i(q[0])} ${i(q[1])}`}
    const defs=lin('vn3sky',[[0,'#241f5c'],[.4,'#4b3b98'],[.75,'#b45aa8'],[1,'#ff9f7a']])+lin('vn3wall',[[0,'#8a5f98'],[.2,'#e3ab98'],[.6,'#fbe0b8'],[1,'#e8b796']])+lin('vn3floor',[[0,'#fff0d6'],[.5,'#eccab8'],[1,'#a98aa8']])+
      lin('vn3beam',[[0,'#fff6c8',.75],[1,'#fff6c8',0]])+rad('vn3spot','#fff8d0',.9)+lin('vn3gold',[[0,'#ffe08a'],[.5,'#f0a93e'],[1,'#b8692f']])+lin('vn3glass',[[0,'#bff0ee',.4],[1,'#6fb6d8',.22]])+lin('vn3dim',[[0,'#2a1440',.8],[1,'#2a1440',0]]);
    const dummy=(x,y,k,t,c,leg)=>at(x,y,k,shadow(0,356,60,12,.3)+pipe('M0 190V346','#d79a45',7)+P('M-46 350Q0 336 46 350Q0 366 -46 350Z','url(#vn3gold)')+
      P(`M-34 176L-30 322L-6 322L0 214L8 322L32 322L36 176Z`,leg)+F('M12 180H34L30 320H12L4 214Z',dk(leg))+P('M-12 6L-10 -22H12L13 6Z','#f3d8bd')+P('M-26 -52Q-26 -90 1 -90Q28 -90 27 -52Q24 -16 0 -14Q-22 -18 -26 -52Z','#fbe6cf')+F('M8 -88Q28 -84 26 -52Q22 -20 4 -15Q20 -50 8 -88Z','#dba98f')+G('scale(1.14 1.18)',wear(t,c,0)));
    const banner=(x,y,h,c,s)=>`<g class="v-sway">${L(`M${x-46} ${y}H${x+46}`,K,9)}${P(`M${x-38} ${y+2}H${x+38}L${x+36} ${y+h}L${x} ${y+h-26}L${x-37} ${y+h}Z`,c,'stroke-width="5"')}${F(`M${x+14} ${y+4}H${x+36}L${x+34} ${y+h-4}L${x+16} ${y+h-18}Z`,dk(c,.25))}${at(x-2,y+h*.42,.85,s)}</g>`;
    // escalator, bottom left of it at 560,790 and climbing to the right
    const sx=566,sy=776,stp=each(9,m=>P(`M${sx+m*30} ${sy-m*34}h${34}v84h-34Z`,'#7d76a8','stroke-width="3"')+F(`M${sx+m*30} ${sy-m*34}h34v8h-34Z`,'#ffd98a')+L(`M${sx+6+m*30} ${sy+14-m*34}v30M${sx+16+m*30} ${sy+14-m*34}v30M${sx+26+m*30} ${sy+14-m*34}v30`,'#3d3663',3));
    const cone=(x,y,x2,y2,w)=>`<path d="M${x-8} ${y}L${x2-w} ${y2}Q${x2} ${y2+w*.3} ${x2+w} ${y2}L${x+8} ${y}Z" fill="url(#vn3beam)" stroke="none" opacity=".55"/>`;
    const can=(x,y,a)=>G(`translate(${x} ${y}) rotate(${a})`,L('M0 -26V-4',K,6)+P('M-13 -8H13L17 28H-17Z','#4a3f6b','stroke-width="5"')+P('M-17 26H17V36H-17Z','#fff3b0'));
    return wrap('venue','0 0 800 1200',defs,
      F('M0 0H800V800H0Z','url(#vn3wall)')+
      // glass front, two floors tall
      P(B(222,96,356,640,2),'url(#vn3sky)','stroke-width="7"')+cloud(250,250,.8,'#7d53aa','#c46fb4')+cloud(420,330,.6,'#a65cae','#e88aa8')+
      each(9,m=>F(star(4).replace('M','M'),'#fff3c0').replace('<path',`<path transform="translate(${242+m*71%320} ${120+m*47%150})"`))+
      F('M226 734V520H270V470H312V560H356V500H376L388 440L400 500H420V734ZM430 734V540H476V452H524V510H574V734Z','#6b4597')+F('M226 734V610H290V580H346V640H404V734ZM452 734V620H500V590H560V640H574V734Z','#4a3180')+
      lights(276,480,34,240,14,22,'#ffcf7a',.5)+lights(482,464,40,250,14,22,'#ffcf7a',.5)+`<g class="v-blink">${lights(232,620,110,100,20,24,'#ffe79a',.5,1.2)}${lights(506,600,50,120,18,24,'#ffe79a',.5,1.2)}</g>`+
      F('M260 100H340L228 500V260ZM372 100H396L236 640V560ZM576 330V470L470 734H430Z','#fff',.13)+
      L('M311 98V734M489 98V734M224 250H576M224 420H576',K,13)+L('M311 98V734M489 98V734M224 250H576M224 420H576','url(#vn3gold)'.replace('url(#vn3gold)','#eaa84a'),6)+L('M222 96V736M578 96V736',K,18)+L('M222 96V736M578 96V736','#f0b355',10)+L('M219 100V734M575 100V734','#fff0b8',3)+
      P(B(206,82,388,24,2),'url(#vn3gold)','stroke-width="6"')+
      // glass doors
      P('M330 560H470V736H330Z','url(#vn3glass)','stroke-width="6"')+L('M400 562V734',K,5)+L('M388 630v40M412 630v40','#ffd36b',6)+
      // marble columns
      [[168,46],[586,46]].map(([x,w])=>P(B(x,-20,w,772,2),'#fff3e0','stroke-width="6"')+F(`M${x+w*.6} -10H${x+w-3}V750H${x+w*.62}Z`,'#d9a9a4',.75)+L(`M${x+6} 210q16 30 6 70t14 90M${x+30} 460q-18 30 -4 60t-16 80`,'#d1a6a6',3)+P(B(x-8,732,w+16,26,2),'url(#vn3gold)','stroke-width="5"')+P(B(x-8,150,w+16,20,2),'url(#vn3gold)','stroke-width="5"')).join('')+
      // marble floor with reflections
      F('M0 756H800V1200H0Z','url(#vn3floor)')+F('M300 758H500L560 1200H240Z','#8a62b8',.2)+F('M318 758H392L360 1100H280ZM410 758H482L520 1100H440Z','#fff',.35)+L(slabs,'#c79aa0',3,'opacity=".7"')+L('M120 820q40 14 60 44t70 30M560 870q50 -10 70 20t60 20M300 920q40 6 60 30','#c08f9c',3,'opacity=".6"')+L('M0 756H800',K,5)+
      // left wall: lit niches, mannequins, a rail
      P(B(84,392,82,300,2),'#a65a72','stroke-width="5"')+F('M88 396H162V430H88Z','#fff1b0',.7)+
      cone(130,176,150,850,96)+
      shadow(166,878,110,16,.3)+P('M70 838Q160 814 252 838V862Q160 890 70 862Z','url(#vn3gold)','stroke-width="6"')+P('M70 838Q160 814 252 838Q160 862 70 838Z','#fff6e4','stroke-width="5"')+
      dummy(214,540,.76,'t','#4f7fd0','#3d3560')+dummy(142,526,.9,'c','#f0574a','#4a3f6b')+
      banner(126,196,170,'#7a3fb0',P(star(24),YEL,'stroke-width="4"'))+
      // escalator on the right
      P(B(640,392,66,176,2),'#a65a72','stroke-width="5"')+F('M643 395H702V440H643Z','#fff1b0',.75)+at(673,430,.5,wear('h','#3f9ca0'))+P(B(636,518,74,12,1),'#ffd98a')+
      P('M556 860L820 566V900H556Z','#5a4d86','stroke-width="6"')+stp+at(612,694,.64,P('M-26 0L-30 -70Q-32 -104 0 -106Q30 -104 30 -70L26 0Z',YEL,'stroke-width="6"')+F('M10 -104Q28 -100 28 -70L24 -2H6Z','#d58a35')+P('M-20 0H20L16 74H4L0 24L-6 74H-20Z','#3d3560','stroke-width="6"')+P('M-26 -124Q-28 -160 2 -162Q30 -160 28 -126Q22 -104 0 -104Q-22 -106 -26 -124Z','#c98663','stroke-width="6"')+P('M-30 -132Q-36 -172 4 -174Q40 -170 30 -122L20 -118Q24 -146 6 -148Q-18 -150 -30 -132Z','#3a2140','stroke-width="6"')+P('M-58 -14H-22V34H-58Z',TOM,'stroke-width="5"')+L('M-50 -14Q-40 -40 -30 -14M-22 -70L-38 -24',K,5))+P('M560 838L830 536V640L600 888H560Z','url(#vn3gold)','stroke-width="6"')+F('M572 862L820 588V612L590 880Z','#fff0b8',.5)+
      P('M556 838V754Q556 728 580 712L830 432V536L574 822Z','url(#vn3glass)','stroke-width="4"')+F('M600 700L650 646V712L600 768ZM670 624L690 602V668L670 690Z','#fff',.35)+pipe('M556 842V756Q556 728 578 708L830 426','#e8574e',12)+
      banner(676,196,180,TOM,P(bolt,YEL,'stroke-width="4"'))+
      cone(300,150,300,760,80)+cone(500,150,500,760,80)+glow('vn3spot',300,790,110,26)+glow('vn3spot',500,790,110,26)+
      F('M0 0H800V190H0Z','url(#vn3dim)')+L('M-20 132H820',K,16)+L('M-20 130H820','#6b5a92',7)+can(150,162,8)+can(300,162,0)+can(500,162,0)+can(650,162,-8)+
      plant(262,776,.6,'#fff1d6')+plant(540,776,.56,'#fff1d6'));
  }

  // ---------- 4 runway arena ----------
  function arena(){
    const defs=lin('vn4bg',[[0,'#140b2e'],[.4,'#35186a'],[.62,'#8a2f92'],[.7,'#d2508f']])+lin('vn4beamY',[[0,'#fff3b8',.8],[1,'#fff3b8',0]])+lin('vn4beamT',[[0,'#7ff0ea',.7],[1,'#7ff0ea',0]])+lin('vn4beamP',[[0,'#ff7fc0',.7],[1,'#ff7fc0',0]])+
      lin('vn4door',[[0,'#fff0cc'],[.55,'#ffcf9c'],[1,'#f58fa0']])+lin('vn4run',[[0,'#ffe9c0'],[.3,'#c78fd0'],[1,'#5a3aa0']])+lin('vn4scr',[[0,'#ff5f8f'],[.5,'#ff9a4a'],[1,'#ffd35e']])+lin('vn4scr2',[[0,'#3fd0c9'],[1,'#3f5fd0']])+rad('vn4halo','#ffe6b0',.95)+rad('vn4flash','#ffffff',1)+lin('vn4dark',[[0,'#120a28',0],[1,'#120a28',.75]]);
    const beam=(x,y,x2,y2,w,c)=>`<path d="M${x-7} ${y}L${x2-w} ${y2}L${x2+w} ${y2}L${x+7} ${y}Z" fill="url(#vn4beam${c})" stroke="none" opacity=".6"/>`;
    const can=(x,y,a,c)=>G(`translate(${x} ${y}) rotate(${a})`,P('M-16 -20H16V6H-16Z','#4b3f78','stroke-width="4"')+P('M-14 4H14L20 34H-20Z','#2f2656','stroke-width="4"')+P('M-20 32Q0 42 20 32Q14 46 0 46Q-14 46 -20 32Z',c,'stroke-width="3"'));
    const flash=(x,y,k)=>at(x,y,k,glow('vn4flash',0,0,46)+F('M0 -40Q4 -5 34 0Q4 5 0 40Q-4 5 -34 0Q-4 -5 0 -40Z','#fff'));
    const screen=(x,y,w,h,sk,g,s)=>G(`translate(${x} ${y}) skewY(${sk})`,F(B(-16,-14,w+32,h+30,0),g==='vn4scr'?'#ff7f7f':'#58d8e8',.22)+P(B(-9,-9,w+18,h+18,1),'#231645','stroke-width="7"')+F(`M0 0H${w}V${h}H0Z`,`url(#${g})`)+s+L(each(i(h/9),m=>`M2 ${m*9+5}H${w-2}`),'#fff',1.5,'opacity=".18"')+L(`M0 0H${w}V${h}H0Z`,K,4)+L(`M-5 -5H${w+5}`,'#b79aff',4));
    const phone=(x,y,a,c)=>G(`translate(${x} ${y}) rotate(${a})`,L('M0 70Q-4 40 2 16',c,20)+P('M-15 -30H15V18H-15Z','#1f1638','stroke-width="4"')+F('M-10 -25H10V13H-10Z',TEAL)+F('M-5 12L0 -14L5 12Z','#fff',.9));
    const row=(y,k,c,s,gap,hole,rim)=>{let o='';for(let x=60;x<760;x+=gap){if(Math.abs(x-400)<hole)continue;const X=i(x+J(9)),Y=i(y+J(9)+Math.abs(x-400)*s),v=i(R()*8),m=v%4;o+=head(X,Y,k,c,v);if(rim)o+=G(`translate(${X} ${Y}) scale(${x<400?k:-k} ${k})`,L(m===3?'M-6 -58Q18 -58 16 -40M24 -26Q28 -14 27 -2M40 46Q52 54 56 72':'M2 -44Q28 -40 29 -12M40 46Q52 54 56 72',rim,3.5))}return o};
    const truss=(y,h)=>L(`M-10 ${y}H810M-10 ${y+h}H810`,K,13)+L(`M-10 ${y}H810M-10 ${y+h}H810`,'#7a6bb0',6)+L(each(21,m=>`M${m*40} ${y+(m%2?h:0)}L${m*40+40} ${y+(m%2?0:h)}`),K,8)+L(each(21,m=>`M${m*40} ${y+(m%2?h:0)}L${m*40+40} ${y+(m%2?0:h)}`),'#5d4f94',3.5);
    return wrap('venue','0 0 800 1200',defs,
      F('M0 0H800V1200H0Z','url(#vn4bg)')+
      // stands curving round the back, full of tiny people
      F('M0 470Q400 560 800 470V800H0Z','#4a2380')+each(4,m=>F(each(30,q=>{const x=q*27+(m%2)*13,y=i(500+m*42+90*(1-Math.pow((x-400)/400,2)));return `M${x-9} ${y+26}q0 -13 6 -14a7 8 0 1 1 7 0q6 1 6 14Z`}),['#7a3f9c','#6a3490','#8c48a0','#6d3591'][m]))+
      each(3,m=>L(`M0 ${508+m*42}Q400 ${688+m*42} 800 ${508+m*42}`,'#331765',5))+
      `<g class="v-blink">${each(11,m=>F(star(9,.25),'#fff').replace('<path',`<path transform="translate(${112+m*137%580} ${540+m*53%110})"`))}</g>`+
      // the arch the models walk out of
      glow('vn4halo',400,600,330,310)+P('M262 790V470Q262 340 400 336Q538 340 538 470V790Z','#5a2a92','stroke-width="7"')+P('M288 790V476Q290 364 400 362Q510 364 512 476V790Z','#ffb98c','stroke-width="5"')+F('M312 790V482Q316 390 400 388Q484 390 488 482V790Z','url(#vn4door)')+
      `<g class="v-blink">${each(15,m=>{const a=Math.PI*(1-m/14);return m>2&&m<12?`<circle cx="${i(400+Math.cos(a)*125)}" cy="${i(470-Math.sin(a)*121)}" r="7" fill="#fff3a8" stroke-width="3"/>`:''})}${each(12,m=>`<circle cx="${m%2?275:525}" cy="${500+(m>>1)*48}" r="7" fill="#fff3a8" stroke-width="3"/>`)}</g>`+
      // screens
      screen(92,250,150,250,7,'vn4scr',`<g class="v-blink">${at(75,112,2.1,P(bolt,'#fff1d6','stroke-width="3"'))}</g>`+F('M0 196H150V250H0Z','#5a1f6b')+txt('LIVE',75,234,36,YEL))+
      screen(558,268,150,250,-7,'vn4scr2',at(75,32,1.02,wear('h',YEL))+`<g class="v-blink">${at(28,52,1,P(star(17),'#fff1d6','stroke-width="3"'))}${at(126,172,1,P(star(14),'#fff1d6','stroke-width="3"'))}</g>`+F('M0 206H150V250H0Z','#2a2470')+txt('DROP',75,240,32,'#ff8fb0'))+
      // beams
      `<g class="v-sway">${beam(176,176,330,790,90,'Y')}${beam(300,176,170,760,70,'P')}</g><g class="v-sway">${beam(624,176,470,790,90,'Y')}${beam(500,176,640,760,70,'T')}</g>`+
      // runway
      F('M0 780H800V1200H0Z','#2b1552')+P('M318 786H482L720 1210H80Z','url(#vn4run)','stroke-width="7"')+F('M372 788H428L500 1200H300Z','#fff',.25)+L('M306 822H494M286 868H514M258 926H542','#7a4fb0',3,'opacity=".6"')+
      L('M314 790L70 1210M486 790L730 1210',K,18)+`<g class="v-blink">${L('M314 790L70 1210','#ff7fb8',9)}${L('M486 790L730 1210',TEAL,9)}</g>`+L('M314 790L70 1210M486 790L730 1210','#fff',3)+
      // crowd, back to front, each row darker
      row(752,.56,'#6b2f86',.02,38,120)+row(806,.8,'#4a2270',.0,52,150,'#c860b0')+
      phone(222,760,-8,'#351a58')+phone(590,752,9,'#351a58')+
      row(872,1.08,'#2c1550',-.02,68,190,'#ff9fc0')+phone(128,800,6,'#1f1040')+phone(676,796,-6,'#1f1040')+
      row(968,1.4,'#1a0d34',-.04,92,230)+
      `<g class="v-blink">${flash(152,700,.95)}${flash(640,664,.75)}</g><g class="v-blink">${flash(214,640,.6)}${flash(688,724,1)}${flash(566,716,.5)}</g>`+
      // rig
      F('M0 0H800V200H0Z','#0e0722',.45)+truss(118,40)+can(176,176,-12,'#fff3a8')+can(300,176,10,'#ff9fd0')+can(400,176,0,'#fff3a8')+can(500,176,-10,'#a8fff4')+can(624,176,12,'#fff3a8')+
      F('M0 860H800V1200H0Z','url(#vn4dark)'));
  }

  // ---------- counters ----------
  // A pile of folded clothes. x,y is the middle of its foot.
  const pile=(x,y,k,c,m)=>at(x,y,k,shadow(6,1,72,9,.4)+each(m,q=>{const a=[c,lt(c,.45),dk(c,.2),lt(c,.2)][q%4],o=i(J(4)),b=-q*19,t=b-19,w=62+i(J(2));
    return P(`M${-w+7+o} ${b}Q${-w+o} ${b-1} ${-w+o} ${b-9}Q${-w+o} ${t} ${-w+8+o} ${t}Q${o} ${t+3} ${w+o} ${t-1}L${w-3+o} ${b-10}L${w+1+o} ${b-1}Q${o} ${b+3} ${-w+7+o} ${b}Z`,a)+F(`M${22+o} ${t+2}L${w-2+o} ${t+1}L${w-5+o} ${b-10}L${w-1+o} ${b-2}L${10+o} ${b}Z`,dk(a,.24))+L(`M${w-4+o} ${b-10}Q${o+10} ${b-7} ${-w+14+o} ${b-9}`,dk(a,.55),2.5)+L(`M${-w+12+o} ${t+5}Q${-26+o} ${t+7} ${-4+o} ${t+7}`,lt(a,.65),3)})+
    at(i(J(3)),-m*19,1,P('M-62 0Q-65 -7 -60 -12L-48 -29Q-46 -33 -40 -33H41Q46 -33 49 -28L61 -11Q65 -5 61 0Q0 4 -62 0Z',c)+F('M20 -32H40Q46 -32 48 -27L60 -11Q63 -5 60 -1L8 1Q28 -16 20 -32Z',dk(c,.2))+L('M-61 -9Q0 -5 61 -9M-34 -31L-44 -11M34 -31L44 -11',dk(c,.5),2.5)+
      P('M-19 -34Q-17 -17 0 -17Q17 -17 19 -34Q0 -29 -19 -34Z',dk(c,.55),'stroke-width="3.5"')+L('M-24 -32Q-20 -12 0 -12Q20 -12 24 -32',lt(c,.5),3)));
  const widthOf=t=>[...t].reduce((s,c)=>s+(/[MWmw@%]/.test(c)?.82:/[ilIj.,'!|: ]/.test(c)?.3:/[A-Z0-9]/.test(c)?.6:.53),0);
  function brandText(brand,x,y,max,big,fill,x2=''){
    const t=[...String(brand||'My brand')].slice(0,24).join(''),em=widthOf(t),s=Math.min(big,max/em*1.06),long=em*s>max*.97;
    return `<g class="sign">${txt(t.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),x,n(y+s*.35),n(s),fill,(long?`textLength="${max}" lengthAdjust="spacingAndGlyphs" `:'')+x2)}</g>`;
  }
  const edge='paint-order="stroke" stroke-linejoin="round" ';
  const tag=(x,y,a,c,s)=>G(`translate(${x} ${y}) rotate(${a})`,P('M-26 -14L-14 -26H28V26H-14L-26 14Z',c)+`<circle cx="-14" cy="0" r="4" fill="${K}"/>`+s);
  const tables=[
    (b,c)=>{ // upturned crates, a plank and some cardboard
      const slat=(x,w)=>P(B(x,122,w,190,2),'#4b2846','stroke-width="6"')+each(4,m=>P(B(x-3,128+m*45,w+6,34,2),['#d58c4e','#c47a45','#cf8449','#b56d44'][m],'stroke-width="5"')+L(`M${x+30} ${142+m*45}q${i(w*.3)} ${i(J(9))} ${i(w*.55)} 2M${x+46} ${152+m*45}q${i(w*.15)} ${i(J(6))} ${i(w*.3)} 0`,'#8a4c40',2.5)+F(`M${x+12} ${143+m*45}h5v5h-5ZM${x+w-18} ${143+m*45}h5v5h-5Z`,K))+P(B(x,122,20,190,2),'#e39d5c','stroke-width="5"')+P(B(x+w-20,122,20,190,2),'#a8623f','stroke-width="5"');
      return [lin('vns0top',[[0,'#ffd796'],[1,'#e09a58']])+lin('vns0card',[[0,'#e8b980'],[1,'#c98f5c']]),
      slat(-20,268)+slat(256,290)+slat(554,270)+F('M-10 118H810V150H-10Z',K,.35)+
      P('M-10 78L120 74L400 78L690 73L810 77V104H-10Z','url(#vns0top)','stroke-width="6"')+P('M-10 102Q200 98 420 103T810 100V126Q600 130 400 126T-10 128Z','#c67a48','stroke-width="6"')+L('M-10 106Q200 102 420 107T810 104','#ffe0a4',4)+L('M60 88q70 -6 150 0M330 92q60 5 130 0M600 88q60 -5 120 1M250 76l6 26M556 76l-6 26','#a9633f',3)+
      shadow(400,88,130,9,.3)+
      // the sign
      F('M206 158L612 150L606 284L212 288Z',K,.4)+G('rotate(-1.6 400 214)',P('M198 146L320 142L470 147L602 142L606 210L601 276L460 272L330 279L200 274L203 210Z','url(#vns0card)','stroke-width="6"')+L('M206 162H596M206 176H596M206 190H596M206 204H596M206 218H596M206 232H596M206 246H596M206 260H596','#b87d50',2,'opacity=".45"')+F('M604 212L601 276L562 274Z','#8f5b43')+L('M562 274L604 212',K,4)+
        brandText(b,400,206,344,74,TOM,edge+`stroke="${CREAM}" stroke-width="9"`)+L('M262 256Q400 246 540 255Q460 258 420 264',K,5)+
        G('rotate(-32 204 148)',F(B(176,138,60,20,2),'#fff1d6',.85))+G('rotate(30 598 146)',F(B(566,136,60,20,2),'#fff1d6',.85)))+
      pile(180,97,.9,c,3)+pile(632,97,.9,c,2)+
      at(520,88,.86,P('M-20 -46H20V-4Q0 6 -20 -4Z','#bfe9e6','stroke-width="5"')+F('M-16 -20H16V-5Q0 2 -16 -5Z',YEL)+P('M-23 -58H23V-44H-23Z','#7a55c2','stroke-width="4"')+L('M-12 -38V-14','#fff',4))]},
    (b,c)=>{ // market table with a cloth and a wooden board
      let ch='';for(let x=0;x<21;x++)for(let y=0;y<4;y++)if((x+y)%2)ch+=`M${x*40-20} ${122+y*46}h40v46h-40Z`;
      return [lin('vns1cloth',[[0,'#1b1233',.45],[.18,'#1b1233',0],[1,'#1b1233',.4]])+lin('vns1top',[[0,'#fff6e2'],[1,'#f0cfae']])+lin('vns1wood',[[0,'#d98f50'],[1,'#a9613f']]),
      F('M-10 116H810V310H-10Z','#fff1d6')+F(ch,'#35a7a5')+[90,236,566,712].map(x=>F(`M${x} 122Q${x+22} 210 ${x-8} 310H${x+34}Q${x+44} 200 ${x+14} 122Z`,K,.16)).join('')+F('M-10 116H810V310H-10Z','url(#vns1cloth)')+
      P('M-10 76H810V104H-10Z','url(#vns1top)','stroke-width="6"')+F(each(11,m=>`M${m*80-20} 79h40l-4 23h-40Z`),'#5cc2ba',.8)+
      each(10,m=>P(`M${m*84-24} 104h84l-7 12q-35 40 -70 0Z`,m%2?YEL:TOM,'stroke-width="5"'))+L('M-10 105H810',K,7)+shadow(400,86,130,9,.3)+
      L('M260 108L276 158M540 108L524 158',K,6)+F(B(212,166,390,124,2),K,.35)+P(B(204,154,392,124,3),'url(#vns1wood)','stroke-width="7"')+L('M214 194Q400 188 588 195M214 236Q400 242 588 235M250 172q40 6 90 0M440 260q50 -6 96 0','#8a4c40',3)+L('M212 162H588','#ffd796',4)+
      brandText(b,400,214,340,70,CREAM,edge+`stroke="${K}" stroke-width="12"`)+[[222,172],[578,172],[222,260],[578,260]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="${YEL}" stroke-width="3"/>`).join('')+
      pile(178,98,.92,c,2)+pile(634,98,.92,c,3)+
      at(272,90,.8,P(B(-32,-38,64,40,2),'#6e7696','stroke-width="5"')+F('M10 -36H30V0H12Z','#474a6d')+L('M-14 -38Q0 -58 14 -38',K,6)+P('M-7 -24H7V-10H-7Z',YEL,'stroke-width="3"'))]},
    (b,c)=>[lin('vns2front',[[0,'#ff8a7a'],[1,'#d94f6b']])+lin('vns2top',[[0,'#fff6e2'],[1,'#f6cfa6']])+rad('vns2neon','#ffe07a',.7), // painted pop-up counter with a light box
      F('M-10 112H810V310H-10Z','url(#vns2front)')+each(21,m=>F(`M${m*40-8} 114h14v190h-14Z`,'#c23f63',.5)+L(`M${m*40-10} 118V300`,'#ffb09a',2.5))+F('M-10 112H810V134H-10Z',K,.35)+
      P('M-10 72H810V100H-10Z','url(#vns2top)','stroke-width="6"')+P('M-10 98H810V118H-10Z','#2f8a8c','stroke-width="6"')+L('M-10 103H810','#a8f0e4',4)+L('M60 86H190M330 84H420M560 87H720','#e0a988',3)+shadow(400,84,130,9,.25)+
      glow('vns2neon',400,212,290,120)+P('M206 148H594Q616 148 616 170V256Q616 278 594 278H206Q184 278 184 256V170Q184 148 206 148Z','#3a1f57','stroke-width="7"')+F('M212 160H588Q604 160 604 174V252Q604 266 588 266H212Q196 266 196 252V174Q196 160 212 160Z','#fff3cc')+F('M212 160H588Q604 160 604 174V190H196V174Q196 160 212 160Z','#fff',.7)+
      brandText(b,400,214,360,74,'#e8416a',edge+`stroke="${K}" stroke-width="7"`)+`<g class="v-blink">${each(26,m=>{const x=m<13?210+m*31.6:210+(m-13)*31.6,y=m<13?154:272;return `<circle cx="${i(x)}" cy="${y}" r="5" fill="${m%2?'#fff':YEL}" stroke-width="2.5"/>`})}</g>`+
      pile(176,95,.9,c,3)+pile(636,95,.78,c,4)+
      at(534,86,.86,P('M-26 -58H26L30 0H-30Z',CREAM,'stroke-width="5"')+F('M8 -56H24L28 -2H10Z','#e0b48e')+L('M-13 -56Q-12 -84 0 -84Q12 -84 13 -56',K,6)+at(0,-26,.55,P(bolt,TOM)))+
      at(268,86,.84,P('M-28 -4L-20 -42H22L30 -4Z','#4a3f6b','stroke-width="5"')+F('M-14 -37H17L20 -22H-17Z',TEAL)+F('M-14 -16h7v5h-7ZM-2 -16h7v5h-7ZM10 -16h7v5h-7Z',CREAM))],
    (b,c)=>[lin('vns3front',[[0,'#fff6e8'],[1,'#dcb8b4']])+lin('vns3gold',[[0,'#ffe9a0'],[.5,'#f0a93e'],[1,'#b8692f']])+lin('vns3top',[[0,'#ffffff'],[1,'#f1d9cc']]), // marble and gold
      F('M-10 108H810V310H-10Z','url(#vns3front)')+L('M20 140q50 30 40 70t60 90M96 128q20 40 60 50M690 130q-30 50 10 90t0 90M770 150q-50 20 -60 60M610 290q40 -20 60 -60','#c99aa2',3.5)+L('M34 150q40 20 40 60M704 140q-20 40 8 70','#e8cdc8',7)+F('M-10 108H810V128H-10Z',K,.28)+
      P('M-10 70H810V96H-10Z','url(#vns3top)','stroke-width="6"')+P('M-10 94H810V114H-10Z','url(#vns3gold)','stroke-width="6"')+L('M-10 99H810','#fffbe0',4)+L('M70 82q60 -8 120 2t90 -4M480 84q60 -8 130 -2','#d9b3b4',3)+shadow(400,82,130,9,.22)+
      P('M186 140H614L632 158V262L614 280H186L168 262V158Z','url(#vns3gold)','stroke-width="7"')+P('M194 152H606L620 166V254L606 268H194L180 254V166Z','#3a1f57','stroke-width="4"')+F('M194 152H330L230 268H194L180 254V166Z','#fff',.08)+
      brandText(b,400,210,370,72,'#ffd36b',edge+`stroke="#7a3f2f" stroke-width="5"`)+
      pile(176,91,.76,c,4)+pile(638,91,.76,c,4)+
      at(538,84,.9,P('M-34 -34H34V0H-34Z','#7a3fb0','stroke-width="5"')+F('M14 -32H32V-2H14Z','#4e2580')+P('M-38 -46H38V-32H-38Z','#9a5fd0','stroke-width="5"')+L('M0 -46V0',YEL,9)+P('M0 -46Q-28 -70 -26 -50ZM0 -46Q28 -70 26 -50Z',YEL,'stroke-width="4"'))+
      at(266,84,.86,P('M-30 0Q-30 -26 0 -28Q30 -26 30 0Z','url(#vns3gold)','stroke-width="5"')+L('M0 -28V-36',K,6)+L('M-18 -8Q-16 -18 -6 -20','#fffbe0',4)+P('M-36 -2H36V6H-36Z','#4a3f6b','stroke-width="4"'))],
    (b,c)=>[lin('vns4glass',[[0,'#8af3ee',.75],[.5,'#5a6fe0',.55],[1,'#7a2fb0',.85]])+lin('vns4in',[[0,'#3b2a86'],[1,'#1f1048']])+lin('vns4top',[[0,'#eafffb'],[1,'#8fd8ee']])+rad('vns4lit','#a8fff4',.75), // glass, lit from inside
      F('M-10 104H810V310H-10Z','url(#vns4in)')+glow('vns4lit',400,130,430,90)+
      [24,140,660,776].map((x,m)=>pile(x,268,.56,m%2?c:lt(c,.3),3)).join('')+P('M-10 270H810V310H-10Z','#3a1f6b','stroke-width="5"')+`<g class="v-blink">${L('M-10 274H810','#ff7fb8',7)}</g>`+L('M-10 274H810','#fff',2)+
      F('M-10 104H810V270H-10Z','url(#vns4glass)',.45)+F('M20 108H96L30 268H-10V180ZM112 108H130L64 268H46ZM650 108H730L664 268H584ZM746 108H760L694 268H680Z','#fff',.2)+
      P('M-10 66H810V90H-10Z','url(#vns4top)','stroke-width="6"')+P('M-10 88H810V106H-10Z','#5a4fc0','stroke-width="6"')+`<g class="v-blink">${L('M-10 97H810',TEAL,8)}</g>`+L('M-10 96H810','#fff',2.5)+L('M40 76H230M340 74H380M470 78H760','#fff',4)+shadow(400,78,130,9,.3)+
      P('M196 132H604L626 194L604 256H196L174 194Z','#170b34','stroke-width="7"')+`<g class="v-blink">${L('M200 138H600L620 194L600 250H200L180 194Z','#ff7fb8',6)}</g>`+L('M200 138H600L620 194L600 250H200L180 194Z','#ffe3f0',2)+
      brandText(b,400,194,366,72,'#fff',edge+`stroke="#ff4f9a" stroke-width="9"`)+
      pile(176,87,.73,c,4)+pile(638,87,.73,c,4)+
      at(268,80,.86,P('M-10 0L-6 -30H6L10 0Z',YEL,'stroke-width="4"')+at(0,-46,1,P(star(26),YEL,'stroke-width="5"')+F('M3 -20L8 -6L22 -4L10 6L14 20L2 12Z','#d9803a',.7))+P('M-22 -4H22V6H-22Z','#4a2467','stroke-width="4"'))+
      at(534,80,.86,P('M-30 -50H30V0H-30Z','#2f2656','stroke-width="5"')+F('M-22 -42H22V-10H-22Z',TEAL)+L('M-12 -20L-2 -32L6 -24L16 -36',K,4))]
  ];

  const pick=(loc,len)=>Math.max(0,Math.min(len-1,loc|0));
  const scenes=[street,flea,popup,flagship,arena],kept=[];
  return [
    loc=>{const l=pick(loc,scenes.length);if(!kept[l]){seed=101+l*977;kept[l]=scenes[l]()}return kept[l]},
    (loc,brand,color)=>{const l=pick(loc,tables.length);seed=4201+l*61;
      const [defs,body]=tables[l](brand,/^#[0-9a-f]{6}$/i.test(color)?color:TOM);return wrap('stall','0 0 800 300',defs,body)}
  ];
})();
