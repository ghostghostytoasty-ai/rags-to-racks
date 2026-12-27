// The rooftop date: every picture for the secret evening of Aida and Chonk. Plain SVG strings, nothing is drawn until the scene asks.
//   DATE.back()  DATE.cat('aida'|'chonk',{mood,shadow,sweater})  DATE.chonkWalk({sweater})  DATE.gerald(mood)  DATE.table()  DATE.prop(name)
//   DATE.hem(sweater) = [x,y] where the loose thread starts, seen from the feet of the seated Chonk. All of it lives in one <svg viewBox="0 0 400 800">.
// The two heads come from people.js, so they are always the same cats. Everything is drawn facing left; Aida is that, mirrored.
const DATE=(()=>{
const R=n=>Math.round(n*10)/10;
const P=(d,f='none',x='')=>`<path d="${d}" fill="${f}"${x?' '+x:''}/>`;
const flat=(d,f,o)=>P(d,f,'stroke="none"'+(o?` opacity="${o}"`:''));
const line=(d,c,w=5)=>P(d,'none',`stroke-width="${w}"`+(c?` stroke="${c}"`:''));
const dot=(x,y,r,f,sw)=>`<circle cx="${R(x)}" cy="${R(y)}" r="${R(r)}" fill="${f}" ${sw?`stroke-width="${sw}"`:'stroke="none"'}/>`;
const oval=(x,y,a,b,f,sw,o)=>`<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(a)}" ry="${R(b)}" fill="${f}" ${sw?`stroke-width="${sw}"`:'stroke="none"'}${o?` opacity="${o}"`:''}/>`;
const at=(x,y,art,r=0,s=1)=>`<g transform="translate(${R(x)} ${R(y)})${r?` rotate(${R(r)})`:''}${s!==1?` scale(${s})`:''}">${art}</g>`;
const ink=(art,w,x='')=>`<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x}>${art}</g>`;
const live=(cls,art,o='center')=>`<g class="${cls}" style="transform-box:fill-box;transform-origin:${o}">${art}</g>`;
const heart=(x,y,s,c='#ff4f6d',r=0)=>at(x,y,P('M0 22Q-34 0 -22 -18Q-10 -30 0 -12Q12 -30 23 -16Q32 2 0 22Z',c),r,s);
const S=.48;                                          // cats are drawn about twice as big, in the same space as people.js

/* ---------- the two cats ---------- */
const FUR={aida:{fur:'#9ba7b9',sh:'#8290a4',dk:'#75839a',lite:'#dde3ec'},chonk:{fur:'#f6a24b',sh:'#dd8431',dk:'#c86a1e',lite:'#fff1d6'}};
const NECK=-262,SEAT=-120;
// Half the width of the body, from the neck (0) down to the seat (142).
const SHAPE={aida:[[0,27],[8,50],[26,64],[55,62],[88,62],[118,74],[134,72],[146,58]],chonk:[[0,28],[12,48],[34,68],[62,98],[88,114],[110,113],[128,100],[146,78]]};
function half(who,y){const a=SHAPE[who];let i=0;while(i<a.length-2&&y>a[i+1][0])i++;const [y0,w0]=a[i],[y1,w1]=a[i+1],p=a[i-1]||a[i],n=a[i+2]||a[i+1],t=Math.max(0,Math.min(1,(y-y0)/(y1-y0))),h=y1-y0,m0=(w1-p[1])/(y1-p[0]||1)*h,m1=(n[1]-w0)/(n[0]-y0||1)*h,t2=t*t,t3=t2*t;
 return (2*t3-3*t2+1)*w0+(t3-2*t2+t)*m0+(3*t2-2*t3)*w1+(t3-t2)*m1}
const sideways=(who,a,b,k,out=0,n=9)=>Array.from({length:n+1},(_,i)=>{const y=a+(b-a)*i/n;return[k*(half(who,y)+out),NECK+y]});
const poly=p=>p.map(([x,y],i)=>(i?'L':'M')+R(x)+' '+R(y)).join('');
function torso(who,c){const l=sideways(who,0,146,-1),r=sideways(who,0,146,1).reverse(),b=who==='chonk';
 return P(poly([...l,...r])+'Z',c.fur)+flat(poly([...sideways(who,14,144,1,-3),[half(who,144)-34,NECK+142],[half(who,110)-26,NECK+108],[half(who,60)-20,NECK+60]])+'Z',c.sh)
  +(b?flat(`M-6 ${NECK+22}Q-44 ${NECK+34} -58 ${NECK+76}Q-86 ${NECK+112} -60 ${NECK+142}H52Q80 ${NECK+112} 52 ${NECK+76}Q36 ${NECK+34} -6 ${NECK+22}Z`,c.lite)+line(`M-109 ${NECK+86}L-92 ${NECK+91}M-108 ${NECK+110}L-90 ${NECK+111}M109 ${NECK+86}L92 ${NECK+91}M108 ${NECK+110}L90 ${NECK+111}`,c.dk,11)+line(`M-7 ${NECK+112}q4 5 8 0`,'#d9b98c',5)
   :flat(`M-36 ${NECK+8}Q-40 ${NECK+32} -50 ${NECK+48}L-39 ${NECK+50}L-46 ${NECK+70}L-34 ${NECK+72}L-38 ${NECK+92}Q-44 ${NECK+124} -36 ${NECK+144}H34Q42 ${NECK+124} 36 ${NECK+92}L32 ${NECK+72}L44 ${NECK+70}L37 ${NECK+50}L48 ${NECK+48}Q38 ${NECK+32} 34 ${NECK+8}Z`,c.lite))}
const neckThing=who=>{const s=LOOKS[who].torso({},''),i=s.indexOf(who==='aida'?'M-36 0Q0 30 36 0':'M-37 0Q0 36 37 0');return i<0?'':at(-3,NECK+3,s.slice(s.lastIndexOf('<path',i)),0,.92)};

// The head from people.js, taken apart: the face slides to the left for a small turn of the head, eyes get their own group.
const split=(s,a)=>{const i=s.indexOf(a);return i<0?[s,'']:[s.slice(0,i),s.slice(i)]};
function block(s){let d=0,m;const re=/<(\/?)g\b[^>]*>/g;while(m=re.exec(s)){d+=m[1]?-1:1;if(!d)return[s.slice(0,re.lastIndex),s.slice(re.lastIndex)]}return[s,'']}
const MOUTH={shock:P('M-14 72Q-14 55 0 55Q14 55 14 72Q14 92 0 92Q-14 92 -14 72Z','#5b1c34','stroke-width="6"')+flat('M-8 86Q0 76 8 86Q5 90 0 90Q-5 90 -8 86Z','#ff7d8c'),
 shy:line('M0 44V53M-15 64Q-8 56 0 63Q8 70 15 61',null,6),eat:line('M0 44V54M-12 62Q-5 70 1 62Q7 70 13 61',null,6),wait:line('M0 44V55M-15 66Q-7 59 0 61Q9 63 16 60',null,6)};
const FACES={wait:['meh','wait',-6,3],happy:['happy','',-7,1],shy:['sweat','shy',9,8],love:['love','',-5,0],shock:['mad','shock',-5,0],eat:['sleep','eat',0,0]};
const eyesGold=q=>q.replace(/fill="none" stroke-width="8"/g,'fill="none" stroke="#ffc928" stroke-width="8"');
function head(who,mood,shadow){
 const [em,mm,look,down]=FACES[mood]||FACES.happy;let f;const [a,b]=LOOKS[who].headArt(q=>(f=q,'§')).split('§'),cut=a.lastIndexOf('<path');
 let [blush,eyes]=split(f(em),'<g transform="translate(-43 '),[e1,rest]=block(eyes),[e2,mouth]=block(rest);
 if(mood==='shock'){[,eyes]=split(f('sweat'),'<g transform="translate(-43 ');[e1,rest]=block(eyes);[e2]=block(rest);const small=e=>e.replace(/rx="14" ry="17"/,'rx="6" ry="9"');e1=small(e1);e2=small(e2)}
 const slide=e=>e.replace(/<ellipse cx="1" cy="([-\d.]+)"/g,(_,y)=>`<ellipse cx="${1+look}" cy="${+y+down}"`).replace(/<circle cx="(-6|8)" cy="([-\d.]+)"/g,(_,x,y)=>`<circle cx="${+x+look}" cy="${+y+down}"`);
 if(mood==='shy')blush=[-1,1].map(k=>oval(k*72,44,20,13,'#ff6f88',0,.75)+line(`M${k*72-9} 48l5 -9M${k*72+3} 48l5 -9`,'#e2506e',4)).join('');
 if(mood==='eat')blush=[-1,1].map(k=>oval(k*62,52,24,20,'#ff7d8c',0,.35)).join('')+line('M-82 46Q-92 62 -78 74M82 46Q92 62 78 74',null,5);
 const eye=live('dEye',slide(e1)+slide(e2));mouth=MOUTH[mm]||mouth;
 let i=0;for(let n=0;n<3;n++)i=b.indexOf('/>',i)+2;const nose=b.slice(0,i),top=b.slice(i),T='<g transform="translate(-9 1)">';
 return shadow?{body:a.slice(0,cut)+T+a.slice(cut)+nose+'</g>'+top,eyes:(mood==='eat'?eyesGold:q=>q)((who==='chonk'?'<g transform="scale(1.05 1)">':'<g>')+T+eye+'</g></g>')}:a.slice(0,cut)+T+a.slice(cut)+blush+eye+mouth+nose+'</g>'+top}

// Arms are tubes from the shoulder over the elbow to a paw. on = how much of it is still sleeve.
const mixp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function arm(who,c,[sx,sy,ex,ey,hx,hy,r=0],on,W=31){const q=(t)=>{const a=mixp([sx,sy],[ex,ey],t),b=mixp([ex,ey],[hx,hy],t);return[a,mixp(a,b,t)]},d=`M${sx} ${sy}Q${ex} ${ey} ${hx} ${hy}`;let s='';
 if(on>.05){const [m,e]=q(on),[n,g]=q(Math.max(0,on-.02)),l=Math.hypot(e[0]-g[0],e[1]-g[1])||1,ux=(e[0]-g[0])/l,uy=(e[1]-g[1])/l,ds=`M${sx} ${sy}Q${R(m[0])} ${R(m[1])} ${R(e[0])} ${R(e[1])}`,cuff=`M${R(e[0]-uy*13)} ${R(e[1]+ux*13)}L${R(e[0]+uy*13)} ${R(e[1]-ux*13)}`;
  s=line(ds,INK,W+20).replace('/>',' stroke-linecap="butt"/>')+line(ds,WOOL[0],W+6)+line(ds,WOOL[1],5).replace('/>',' stroke-dasharray="5 13"/>')+line(cuff,INK,27)+line(cuff,WOOL[1],14)}
 return line(d,INK,W+14).replace('/>',' stroke-linecap="butt"/>')+line(d,c.fur,W)+at(hx,hy,LOOKS[who].hand(c.fur),r,1.02)+s}
// Where the paws go. First the paw next to the table, then the other one. over = in front of the head.
const ARMS={wait:{aida:[[-46,-222,-104,-196,-72,-284,-18],[52,-222,92,-178,24,-168,-70],1],chonk:[[-54,-216,-96,-160,-24,-176,60],[56,-216,100,-160,12,-172,-60],0]},
 happy:{aida:[[-46,-222,-86,-196,-92,-214,-20],[52,-222,96,-168,18,-180,-76],0],chonk:[[-54,-216,-92,-190,-100,-216,-20],[56,-216,104,-172,30,-168,-76],0]},
 shy:{aida:[[-60,-220,-120,-208,-86,-298,18],[60,-220,120,-208,72,-300,-20],1],chonk:[[-74,-204,-132,-200,-90,-298,18],[74,-204,130,-200,76,-300,-20],1]},
 love:{aida:[[-46,-222,-84,-186,-24,-240,26],[52,-222,88,-186,12,-240,-26],1],chonk:[[-54,-216,-96,-178,-26,-234,26],[56,-216,100,-178,14,-234,-26],1]},
 shock:{aida:[[-60,-218,-120,-206,-132,-300,-14],[60,-218,118,-206,128,-302,14],1],chonk:[[-74,-202,-130,-194,-142,-296,-14],[74,-202,128,-194,138,-298,14],1]},
 eat:{aida:[[-46,-222,-112,-206,-66,-268,20],[52,-222,96,-168,18,-180,-76],1],chonk:[[-54,-216,-118,-200,-70,-266,20],[56,-216,104,-172,30,-168,-76],1]}};
const fork=(()=>{const f='M12 38L-6 -34M-22 -72L-18 -46Q-14 -34 -4 -36Q8 -38 7 -52L2 -78M-10 -75L-6 -38',n='M-26 -62Q-6 -52 10 -66M-26 -54Q-4 -42 12 -56M-20 -46Q-34 -34 -24 -22T-28 2T-20 22';return at(-66,-268,line(f,INK,15)+line(f,'#e4eaf5',6)+line(n,INK,14)+line(n,'#ffe08a',7.5),-16)})();

/* ---------- the sweater: rows of thick stitches, the heart is knitted in ---------- */
const WOOL=['#d8344a','#f4626f','#a81f38'],ROWS=11,TOPW=6,BOTW=122;
const hemRow=s=>s<=0?0:Math.max(1,Math.round(s*ROWS)),hemY=s=>TOPW+hemRow(s)*(BOTW-TOPW)/ROWS;
const HEART=['','','','0110110','1111111','1111111','0111110','0011100','0001000'];
function sweater(s){const n=hemRow(s);if(!n)return'';const h=(BOTW-TOPW)/ROWS,Y=hemY(s),l=sideways('chonk',TOPW,Y,-1,5),r=sideways('chonk',TOPW,Y,1,5).reverse();
 const wL=l[l.length-1][0],wR=-wL,hem=[];for(let i=1,m=Math.max(4,Math.round((wR-wL)/22));i<=m;i++){const x=wL+(wR-wL)*i/m,px=wL+(wR-wL)*(i-.5)/m;hem.push(`Q${R(px)} ${R(NECK+Y+15)} ${R(x)} ${R(NECK+Y)}`)}
 let a='',b='';for(let k=0;k<n;k++){const y=TOPW+h*(k+.5),w=half('chonk',y)-3,c=16,m=Math.floor((w-7)/c);for(let i=-m;i<=m;i++){const x=i*c-3,v=`M${R(x-6.5)} ${R(NECK+y-4.5)}L${R(x)} ${R(NECK+y+4)}L${R(x+6.5)} ${R(NECK+y-4.5)}`;if(HEART[k]?.[i+3]==='1')b+=v;else a+=v}}
 return P(poly(l)+hem.join('')+poly(r).replace('M','L')+'Z',WOOL[0])+flat(poly([...sideways('chonk',TOPW+8,Y,1,2),[half('chonk',Y)-18,NECK+Y],[half('chonk',(Y+TOPW)/2)-14,NECK+(Y+TOPW)/2]])+'Z',WOOL[2],.55)+line(a,WOOL[1],5)+(b?line(b,'#fff3da',8.5):'')}
const hemAt=s=>{const Y=hemY(s);return[-7,NECK+Y+9]};
const thread=s=>{const [x,y]=hemAt(s),d=`M${R(x)} ${R(y)}q-10 16 2 24t-4 22q-12 8 -4 20`;return line(d,INK,12)+line(d,WOOL[1],6)};
const collar=s=>s>0?line(`M-34 ${NECK+4}Q-2 ${NECK+28} 34 ${NECK+4}`,INK,27)+line(`M-34 ${NECK+4}Q-2 ${NECK+28} 34 ${NECK+4}`,WOOL[1],15)+line(`M-22 ${NECK+7}l3 10M-8 ${NECK+12}l1 11M8 ${NECK+12}l-1 11M22 ${NECK+7}l-3 10`,WOOL[2],4):'';
const sleeve=s=>s>=.5?.78:s<=0?0:.12+s*1.1;

const foot=(x,y,c,r)=>at(x,y,P('M-31 2Q-34 -30 -4 -33Q30 -34 32 0Q32 30 0 32Q-30 32 -31 2Z',c.fur)+flat('M-13 12Q-12 -5 1 -5Q14 -5 15 12Q12 22 1 20Q-11 22 -13 12Z','#ff9fb0')+dot(-17,-9,6,'#ff9fb0')+dot(-3,-18,6.5,'#ff9fb0')+dot(13,-14,6.5,'#ff9fb0'),r);
const tailArt=(who,c,d)=>live('dTail',line(d,INK,42)+line(d,c.fur,28)+(who==='chonk'?line('M138 -152L112 -158M140 -196L114 -196',c.dk,12):'')+line('M143 -262Q132 -246 129 -226',INK,42)+line('M143 -262Q132 -246 129 -226',c.dk,28),'0% 100%');
const chair=(()=>{const wood='#b5633a',wd='#8a4526',seat='#7b5cd6';return{
 back:line('M-62 -118L-70 -4M84 -118L94 -4',INK,25)+line('M-62 -118L-70 -4M84 -118L94 -4',wd,12)+P('M-52 -112V-262Q-50 -318 16 -322Q96 -322 104 -262V-112Z',wood)+P('M-32 -124V-256Q-28 -298 18 -300Q78 -300 84 -256V-124Z',seat)+flat('M60 -290Q78 -280 80 -256V-126H58Z','#5f43b4')+[[0,-262],[48,-262],[24,-226],[0,-190],[48,-190]].map(a=>dot(a[0],a[1],5,'#4b3294')).join(''),
 seat:line('M-78 -92L-84 -4M78 -92L84 -4',INK,27)+line('M-78 -92L-84 -4M78 -92L84 -4',wood,14)+P('M-98 -112Q-100 -126 -84 -126H86Q100 -126 98 -112L94 -88Q92 -78 80 -78H-80Q-92 -78 -94 -88Z',wood)+P('M-96 -118Q-100 -142 -76 -142H78Q102 -142 98 -118Q60 -108 0 -108Q-60 -108 -96 -118Z',seat)+line('M-78 -130Q-40 -134 -10 -134','#9d82ee',7)}})();
const fxs={love:heart(-132,-446,.95,'#ff4f6d',-14)+heart(122,-462,.75,'#ff8fa3',12)+heart(-104,-500,.5,'#ff8fa3',8),shock:line('M-134 -412L-154 -430M-116 -446L-128 -468M122 -414L142 -432M104 -448L116 -470','#ffe27a',9),
 happy:'',shy:'',wait:'',eat:''};

// all black, but the eyes
const dark=(s,c,fat)=>s.replace(/(fill|stroke)="(?!none)[^"]+"/g,`$1="${c}"`).replace(/ opacity="[^"]+"/g,'').replace(/stroke-width="([\d.]+)"/g,(_,n)=>`stroke-width="${+n+fat}"`);
function finish(who,art,eyes,shadow,before='',mid=''){const f=who==='aida'?-S:S,w=(a,x='')=>`<g transform="scale(${f} ${S})">${ink(a,7,x)}</g>`;
 return shadow?w(before)+`<g transform="scale(${f} ${S})">${dark(ink(art.replace(/<path[^>]*stroke-width="3"[^>]*\/>/g,''),7),'#8c74d8',9)}${dark(ink(art,7),'#120a20',0)}${ink(eyes.replace(/<path[^>]*M-24 -13[^>]*\/>/g,''),7)}</g>`:w(before+art)}

function cat(who,{mood='happy',shadow=false,sweater:sw=1}={}){
 const c=FUR[who],b=who==='chonk',s=b?Math.max(0,Math.min(1,sw)):0,[a1,a2,over]=(ARMS[mood]||ARMS.happy)[who],on=b?sleeve(s):0,h=head(who,mood,shadow),hy=NECK-100+(mood==='shy'?6:0),tilt={wait:-5,shy:5,love:-3,shock:0,eat:0,happy:-2}[mood]||0;
 const H=at(-5,hy,shadow?h.body:h,tilt,.95),arms=arm(who,c,a2,on)+arm(who,c,a1,on),tail=tailArt(who,c,'M40 -136Q146 -92 128 -178Q122 -226 143 -262');
 const body=torso(who,c)+(s?sweater(s):''),feet=foot(b?-56:-50,-112,c,-8)+foot(b?44:38,-108,c,8)+(s?thread(s):''),neck=s?collar(s):neckThing(who);
 if(shadow)return ink('',0)+finish(who,tail+torso(who,c)+oval(0,NECK+10,64,34,c.fur)+feet+H+arms+(mood==='eat'?fork:''),at(-5,hy,h.eyes,tilt,.95),1,chair.back+chair.seat)+`<g transform="scale(${who==='aida'?-S:S} ${S})">${ink(fxs[mood]||'',7)}</g>`;
 return finish(who,tail+chair.back+chair.seat+body+feet+neck+(over?H+arms:arms+H)+(mood==='eat'?fork:'')+(fxs[mood]||''),'',0)}

/* ---------- Chonk walks in, hiding something ---------- */
function chonkWalk({sweater:sw=1}={}){const c=FUR.chonk,s=Math.max(0,Math.min(1,sw)),up=14,on=sleeve(s);
 const leg=(x,l,x2)=>line(`M${x} -108L${x2} ${-35-l}`,INK,66).replace('/>',' stroke-linecap="butt"/>')+line(`M${x} -106L${x2} ${-24-l}`,c.fur,52)+at(x2-10,-l,P('M-34 -2Q-38 -34 -4 -36Q32 -36 32 -4Q32 2 24 2H-26Q-34 2 -34 -2Z',c.fur)+line('M-18 0V-12M-4 0V-14',null,5));
 const fishTail=at(86,-104,PROPS.gift(),36,1.75);
 return `<g transform="scale(${S})">${ink(tailArt('chonk',c,'M40 -136Q146 -92 128 -178Q122 -226 143 -262')+fishTail+at(0,up,arm('chonk',c,[56,-216,118,-196,96,-150,-30],on)+torso('chonk',c)+at(0,-up,leg(44,12,58)+leg(-36,0,-44))+(s?sweater(s)+thread(s):'')+(s?collar(s):neckThing('chonk'))+arm('chonk',c,[-54,-216,-112,-186,-92,-148,20],on)+at(-5,NECK-100,head('chonk','shy'),-2,.95)),7)}</g>`}

/* ---------- Gerald, the waiter ---------- */
const wingArt=(c,d)=>P('M-22 -8Q-34 46 -14 92Q-6 108 4 98Q10 108 18 94Q24 98 28 82Q40 36 20 -10Q0 -28 -22 -8Z',c)+line('M-2 96Q-6 72 -2 54M17 90Q14 70 16 52',d,6);
function gerald(mood='calm'){const L=LOOKS.gerald,G='#8f9bc4',D='#6f7aa6';let f;const [a,b]=L.headArt(q=>(f=q,'§')).split('§'),fm=f(mood==='smug'?'meh':'happy'),[e1,r1]=block(fm),[e2,beak]=block(r1);
 const H=a+live('dEye',e1+e2)+beak+(mood==='smug'?line('M44 42Q56 40 56 28',null,6)+'':'')+b;
 return `<g transform="scale(.42)">${ink(P('M34 -120L104 -72L88 -66L92 -52L70 -56L66 -44L26 -84Z',D)+line('M-22 -62V-10M24 -62V-10',INK,20)+line('M-22 -62V-10M24 -62V-10','#ff8a6a',9)+[-22,24].map(x=>line(`M${x} -8L${x-26} 0M${x} -8L${x-4} 2M${x} -8L${x+16} 0`,INK,19)+line(`M${x} -8L${x-26} 0M${x} -8L${x-4} 2M${x} -8L${x+16} 0`,'#ff8a6a',8)).join('')
  +P('M-34 -262Q-84 -226 -86 -146Q-84 -62 0 -58Q84 -62 86 -146Q84 -226 34 -262Z','#2b2350')+flat('M56 -240Q80 -206 80 -146Q78 -76 14 -63Q58 -96 58 -150Q60 -204 40 -254Z','#1d1739')+P('M-24 -262Q-40 -196 0 -128Q40 -196 24 -262Z','#fffaf2')+dot(0,-176,5,INK)+dot(0,-154,5,INK)+line('M0 -128V-64M-16 -106h.1M-16 -86h.1',null,5)
  +at(72,-226,wingArt(G,D),-8)+at(0,-352,H,mood==='smug'?-6:0,.92)+at(0,-244,P('M0 0Q-26 -26 -44 -18Q-50 0 -44 18Q-26 24 0 4Q26 24 44 18Q50 0 44 -18Q26 -26 0 0Z','#f95348')+dot(0,1,11,'#ff8a6a',6))
  +at(-66,-218,P('M-18 -14Q-44 18 -34 58Q-10 74 34 62Q44 52 34 42Q8 48 -2 40Q2 14 16 -8Q0 -28 -18 -14Z',G)+line('M22 60Q30 52 26 46',D,5))
  +P('M-92 -172Q-66 -160 -40 -166L-36 -94L-52 -102L-66 -90L-80 -102L-96 -92Z','#fffaf2')+line('M-76 -160V-112M-56 -160V-112','#d9d2e8',5)+(mood==='smug'?line('M96 -404l14 -10M100 -388h18',"#ffe27a",7):''),7)}</g>`}

/* ---------- table and things ---------- */
const table=()=>`<defs><radialGradient id="dtGlow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset=".45" stop-color="#ffb867" stop-opacity=".2"/><stop offset="1" stop-color="#ffb867" stop-opacity="0"/></radialGradient></defs>`+ink(
 line('M0 40V92',INK,15)+line('M0 40V92','#8a4526',8)+P('M-34 100Q-32 88 0 87Q32 88 34 100Z','#b5633a')
 +P('M-75 0Q-80 26 -84 44Q-76 54 -66 45Q-56 60 -42 50Q-30 64 -14 53Q0 66 14 53Q30 64 42 50Q56 60 66 45Q76 54 84 44Q80 26 75 0Z','#fff3da')+flat('M44 14Q50 34 46 49Q56 56 66 44Q75 52 82 43Q78 22 74 4Q62 12 44 14Z','#e6cfae')+line('M-52 12Q-52 30 -58 42M-24 16Q-22 34 -26 48M6 17Q8 36 4 48M34 15Q38 30 36 44','#dcc29d',2.5)
 +line('M-81 35Q-75 45 -66 36Q-56 51 -42 41Q-30 55 -14 44Q0 57 14 44Q30 55 42 41Q56 51 66 36Q75 45 81 35','#f95348',3.6)+oval(0,0,75,15.5,'#fffaf0',3.4)+oval(-50,1,19,5,'#ffe9bd'),3.4)
 +at(-52,0,`<circle cx="0" cy="-40" r="60" fill="url(#dtGlow)"/>`+ink(P('M-12 -2Q-12 5 0 5Q12 5 12 -2Q12 -6 0 -6Q-12 -6 -12 -2Z','#ffc541')+P('M-6 -4V-25Q0 -29 6 -25V-4Q0 -1 -6 -4Z','#fff8ec')+flat('M1 -25Q4 -25 4.5 -24V-5L1 -4Z','#ead9bf')+line('M0 -27V-31',null,2.4)+live('dFlame',P('M0 -53Q9 -41 7 -35Q5 -29 0 -29Q-5 -29 -7 -35Q-9 -41 0 -53Z','#ff9a3d')+flat('M0 -44Q4 -38 3 -35Q2 -32 0 -32Q-2 -32 -3 -35Q-4 -38 0 -44Z','#fff0a8'),'50% 100%'),3.2));
// a small fish, nose at the left
const fish=(c,s=1)=>`<g transform="scale(${s})">`+P('M18 0L34 -12Q31 0 34 12Z',c,'stroke-width="5"')+P('M-24 0Q-8 -19 18 -2V2Q-8 19 -24 0Z',c,'stroke-width="5"')+dot(-11,-3,2.6,INK)+line('M0 -7Q4 0 0 7',shade(c,-.25),3)+'</g>';
const PROPS={
 dome:()=>ink(P('M-40 -7Q-38 -47 0 -47Q38 -47 40 -7Z','#c9d3e4')+flat('M14 -44Q38 -38 38 -8H22Q24 -30 14 -44Z','#9daac4')+line('M-28 -14Q-26 -34 -10 -39','#fff',4.5)+dot(0,-51,5,'#ffc541',3.2)+P('M-47 -7H47Q46 0 36 0H-36Q-46 0 -47 -7Z','#e8eef7'),3.4),
 plate:()=>ink(oval(0,-6,38,7.5,'#fffaf2',3.4)+oval(0,-6.5,25,4,'#ece2d4')+line('M-13 -7Q-8 -13 -2 -8T9 -8Q15 -6 14 -11',INK,7)+line('M-13 -7Q-8 -13 -2 -8T9 -8Q15 -6 14 -11','#ffe08a',3.6),3.4),
 gift:()=>ink([[-17,-60,-112,'#67c7dc'],[17,-62,-68,'#ff8fa3'],[0,-70,-90,'#ffc541'],[-28,-46,-135,'#a77bff'],[28,-46,-45,'#7fd18b']].map(([x,y,r,c])=>at(x,y,at(0,0,fish(c,.86),180),r)).join('')+P('M-30 -46L-8 -4Q0 2 8 -4L30 -46Q16 -38 8 -44Q0 -36 -8 -44Q-16 -38 -30 -46Z','#fff3da')+line('M-14 -40L-4 -8M14 -40L4 -8','#e0c69c',2.6)+P('M0 -18Q-14 -30 -19 -22Q-20 -12 0 -15Q20 -12 19 -22Q14 -30 0 -18Z','#f95348')+dot(0,-17,3.6,'#ff8a6a',2.6),3.2),
 bill:()=>ink(P('M-34 -268H34V0L25.5 -9L17 0L8.5 -9L0 0L-8.5 -9L-17 0L-25.5 -9L-34 0Z','#fffaf2')+flat('M27 -260H32.500V-4L25.5 -11L27 -14ZM-32 -262H32V-250H-32Z','#e3d8c6')+P('M-38 -284H38Q45 -284 45 -273T38 -262H-38Q-45 -262 -45 -273T-38 -284Z','#fff3da')+P('M38 -284Q45 -284 45 -273T38 -262Q31 -262 31 -273T38 -284Z','#e6cfae')+line('M38 -277Q41 -276 40 -271T36 -272',null,2.4)+line('M-32 -278H18','#fffdf8',3.4),3.4),
 heart:()=>ink(at(0,-13,heart(0,0,.6)+line('M-9 -7Q-8 -11 -4 -10','#ffc3cd',3.4)),5),
 yarn:()=>ink(line('M14 -4Q32 4 42 -4',INK,7)+line('M14 -4Q32 4 42 -4',WOOL[1],3.4)+dot(0,-21,21,WOOL[0],3.4)+line('M-16 -28Q0 -40 15 -29M-19 -20Q0 -32 19 -20M-6 -3Q-20 -16 -8 -38M4 -2Q-8 -18 3 -40M12 -6Q4 -20 13 -36',WOOL[1],3.2)+line('M-13 -10Q0 2 14 -10',WOOL[2],3),3.4),
 clock:()=>ink(line('M-16 -6L-22 0M16 -6L22 0',null,6)+line('M-18 -60Q-26 -66 -28 -56M18 -60Q26 -66 28 -56',null,6)+dot(0,-33,30,'#ffc541',3.6)+dot(0,-33,22,'#fffaf2',3)+line('M0 -51V-49M0 -17V-15M-18 -33H-16M16 -33H18',null,3)+line('M0 -33V-46M0 -33L10 -28',null,4)+dot(0,-33,2.6,'#f95348'),3.4)};
const prop=n=>PROPS[n]?PROPS[n]():'';

/* ---------- the roof at night ---------- */
function back(){
 let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647,box=(x,y,w,h,f)=>`<rect x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}" fill="${f}"/>`;
 const stars=Array.from({length:46},()=>{const x=rnd()*400,y=rnd()*400,s=.7+rnd()*1.1;return Math.hypot(x-200,y-268)<112?'':dot(x,y,s,rnd()<.3?'#ffe9b0':'#d9ccff')}).join('');
 const row=(c,win,y0,vary,wmin,seed)=>{r=seed;let x=-6,o='',w2='';while(x<406){const w=wmin+rnd()*26,h=y0+rnd()*vary;o+=box(x,600-h,w+1,h,c)+(rnd()<.3?box(x+w/2-1.5,600-h-16,3,16,c):'');for(let yy=600-h+9;yy<520;yy+=13)for(let xx=x+6;xx<x+w-6;xx+=10)if(rnd()<.34)w2+=`M${R(xx)} ${R(yy)}v5.5`;x+=w}return o+`<path d="${w2}" stroke="${win}" stroke-width="4" stroke-linecap="butt" fill="none"/>`};
 const bulbs=(x0,y0,x1,y1,sag,n,o)=>{const d=`M${x0} ${y0}Q${(x0+x1)/2} ${(y0+y1)/2+sag*2} ${x1} ${y1}`;return ink(line(d,INK,3.4),3)+Array.from({length:n},(_,i)=>{const t=(i+.5)/n,x=(1-t)*(1-t)*x0+2*t*(1-t)*(x0+x1)/2+t*t*x1,y=(1-t)*(1-t)*y0+2*t*(1-t)*((y0+y1)/2+sag*2)+t*t*y1,c=['#ffd97a','#ff9f8a','#ffe9b0','#9fe0d6'][(i+o)%4];return `<g class="dBulb">${dot(x,y+9,15,c).replace('/>',' opacity=".2"/>')}${ink(P(`M${R(x-3)} ${R(y+1)}h6v4h-6Z`,'#4b3a6a')+P(`M${R(x-3.5)} ${R(y+5)}Q${R(x-8)} ${R(y+13)} ${R(x)} ${R(y+18)}Q${R(x+8)} ${R(y+13)} ${R(x+3.5)} ${R(y+5)}Z`,c),2.4)}</g>`}).join('')};
 const pot=(x,f)=>at(x,606,ink(P('M-24 -26Q-46 -34 -36 -56Q-46 -78 -22 -84Q-14 -106 8 -94Q32 -98 32 -74Q48 -58 32 -44Q30 -28 14 -26Z','#3f8f6b')+flat('M14 -90Q28 -92 29 -72Q43 -58 30 -46Q28 -30 12 -28Q26 -48 20 -62Q26 -78 14 -90Z','#2f7258')+line('M-22 -62q6 -8 12 -2M-4 -78q6 -6 12 0','#7cc79a',3)+[[-20,-46],[4,-54],[20,-76],[-10,-86]].map(([a,b])=>dot(a,b,5,f,2.6)+dot(a,b,1.6,'#fff3da')).join('')+P('M-26 -28H26L20 4H-20Z','#e07a4f')+P('M-30 -34H30V-24H-30Z','#f0946a'),3.2),f?0:0,.86);
 return `<defs><linearGradient id="dtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1648"/><stop offset=".42" stop-color="#44307f"/><stop offset=".74" stop-color="#9a5096"/><stop offset="1" stop-color="#f08a7c"/></linearGradient><linearGradient id="dtDeck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5603f"/><stop offset="1" stop-color="#5c3040"/></linearGradient><radialGradient id="dtPool"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb867" stop-opacity="0"/></radialGradient></defs>`
  +`<rect width="400" height="610" fill="url(#dtSky)"/>${stars}${[126,106].map((q,i)=>dot(200,268,q,'#ffe9b0').replace('/>',` opacity="${[.09,.13][i]}"/>`)).join('')}${dot(200,268,86,'#ffe9b0')}${flat('M222 185A86 86 0 0 1 222 351A98 98 0 0 0 222 185Z','#f6cf8c')}${[[168,240,15],[214,300,19],[182,316,9],[236,232,9],[150,284,7]].map(a=>dot(a[0],a[1],a[2],'#f4d596')).join('')}`
  +flat('M-10 250Q20 226 52 240Q76 222 100 242Q126 244 122 258H-10ZM300 330Q318 312 342 324Q372 310 392 328H412V344H292Q288 334 300 330Z','#b79be0',.35)
  +row('#6a4796','#ffc98a',118,70,30,11)+row('#33245f','#ffd97a',96,66,38,23)
  +`<rect y="600" width="400" height="200" fill="url(#dtDeck)"/><path d="${Array.from({length:17},(_,i)=>`M${R(200+(i-8)*27)} 602L${R(200+(i-8)*66)} 802`).join('')}${[[-7,640],[-5,612],[-5,716],[-3,664],[-1,622],[-1,760],[1,690],[3,630],[3,744],[5,668],[7,616],[-3,790]].map(([i,y])=>{const g=27+(y-602)*.195;return`M${R(200+(i-1)*g)} ${y}H${R(200+i*g)}`}).join('')}" stroke="#4a2638" stroke-width="2.6" opacity=".6" fill="none"/><ellipse cx="200" cy="655" rx="215" ry="62" fill="url(#dtPool)"/>`
  +ink(line(Array.from({length:21},(_,i)=>`M${i*20} 522V598`).join(''),INK,6)+line(Array.from({length:21},(_,i)=>`M${i*20} 522V598`).join(''),'#6d58b5',2.4)+P('M-10 510H410V522H-10Z','#8a72d8')+P('M-10 594H410V604H-10Z','#8a72d8')+line('M-6 514H406','#b7a4f2',2.6),3.4)
  +pot(48,'#ff8fa3')+pot(352,'#ffd97a')
  +ink(line('M12 92V600M388 92V600',INK,13)+line('M12 92V600M388 92V600','#8a72d8',6)+dot(12,90,7,'#ffc541')+dot(388,90,7,'#ffc541'),3.4)
  +bulbs(12,100,388,146,34,10,0)+bulbs(12,146,388,100,34,9,2)}
return{back,cat,chonkWalk,gerald,table,prop,hem:s=>s>0?hemAt(s).map(v=>R(v*S)):[0,NECK*S]}})();
