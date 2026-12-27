// THE LIVING TOWER: camera, everyone who walks, sews and shops, and the buttons that sit inside the building.
// World units: 400 wide. y=0 is the bottom of the shop storey and up is negative, so floor i sits at -(SHOP_H+FLOOR_H*(i+1)).
// One canvas for the picture, one DOM layer for the buttons. Both follow the same camera, moved by transform only.
RR.world=(()=>{
const SHOP_H=214,FLOOR_H=150,SLAB=12,SHOPW=26,ROOF_H=170,STREET=38,LIFT=19,STX=[108,160,212,264],TILL=262,FACE="Lilita,'Arial Rounded MT Bold',sans-serif";
const R=Math.random,TAU=6.2832,mix=(a,b,k)=>a+(b-a)*k,ease=k=>1-(1-k)*(1-k),back=k=>{k=Math.min(1,k)-1;return 1+2.7*k*k*k+1.7*k*k},pick=a=>a[Math.floor(R()*a.length)];
const met=c=>c.r!=='s'||crewLv(c.id)>0;            // a secret person is never seen before you have them
const floorTop=i=>-(SHOP_H+FLOOR_H*(i+1)),floorWalk=i=>floorTop(i)+FLOOR_H-SLAB,SW=-SHOPW;

/* ---------- things people say ---------- */
const SAY={
 worker:['My thumb is a pincushion.','I dream in zigzag.','Is it lunch? It feels like lunch.','Sewing this one with love. And coffee.','Oops. Nobody saw that.','Do I get a free one?','I named this machine Brenda.','Left sleeve, right sleeve, repeat.','Who took my good scissors?','Faster? I AM fast!','I can sew with my eyes closed. Ouch.','Look boss, no hands! Just kidding.'],
 boss:['I run this floor. You own it. Deal?','Great work, everybody! I did nothing!','This is my serious face.','I put the fun in funnel neck.','Meeting in five. Bring snacks.','We are ahead of schedule. What schedule?'],
 cust:['I came for one. I leave with six.','My closet is crying. Happy tears.','Does it come in "expensive"?','My ex will see me in this.','I only wanted to use the toilet.','Take my money. Gently.','I have a coupon from 1998.','Is this the line? I love lines.','Mom said one thing. ONE.','I will wear this to bed.','Smells like new clothes. Yum.','Do I look famous yet?','My dog needs one too.'],
 wait:['Hello? Any clothes?','Nice empty rack. Very modern.','I can wait. I have snacks.'],
 hero:['One day, a skyscraper!','I drew that one myself!','Rent is due. Smile!','We are so back.','Did you see that stitch?','Dream big. Sew small.'],
 hired:['Hi boss! Where do I sit?','First day! Do not panic!','I brought my own needle!'],
 skate:['Can not stop! Really!'],taxi:['Beep beep, fashion!'],thief:['Coo. (My sock now.)']
};

/* ---------- state ---------- */
let root,cv,cx,ui,W=400,H=800,k=1,uH=800,padT=70,padB=140,DPR=2,ready=false,T=0,topY=0;
const cam={y:STREET,v:0,to:null,drag:false,sh:0};
const F=[];                                   // what each floor looks like right now (progress, workers, bounce, flash)
let roofY=0,build=null,nextIn=1,combo=0,comboT=0,layers=0,skip=0,uiT=0,slowT=0,frac=0,full=false,calm=false,rush=false,incNow=0;
// The secret cat: a shadow that sneaks past at night. One reused object, st 0 walks in, 1 stands and looks, 2 runs off.
const cat={on:0,x:0,y:9,dir:1,st:0,t:0,go:0,ph:0,force:0};let catT=120+Math.random()*240,catOn=false;
// The house behind the roof and who lives at the top. Scroll all the way up; three taps on the window start a story.
const nb={x:134,y:0,own:false,n:0,at:-9e9,t:9,wig:0,bub:9,kind:0,love:0,hop:9,ex:0,ey:0,tx:0,ty:0,look:0,blink:2,flick:3},SKYUP=320;
let vip=null,vipT=40,lifeT=7,till=0,tillShow=0,spawnT=.6,hudX=60,hudY=40,shopSq=0,shopFlash=0,shopCheer=0,boxes=0,dropLook=false;
const hero={at:'shop',x:345,y:SW,tx:345,dir:-1,ride:0,y0:0,pose:'idle',poseT:0,idleT:4,busy:0,mood:'happy'};
const pool=(n,mk)=>Array.from({length:n},mk);
const bits=pool(280,()=>({on:0,x:0,y:0,vx:0,vy:0,g:0,r:0,vr:0,t:0,life:1,s:4,c:'#fff',k:0}));let bitI=0;
const pops=pool(26,()=>({on:0,x:0,y:0,t:0,life:1,s:14,c:'#fff',txt:''}));let popI=0;
const pieces=pool(26,()=>({on:0,i:0,x:0,y:0,x0:0,y0:0,st:0,t:0,slot:0}));
const coins=pool(24,()=>({on:0,x:0,y:0,sx:0,sy:0,t:0,d:0}));let coinI=0;
const cust=pool(12,()=>({on:0,who:null,x:0,y:0,dir:1,st:0,t:0,tx:0,sp:60,mood:'happy',i:-1,top:null,pants:null,hat:null,carry:null,ph:0,q:0,h:92,lane:0,spot:-1}));
const queue=[];
const bubbles=pool(8,()=>({on:0,o:null,x:0,y:0,lines:[],w:0,h:0,t:0,life:2.6,key:0}));let bubI=0;
const banner={t:9,txt:'',y:0,w:0,c:''};
// Shop rack: two rails. A slot holds the floor number of the piece hanging there, or -1.
const RAIL=[[96,-150],[96,-92]],SPOTS=[86,126,166,206],LANE=[-6,3,10],PER=9,SLOT=pool(PER*2,()=>-1),SLOTT=pool(PER*2,()=>0);
const slotX=s=>RAIL[s/PER|0][0]+(s%PER)*GAP,slotY=s=>RAIL[s/PER|0][1];

/* ---------- small drawing helpers ---------- */
let _font='';
const unsave=()=>{cx.restore();_font=''};               // restore() also brings back the old font
const setFont=(s,f)=>{const v=s+'px '+(f||FACE);if(v!==_font){cx.font=v;_font=v}};
const inkText=(s,x,y,size,col,w=4)=>{setFont(size);cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=w;cx.strokeStyle=INK;cx.strokeText(s,x,y);cx.fillStyle=col;cx.fillText(s,x,y)};
const rr=(x,y,w,h,r)=>{cx.beginPath();cx.roundRect(x,y,w,h,r)};
const ink=(fill,w=3)=>{cx.fillStyle=fill;cx.fill();cx.lineWidth=w;cx.strokeStyle=INK;cx.stroke()};
const art=(key,svg,w,h)=>sprite('w~'+key,()=>svg,w,h);
const G0=g=>G[g]?.k||'top';

// Persons: one shared options object, so a crowd costs no garbage.
const PO={who:null,x:0,y:0,h:0,dir:1,pose:'idle',t:0,mood:'happy',top:null,pants:null,hat:null,carry:null,seed:0};
function person(who,x,y,h,dir,pose,t,mood,top,pants,hat,carry){
 PO.who=who;PO.x=x;PO.y=y;PO.h=h;PO.dir=dir;PO.pose=pose;PO.t=t;PO.mood=mood||'happy';PO.carry=carry||null;PO.still=pose==='hold';
 if(who==='hero')PO.top=PO.pants=PO.hat=undefined;else{PO.top=top||null;PO.pants=pants||null;PO.hat=hat||null}          // undefined = the outfit in S.hero
 if(typeof drawPerson==='function'){try{drawPerson(cx,PO);_font='';return}catch(e){oops('drawPerson',e)}}
 dummy(who,x,y,h,pose,t,top)}
const _oops={};const oops=(n,e)=>{if(!_oops[n]){_oops[n]=1;console.error('world: '+n,e)}};
function dummy(who,x,y,h,pose,t,top){const s=h/96,b=pose==='idle'?Math.sin(t*3):pose==='sew'?Math.sin(t*14):Math.abs(Math.sin(t*9))*4;rr(x-13*s,y-58*s-b,26*s,44*s,9*s);ink(top?.color||'#7a6cc4');cx.beginPath();cx.arc(x,y-74*s-b,17*s,0,TAU);ink('#e9b58a');cx.fillStyle=INK;cx.fillRect(x-9*s,y-14*s,6*s,14*s);cx.fillRect(x+3*s,y-14*s,6*s,14*s)}
// Room painters live in rooms.js. If one is missing or breaks, a plain box keeps the game playable.
function room(name,a,b,c,d,e,f,g){const fn=typeof ROOMS!=='undefined'&&ROOMS[name];if(fn){try{fn.call(ROOMS,cx,a,b,c,d,e,f,g);_font='';return true}catch(err){oops('ROOMS.'+name,err)}}return false}
const WALL=['#ffd9a8','#a8d8e8','#ffc2b5','#cdbdf0','#b9e3b0','#f5c6e0','#ffe49a'];
function drawSky(){if(room('sky',400,uH,topY,T))return;const g=cx.createLinearGradient(0,0,0,uH);g.addColorStop(0,'#4c3b8f');g.addColorStop(.6,'#ff9a76');g.addColorStop(1,'#ffd08a');cx.fillStyle=g;cx.fillRect(0,0,400,uH)}
function drawFloorBack(i,y,tier){if(room('floor',i,0,y,tier,T))return;cx.fillStyle=WALL[i%7];cx.fillRect(0,y,400,FLOOR_H);cx.fillStyle='#5b4a6e';cx.fillRect(0,y,38,FLOOR_H);cx.fillStyle='#a8713f';cx.fillRect(0,y+FLOOR_H-SLAB,400,SLAB);cx.strokeStyle=INK;cx.lineWidth=3;cx.strokeRect(0,y,400,FLOOR_H)}
function drawStation(i,x,y,tier,p,on){if(room('station',i,x,y,tier,p,on,T))return;rr(x-24,y-32,48,7,3);ink('#c98c4f');cx.fillStyle=INK;cx.fillRect(x-20,y-25,4,25);cx.fillRect(x+16,y-25,4,25);rr(x-12,y-50+(on?Math.sin(T*30):0),24,18,4);ink('#f95348')}

/* ---------- effects ---------- */
const CONF=['#f95348','#ffc531','#46c5bd','#a06bff','#ff8aa0','#7ee08a'];
// kinds: 0 dot, 1 paper, 2 thread, 3 spark, 4 dust
function bit(kind,x,y,vx,vy,g,life,s,c){const b=bits[bitI=(bitI+1)%bits.length];b.on=1;b.k=kind;b.x=x;b.y=y;b.vx=vx;b.vy=vy;b.g=g;b.t=0;b.life=life;b.s=s;b.c=c;b.r=R()*TAU;b.vr=(R()-.5)*14}
const party=(x,y,n,w=0)=>{if(calm)n=n/6|0;for(let j=0;j<n;j++)bit(1,x+(R()-.5)*w,y,(R()-.5)*260,-80-R()*220,380,1.1+R()*.8,4+R()*4,CONF[j%6])};
const sparks=(x,y,n,c)=>{if(calm)n=n/3|0;for(let j=0;j<n;j++){const a=R()*TAU,v=40+R()*110;bit(3,x,y,Math.cos(a)*v,Math.sin(a)*v,60,.35+R()*.3,3+R()*3,c||'#ffe27a')}};
const threads=(x,y,n,c)=>{for(let j=0;j<n;j++)bit(2,x,y,(R()-.5)*150,-60-R()*110,330,.5+R()*.3,7+R()*6,c)};
const dust=(x,y,n,w)=>{if(calm)n=n/4|0;for(let j=0;j<n;j++){const s=R()<.5?-1:1;bit(4,x+(R()-.5)*w,y-R()*4,s*(20+R()*90),-10-R()*36,0,.6+R()*.5,7+R()*11,'#f1dfc6')}};
function pop(txt,x,y,s,c,life=.9){const p=pops[popI=(popI+1)%pops.length];p.on=1;p.txt=txt;p.x=clamp(x,34,366);p.y=y;p.s=s;p.c=c||'#fff';p.t=0;p.life=life}
function coinTo(x,y,n){if(calm)return;for(let j=0;j<n;j++){const c=coins[coinI=(coinI+1)%coins.length];c.on=1;c.sx=x+(R()-.5)*20;c.sy=y;c.t=-j*.06;c.d=(R()-.5)*60}}
function shout(txt,y,c){banner.t=0;banner.txt=txt;banner.y=y;banner.c=c||'#f95348';banner.w=0;SFX.buzz(30)}
const shake=(n=5)=>{if(!calm)cam.sh=Math.max(cam.sh,n)};
// Speech bubble. o is anything with x and y (feet) that may walk around. top = how high above the feet it floats.
function say(o,txt,top=92,life=2.6){let open=0,old=null;for(const q of bubbles)if(q.on){if(q.o===o)q.on=0;else{open++;if(!old||q.t>old.t)old=q}}if(open>1)old.t=Math.max(old.t,old.life-.12);   // two at a time is chat, three is noise
 const b=bubbles[bubI=(bubI+1)%bubbles.length];b.on=1;b.o=o;b.top=top;b.t=0;b.life=life;cx.font='900 11.5px Nunito,sans-serif';_font='';b.lines.length=0;let l='';
 for(const w of txt.split(' ')){const n=l?l+' '+w:w;if(cx.measureText(n).width>118&&l){b.lines.push(l);l=w}else l=n}b.lines.push(l);b.w=0;for(const s of b.lines)b.w=Math.max(b.w,cx.measureText(s).width);b.w+=16;b.h=b.lines.length*13+10}
const talking=o=>bubbles.some(b=>b.on&&b.o===o&&b.t<b.life-.4);

// A cast of 44 faces for helpers and shoppers: enough to feel like a crowd, few enough to stay in the picture cache.
const FACES=44,_faces=[],face=n=>_faces[n%=FACES]||(_faces[n]={seed:n*37+5});

/* ---------- floors: keep the picture in step with the real state ---------- */
const newF=()=>({n:0,tier:0,p:[0,.45,.2,.7],show:[0,0,0,0],stT:[-9,-9,-9,-9],jig:[0,0,0,0],wk:[null,null,null,null],sq:0,flash:0,cheer:0,d:null,sp:null,key:'',boss:null,bossT:-9,bo:{x:62,y:0},dom:null,vis:false,hint:R()*3});
const mini=(d,key)=>d?sprite('gm~'+key,()=>garmentSVG(d,{lite:true}).replace(/<ellipse cx="200"[^>]*fill="#000"[^>]*>/,''),40,44)   /* no ground shadow: these hang and fly */:null;
function sync(i,quiet){const f=S.floors[i],w=F[i]||(F[i]=newF()),n=stationsAt(f.lv);
 if(w.d!==f.design){w.d=f.design;w.key=designKey(f.design);w.sp=null}
 if(!w.sp&&w.d)w.sp=mini(w.d,w.key);
 w.tier=tierAt(f.lv);
 if(w.n!==n){for(let j=w.n;j<n;j++)w.stT[j]=quiet||w.n===0?-9:T;w.n=n}
 if(f.hired)for(let j=0;j<n;j++)if(!w.wk[j])w.wk[j]={x:quiet?STX[j]:LIFT,y:0,tx:STX[j],wait:quiet?0:j*.35,wave:quiet?0:.8,who:face(i*4+j+S.city*9),ph:R()*9};
 if(w.boss!==f.boss){w.boss=f.boss;w.bossT=quiet?-9:T}
 return w}
function rebuild(){fitRails();F.length=0;S.floors.forEach((f,i)=>sync(i,true));build=null;nextIn=1;roofY=nb.y=roofTo();SLOT.fill(-1);for(const c of cust)c.on=0;for(const p of pieces)p.on=0;queue.length=0;boxes=0;tillShow=0;vip=null;cat.on=0;for(const l of [pops,bubbles,coins])for(const p of l)p.on=0;
 frac=clamp(S.stock/stockMax(),0,1);if(S.floors.some(f=>f.hired))for(let n=rackWant();n-->0;)putRack(stockedFloor());
 hero.at=heroHome();hero.x=hero.tx=hero.at==='shop'?heroX():heroNook();hero.y=walkOf(hero.at);if(ui)makeDom()}
const slots=()=>S.floors.length+(nextFloor()!=null?1:0);
const roofTo=()=>-(SHOP_H+FLOOR_H*slots());
const walkOf=a=>a==='shop'?SW:floorWalk(a);
const heroX=()=>S.shop.boss?368:350,heroNook=()=>S.floors[0]?.boss?150:82;   // where the hero waits
const heroHome=()=>S.floors.length===1&&!S.floors[0].hired?0:'shop';
const stockedFloor=()=>{let n=0,r=0;for(let i=0;i<S.floors.length;i++)if(S.floors[i].hired&&R()*++n<1)r=i;return r};

/* ---------- shop racks ---------- */
let GAP=18;
// The painters know where the rails hang. They may move them when the shop gets a new look.
function fitRails(){if(typeof ROOMS==='undefined'||!ROOMS.racks)return;try{const l=ROOMS.racks(S.shop.lv);if(!l||l.length<2)return;l.slice(0,2).forEach((q,n)=>{RAIL[n][0]=q.x+15;RAIL[n][1]=q.y-SHOP_H});GAP=(Math.min(l[0].w,l[1].w)-30)/(PER-1)}catch(e){oops('ROOMS.racks',e)}}
let rackN=0;
const rackWant=()=>S.floors.some(f=>f.hired)?Math.round(mix(5,SLOT.length,frac)):SLOT.length;
function freeSlot(){const o=R()*SLOT.length|0;for(let j=0;j<SLOT.length;j++){const s=(o+j)%SLOT.length;if(SLOT[s]===-1)return s}return -1}
function putRack(i,s=freeSlot()){if(s<0)return;if(SLOT[s]<0)rackN++;SLOT[s]=i;SLOTT[s]=T}
function takeRack(near){let b=-1,bd=1e9;for(let s=0;s<SLOT.length;s++)if(SLOT[s]>=0){const d=Math.abs(slotX(s)-near)+(s<PER?14:0);if(d<bd){bd=d;b=s}}if(b<0)return -1;const i=SLOT[b];SLOT[b]=-1;rackN--;return i}

/* ---------- a finished piece: hops off the machine, rides the lift, lands on a rack ---------- */
function makePiece(i,x){const w=F[i],y=floorWalk(i);if(w.vis){sparks(x,y-52,5);if(!calm)threads(x,y-46,3,S.floors[i].design?.color||'#fff')}
 let p=null,n=0;for(const q of pieces){if(!q.on)p=p||q;else n++}
 if(!p||(!w.vis&&n>12)){land(i,-1);return}
 p.on=1;p.i=i;p.st=0;p.t=0;p.x0=p.x=x;p.y0=p.y=y-50;p.slot=-1}
function land(i,slot){if(slot>=0&&SLOT[slot]===-2){SLOT[slot]=-1;putRack(i,slot)}else if(rackN<rackWant())putRack(i);else{for(let j=0;j<3;j++){const s=R()*SLOT.length|0;if(SLOT[s]>=0){SLOT[s]=i;SLOTT[s]=T;break}}}}
function movePieces(dt){for(const p of pieces)if(p.on){p.t+=dt;
  if(p.st===0){const q=p.t/.45;if(q>=1){p.st=1;p.t=0;p.x=LIFT;p.y0=p.y=floorWalk(p.i)-44}else{p.x=mix(p.x0,LIFT,ease(q));p.y=mix(p.y0,floorWalk(p.i)-44,q)-Math.sin(q*3.14)*34}}
  else if(p.st===1){const v=330+p.t*1100;p.y+=v*dt;if(p.y>SW-90){p.y0=p.y=SW-90;p.x0=LIFT;p.t=0;p.st=2;p.slot=rackN<rackWant()?freeSlot():-1;if(p.slot>=0)SLOT[p.slot]=-2;p.tx=p.slot>=0?slotX(p.slot):120+R()*120;p.ty=p.slot>=0?slotY(p.slot)+16:SW-104}}
  else{const q=p.t/.3;if(q>=1){p.on=0;land(p.i,p.slot)}else{p.x=mix(p.x0,p.tx,q);p.y=mix(p.y0,p.ty,q)-Math.sin(q*3.14)*26}}}}

/* ---------- customers ---------- */
const crowdMax=()=>Math.min(rush?10:8,2+Math.floor(S.shop.lv/8)+Math.floor(S.floors.length*.6)+(rush?3:0));
function spawn(force){let c=null,n=0,look=0;for(const q of cust){if(!q.on)c=c||q;else{n++;if(q.st<2)look++}}
 if(!c||(!force&&(n>=crowdMax()||look>rackN+1||look>4)))return null;
 // Everybody gets their own spot at the rack and nobody has a double in the shop.
 let sp=R()*4|0,j=0;for(;j<4&&cust.some(q=>q.on&&q.spot===sp);j++)sp=(sp+1)%4;if(j===4){if(!force)return null;sp=-1}
 const g=R()<.12?pick(CREW):null;let who=g&&met(g)&&g.id!==S.shop.boss&&typeof LOOKS!=='undefined'&&LOOKS[g.id]?g.id:face(R()*FACES|0);for(j=0;j<5&&cust.some(q=>q.on&&q.who===who);j++)who=face(R()*FACES|0);
 c.on=1;c.who=who;c.spot=sp;c.lane=0;c.guest=typeof c.who==='string';c.x=-30-R()*20;c.y=LANE[0];c.dir=1;c.st=0;c.t=0;c.tx=sp<0?100+R()*120:SPOTS[sp]+R()*8-4;c.sp=62+R()*22+Math.min(26,S.shop.lv*.6);c.mood='happy';c.i=-1;c.top=c.pants=c.hat=c.carry=null;c.ph=R()*9;c.h=87+R()*7;return c}
const wear=c=>{const d=S.floors[c.i]?.design;if(!d)return;const g=G0(d.garment);if(g==='pants')c.pants=d;else if(g==='top')c.top=d;else c.hat=d};
function moveCust(dt){spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.5,2.6/(1+S.shop.lv*.05+S.floors.length*.15))*(.7+R()*.6)*(rush?.5:1)}
 for(const c of cust)if(c.on){c.t+=dt;const ly=LANE[c.lane];if(c.y!==ly)c.y=Math.abs(ly-c.y)<.4?ly:mix(c.y,ly,1-Math.exp(-dt*7));
  if(c.st===0){c.x+=c.sp*dt;if(c.x>=c.tx){c.st=1;c.t=0;c.wait=.5+R()*.9}}
  else if(c.st===1){if(c.t>c.wait){const i=takeRack(c.x);if(i>=0){c.i=i;c.carry=S.floors[i]?.design||null;c.st=2;c.t=0;c.spot=-1;c.lane=1;c.mood='love';queue.push(c);if(shopVis&&!calm)sparks(c.x,SW-70,4,'#fff')}
    else{c.t=c.wait-.12;c.dir=R()<.15?-c.dir:c.dir;if(R()<.03)c.mood='meh';if(R()<.006&&shopVis&&!talking(c))say(c,pick(SAY.wait),c.h+4)}}}
  else if(c.st===2){const q=queue.indexOf(c),tx=TILL-q*36;c.dir=tx>=c.x?1:-1;const d=tx-c.x,v=(c.sp+60)*dt;if(Math.abs(d)<=v){c.x=tx;c.dir=1;c.walk=0;if(q===0){c.st=3;c.t=0}}else{c.x+=Math.sign(d)*v;c.walk=1}}
  else if(c.st===3){if(c.t>.22){payUp(c);c.st=4;c.t=0;queue.shift()}}
  else if(c.st===4){if(c.t>.55){c.st=5;c.dir=-1;c.lane=2}}
  else{c.x-=96*dt;if(c.x<-40)c.on=0}}}
let shopVis=true,paying=false;                    // paying: this 'sale' event comes from our own customer
function payUp(c){wear(c);c.carry=null;c.mood='love';paying=true;const n=RR.checkout()||tillShow;paying=false;if(n>0)showSale(n);if(shopVis)sparks(c.x,SW-50,7,'#fff')}
let saleN=0;
function showSale(n){tillShow=0;till=1;if(!shopVis)return;pop('+'+money(n),TILL-6,SW-86,18,'#8dff9a',1.1);coinTo(TILL+20,SW-60,2);if(T-saleN>.5){saleN=T;if(!layers)SFX.play('till')}}

/* ---------- the hero ---------- */
function heroGo(at,x){hero.tx=x;if(hero.at!==at){hero.y0=hero.y;hero.at=at;hero.ride=.38;hero.x=LIFT;hero.dir=1}}
function moveHero(dt){const h=hero;if(h.ride>0){h.ride=Math.max(0,h.ride-dt);h.y=mix(walkOf(h.at),h.y0,h.ride/.38);return}
 h.y=walkOf(h.at);h.poseT-=dt;h.busy-=dt;const d=h.tx-h.x,v=(h.busy>0?300:70)*dt;
 if(Math.abs(d)>v){h.x+=Math.sign(d)*v;h.dir=d>0?1:-1;h.walk=1}else{h.x=h.tx;h.walk=0}
 if(h.busy<-5&&h.at!==heroHome()){heroGo(heroHome(),heroHome()==='shop'?heroX():heroNook());h.busy=.8}
 if(h.busy<0&&(h.idleT-=dt)<0){h.idleT=4+R()*5;if(R()<.5){h.pose='wave';h.poseT=1.4}else if(h.at==='shop'){h.tx=S.shop.boss?362+R()*10:346+R()*24}}
 if(!h.walk&&h.busy<0)h.dir=h.at==='shop'?-1:1}
const heroCheer=t=>{hero.pose='cheer';hero.poseT=Math.max(hero.poseT,t)};

/* ---------- street life ---------- */
let lifeNext='';const life={k:'',x:0,y:0,v:0,t:0,who:null,got:0,said:0};
function moveLife(dt){if(!S.floors.length)return;
 if(!life.k){lifeT-=dt;if(lifeT<0){lifeT=9+R()*9;const kinds=['taxi','skate','walk','walk'];if(rackN>3)kinds.push('bird','bird');life.k=lifeNext||pick(kinds);lifeNext='';life.t=0;life.got=0;life.said=0;const l=R()<.5;life.v=(l?1:-1)*({taxi:150,skate:135,walk:44,bird:0}[life.k]);life.x=l?-70:470;life.y=life.k==='taxi'?35:life.k==='skate'?24:14;life.who=face(R()*FACES|0);if(life.k==='bird'){life.x=-30;life.y=-120;life.s=R()*PER|0}}}
 else{life.t+=dt;if(life.k==='bird'){const a=slotX(life.s+PER)+4,q=life.t;if(q<1.6){life.x=mix(-30,a,ease(q/1.6));life.y=mix(-190,SW-34,ease(q/1.6))+Math.sin(q*9)*4}else if(q<3){life.got=q>2.3?1:0;if(q>2.3&&!life.said){life.said=1;if(shopVis){say(life,pick(SAY.thief),34,2);SFX.play('thief')}}}else{life.x+=(-90-(q-3)*120)*dt;life.y-=95*dt;if(life.x<-60)life.k=''}}
  else{life.x+=life.v*dt;if(!life.said&&life.k==='skate'&&life.x>140&&life.x<240&&R()<.02){life.said=1;say(life,pick(SAY.skate),92,1.6)}if(life.x<-80||life.x>480)life.k=''}}}
function moveVip(dt){if(!vip){if(S.drops<1||build)return;vipT-=dt;if(vipT<0){vipT=60+R()*40;const l=R()<.5,c=pick(CREW.filter(c=>met(c)&&whereIs(c.id)==null));vip={who:c.id,n:c.n,x:l?-40:440,y:10,dir:l?1:-1,t:0,got:0,life:12};if(shopVis)SFX.play('bell')}return}
 vip.t+=dt;const v=480/vip.life;vip.x+=vip.dir*(vip.got?v*2.2:v)*dt;if(R()<dt*9)bit(3,vip.x+(R()-.5)*44,vip.y-20-R()*80,0,-18,0,.6,4,'#ffe27a');if(vip.x<-60||vip.x>460)vip=null}
function catchVip(){if(!vip||vip.got)return;vip.got=1;const n=steady()*30;S.stats.vips++;RR.earn(n,'vip');pop('+'+money(n),vip.x,vip.y-158,26,'#ffe27a',1.6);party(vip.x,vip.y-70,26);say(vip,pick(['Best shop in town!','Keep the change!','No photos. OK, one photo.','I was never here.']),106,2);SFX.play('cash',1);SFX.buzz(25);UI.fly('coin',{x:rootX+vip.x*k,y:(vip.y-70-topY)*k},10);RR.emit('vip',{n})}

// She waits until the street is in view and nothing covers it. Missed her? She comes back much later.
function catIn(force){cat.on=1;cat.force=force;cat.dir=R()<.5?1:-1;cat.x=cat.dir>0?-46:446;cat.go=cat.dir>0?150+R()*50:200+R()*50;cat.st=cat.t=cat.ph=0;catT=480+R()*360}
function moveCat(dt){if(!cat.on){if(catOn&&!build&&(catT-=dt)<0){catT=0;if(shopVis&&!layers&&!vip)catIn(0)}return}
 cat.t+=dt;if(cat.st===1){if(cat.t>1.6){cat.st=2;cat.t=0}return}
 const v=(cat.st?135:72)*dt;cat.x+=cat.dir*v;cat.ph+=v*(cat.st?.17:.2);
 if(!cat.st&&(cat.go-cat.x)*cat.dir<=0){cat.x=cat.go;cat.st=1;cat.t=0}
 if(cat.x<-60||cat.x>460)cat.on=0}
function catchCat(){if(!cat.on)return;cat.on=0;const n=calm?6:26;for(let j=0;j<n;j++){const a=R()*TAU,v=20+R()*80;bit(j%2?4:3,cat.x+(R()-.5)*34,cat.y-24+(R()-.5)*24,Math.cos(a)*v,Math.sin(a)*v-20,0,.5+R()*.5,j%2?5+R()*8:4+R()*4,j%2?'#2a1b45':j%3?'#b79cff':'#ffd23c')}
 SFX.play('pop');SFX.buzz(20);RR.catchCat(!!cat.force)}

/* ---------- the window at the very top ---------- */
const nbSeen=()=>!demo&&nb.y-430<topY+uH&&(build?nb.y+316:nextFloor()!=null?nb.y+152:nb.y-20)>topY;   // the scaffolding is open, so the house shows through it
function moveNb(dt){nb.y=mix(nb.y,roofTo(),1-Math.exp(-dt*3));nb.t+=dt;nb.bub+=dt;nb.hop+=dt;nb.love-=dt;nb.wig*=Math.exp(-dt*3.4);
 if((nb.look-=dt)<0){nb.look=2.5+R()*3;nb.tx=(R()-.5)*1.6;nb.ty=(R()-.4)*.9}                                    // nobody tapped for a while: she looks around
 const q=1-Math.exp(-dt*9);nb.ex=mix(nb.ex,nb.tx,q);nb.ey=mix(nb.ey,nb.ty,q);
 if((nb.blink-=dt)<-.16)nb.blink=1.8+R()*3.4;if((nb.flick-=dt)<-.7)nb.flick=2.5+R()*4}
function tapWindow(x,y){if(demo||build)return false;const dx=x-nb.x,dy=y-(nb.y-345),d=Math.hypot(dx,dy)||1;nb.tx=dx/d*Math.min(1,d/60);nb.ty=dy/d*Math.min(1,d/60);nb.look=2.6;
 if(Math.abs(dx)>54||dy<-50||dy>62)return false;
 const at=performance.now();nb.n=at-nb.at<2500?nb.n+1:1;nb.at=at;nb.t=nb.hop=0;nb.wig=1;nb.blink=1.5;SFX.play('pop');SFX.buzz(10);
 if(nb.n<3){nb.kind=nb.n;nb.bub=0;if(nb.n===2){nb.love=2.6;sparks(nb.x+(dx>0?20:-20),nb.y-350,5,nb.own?'#ff8aa0':'#b79cff')}}
 else{nb.n=0;nb.bub=9;nb.love=1.5;sparks(nb.x,nb.y-345,14,'#ffe27a');RR.aidaDate?.()}
 return true}

/* ---------- taps ---------- */
let rootX=0;
function tapFloor(i,x,y){const f=S.floors[i],w=F[i];if(!f||!w||(build&&build.i===i))return;combo=T-comboT<.9?combo+1:1;comboT=T;
 const sx=f.hired?STX.slice(0,w.n).reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a):STX[0],j=STX.indexOf(sx),wy=floorWalk(i);
 if(!f.hired){hero.busy=2.4;heroGo(i,STX[0])}
 const r=RR.tap(i);w.sq=1;w.jig[j]=1;threads(sx,wy-44,calm?2:5,f.design?.color||'#fff');sparks(sx,wy-48,3);
 if(r?.done){pop('+'+money(r.v),sx,wy-104,24,'#ffe27a',1.1);sparks(sx,wy-60,10);SFX.play('pop');SFX.buzz(18)}
 else{if(f.hired&&r)pop('+'+money(r.v),x+(R()-.5)*16,y-16,14+Math.min(8,combo*.25),'#fff',.7);SFX.play('print');SFX.buzz(8)}
 if(f.hired)w.p[j]=Math.min(.999,w.p[j]+.08);
 if(combo>=10&&combo%10===0){pop('COMBO x'+combo+'!',170,wy-118,20+Math.min(10,combo/10),pick(CONF),1.2);party(sx,wy-60,8+combo/4|0);SFX.play('perfect');shake(2)}
 // Somebody under the finger? They answer too.
 if(w.boss&&Math.abs(x-62)<24&&!talking(w.bo)){w.bo.y=wy;w.bossJ=T;say(w.bo,R()<.45?crewById(w.boss)?.d||pick(SAY.boss):pick(SAY.boss),88)}
 else if(f.hired&&w.wk[j]&&Math.abs(x-sx)<20&&y<wy-34&&combo<3&&R()<.6&&!talking(w.wk[j])){w.wk[j].y=wy;say(w.wk[j],pick(SAY.worker),118)}}
const near=(o,x,y,w,h)=>Math.abs(x-o.x)<w&&y<(o.wy??o.y)+10&&y>(o.wy??o.y)-h;
function tapAt(px,py){const x=px/k,y=py/k+topY;
 if(tapWindow(x,y))return;
 if(cat.on&&Math.abs(x-cat.x)<48&&y>cat.y-80&&y<cat.y+28){catchCat();return}
 if(vip&&!vip.got&&near(vip,x,y,40,130)){catchVip();return}
 if(life.k&&near(life,x,y,life.k==='taxi'?60:28,life.k==='bird'?44:100)){SFX.play(life.k==='taxi'?'phone':'pop');if(life.k==='bird'&&!life.got){life.t=Math.max(life.t,3);life.got=0}else if(life.k==='taxi')say(life,pick(SAY.taxi),60);else say(life,pick(life.k==='skate'?SAY.skate:SAY.cust),98);sparks(x,y,6);return}
 if(y>-SHOP_H){shopSq=.6;
  if(hero.at==='shop'&&near(hero,x,y,26,110)){hero.pose='cheer';hero.poseT=1.2;say(hero,pick(SAY.hero),100);SFX.play('pop');return}
  let b=null;for(const c of cust)if(c.on&&Math.abs(x-c.x)<20&&y>SW-104&&y<SW+14&&(!b||c.y>b.y))b=c;
  if(b){b.hop=T;b.mood='love';b.yy=1;say(b,b.guest&&R()<.6?crewById(b.who)?.d||pick(SAY.cust):pick(SAY.cust),b.h+4);SFX.play('pop');sparks(x,y,5);return}
  SFX.play('tap');sparks(x,y,4);if(full){D.shop.buy.classList.remove('nudge');void D.shop.buy.offsetWidth;D.shop.buy.classList.add('nudge')}return}
 const i=Math.floor((-y-SHOP_H)/FLOOR_H);if(i<S.floors.length)tapFloor(i,x,y);else if(i===S.floors.length&&nextFloor()!=null){SFX.play('knock');dust(x,floorWalk(i),5,40)}}

/* ---------- the buttons in the building ---------- */
const D={shop:null,next:null,roof:null,f:[]};
const el=(cls,html,x,y,w)=>{const e=document.createElement('div');e.className=cls;e.innerHTML=html;e._y=y;e.style.left=`calc(var(--u)*${x})`;if(w)e.style.width=`calc(var(--u)*${w})`;ui.appendChild(e);return e};
const PERSONIC='<svg viewBox="0 0 48 48" class="ic"><g fill="#fff" stroke="#23172c" stroke-width="3" stroke-linejoin="round"><path d="M7 45q0-19 17-19t17 19Z"/><circle cx="24" cy="15" r="11"/></g></svg>';
const panel=(at,name)=>`<b class="wname">${name}</b><button class="wlv" data-w="open:${at}" aria-label="${name}"><b></b><span></span></button><div class="wbar"><i></i><em></em></div><button class="wbuy" data-w="up:${at}" data-rep="1"><i></i><small></small><b></b></button>`;
const grab=e=>({e,lv:e.querySelector('.wlv b'),inc:e.querySelector('.wlv span'),bar:e.querySelector('.wbar i'),tip:e.querySelector('.wbar em'),buy:e.querySelector('.wbuy'),fill:e.querySelector('.wbuy>i'),n:e.querySelector('.wbuy small'),cost:e.querySelector('.wbuy b'),c:{}});
// Write to the page only when something changed.
const set=(d,key,node,v)=>{if(d.c[key]!==v){d.c[key]=v;node.textContent=v}};
const cls=(d,node,c,on)=>{const q=c+(node._id||(node._id=++clsN));if(d.c[q]!==on){d.c[q]=on;node.classList.toggle(c,on)}};let clsN=0;
const scx=(d,key,node,v)=>{v=Math.round(clamp(v,0,1)*50)/50;if(d.c[key]!==v){d.c[key]=v;node.style.transform=`scaleX(${v})`}};
const showEl=(e,on)=>{if(e._on!==on){e._on=on;e.style.display=on?'':'none'}};
const place=e=>{e.style.top=`calc(var(--u)*${e._y})`};
function makeDom(){ui.innerHTML='';D.f.length=0;
 D.shop=grab(el('wp shop',panel('shop','The Shop'),301,-SHOP_H+5,94));
 D.next=el('wnext',`<button class="wopen" data-w="unlock"><span class="wg"></span><span class="wt"><small></small><b></b></span><i></i></button>`,92,0,216);D.nb=D.next.firstChild;D.nc={c:{}};
 D.roof=el('wroof',`<button class="btn red wboss" data-w="boss">${icon('bolt')}<span></span></button><div class="wneed"></div>`,60,0,280);D.rc={c:{}};
 for(let i=0;i<S.floors.length;i++)domFloor(i);layoutDom();uiT=0}
function domFloor(i){const d=grab(el('wp',panel(i,FLOORS[i].n),301,floorTop(i)+10,94));
 d.hire=el('whire',`<button data-w="hire:${i}">${PERSONIC}<span><small>Hire helper</small><b>${money(FLOORS[i].hire)}</b></span></button>`,186,floorWalk(i)-66,110);
 d.look=el('wlook',`<button data-w="look:${i}">${icon('shirt')}<span></span></button>`,3,floorTop(i)+5,0);
 d.spot=el('wspot','',STX[0]-24,floorWalk(i)-66,48);D.f[i]=d;return d}
function layoutDom(){for(const e of ui.children)place(e);const n=nextFloor();
 if(n!=null){const f=FLOORS[n];D.next._y=floorWalk(n)-74;place(D.next);D.nb.querySelector('small').textContent='Open the '+f.n;D.nb.querySelector('b').textContent=money(f.unlock);const d=newDraft(f.g);d.color='#c9b7dc';d.logoOn=false;D.nb.querySelector('.wg').innerHTML=garmentSVG(d,{lite:true})}
 D.roof._y=roofTo()-66;place(D.roof)}
function tickDom(){const bot=topY+uH,nf=nextFloor();
 for(let i=0;i<S.floors.length;i++){const d=D.f[i]||domFloor(i),y=floorTop(i),v=y<bot&&y+FLOOR_H>topY&&!(build&&build.i===i&&build.t<1.15),f=S.floors[i];
  showEl(d.e,v);showEl(d.hire,v&&!f.hired&&(S.stats.taps>=6||S.goal>0||i>0));if(!v){showEl(d.look,false);continue}
  const n=bulkFor(f.lv,q=>upCost(i,q)),c=upCost(i,n),st=nextStep(f.lv),pv=st?STEPS[STEPS.indexOf(st)-1]||0:0;
  set(d,'lv',d.lv,f.lv);set(d,'inc',d.inc,f.hired?money(floorInc(i))+'/s':money(floorInc(i)*FLOORS[i].cyc*1.6)+' each');set(d,'tip',d.tip,st?'x2 at '+st:'MAX!');scx(d,'bar',d.bar,st?(f.lv-pv)/(st-pv):1);
  buyBtn(d,n,c);cls(d,d.e,'close',!!st&&f.lv+n>=st);if(!f.hired)cls(d,d.hire.firstChild,'can',S.cash>=FLOORS[i].hire);
  const m=trendParts(f.design),lk=S.trend&&S.drops>0&&(m>0||i===bestLook);showEl(d.look,!!lk);if(lk){set(d,'lk',d.look.firstChild.lastChild,m?'x'+(+Math.pow(TREND_X+skill('trend')*.5,m).toFixed(1)):'New look!');cls(d,d.look.firstChild,'hot',m>0)}}
 const sv=topY+uH>-SHOP_H;showEl(D.shop.e,sv);if(sv){const L=S.shop.lv,n=bulkFor(L,shopCost),c=shopCost(n),st=(Math.floor(L/SHOP.step)+1)*SHOP.step;set(D.shop,'lv',D.shop.lv,L);set(D.shop,'inc',D.shop.inc,money(shopCap())+'/s');set(D.shop,'tip',D.shop.tip,'x1.5 at '+st);scx(D.shop,'bar',D.shop.bar,(L%SHOP.step)/SHOP.step);buyBtn(D.shop,n,c);cls(D.shop,D.shop.e,'need',full)}
 const on=nf!=null&&nextIn>.9&&!build&&floorTop(nf)<bot&&floorTop(nf)+FLOOR_H>topY;showEl(D.next,on);if(on){cls(D.nc,D.nb,'can',S.cash>=FLOORS[nf].unlock);scx(D.nc,'p',D.nb.lastChild,S.cash/FLOORS[nf].unlock)}
 const rv=!build&&roofTo()>topY&&roofTo()-ROOF_H<bot;showEl(D.roof,rv);if(rv){const b=bossReady(),won=S.won,left=cityNeed()-S.floors.length;showEl(D.roof.firstChild,b||won);showEl(D.roof.lastChild,!b&&!won);
  set(D.rc,'b',D.roof.firstChild.lastChild,won?'Next city!':'Battle '+city().rival+(S.hype<1?' '+Math.floor(S.hype*100)+'%':'!'));set(D.rc,'n',D.roof.lastChild,left>0?`${left} more floor${left>1?'s':''} to battle ${city().rival}`:`Hire every floor to battle ${city().rival}`)}}
function buyBtn(d,n,c){set(d,'cost',d.cost,money(c));set(d,'n',d.n,'+'+n);cls(d,d.buy,'can',S.cash>=c);scx(d,'fill',d.fill,S.cash>=c?0:S.cash/c)}
let bestLook=-1;

// What each in-world button does. Returns false when a held button should stop.
const no=(b,c)=>{SFX.play('knock');b.classList.remove('no');void b.offsetWidth;b.classList.add('no');if(c)pop('Need '+money(c-S.cash),200,topY+uH*.5,16,'#ffd0c8');return false};
const ACT={
 open:v=>v==='shop'?RR.openShop?.():RR.openFloor?.(+v),
 up:(v,b)=>{if(v==='shop')return RR.upgradeShop()||no(b);return RR.upgrade(+v)||no(b)},
 hire:(v,b)=>RR.hire(+v)||no(b),
 look:v=>RR.openDesign?.(+v,{}),
 unlock:(v,b)=>{const i=nextFloor();if(i==null)return;if(S.cash<FLOORS[i].unlock)return no(b);if(RR.openDesign)RR.openDesign(i,{unlock:true,done(d){if(nextFloor()===i)RR.unlock(d)}});else RR.unlock(newDraft(FLOORS[i].g))},
 boss:()=>S.won||S.hype<1?RR.openCity?.():RR.openDrop?.({boss:true})             // the city map explains the hype still missing
};
function press(b){const[a,v]=b.dataset.w.split(':');b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');if(a!=='up'&&a!=='hire')SFX.play('tap');return ACT[a](v,b)}

/* ---------- fingers ---------- */
function hands(){let id=null,x0=0,y0=0,yl=0,tl=0,t0=0,btn=null,hold=0,moved=false,held=false;const others=new Map();
 const stop=()=>{clearTimeout(hold);hold=0;btn?.classList.remove('dn')};
 const rep=n=>{hold=setTimeout(()=>{if(!btn||!btn.isConnected)return;held=true;if(press(btn)!==false)rep(n+1)},n?Math.max(55,150-n*9):380)};
 root.addEventListener('pointerdown',e=>{if(e.button>0)return;
  if(id!==null){others.set(e.pointerId,[e.clientX,e.clientY]);return}         // extra fingers only tap
  id=e.pointerId;x0=e.clientX;y0=yl=e.clientY;tl=t0=e.timeStamp;moved=held=false;cam.v=0;cam.to=null;btn=e.target.closest?.('button');if(btn){btn.classList.add('dn');if(btn.dataset.rep)rep(0)}});
 addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(!moved&&Math.hypot(e.clientX-x0,e.clientY-y0)>(btn?14:9)){moved=true;stop();cam.drag=true;yl=e.clientY}
  if(moved){const d=(e.clientY-yl)/k,dt=Math.max(4,e.timeStamp-tl)/1000,lo=camMin(),out=cam.y>STREET||cam.y<lo;cam.y-=d*(out?.35:1);cam.v=mix(cam.v,-d/dt,.35);yl=e.clientY;tl=e.timeStamp}});
 const up=e=>{if(others.has(e.pointerId)){const p=others.get(e.pointerId);others.delete(e.pointerId);if(Math.hypot(e.clientX-p[0],e.clientY-p[1])<14&&!e.target.closest?.('button'))tapAt(e.clientX-rootX,e.clientY);return}
  if(e.pointerId!==id)return;id=null;cam.drag=false;stop();if(moved){if(e.timeStamp-tl>80)cam.v=0;btn=null;return}
  if(e.type==='pointercancel')return;if(btn){if(!held&&btn.contains(e.target))press(btn)}else tapAt(e.clientX-rootX,e.clientY);btn=null};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 root.addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('button[data-w]');if(b)press(b)}});  // keyboard and scripts
 root.addEventListener('wheel',e=>{cam.to=null;cam.v=0;cam.y=clamp(cam.y+e.deltaY/k*.8,camMin(),STREET)},{passive:true});
 root.addEventListener('contextmenu',e=>e.preventDefault())}

/* ---------- camera ---------- */
const camUp=up=>Math.min(STREET,roofTo()-ROOF_H-padT-padB+uH-up),camMin=()=>camUp(demo?0:SKYUP);   // how far a finger can go. focus() still stops at the roof
function moveCam(dt){const lo=camMin();
 if(cam.to!=null){cam.y=mix(cam.y,cam.to,1-Math.exp(-dt*6.5));if(Math.abs(cam.y-cam.to)<.4){cam.y=cam.to;cam.to=null}}
 else if(!cam.drag){cam.y+=cam.v*dt;cam.v*=Math.exp(-dt*(cam.y>STREET||cam.y<lo?14:3));if(Math.abs(cam.v)<3)cam.v=0;const e=clamp(cam.y,lo,STREET);if(e!==cam.y)cam.y=Math.abs(e-cam.y)<.3?e:mix(cam.y,e,1-Math.exp(-dt*11))}
 topY=cam.y+padB-uH;if(cam.sh>.1){topY+=Math.sin(T*61)*cam.sh*.6;cam.sx=Math.sin(T*47)*cam.sh*.5;cam.sh*=Math.exp(-dt*7)}else cam.sx=0}
// focus('floor:2' | 'hire:1' | 'design:1' | 'unlock' | 'shop' | 'boss' | 'city' | 'roof')
function focus(at,snap){const[a,v]=String(at).split(':');let y;if(a==='shop'||a==='street'||a==='drop'||a==='packs'||a==='crew')y=null;else if(a==='unlock')y=-(SHOP_H+FLOOR_H*(slots()-.5));else if(a==='boss'||a==='city'||a==='roof')y=roofTo()-ROOF_H/2;else if(v!=null)y=floorTop(+v)+FLOOR_H/2;else return;
 const c=y==null?STREET:clamp(y+(uH-padT-padB)/2,camUp(0),STREET);cam.v=0;if(snap||calm){cam.y=c;cam.to=null}else cam.to=c}

/* ---------- drawing ---------- */
// z = size. Busy floors get small rings, so the wall art stays visible.
function ring(x,y,p,sp,on,secs,z){const q=13*z;cx.lineCap='round';cx.beginPath();cx.arc(x,y,q,0,TAU);cx.fillStyle='#fffaf0';cx.fill();cx.lineWidth=7*z;cx.strokeStyle=INK;cx.stroke();cx.lineWidth=3.6*z;cx.strokeStyle='#5a4a68';cx.stroke();
 if(p>.02){cx.beginPath();cx.arc(x,y,q,-1.571,-1.571+TAU*Math.min(1,p));cx.strokeStyle=on?'#63d07f':'#ffc531';cx.stroke()}
 if(sp)cx.drawImage(sp,x-9*z,y-10*z,18*z,19.8*z);
 if(secs)inkText(secs,x+15*z+(z<1?3:0),y+10*z,z<1?9:10,'#fff',3)}
const SECS=['','1s','2s','3s','4s','5s','6s','7s'];
const BUBC='#fffaf0';
function drawFloor(i){const w=F[i],f=S.floors[i];let y=floorTop(i),dy=0;const cyc=FLOORS[i].cyc;
 if(build&&build.i===i){const b=build;dy=b.t<.95?-300*(1-Math.pow(b.t/.95,2.4)):-Math.abs(Math.sin((b.t-.95)*11))*12*Math.exp(-(b.t-.95)*6)}
 const sq=w.sq*w.sq*.02,wy=floorWalk(i),mv=dy||sq>.0005||w.flash>0;
 if(mv){cx.save();const s=w.flash>.0?1+Math.sin(w.flash*9)*.035*w.flash:1;cx.translate(200,wy+dy);cx.scale(1+sq*.35,(1-sq)*s);cx.translate(-200,-wy)}
 drawFloorBack(i,y,w.tier);
 // the person in charge
 if(w.boss){const b=w.bo,since=T-w.bossT;b.y=wy;const pop0=since<.5?back(since*2):1,z=w.boss==='chonk'||w.boss==='dj',c=(T+i*2.7)%11;b.x=62;
  if(pop0<1){cx.save();cx.translate(62,wy);cx.scale(pop0,pop0);cx.translate(-62,-wy)}
  person(w.boss,62,wy-(T-(w.bossJ||-9)<.4?Math.sin((T-w.bossJ)*7.8)*12:0),84,1,w.cheer>0?'cheer':c<1.3?'wave':z&&c>5?'sleep':'idle',T+i,full?'meh':'happy');if(pop0<1)unsave()}
 if(f.hired&&w.wk[0]&&w.wk[0].x<44)room('lift',0,wy,y);
 if(!(build&&build.i===i)){
 for(let j=0;j<w.n;j++){const g=w.wk[j];if(f.hired&&g){const at=g.x===g.tx;person(g.who,g.x,wy,84,g.x<g.tx||at?1:-1,w.cheer>0?'cheer':g.wait>0||g.wave>0&&!at?'wave':at?'sew':'walk',(rush?T*1.6:T)+g.ph,w.cheer>0?'love':'happy')}}
 if(hero.at===i&&hero.ride<=0)drawHero(wy,84);
 for(let j=0;j<w.n;j++){const on=f.hired?!!w.wk[j]&&w.wk[j].x===w.wk[j].tx:j===0&&hero.at===i&&hero.busy>0,q=w.jig[j],dr=T-w.stT[j],oy=dr<.6?-(1-back(dr/.6))*110:0;
  if(q>.02||oy){cx.save();cx.translate(STX[j],wy+oy);cx.scale(1+q*.1,1-q*.13);cx.translate(-STX[j],-wy)}
  drawStation(i,STX[j],wy,w.tier,w.show[j],on||q>.3);if(q>.02||oy)unsave()}
 room('front',i,0,y,w.tier,T);
 for(let j=0;j<w.n;j++){if(f.hired||j===0&&(w.show[0]>.01||hero.at===i&&hero.busy>0))ring(STX[j],f.hired?wy-101:wy-105,w.show[j],w.sp,f.hired,f.hired?SECS[Math.ceil((1-w.p[j])*cyc/(rush?2:1))]:'',!f.hired?1:w.n>1?.6:.75)}
 if(!f.hired&&!(hero.at===i&&hero.busy>.6)){const b=calm?0:Math.abs(Math.sin(T*4+w.hint))*9;const hand=art('tap',HAND,34,34);inkText('TAP!',STX[0]+2,wy-112-b,21,'#ffe27a',5);if(hand&&!document.querySelector('.handP'))cx.drawImage(hand,STX[0]+2,wy-98-b*.8,34,34)}}
 if(w.flash>0){cx.globalAlpha=Math.min(1,w.flash*w.flash*.95);cx.fillStyle='#fff';cx.fillRect(0,y,400,FLOOR_H);cx.globalAlpha=1}
 if(dy&&build.t<1.1){cx.lineWidth=4;cx.strokeStyle=INK;cx.beginPath();cx.moveTo(30,y);cx.lineTo(200,y-70);cx.lineTo(370,y);cx.moveTo(200,y-70);cx.lineTo(200,y-900);cx.stroke();rr(186,y-88,28,24,6);ink('#ffc531')}
 if(mv)unsave()}
function drawHero(y,h){const o=hero;person('hero',o.x,y,h,o.dir,o.walk?'walk':o.busy>0&&o.at!=='shop'?'sew':o.poseT>0?o.pose:'idle',o.walk&&o.busy>0?T*1.7:T,o.poseT>0&&o.pose==='cheer'?'love':'happy')}
function drawCust(c){const mv=c.st===0||c.st===5||c.st===2&&c.walk,hop=c.hop&&T-c.hop<.4?Math.sin((T-c.hop)*7.8)*12:0;c.wy=SW+c.y;
 person(c.who,c.x,SW+c.y-hop,c.h,c.dir,mv?'walk':c.st===4?'cheer':c.carry?'hold':c.st===1&&(c.t%4)>3?'wave':'idle',T*1.15+c.ph,c.mood,c.top,c.pants,c.hat,c.carry)}
function drawShop(){const y=-SHOP_H,sq=shopSq*shopSq*.014;if(sq>.0005){cx.save();cx.translate(200,0);cx.scale(1+sq*.4,1-sq);cx.translate(-200,0)}
 if(!room('shop',0,y,S.shop.lv,T)){cx.fillStyle='#ffe3b8';cx.fillRect(0,y,400,SHOP_H);cx.fillStyle='#6b5a78';cx.fillRect(0,-SHOPW,400,SHOPW);rr(284,SW-44,52,44,6);ink('#46c5bd');for(const r of RAIL){cx.fillStyle=INK;cx.fillRect(r[0]-14,r[1],180,4)}}
 for(let s=0;s<SLOT.length;s++){const i=SLOT[s];if(i<0)continue;const sp=F[i]?.sp;if(!sp)continue;const a=T-SLOTT[s],x=slotX(s),yy=slotY(s);if(a<.5){const z=back(a/.35);cx.save();cx.translate(x,yy);cx.rotate(Math.sin(a*20)*.25*(1-a*2));cx.drawImage(sp,-15*z,0,30*z,33*z);unsave()}else cx.drawImage(sp,x-15,yy,30,33)}
 if(boxes>0)for(let b=0;b<Math.ceil(boxes);b++){const bx=52+(b%3)*19-(b>2?0:0),by=SW-(b/3|0)*17,z=back(clamp(boxes-b,0,1));rr(bx-9*z,by-16*z,18*z,16*z,2);ink('#d99a56',2.4);cx.fillStyle='#f3d08e';cx.fillRect(bx-2.5*z,by-15*z,5*z,14*z)}
 for(const c of cust)if(c.on&&c.lane===0)drawCust(c);
 // whoever runs the shop stands behind the counter, so the counter is drawn once more on top
 if(S.shop.boss){person(S.shop.boss,314,SW-8,78,-1,shopCheer>0?'cheer':(T%9)<1.2?'wave':'idle',T,full?'meh':'happy');room('counter',0,y,S.shop.lv)}
 for(const c of cust)if(c.on&&c.lane===1)drawCust(c);
 if(hero.at==='shop'&&hero.ride<=0)drawHero(SW+3,90);
 for(const c of cust)if(c.on&&c.lane===2)drawCust(c);
 // The warning sits between the sign and the top rail, and waits while somebody in the shop talks or a banner is up.
 if(full&&!(banner.t<2&&banner.y>-SHOP_H)&&!bubbles.some(b=>b.on&&(b.o.wy??b.o.y)>-SHOP_H)){const x=208+Math.sin(T*5)*3,yy=-SHOP_H+48.5;cx.beginPath();cx.roundRect(x-78,yy-10,154,20,9);ink('#f95348',3);cx.beginPath();cx.moveTo(x+72,yy-6);cx.lineTo(x+85,yy+2);cx.lineTo(x+72,yy+7);ink('#f95348',2.6);cx.fillStyle='#f95348';cx.fillRect(x+66,yy-6,7.5,13);inkText('Too full! Upgrade the shop',x-2,yy+.5,11.5,'#fff',3)}
 if(shopFlash>0){cx.globalAlpha=shopFlash*shopFlash*.9;cx.fillStyle='#fff';cx.fillRect(0,y,400,SHOP_H);cx.globalAlpha=1}
 if(sq>.0005)unsave()}
function drawStreet(){if(room('street',0,0,400,padB+60,T))return;const h=padB+80;cx.fillStyle='#a796b3';cx.fillRect(0,0,400,15);cx.fillStyle='#7f6e8e';cx.fillRect(0,12,400,5);cx.fillStyle='#4b3f5a';cx.fillRect(0,17,400,h);cx.fillStyle=INK;cx.fillRect(0,16,400,2.5);cx.fillStyle='#ffd97a';for(let x=8;x<400;x+=64)cx.fillRect(x,46,34,4)}
const HAND=`<svg viewBox="0 0 48 48"><path d="M18 26V10q0-5 4-5t4 5v11q13 0 14 7 1 15-11 16-8 0-12-7l-8-10q3-5 9-1Z" fill="#fff" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/></svg>`;
const TAXI=`<svg viewBox="0 0 120 62"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M6 46V31q0-5 6-6l18-3L42 7q2-3 6-3h28q4 0 7 3l14 15 14 3q5 1 5 6v15Z" fill="#ffc531"/><path d="M38 22l9-11h12v11ZM66 11h10l11 11H66Z" fill="#bfeaff"/><path d="M6 33h110" stroke-width="3"/><path d="M52 4l3-7h14l3 7Z" transform="translate(0 2)" fill="#fff"/><circle cx="30" cy="47" r="10" fill="#3a2d47"/><circle cx="92" cy="47" r="10" fill="#3a2d47"/><circle cx="30" cy="47" r="3" fill="#fff"/><circle cx="92" cy="47" r="3" fill="#fff"/></g></svg>`;
const BIRD=`<svg viewBox="0 0 60 50"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M24 42v6M31 42v6" stroke="#ff8a3c"/><path d="M4 26q8-2 12 2 2-10 12-12 0-13 11-13 10 0 10 12 0 28-20 28Q12 43 4 26Z" fill="#9aa3bd"/><path d="M16 28q10-6 20 2-4 9-14 7Z" fill="#7d86a3"/><path d="M48 11l9 3-9 4Z" fill="#ff9d4a"/><circle cx="42" cy="11" r="3.2" fill="#fff"/><path d="M33 20q8 4 15 0" stroke="#f95348" stroke-width="4" fill="none"/></g></svg>`;
const SOCK=`<svg viewBox="0 0 30 34"><path d="M9 3h12v15q8 4 5 10-3 5-13 1-6-2-4-10Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M9 8h12" stroke="#f95348" stroke-width="4"/></svg>`;
function drawLife(){if(!life.k)return;const l=life;if(l.k==='taxi'){const s=art('taxi',TAXI,96,50);if(!s)return;cx.save();cx.translate(l.x,l.y+Math.sin(T*24)*.7);if(l.v<0)cx.scale(-1,1);cx.drawImage(s,-48,-48,96,50);unsave()}
 else if(l.k==='skate'){rr(l.x-19,l.y-7,38,5,3);ink('#f95348',2.5);cx.beginPath();cx.arc(l.x-12,l.y,3,0,TAU);cx.arc(l.x+12,l.y,3,0,TAU);cx.fillStyle=INK;cx.fill();person(l.who,l.x,l.y-7-(l.t%2.4<.4?Math.sin((l.t%2.4)*7.8)*18:0),88,l.v>0?1:-1,'idle',T*2,'happy',S.floors[0]?.design)}
 else if(l.k==='walk')person(l.who,l.x,l.y,92,l.v>0?1:-1,'walk',T,'happy');
 else{const s=art('bird',BIRD,40,33),q=art('sock',SOCK,16,18);if(!s)return;const fly=l.t<1.6||l.t>3;cx.save();cx.translate(l.x,l.y);if(l.t>3)cx.scale(-1,1);if(fly)cx.rotate(Math.sin(T*22)*.12);cx.drawImage(s,-20,-32,40,33);if(l.got&&q)cx.drawImage(q,14,-26,16,18);unsave()}}
function drawVip(){if(!vip)return;const v=vip,x=v.x,y=v.y;cx.globalAlpha=.55+Math.sin(T*6)*.2;cx.fillStyle='#ffe27a';cx.beginPath();cx.ellipse(x,y,36,8,0,0,TAU);cx.fill();cx.beginPath();for(let a=0;a<8;a++){const q=a*.785+T*.7;cx.moveTo(x,y-52);cx.lineTo(x+Math.cos(q)*66,y-52+Math.sin(q)*66);cx.lineTo(x+Math.cos(q+.26)*66,y-52+Math.sin(q+.26)*66)}cx.globalAlpha=.3;cx.fill();cx.globalAlpha=1;
 person(v.who,x,y-(v.got&&v.t%0.5<.3?6:0),102,v.dir,v.got?'cheer':'walk',T,'love');if(!v.got){const b=Math.abs(Math.sin(T*5))*5;rr(x-31,y-138-b,62,25,9);ink('#ffc531',3.4);cx.beginPath();cx.moveTo(x-6,y-114-b);cx.lineTo(x,y-106-b);cx.lineTo(x+6,y-114-b);ink('#ffc531',3);cx.fillStyle='#ffc531';cx.fillRect(x-6,y-118-b,12,5);inkText('VIP! TAP!',x,y-125-b,13.5,'#fff',3.6)}}
// Drawn with plain lines, no picture. Walking she is low and long, when she stops she sits down and faces you. Faces right, mirrored for left.
const CATC='#1c1330',CATR='#6b57a0';
function catLeg(x,a){cx.moveTo(x,-17);cx.quadraticCurveTo(x+a*2,-9,x+a*8,-2)}
// o = outline: the same shape is drawn once wider in a lighter color, then dark on top.
function catShape(o){const run=cat.st===2,p=cat.ph,A=run?1.35:.75,w=calm?0:Math.sin(T*(run?6:2.6));
 if(cat.st===1){
  cx.beginPath();cx.moveTo(9,-3);cx.bezierCurveTo(26,0,34,-8,28,-17+w*1.5);cx.lineWidth=5+o;cx.stroke();
  cx.beginPath();cx.moveTo(-5,-30);cx.bezierCurveTo(-11,-20,-16,-9,-12,0);cx.lineTo(12,0);cx.bezierCurveTo(16,-9,11,-20,5,-30);cx.closePath();cx.fill();cx.lineWidth=o||.1;cx.stroke()}
 else{
  cx.beginPath();catLeg(-17,Math.sin(p)*A);catLeg(-12,Math.sin(p+3.1)*A);catLeg(9,Math.sin(p+2.2)*A);catLeg(14,Math.sin(p+5.3)*A);cx.lineWidth=4.8+o;cx.stroke();
  cx.beginPath();cx.moveTo(-17,-22);if(run)cx.bezierCurveTo(-30,-27,-38,-30+w*2,-50,-25+w*3);else cx.bezierCurveTo(-31,-18,-41,-26,-37+w*2,-40+w);cx.lineWidth=4.6+o;cx.stroke();
  cx.beginPath();cx.moveTo(-15,-19);cx.quadraticCurveTo(-2,run?-25:-21,14,-22);cx.lineWidth=13+o;cx.stroke()}
 // head: wide cheeks, two small ears folded forward
 catFace(cat.st===1?0:23,cat.st===1?-39:-31);cx.fill();if(o){cx.lineWidth=o;cx.stroke()}}
function catFace(x,y){cx.beginPath();cx.moveTo(x-11,y-7);cx.quadraticCurveTo(x-12,y-16,x-5,y-14);cx.quadraticCurveTo(x,y-12,x+5,y-14);cx.quadraticCurveTo(x+12,y-16,x+11,y-7);cx.quadraticCurveTo(x+17,y,x+13,y+5);cx.quadraticCurveTo(x+7,y+11,x,y+11);cx.quadraticCurveTo(x-7,y+11,x-13,y+5);cx.quadraticCurveTo(x-17,y,x-11,y-7);cx.closePath()}
function drawCat(){if(!cat.on)return;const sit=cat.st===1,x=sit?0:23,y=sit?-39:-31;cx.save();cx.translate(cat.x,cat.y);if(cat.dir<0)cx.scale(-1,1);cx.lineCap=cx.lineJoin='round';
 cx.globalAlpha=.28;cx.fillStyle=INK;cx.beginPath();cx.ellipse(0,1,sit?22:30,4.5,0,0,TAU);cx.fill();cx.globalAlpha=1;
 if(!sit&&!calm)cx.translate(0,-Math.abs(Math.sin(cat.ph))*(cat.st?2.6:.9));
 cx.fillStyle=cx.strokeStyle=CATR;catShape(3);cx.fillStyle=cx.strokeStyle=CATC;catShape(0);
 cx.strokeStyle=CATR;cx.lineWidth=1.1;cx.beginPath();cx.moveTo(x-9,y+4);cx.lineTo(x-20,y+2);cx.moveTo(x-9,y+6);cx.lineTo(x-19,y+8);cx.moveTo(x+9,y+4);cx.lineTo(x+20,y+2);cx.moveTo(x+9,y+6);cx.lineTo(x+19,y+8);cx.moveTo(x-8,y-12);cx.lineTo(x-5,y-8);cx.lineTo(x-10,y-7);cx.moveTo(x+8,y-12);cx.lineTo(x+5,y-8);cx.lineTo(x+10,y-7);cx.stroke();
 // eyes: almonds that glow, wide open when she looks at you, with one slow blink
 const e=x+(sit?0:1.5),h=sit?(cat.t>.8&&cat.t<.95?.5:4.6):3.2,W=sit?4.6:4;
 cx.fillStyle='#ffc928';cx.globalAlpha=sit?.06:.05;cx.beginPath();cx.ellipse(e,y,14,8,0,0,TAU);cx.fill();cx.globalAlpha=1;
 cx.beginPath();cx.ellipse(e-6,y,W,h,.22,0,TAU);cx.moveTo(e+6+W,y);cx.ellipse(e+6,y,W,h,-.22,0,TAU);cx.fill();
 if(h>1){cx.fillStyle='#120a20';cx.beginPath();cx.ellipse(e-5.6,y,sit?1.7:1.1,h*.82,0,0,TAU);cx.moveTo(e+8,y);cx.ellipse(e+5.6,y,sit?1.7:1.1,h*.82,0,0,TAU);cx.fill()}
 unsave()}
// Aida at home. If you have her you see her. If not: a dark shape behind the curtain, and two golden eyes.
const PUPIL=/<ellipse cx="1" cy="0"[^>]*\/><circle cx="-6"[^>]*\/>/g,HS=.25,BS=.264;let headCut=null;
const nbHead=m=>sprite('w~nb:'+m,()=>{const s=personHead('aida',{mood:m});if(m!=='happy')return s;const o=s.replace(PUPIL,'');headCut=o!==s;return o},88,88);
const nbBust=()=>sprite('w~nb:b',()=>`<svg viewBox="-110 -60 220 130"><g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${LOOKS.aida.torso({})}</g></svg>`,60,36);
function drape(s,own,w){const a=s*42,sw=calm?0:Math.sin(T*1.1+s)*.6,v=calm?0:Math.sin(nb.t*24)*7*w,top=own?17:19,mid=(own?7:12)+sw+v*.7,bot=(own?12:17)-sw-v;   // one curtain, tied back when you are welcome
 const path=()=>{cx.beginPath();cx.moveTo(a+s*3,-84);cx.lineTo(a-s*top,-84);cx.bezierCurveTo(a-s*top,-56,a-s*mid,-50,a-s*mid,-34);cx.quadraticCurveTo(a-s*(mid+1),-14,a-s*bot,3);cx.lineTo(a+s*3,3);cx.closePath()};
 path();ink('#f95348',2);cx.strokeStyle='#c8323c';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(a-s*top*.62,-78);cx.quadraticCurveTo(a-s*top*.5,-50,a-s*mid*.55,-34);cx.lineTo(a-s*bot*.6,1);cx.moveTo(a-s*top*.3,-78);cx.lineTo(a-s*mid*.25,-34);cx.stroke();
 cx.strokeStyle='#ff9a8a';cx.beginPath();cx.moveTo(a-s*(top-3),-72);cx.quadraticCurveTo(a-s*(top-5),-56,a-s*(mid-2.4),-38);cx.stroke();
 if(own){rr(Math.min(a-s*(mid+2),a+s*2),-37,mid+4,6,2);ink('#ffc531',1.6)}}
function drawNb(){room('neighbour',nb.x,nb.y,build?3:2);const wy=nb.y-304;if(wy-86>topY+uH||wy+30<topY)return;
 const own=nb.own,w=nb.wig<.02?0:nb.wig,hop=nb.hop<.36&&!calm?Math.sin(nb.hop/.36*3.14)*5:0,ex=calm?0:nb.ex,ey=calm?0:nb.ey,shut=nb.blink<0&&nb.love<=0,fl=calm?0:nb.flick<0?Math.sin(nb.flick*18)*5:Math.sin(T*1.5)*1.6;
 cx.save();cx.translate(nb.x,wy);cx.lineCap=cx.lineJoin='round';cx.save();rr(-42,-82,84,86,[24,24,0,0]);cx.clip();
 const hx=ex*2.4,hy=(own?-42:-36)-hop+ey*1.2;
 if(own){const b=nbBust(),h=nbHead('happy'),z=nbHead('sleep'),l=nbHead('love');if(b)cx.drawImage(b,-110*BS,hy+118*HS*.98-60*BS,220*BS,130*BS);
  cx.save();cx.translate(hx,hy);cx.rotate(ex*.05);const p=nb.love>0&&l?l:shut&&z?z:h;if(p)cx.drawImage(p,-100*HS/.6,-112*HS/.6,200*HS/.6,200*HS/.6);
  if(p&&p===h&&headCut)for(const s of[-1,1]){const x=s*43*HS+ex*1.7+.2,y=.5+ey*1.1;cx.fillStyle=INK;cx.beginPath();cx.ellipse(x,y,2.6,4.7,0,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(x-1.7,y-2,1.4,0,TAU);cx.fill()}
  cx.restore()}
 else{const z=1.72;cx.save();cx.translate(hx,hy);cx.scale(z,z);
  for(const o of[1.6,0]){cx.fillStyle=cx.strokeStyle=o?CATR:CATC;cx.beginPath();cx.moveTo(-5,7);cx.bezierCurveTo(-6,13,-12,15,-12,26);cx.lineTo(12,26);cx.bezierCurveTo(12,15,6,13,5,7);cx.closePath();cx.fill();if(o){cx.lineWidth=o;cx.stroke()}catFace(0,0);cx.fill();if(o)cx.stroke()}
  cx.restore();
  cx.fillStyle='#ffdca0';cx.globalAlpha=.14;cx.fillRect(-42,-84,84,90);cx.globalAlpha=.1;for(let j=-3;j<4;j++){cx.fillRect(j*11-2+(calm?0:Math.sin(T*.9+j)*.8+w*Math.sin(nb.t*24+j)*2),-84,3.2,90)}cx.globalAlpha=1;
  const h=shut?.7:nb.love>0?9.4:8,W=7.8;cx.translate(hx,hy);cx.fillStyle='#ffc928';cx.beginPath();cx.ellipse(-10.3,0,W,h,.22,0,TAU);cx.moveTo(10.3+W,0);cx.ellipse(10.3,0,W,h,-.22,0,TAU);cx.fill();
  if(!shut){const pw=nb.love>0?5:2.8;cx.fillStyle='#120a20';cx.beginPath();cx.ellipse(-9.8+ex*2.6,ey*1.2,pw,h*.8,0,0,TAU);cx.moveTo(9.8+ex*2.6+pw,ey*1.2);cx.ellipse(9.8+ex*2.6,ey*1.2,pw,h*.8,0,0,TAU);cx.fill();cx.fillStyle='#fff6d0';cx.beginPath();cx.arc(-11.8+ex*2.6,-3,1.4,0,TAU);cx.arc(7.8+ex*2.6,-3,1.4,0,TAU);cx.fill()}
  cx.translate(-hx,-hy)}
 drape(-1,own,w);drape(1,own,w);unsave();unsave();
 room('neighbourFront',nb.x,nb.y);
 // paws on the sill, and a tail that hangs out and never quite keeps still
 cx.save();cx.translate(nb.x,wy);cx.lineCap=cx.lineJoin='round';const c1=own?'#9ba7b9':CATC,c0=own?INK:CATR,tip=own?'#75839a':CATC;
 const tail=()=>{cx.beginPath();cx.moveTo(19,0);cx.bezierCurveTo(26,1,27,12,24+fl*.3,20);cx.bezierCurveTo(22+fl*.6,28,28+fl,34,34+fl*1.6,29+Math.abs(fl)*.3)};
 tail();cx.lineWidth=own?10.5:9.5;cx.strokeStyle=c0;cx.stroke();tail();cx.lineWidth=own?6.6:7.4;cx.strokeStyle=c1;cx.stroke();if(own){cx.beginPath();cx.moveTo(29+fl*1.1,31.4);cx.lineTo(34+fl*1.6,29+Math.abs(fl)*.3);cx.strokeStyle=tip;cx.stroke()}
 for(const s of[-1,1]){rr(s*10-6,-7,12,10,5);cx.fillStyle=c1;cx.fill();cx.lineWidth=2;cx.strokeStyle=c0;cx.stroke();if(own){cx.lineWidth=1.2;cx.beginPath();cx.moveTo(s*10-2,3);cx.lineTo(s*10-2,-.5);cx.moveTo(s*10+2,3);cx.lineTo(s*10+2,-.5);cx.stroke()}}
 // what she thinks about being tapped
 if(nb.bub<1.7){const z=calm?1:nb.bub<.25?back(nb.bub/.25):nb.bub>1.5?(1.7-nb.bub)/.2:1;cx.translate(52,-78);cx.scale(z,z);cx.beginPath();cx.moveTo(-10,6);cx.lineTo(-19,17);cx.lineTo(-2,13);cx.closePath();ink('#fffaf0',2.6);cx.beginPath();cx.arc(0,0,15,0,TAU);ink('#fffaf0',2.6);cx.beginPath();cx.moveTo(-9,7);cx.lineTo(-3,12);cx.lineTo(-2,6);cx.fillStyle='#fffaf0';cx.fill();
  if(nb.kind===1)inkText('?',0,1,20,'#ffc531',4);else{cx.beginPath();cx.moveTo(0,9);cx.bezierCurveTo(-16,-2,-9,-12,0,-4.500);cx.bezierCurveTo(9,-12,16,-2,0,9);cx.closePath();ink(own?'#f95348':'#a06bff',2.4)}}
 unsave()}
function drawFx(dt){const bot=topY+uH;
 for(const p of pieces)if(p.on&&p.y>topY-40&&p.y<bot+10){const sp=F[p.i]?.sp;if(!sp)continue;const z=p.st===0?Math.min(1,.5+p.t*2.5):1;cx.drawImage(sp,p.x-15*z,p.y-16*z,30*z,33*z)}
 for(const b of bits)if(b.on){b.t+=dt;if(b.t>=b.life){b.on=0;continue}b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.k===4){b.vx*=1-dt*3;b.vy*=1-dt*2}if(b.y<topY-20||b.y>bot+20)continue;const q=1-b.t/b.life;cx.fillStyle=b.c;
  if(b.k===1){const a=b.r+b.vr*b.t,s=b.s,c=Math.cos(a)*s,d=Math.sin(a)*s*.9;cx.globalAlpha=Math.min(1,q*3);cx.beginPath();cx.moveTo(b.x-c,b.y-d);cx.lineTo(b.x+d*.5,b.y-c*.5);cx.lineTo(b.x+c,b.y+d);cx.lineTo(b.x-d*.5,b.y+c*.5);cx.fill()}
  else if(b.k===2){const a=b.r+b.vr*b.t;cx.globalAlpha=q;cx.lineWidth=2.4;cx.strokeStyle=b.c;cx.beginPath();cx.moveTo(b.x-Math.cos(a)*b.s*.5,b.y-Math.sin(a)*b.s*.5);cx.quadraticCurveTo(b.x+Math.sin(a)*5,b.y-Math.cos(a)*5,b.x+Math.cos(a)*b.s*.5,b.y+Math.sin(a)*b.s*.5);cx.stroke()}
  else if(b.k===3){const s=b.s*(.4+q),t=s*.28;cx.globalAlpha=1;cx.beginPath();cx.moveTo(b.x,b.y-s);cx.lineTo(b.x+t,b.y-t);cx.lineTo(b.x+s,b.y);cx.lineTo(b.x+t,b.y+t);cx.lineTo(b.x,b.y+s);cx.lineTo(b.x-t,b.y+t);cx.lineTo(b.x-s,b.y);cx.lineTo(b.x-t,b.y-t);cx.fill()}
  else{cx.globalAlpha=q*.8;cx.beginPath();cx.arc(b.x,b.y,b.s*(1.4-q*.6),0,TAU);cx.fill()}}
 cx.globalAlpha=1;
 // speech
 for(const b of bubbles)if(b.on){b.t+=dt;if(b.t>b.life||b.o.on===0){b.on=0;continue}const z=b.t<.18?back(b.t/.18):b.t>b.life-.12?(b.life-b.t)/.12:1,oy=(b.o.wy??b.o.y)-b.top;if(oy<topY||oy>bot)continue;const lim=oy>-SHOP_H+100?396:297,x=clamp(b.o.x,b.w/2+5,lim-b.w/2),y=oy-b.h/2-6;
  cx.save();cx.translate(b.o.x,oy);cx.scale(z,z);cx.translate(-b.o.x,-oy);const tx=clamp(b.o.x,x-b.w/2+12,x+b.w/2-12);rr(x-b.w/2,y-b.h/2,b.w,b.h,9);ink(BUBC,2.8);cx.beginPath();cx.moveTo(tx-6,y+b.h/2-1);cx.lineTo(tx,y+b.h/2+8);cx.lineTo(tx+6,y+b.h/2-1);cx.fillStyle=BUBC;cx.fill();cx.stroke();cx.fillRect(tx-6,y+b.h/2-4,12,3.4);
  cx.font='900 11.5px Nunito,sans-serif';_font='';cx.fillStyle=INK;cx.textAlign='center';cx.textBaseline='middle';for(let l=0;l<b.lines.length;l++)cx.fillText(b.lines[l],x,y-b.h/2+12+l*13);unsave()}
 // numbers
 for(const p of pops)if(p.on){p.t+=dt;if(p.t>p.life){p.on=0;continue}const q=p.t/p.life,z=p.t<.14?.5+back(p.t/.14)*.5:1;cx.globalAlpha=q>.7?(1-q)/.3:1;const y=p.y-ease(q)*34;if(y<topY||y>bot)continue;inkText(p.txt,p.x,y,Math.round(p.s*z),p.c,p.s*.28)}
 cx.globalAlpha=1;
 // banner
 const b=banner;if(b.t<2){b.t+=dt;if(!b.w){setFont(25);b.w=cx.measureText(b.txt).width+44}const z=b.t<.3?back(b.t/.3):b.t>1.8?(2-b.t)/.2:1;cx.save();cx.translate(170,Math.max(b.y,topY+padT+(b.y<topY+padT+20?66:0)));   // never under the top bar
  cx.rotate(-.04);cx.scale(z*Math.min(1,250/b.w),z*Math.min(1,250/b.w));const w=b.w/2;
  cx.beginPath();cx.moveTo(-w-16,-10);cx.lineTo(-w-6,8);cx.lineTo(-w-16,26);cx.lineTo(-w+16,26);cx.lineTo(-w+16,-10);cx.closePath();cx.moveTo(w+16,-10);cx.lineTo(w+6,8);cx.lineTo(w+16,26);cx.lineTo(w-16,26);cx.lineTo(w-16,-10);cx.closePath();ink('#7c2233',4);rr(-w,-18,b.w,36,7);ink(b.c,4.5);cx.fillStyle='#ffffff40';cx.fillRect(-w+5,-14,b.w-10,4);inkText(b.txt,0,1,25,'#fff',6);unsave()}
 // coins fly to the money counter
 const cs=art('coin',icon('coin'),18,18);for(const c of coins)if(c.on){c.t+=dt;if(c.t<0)continue;const q=c.t/.75;if(q>=1){c.on=0;continue}const e=q*q,x=mix(c.sx,hudX/k,e)+Math.sin(q*3.14)*c.d,y=mix(c.sy,topY+hudY/k,e)-Math.sin(q*3.14)*30;if(cs)cx.drawImage(cs,x-9,y-9,18,18)}}

function drawRoof(bot){if(roofY>topY-10&&roofY-ROOF_H-60<bot&&!room('roof',0,roofY-ROOF_H,T)){cx.fillStyle='#6d5a80';cx.fillRect(0,roofY-14,400,14);rr(70,roofY-104,260,70,8);ink('#fff3da');inkText(S.brand||'BRAND',200,roofY-68,30,'#f95348',5)}}

/* ---------- one frame ---------- */
function sim(dt){
 calm=calmNow;rush=S.boost.rush>now();
 if((slowT-=dt)<0){slowT=.25;const m=stockMax();frac=clamp(S.stock/m,0,1);full=!demo&&shopFull();catOn=!demo&&!!RR.catNight?.();nb.own=crewLv('aida')>0;calmNow=calmMode();let b=-1,bi=-1;if(S.trend)for(let i=0;i<S.floors.length;i++)if(trendParts(S.floors[i].design)===0){const v=S.floors[i].hired?floorInc(i):0;if(v>b){b=v;bi=i}}bestLook=bi;
  if(rackN<rackWant()&&S.floors.some(f=>f.hired)&&R()<.5)putRack(stockedFloor())}
 boxes=full?Math.min(9,boxes+dt*1.6):Math.max(0,boxes-dt*6);
 if(F.length>S.floors.length)rebuild();
 for(let i=0;i<S.floors.length;i++){const f=S.floors[i],w=sync(i,false),y=floorTop(i);w.vis=y<topY+uH&&y+FLOOR_H>topY;w.sq=Math.max(0,w.sq-dt*7);w.flash=Math.max(0,w.flash-dt*1.5);w.cheer-=dt;
  for(let j=0;j<w.n;j++){w.jig[j]=Math.max(0,w.jig[j]-dt*6);const g=w.wk[j];
   if(f.hired&&g){if(g.wait>0)g.wait-=dt;else if(g.wave>0&&g.x>LIFT+16){g.wave-=dt}else if(g.x<g.tx)g.x=Math.min(g.tx,g.x+95*dt);
    if(g.x===g.tx){w.p[j]+=dt*(rush?2:1)/FLOORS[i].cyc;if(w.p[j]>=1){w.p[j]-=1;w.show[j]=0;makePiece(i,STX[j])}}w.show[j]=w.p[j]}
   else if(j===0){const p=f.p;w.show[0]=p<w.show[0]-.02?p:mix(w.show[0],p,1-Math.exp(-dt*16))}}}
 movePieces(dt);moveCust(dt);moveHero(dt);moveLife(dt);moveVip(dt);moveCat(dt);moveNb(dt);
 if(tillShow>0&&(tillT-=dt)<0)showSale(tillShow);
 shopSq=Math.max(0,shopSq-dt*7);shopFlash=Math.max(0,shopFlash-dt*1.6);shopCheer-=dt;
 roofY=mix(roofY,roofTo()-(build&&build.t<.8?230:0),1-Math.exp(-dt*(build?8:6)));if(nextIn<1)nextIn=Math.min(1,nextIn+dt*2);
 if(build){const a=build.t;build.t+=dt;if(a<.95&&build.t>=.95){const wy=floorWalk(build.i);dust(200,wy+SLAB,46,380);shake(9);SFX.buzz(40);shout(FLOORS[build.i].n.toUpperCase()+' OPEN!',floorTop(build.i)+27,'#1f8484');party(200,wy-90,40,300);heroCheer(2)}if(build.t>1.8){build=null;nextIn=0;layoutDom()}}}
let calmNow=false,demo=false,          // demo: the show tower behind the title
 tillT=0;
const cost={sum:0,n:0,max:0};
function frame(dt){if(!ready)return;const fs=document.body.dataset.full;if(fs==='drop'||fs==='design')return;
 const t0=performance.now();if(dt>.1)dt=.1;T+=dt;sim(dt);moveCam(dt);
 if(layers>0&&(skip^=1))return;                              // half rate behind a sheet, to save battery
 const s=k*DPR,bot=topY+uH;cx.setTransform(s,0,0,s,0,0);_font='';drawSky();
 cx.setTransform(s,0,0,s,(cam.sx||0)*s,-topY*s);
 const n=S.floors.length;
 if(nbSeen())drawNb();
 if(roofY-ROOF_H-140<bot&&roofY>topY-60)room('rival',330,roofY+30,clamp(n/cityNeed(),.15,1),T);
 if(!build)drawRoof(bot);
 const nf=nextFloor();if(nf!=null&&!(build&&build.t<1)){const y=floorTop(nf);if(y<bot&&y+FLOOR_H>topY){const a=build?0:nextIn;if(a>0){cx.globalAlpha=a;if(!room('next',nf,0,y,T)){cx.fillStyle='#00000055';cx.fillRect(0,y,400,FLOOR_H);cx.strokeStyle='#ffc531';cx.lineWidth=4;cx.setLineDash([12,9]);cx.strokeRect(6,y+6,388,FLOOR_H-12);cx.setLineDash([])}cx.globalAlpha=1}}}
 room('tower',0,topY,uH,n,T);
 shopVis=bot>-SHOP_H;if(shopVis){drawStreet();drawShop()}
 for(let i=0;i<n;i++)if(F[i].vis||build&&build.i===i)drawFloor(i);
 if(build)drawRoof(bot);                                     // the roof is lifted out of the way, in front of the new storey
 if(hero.ride>0){room('lift',0,hero.y);person('hero',LIFT,hero.y,84,1,'cheer',T,'happy')}
 if(shopVis){drawLife();drawVip();drawCat()}
 drawFx(dt);
 const y=Math.round(-topY*k*DPR)/DPR,x=(cam.sx||0)*k;if(y!==ui._ty||x!==ui._tx){ui._ty=y;ui._tx=x;ui.style.transform=`translate3d(${x}px,${y}px,0)`}
 if((uiT-=dt)<0||Math.abs(topY-uiTop)>30){uiT=.12;uiTop=topY;tickDom()}
 const c=performance.now()-t0;cost.sum+=c;cost.n++;if(c>cost.max)cost.max=c}
let uiTop=0;

/* ---------- set up ---------- */
// How much of the screen the bars cover. Never read inside the loop.
let satPx=0;
function pads(){const p=RR.hud?.insets?.();if(!p)return;const s=cam.y>=STREET-1;if(p.top>40)padT=clamp(p.top+6,satPx+60,H*.3)/k;if(p.bottom>90)padB=clamp(p.bottom+4,110,H*.34)/k;cam.y=s?STREET:clamp(cam.y,camMin(),STREET)}
function resize(){const r=root.getBoundingClientRect();W=r.width||400;H=r.height||800;rootX=r.left;k=W/400;uH=H/k;const p=document.createElement('div');p.style.cssText='position:absolute;visibility:hidden;padding:var(--sat) 0 var(--sab)';root.appendChild(p);const c=getComputedStyle(p),sat=parseFloat(c.paddingTop)||0,sab=parseFloat(c.paddingBottom)||0;p.remove();satPx=sat;
 padT=(104+sat)/k;padB=(74+64+sab)/k;DPR=Math.min(2.5,window.devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px';ui.style.setProperty('--u',k+'px');cam.y=clamp(cam.y,camMin(),STREET);uiT=0;pads();
 setTimeout(()=>{pads();const h=$('hCash')?.getBoundingClientRect();if(h&&h.width){hudX=h.left-rootX+16;hudY=h.top+h.height/2}else{hudX=70;hudY=sat+30}},60)}
const NTH=['','','SECOND','THIRD','FOURTH'];
function init(){if(ready)return;root=$('world');cv=document.createElement('canvas');ui=document.createElement('div');ui.className='wui';root.append(cv,ui);cx=cv.getContext('2d',{alpha:false});calmNow=calm=calmMode();
 roofY=roofTo();rebuild();resize();cam.y=STREET;hands();addEventListener('resize',resize);ready=true;
 const on=(e,f)=>RR.on(e,f);
 on('layer',o=>{layers=Math.max(0,layers+(o.open?1:-1))});
 on('sale',o=>{let any=false;for(const c of cust)if(c.on&&(c.st===2||c.st===3))any=true;if(!paying){tillShow+=o.n;tillT=any?1.6:0}});
 on('piece',o=>{if(o.tap&&F[o.i])makePiece(o.i,STX[0])});
 on('design',o=>{const w=F[o.i];if(w){w.d=null;w.flash=.8;w.cheer=1.2;party(200,floorTop(o.i)+40,20,200)}});
 on('upgrade',o=>{const w=F[o.i],y=floorTop(o.i),wy=floorWalk(o.i);if(!w)return;const n0=w.n,t0=w.tier;w.sq=1;for(let j=0;j<4;j++)w.jig[j]=1;uiT=0;
  if(o.step){sync(o.i,false);w.flash=1;w.cheer=2.4;heroCheer(2);shake(7);party(110,wy-20,34,60);party(250,wy-20,34,60);
   shout(w.n>n0?NTH[w.n]+' MACHINE! x2':w.tier>t0?'NEW LOOK! x2':'LEVEL '+o.step+'! x2 MONEY',y+25,w.n>n0?'#6238bd':'#f95348');SFX.play('milestone');SFX.buzz(35);punch(D.f[o.i]?.e,'boom')}
  else{SFX.play('upgrade');SFX.buzz(12);pop('LV '+o.lv,250,wy-84,17,'#a8ffb0',.7);for(let j=0;j<w.n;j++)sparks(STX[j],wy-50,5,'#a8ffb0')}});
 on('upgradeShop',o=>{shopSq=1;uiT=0;fitRails();if(o.step){shopFlash=1;shopCheer=2;heroCheer(2);shake(7);party(200,SW-60,60,260);shout('BIGGER SHOP! x1.5',-SHOP_H+34,'#1f8484');SFX.play('milestone');SFX.buzz(35)}else{SFX.play('upgrade');SFX.buzz(12);pop('SHOP LV '+o.lv,200,SW-110,18,'#a8ffb0',.8);sparks(300,SW-50,10,'#a8ffb0')}spawn();spawn()});
 on('hire',o=>{const w=sync(o.i,false);w.sq=1;uiT=0;party(60,floorWalk(o.i)-50,34);SFX.play('hire');SFX.buzz(35);shout('HELPER HIRED!',floorTop(o.i)+27,'#2c8c4d');const g=w.wk[0];if(g){g.y=floorWalk(o.i);say(g,pick(SAY.hired),90,2.6)}if(hero.at===o.i){hero.busy=1.6;hero.pose='cheer';hero.poseT=1.6;hero.tx=250}if(!clear(o.i))focus('floor:'+o.i)});
 on('unlock',o=>{if(!S.floors[o.i])return;if(!D.f[o.i])domFloor(o.i);sync(o.i,true);const d=D.f[o.i];place(d.e);place(d.hire);place(d.look);place(d.spot);build={i:o.i,t:0};nextIn=0;SFX.play('floor');focus('floor:'+o.i)});
 on('city',o=>{demo=!!o?.demo;rebuild();cam.y=STREET;cam.to=null;cam.v=0});
 on('assign',()=>{uiT=0;if(!layers)SFX.play('pop')});
 on('crewLevel',o=>{const i=S.floors.findIndex(f=>f.boss===o.id);if(i>=0&&F[i]){F[i].cheer=2;party(62,floorWalk(i)-60,24)}});
 on('dropDone',()=>{for(let j=0;j<5;j++){const c=spawn(true);if(c)c.x-=j*26}heroCheer(3);vipT=Math.min(vipT,14)});
 on('goalClaim',()=>{heroCheer(1.5);setTimeout(pads,400)});on('fanLevel',()=>heroCheer(1.5));
 on('cash',()=>{if(uiT>.03)uiT=.03})}
// Is the whole floor in the open part of the screen?
const clear=i=>floorTop(i)>topY+padT-4&&floorWalk(i)<topY+uH-padB+16;
const punch=(e,c)=>{if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};

/* ---------- where the tutorial hand can point ---------- */
Object.assign(RR.anchor,{
 floor:v=>D.f[+v]?.buy||null,tap:v=>D.f[+v]?.spot||null,   // tap:i is the machine itself
 hire:v=>D.f[+v]?.hire.firstChild||null,unlock:()=>D.nb||null,shop:()=>D.shop?.buy||null,boss:()=>D.roof?.firstChild||null,city:()=>D.roof?.firstChild||null});
return{init,frame,focus,shake,say:(at,txt)=>{const o=at==='hero'||at==null?hero:F[+String(at).split(':')[1]]?.bo;if(o)say(o,txt,100,3)},cost,vip:()=>{vipT=0},cat:peek=>{if(!peek)catIn(1);return cat},aidaWindow:()=>{const y=(nb.y-345-topY)*k;return ready&&!demo&&y>0&&y<H?{x:rootX+nb.x*k,y,w:100*k,h:100*k,own:nb.own}:null},street:k=>{life.k='';lifeT=0;lifeNext=k||''},rebuild,get cam(){return cam},
 // Is this storey on screen, clear of the bars? The HUD can hide a reminder when the thing itself is in view.
 sees:at=>{const[a,v]=String(at).split(':'),y=a==='shop'?-SHOP_H/2:v!=null?floorTop(+v)+FLOOR_H/2:roofTo();return y>topY+padT&&y<topY+uH-padB}}
})();
