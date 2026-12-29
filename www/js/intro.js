// THE INTRO: the story a new player sees after the title. RR.intro() plays it and resolves when it is over (or skipped).
// Places and things come from intro-art.js (INTRO), the people from hero.js. Everything is painted on one canvas.
// Every scene is a pure function of its own time, so a tap can jump to the next one and the picture is always right.
(()=>{
const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;if(html!=null)e.innerHTML=html;return e};
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>{const k=lim((t-a)/(b-a));return k*k*(3-2*k)};
const back=(t,a,b)=>{const k=lim((t-a)/(b-a))-1;return 1+2.4*k*k*k+1.4*k*k};   // arrives with a small bounce
const NAME={hero:'You',dex:'Dex',nana:'Nana',grub:'Mr. Grub'};
const steps=(a,b)=>{const r=[];for(let t=a;t<b;t+=.27)r.push([Math.round(t*100)/100,'tap',.4]);return r};
const rain=d=>{const r=[];for(let t=.05;t<d;t+=.8)r.push([Math.round(t*100)/100,'rain']);return r};

/* ---------- the story ---------- */
// place = which background, d = seconds, lines = [from second, who, words], sfx = [second, sound, amount], music = mood from the start on, hush = second when it stops.
// cam(t,v) = [x, y, zoom] of the middle of the screen, v = how much of the picture fits: {w,h}, its middle y, top = the room that the buttons and a bubble need above a head, end = the same for the last title. draw(t,g) paints on top of the background.
const ROOM=(z0,z1,d,y=0)=>(t,v)=>[200,v.y+y*seg(t,0,d),mix(z0,z1,seg(t,0,d))];
const BEATS=[
 {place:'room',d:4,music:'home',note:[.2,3.8,'One night, in a tiny room...'],lines:[[1.4,'hero','Last stitch...']],stitch:[.2,3.5],sfx:[[3.6,'snip']],cam:ROOM(1.02,1.1,4,40),
  draw(t,g){g.person('hero',166,690,262,{pose:t<3.5?'sew':'idle',mood:'happy'});g.prop('machine',225+(t<3.5?g.shake(1):0),735)}},
 {place:'room',d:3.7,lines:[[.5,'hero','Done! My best design EVER!']],sfx:[[.05,'whoosh'],[.35,'rare'],[1.2,'pop']],cam:ROOM(1,1.03,3.7),
  draw(t,g){const k=back(t,.1,.55);g.person('hero',mix(166,112,seg(t,0,.35)),700,262,{pose:t<.35?'walk':'cheer',mood:'love',dir:t<.35?-1:1});g.prop('machine',225,735);
   const flat=g.v.h<560,x=flat?330:236,y=flat?390:238;g.prop('rays',x,y,{s:1.25*k,r:g.T*14,oy:.5});g.tee(x,y,(flat?120:164)*k,Math.sin(g.T*2.4)*3)}},
 {place:'room',d:6.9,hush:3.3,lines:[[1.2,'dex','Wow! Best friends share, right?'],[3.5,'dex','Good. It is MY design now!'],[5.5,'hero','Hey! DEX!']],
  sfx:[...steps(.1,1.2),[3.3,'thief'],[3.4,'whoosh'],...steps(4.9,6.2),[6.2,'engine'],[6.5,'honk']],cam:ROOM(1,1.04,6),
  draw(t,g){const go=seg(t,4.9,6.5)*270,x=mix(480,326,seg(t,0,1.2))+go,got=t>3.55,k=seg(t,3.3,3.55);
   g.person('hero',104,700,262,{pose:t<3.3?'hold':'idle',carry:t<3.3,mood:t<3?'happy':t<5.4?'sweat':'mad'});
   g.person('dex',x,694,268,{pose:t<1.2||t>4.9?'walk':got?'hold':'wave',carry:got,dir:t<4.9?-1:1,mood:'love'});
   if(t>=3.3&&!got)g.tee(mix(110,310,k),580-Math.sin(k*Math.PI)*60,74,k*200);
   g.prop('machine',225+go,735+(go?g.shake(2):0))}},                       // he takes the machine too
 {place:'day',d:6.7,music:'boss',note:[.2,2.2,'One week later...'],lines:[[.8,'hero','Wait. Is that MY shirt?'],[3.8,'dex','I am a genius! Sold out again!']],
  sfx:[[2.1,'whoosh'],[3.7,'crowd'],[4.2,'coin'],[4.4,'coin'],[4.6,'coin'],[4.8,'coin']],
  cam(t,v){const k=v.calm?+(t>2.8):seg(t,2,3.6);return[mix(205,305,k),mix(1505-v.h/2.5,Math.min(322,178+(v.h/2-v.top)/1.45),k),mix(1.25,1.45,k)]},dip:2.8,
  draw(t,g){tower(g);g.person('hero',142,1440,150,{mood:t<.6?'meh':'sweat'});g.person('dex',290,322,148,{pose:'cheer',mood:'love'});if(t>3.4)g.confetti(t-3.4,305,60)}},
 {place:'rain',d:7.2,music:'date',note:[.2,2.2,'That night...'],lines:[[.9,'hero','He took everything.'],[3.5,'nana','Not your hands, dear.'],[5.5,'nana','Come. I know a room.']],sfx:[...rain(7),...steps(2.2,3.3)],cam:ROOM(1.02,1.09,7,20),
  draw(t,g){const x=mix(510,272,seg(t,2.1,3.4)),k=seg(t,2.1,3.4),b=g.shake(k<1&&k>0?3:0);
   g.text('VANTA',286,130,25,'#f95348');g.tee(286,188,82);g.text('CLOSED',66,462,19,'#23172c',0);
   g.prop('umbrella',x-73,606+b,{s:1.24,ox:.44});g.person('hero',122,712,248,{mood:t<3.6?'meh':t<5.6?'sweat':'happy'});g.person('nana',x,716+b*.6,250,{pose:'wave',t:.1,dir:-1,mood:'happy'});   // her hand is on the handle
   g.rain(t,k>.02?[x-54,606+b-300,158]:null)}},
 {place:'broken',d:7.3,music:'home',note:[.2,2,'The next morning...'],lines:[[.8,'grub','One room. Only a little broken.'],[3.9,'grub','Nobody lasts past floor 5!'],[5.9,'hero','Watch me.']],
  sfx:[[2.9,'slam'],[3.1,'boop'],[5.2,'whoosh'],[5.65,'coin']],cam:ROOM(1,1.05,7),
  draw(t,g){const f=lim((t-2.55)/.35),k=seg(t,5.15,5.65),m=lim((t-3)/1.5),jump=t>2.9&&t<3.2?Math.sin((t-2.9)/.3*Math.PI)*16*g.wave:0;
   g.prop('bulb0',150,150,{r:Math.sin(g.T*1.3)*3,oy:0,dy:-150});
   if(m>0&&m<1)g.prop('mouse',mix(230,-60,m),748-Math.abs(Math.sin(m*40))*4*g.wave);
   g.person('hero',96,702-jump,258,{mood:t<2.9?'meh':t<4.6?'sweat':t<5.6?'meh':'happy'});g.person('grub',296,704,272,{dir:-1,pose:t>4.9&&t<5.6?'wave':'idle',mood:t<3.8?'happy':'meh'});
   if(f>0)g.prop('plank',196,mix(-40,754,f*f),{r:mix(-70,4,f)});if(t>2.9)g.dust(t-2.9,196,752);
   if(k>0)g.prop('key',mix(250,132,k),mix(560,606,k)-Math.sin(k*Math.PI)*90,{r:k<1?k*360:0,oy:.5,s:.9});g.dark(.2)}},
 {place:'broken',d:5.4,lines:[[1.3,'nana','My old machine. It bites. So do I.'],[3.7,'hero','It is perfect.']],sfx:[...steps(.1,1.2),[1.2,'knock'],[2.7,'tick'],[2.8,'choir']],cam:ROOM(1.05,1.1,5,20),
  draw(t,g){const w=mix(260,0,seg(t,0,1.2)),lit=t>2.75;g.prop(lit?'bulb':'bulb0',150,150,{r:Math.sin(g.T*1.3)*3,oy:0,dy:-150});
   if(lit)g.prop('rays',150,140,{s:1.5,r:g.T*6,oy:.5,a:.5});g.prop('plank',196,754,{r:4});
   g.person('hero',94,702,258,{mood:t<1.2?'happy':t<2.7?'sweat':'love',pose:t>3.6?'cheer':'idle'});g.person('nana',318+w,702,258,{dir:-1,pose:w?'walk':'idle',mood:t<2.7?'happy':'love'});g.prop('nanas',212+w,742+(w?g.shake(2):0));g.dark(lit?0:.2)}},
 {place:'eve',d:6,music:'drop',lines:[[.5,'hero','One day, my tower will be taller than his.']],sfx:[[2.4,'whoosh'],...[0,1,2,3,4,5,6].map(i=>[2.5+i*.3,'pop',.4]),[4.8,'perfect']],
  cam(t,v){const k=v.calm?+(t>2.9):seg(t,2.3,4.7);return[mix(130,213,k),mix(Math.min(1505-v.h/3,1304+(v.h/2-v.top)/1.5),Math.min(330,124+(v.h/2-v.end)/.93),k),mix(1.5,.93,k)]},dip:2.9,
  draw(t,g){tower(g);g.dream(g.calm?+(t>2.9):seg(t,2.4,4.7));g.person('nana',46,1438,132,{mood:'love'});g.person('hero',112,1440,140,{mood:t<2.4?'happy':'love'})}}];
// On his tower hangs your design, with his name on it.
function tower(g){const[x0,x1,y0]=INTRO.TW,m=(x0+x1)/2;g.board(x0+10,y0+36,x1-x0-20,208);g.text('VANTA',m,y0+66,34,'#f95348');g.tee(m,y0+162,140)}

/* ---------- pictures: SVG to bitmap, only the part that this screen can see ---------- */
function bitmap(svg,box,k){return new Promise(ok=>{const[x,y,w,h]=box,im=new Image(),W=Math.max(1,Math.round(w*k)),H=Math.max(1,Math.round(h*k));
 im.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0,W,H);ok({c,x,y,w,h})};im.onerror=()=>{console.error('intro picture');ok(null)};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${W}" height="${H}">${svg}</svg>`)})}
const PLACE={room:()=>INTRO.room(),day:()=>INTRO.city(false),eve:()=>INTRO.city(true),rain:()=>INTRO.street(),broken:()=>INTRO.broken()};

let on=null;
RR.intro=(o={})=>{
 if(on||typeof INTRO==='undefined'||S.started&&UI.busy())return Promise.resolve(false);
 return new Promise(ok=>{
  const calm=calmMode(),first=!S.started;
  const w=on=el('div','stFull introS'+(calm?' calm':''),`<canvas></canvas><div class="inBar">${BEATS.map(()=>'<i><b></b></i>').join('')}</div><p class="inNote"></p><div class="inSay" aria-live="polite"><div><b></b><span></span></div></div><button class="inSkip">Skip</button>`);
  w.setAttribute('role','dialog');w.setAttribute('aria-label','The story');$('app').appendChild(w);
  // 'design' tells the world behind to stop drawing. Pop-ups wait while it is set, like in every full-screen moment.
  const had=document.body.dataset.full;document.body.dataset.full='design';
  const q=c=>w.querySelector(c),cv=q('canvas'),cx=cv.getContext('2d'),say=q('.inSay'),box=say.firstChild,note=q('.inNote'),bars=[...w.querySelectorAll('.inBar b')];
  const TEE=newDraft('tee');TEE.color='#46c5bd';Object.assign(TEE.logo,{icon:'star',layout:'icon',ic:'#ffc531',text:''});
  let n=0,t=0,T=0,last=0,raf=0,over=false,ended=false,line=-1,sewing=false,tapAt=performance.now()+300,wait0=0,gen=0;
  let W=0,H=0,K=1,D=1,v={w:400,h:800,y:400,top:170,end:160,calm},size=null,M=[200,400,1];const bg={},pics={},head={};

  /* ---------- the brushes every scene paints with ---------- */
  const g={calm,wave:calm?0:1,T:0,
   shake:a=>calm?0:Math.sin(T*46)*a,
   person(who,x,y,h,o){head[who]=[x,y-h*(o.pose==='cheer'?1.05:.97)];try{drawPerson(cx,{who,x,y,h,dir:o.dir||1,pose:calm&&o.pose==='walk'?'idle':o.pose||'idle',mood:o.mood,t:o.t??(calm?.2:T),carry:o.carry?TEE:null})}catch(e){if(!g.bad){g.bad=1;console.error('intro person',e)}}},
   // x, y = where the point (ox, oy) of the picture goes, r = degrees. dy moves it away from the point it turns around.
   prop(k,x,y,{s=1,r=0,a=1,ox=.5,oy=1,dy=0}={}){const p=pics[k];if(!p||s<=.01||a<=0)return;cx.save();cx.globalAlpha*=a;cx.translate(x,y+dy);if(r&&!(calm&&k==='rays'))cx.rotate(r*Math.PI/180);cx.scale(s,s);cx.drawImage(p.c,-p.w*ox,-p.h*oy,p.w,p.h);cx.restore()},
   tee(x,y,size,r=0){const p=pics.tee;if(p)g.prop('tee',x,y,{s:size/p.w,r:calm?0:r,oy:.5})},
   text(s,x,y,size,c,line=.2){cx.font=`400 ${size}px Lilita, sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';if(line){cx.lineWidth=size*line;cx.strokeStyle=INK;cx.strokeText(s,x,y)}cx.fillStyle=c;cx.fillText(s,x,y)},
   board(x,y,a,b){cx.beginPath();cx.roundRect?cx.roundRect(x,y,a,b,8):cx.rect(x,y,a,b);cx.fillStyle='#fff6dc';cx.fill();cx.lineWidth=5;cx.strokeStyle=INK;cx.stroke()},
   dark(a){if(a>0){cx.fillStyle=`rgba(27,16,36,${a})`;cx.fillRect(-400,-200,1300,1300)}},
   rain(t,dry){if(calm)t=1;cx.lineWidth=2.4;cx.lineCap='round';cx.strokeStyle='rgba(200,218,255,.55)';cx.beginPath();const L=200-v.w/2-20,span=v.w+60;
    for(let i=0;i<78;i++){const x=L+(i*.618034%1)*span,y=((i*89.3+t*(620+i%5*50))%860)-30;if(dry&&Math.abs(x-dry[0])<dry[2]&&y>dry[1]+90)continue;cx.moveTo(x,y);cx.lineTo(x-4,y+20)}cx.stroke();
    cx.lineWidth=2;cx.beginPath();for(let i=0;i<16;i++){const p=(t*1.7+i*.31)%1,x=L+(i*.381966+Math.floor(t*1.7+i*.31)*.27)%1*span,y=690+i*7%60;if(dry&&Math.abs(x-dry[0])<dry[2]-12)continue;cx.moveTo(x+3+p*9,y);cx.ellipse(x,y,3+p*9,1+p*3,0,0,7)}cx.stroke()},
   dust(t,x,y){if(t>.8||calm)return;cx.fillStyle=`rgba(255,241,214,${.75*(1-t/.8)})`;for(let i=0;i<9;i++){const a=Math.PI*(1+i/8),r=26+t*110;cx.beginPath();cx.arc(x+Math.cos(a)*r*1.3,y+Math.sin(a)*r*.45,7+t*13,0,7);cx.fill()}},
   confetti(t,x,y){if(calm)return;const c=['#ffc531','#f95348','#46c5bd','#a06bff','#fff6dc'];for(let i=0;i<34;i++){const p=(t*(.24+i%5*.03)+i*.137)%1,a=x-150+(i*71)%300+Math.sin(t*3+i)*8,b=y-40+p*460;cx.save();cx.translate(a,b);cx.rotate(t*4+i);cx.fillStyle=c[i%5];cx.fillRect(-5,-3,10,6);cx.restore()}},
   // The tower that is not there yet: a dotted plan that grows out of the little house, past his roof.
   dream(k){if(k<=0)return;const x0=36,x1=166,y1=1270,y=mix(y1,212,k),f=(y1-212)/11;cx.save();cx.lineJoin='round';cx.lineCap='round';cx.fillStyle='rgba(255,197,49,.16)';cx.fillRect(x0,y,x1-x0,y1-y);
    const lines=()=>{cx.beginPath();cx.moveTo(x0,y1);cx.lineTo(x0,y);cx.lineTo(x1,y);cx.lineTo(x1,y1);for(let q=y1-f;q>y+8;q-=f){cx.moveTo(x0,q);cx.lineTo(x1,q)}cx.stroke()};
    cx.setLineDash([13,11]);cx.lineWidth=9;cx.strokeStyle=INK;lines();cx.lineWidth=5;cx.strokeStyle='#ffd45e';lines();cx.setLineDash([]);
    if(k>.93){const s=back(k,.93,1)*(1+Math.sin(T*3)*.04*g.wave);g.prop('rays',101,y-50,{s:.72*s,r:T*12,oy:.5});cx.translate(101,y-48);cx.scale(s,s);cx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?17:38;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}cx.closePath();cx.lineWidth=9;cx.strokeStyle=INK;cx.stroke();cx.fillStyle='#ffc531';cx.fill()}cx.restore()}};

  /* ---------- screen size and bitmaps ---------- */
  const fit=()=>{const r=w.getBoundingClientRect();W=w.clientWidth||r.width||1;H=w.clientHeight||r.height||1;D=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*D);cv.height=Math.round(H*D);
   K=Math.min(Math.max(W/400,H/800),H/430);const h=H/K;v={w:W/K,h,y:lim(Math.max(400,690-h/2),h/2,Math.max(h/2,800-h/2)),top:(q('.inSkip').offsetTop+144)/K,end:(q('.inSkip').offsetTop+(H>620?H*.05+112:H*.02+30))/K,calm};line=-2};   // fills the screen; a flat window looks at the people
  const load=async()=>{const me=++gen,todo=[...new Set(BEATS.slice(n).map(b=>b.place))];
   for(const k of todo){const town=k==='day'||k==='eve',half=v.w/2+(town?90:8),x0=Math.max(-300,(town?220:200)-half),x1=Math.min(700,(town?220:200)+half),b=town?[x0,-110,x1-x0,1720]:[x0,0,x1-x0,850];
    const p=await bitmap(PLACE[k](),b,Math.min(K*D*1.1,Math.sqrt(5.2e6/(b[2]*b[3]))));if(over||me!==gen)return;if(p){free(bg[k]);bg[k]=p}}};
  const free=p=>{if(p)p.c.width=p.c.height=0};
  async function things(){const s=garmentSVG(TEE),b=(s.match(/viewBox="([^"]+)"/)||[,'0 0 400 440'])[1].split(/[ ,]+/).map(Number),k=Math.min(2.6,K*D*1.25);
   const jobs=[['tee',s.replace(/^\s*<svg[^>]*>/,'').replace(/<\/svg>\s*$/,''),b,Math.min(1.4,k*.5)],...INTRO.names.map(m=>{const[a,x,y]=INTRO.prop(m);return[m,a,[0,0,x,y],m==='rays'?1:k]})];
   await Promise.all(jobs.map(async([m,a,x,z])=>{const p=await bitmap(a,x,z);if(!over)pics[m]=p}))}

  /* ---------- one frame ---------- */
  function paint(){const b=BEATS[n],p=bg[b.place];g.T=T;M=b.cam(t,v);const z=K*M[2],hw=W/2/z,hh=H/2/z;
   cx.setTransform(D,0,0,D,0,0);cx.fillStyle=INK;cx.fillRect(0,0,W,H);cx.setTransform(D*z,0,0,D*z,D*(W/2-M[0]*z),D*(H/2-M[1]*z));
   if(p){cx.drawImage(p.c,p.x,p.y,p.w,p.h);g.v=v;b.draw(t,g)}
   // a short dip to dark whenever the place changes. In calm mode also where the camera would travel.
   const was=BEATS[n-1]?.place,will=BEATS[n+1]?.place;let a=b.place===was?0:1-seg(t,0,.35);if(will&&will!==b.place)a=Math.max(a,seg(t,b.d-.3,b.d));if(calm&&b.dip)a=Math.max(a,1-lim(Math.abs(t-b.dip)/.3));
   if(a>0){cx.setTransform(D,0,0,D,0,0);cx.globalAlpha=a;cx.fillStyle='#1b1024';cx.fillRect(0,0,W,H);cx.globalAlpha=1}}
  const px=([x,y])=>[W/2+(x-M[0])*K*M[2],H/2+(y-M[1])*K*M[2]];
  let sx=-1,sy=-1,bw=0,bh=0,low=0;
  function talk(){const b=BEATS[n],N=b.note,i=ended?-1:b.lines.reduce((r,l,j)=>t>=l[0]?j:r,-1),nt=!ended&&N&&t>=N[0]&&t<N[1];
   if(note._on!==!!nt){note._on=!!nt;note.classList.toggle('on',!!nt);if(nt)note.textContent=N[2]}
   if(i!==line){line=i;if(i<0){say.className='inSay';return}const[,who,words]=b.lines[i];say.className='inSay '+who;void say.offsetWidth;box.firstChild.textContent=NAME[who];box.lastChild.textContent=words;
    // the bubble hugs its words, also when they need two lines
    say.style.width='';const rg=document.createRange();rg.selectNodeContents(box.lastChild);say.style.width=Math.ceil(Math.max(rg.getBoundingClientRect().width,46))+38+'px';say.classList.add('on');bw=say.offsetWidth;bh=say.offsetHeight;low=q('.inSkip').offsetTop+52;sx=-1}
   if(i<0)return;const[hx,hy]=px(head[b.lines[i][1]]||[200,400]),x=Math.round(lim(hx-bw/2,10,W-bw-10)),y=Math.round(Math.max(low,hy-bh-18));
   if(x!==sx||y!==sy){sx=x;sy=y;say.style.transform=`translate(${x}px,${y}px)`;box.style.setProperty('--tip',Math.round(lim(hx-x,28,bw-28))+'px')}}
  function cues(a,b){const B=BEATS[n];for(const[at,name,amt]of B.sfx||[])if(at>a&&at<=b)SFX.play(name,amt);if(B.hush&&a<B.hush&&b>=B.hush)SFX.beat.stop(.15);
   const s=B.stitch&&b>=B.stitch[0]&&b<B.stitch[1];if(!!s!==sewing){sewing=!!s;if(s){SFX.stitch.start();SFX.stitch.speed(.45)}else SFX.stitch.stop()}}
  const quiet=()=>{if(sewing){sewing=false;SFX.stitch.stop()}};
  function next(){quiet();bars[n].style.transform='none';if(n===BEATS.length-1)return theEnd();n++;t=0;line=-2;const m=BEATS[n].music;if(m)SFX.beat.start(m)}
  function loop(now){if(over)return;if(!w.isConnected)return finish();raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000||0);last=now;T+=dt;
   try{
    if(!bg[BEATS[n].place]&&(wait0+=dt)<2.5){paint();return}wait0=0;       // the picture is still being made: hold the clock for a moment
    if(!ended){const a=t;t+=dt;cues(a,t);if(t>=BEATS[n].d)next();if(!ended)bars[n].style.transform=`scaleX(${lim(t/BEATS[n].d).toFixed(3)})`}
    paint();talk()}catch(e){console.error('intro',e);finish()}}            // whatever goes wrong: the game starts

  function theEnd(){ended=true;t=BEATS[n].d;quiet();w.classList.add('fin');
   const c=el('div','inEnd',`<h2>Build it taller <br>than his.</h2><button class="btn big">${first?'Make my first design':'Back to my tower'}</button>`);w.appendChild(c);c.querySelector('button').onclick=()=>{SFX.play('tap');finish()}}
  function finish(){if(over)return;over=true;cancelAnimationFrame(raf);quiet();removeEventListener('keydown',key,true);removeEventListener('resize',resized);clearTimeout(size);
   SFX.beat.start('home');w.classList.add('bye');if(had)document.body.dataset.full=had;else delete document.body.dataset.full;
   setTimeout(()=>{w.remove();on=null;[...Object.values(bg),...Object.values(pics)].forEach(free)},calm?0:200);setTimeout(FLOW.next,300);ok(true)}

  const tap=()=>{const x=performance.now();if(ended||x-tapAt<280)return;tapAt=x;SFX.play('tap',.5);next()};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();finish()}else if(!e.repeat&&(e.key===' '||e.key==='Enter'||e.key==='ArrowRight')){e.preventDefault();e.stopPropagation();ended?finish():tap()}};
  const resized=()=>{fit();clearTimeout(size);size=setTimeout(load,160)};
  w.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))tap()});q('.inSkip').onclick=()=>{SFX.play('tap');finish()};
  addEventListener('keydown',key,true);addEventListener('resize',resized);
  try{fit();things();load()}catch(e){console.error('intro',e);return finish()}
  SFX.beat.start('home');last=performance.now();raf=requestAnimationFrame(loop);
  w._lab={go(i,at=0){n=i;t=at;line=-2;ended=false},get n(){return n},get t(){return t},get ready(){return Object.keys(bg).length}};   // for tests
 })};
RR.introLab={BEATS};
})();
