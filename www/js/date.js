// THE DATE: a little secret on the roof next door. RR.aidaDate() plays it and resolves when it is over.
// The picture parts come from date-art.js (DATE). Here is the story: who does what, when, with which words, sounds and music.
// Every beat is a pure function of its own time, so a tap can jump to its end and the picture is always right.
(()=>{
const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;if(html!=null)e.innerHTML=html;return e};
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>{const k=lim((t-a)/(b-a));return k*k*(3-2*k)};
const back=(t,a,b)=>{const k=lim((t-a)/(b-a))-1;return 1+2.4*k*k*k+1.4*k*k};   // arrives with a small bounce
const f1=n=>Math.round(n*10)/10;
const GIFT=5;                                          // gems, once per saved game

/* ---------- where things are, in the 400 x 800 picture ---------- */
// aida and chonk: the feet of their chairs. head: the top of the head, for the speech bubbles. eyes: where the iris opens.
const P={aida:[105,640],chonk:[295,640],table:[200,546],plate:[212,552],gerald:[200,614],mouthA:[113,494],mouthC:[287,494],headA:[110,406],headC:[292,394],headG:[200,414],eyes:[112,468],lean:9};

/* ---------- the story ---------- */
// d = seconds, lines = [from second, who, words], sfx = [second, sound, amount], draw(t, s) fills in the whole picture.
const BEATS=[
 {d:4,lines:[[1.7,'a','He said "five minutes".']],note:[.2,3.8,'Meanwhile, on another roof...'],
  sfx:[[.1,'whoosh'],[1.1,'tick'],[1.6,'tock'],[2.1,'tick'],[2.6,'tock'],[3.1,'tick'],[3.6,'tock']],
  draw(t,s){s.iris=seg(t,.1,1);s.am='wait';s.clock=1}},
 {d:5.6,lines:[[.8,'c','Sorry! *puff* So many stairs!'],[2.7,'a','Fish? For me?'],[4,'c','Careful, it is my best sweater!']],
  sfx:[[.1,'tap'],[.4,'tap'],[.7,'tap'],[1,'tap'],[1.3,'tap'],[1.6,'tap'],[2.3,'pop'],[2.9,'heartbeat'],[3.1,'rare']],
  draw(t,s){const k=seg(t,0,1.9);s.walk=t<2.2;s.cx=s.calm?0:mix(210,0,k);s.ca=s.calm?seg(t,0,.6):1;s.step=t<1.9;s.cm=t<4.1?'love':'happy';s.am=t<.9?'wait':t<2.6?'happy':'love';s.gift=back(t,2.2,2.6);s.give=0;s.clock=1-seg(t,1.8,2.2);s.love=t>2.7&&t<5.4}},
 {d:5.7,lines:[[.8,'g','Coo. (Tonight: the special.)'],[2.6,'g','Coo coo. (It is one noodle.)'],[4.4,'c','Ladies first!']],
  sfx:[[.1,'whoosh'],[1.9,'dome'],[2,'choir'],[3.9,'pop'],[4.1,'pop'],[4.8,'slurp',.5],[5.3,'slurp',.6]],
  draw(t,s){s.clock=0;s.gift=1;s.give=seg(t,0,.6);s.walk=false;s.cx=0;s.ca=1;s.gm='calm';s.ga=seg(t,0,.5)*(1-seg(t,3.6,4.1));s.gy=-300*(1-seg(t,0,.7))-300*seg(t,3.6,4.3);
   s.plate=seg(t,0,.5);s.dome=t<.5?s.plate:1-seg(t,2,2.7);s.lift=seg(t,1.9,2.6);s.am=t<2?'happy':t<4.6?'love':'eat';s.cm=t<2?'happy':t<3.8?'love':'eat';s.pile=t>.6?1:0;s.reach=seg(t,3.7,4.3);s.pull=t>4.7?1:0}},
 {d:6.3,lines:[[.3,'c','This noodle never ends!'],[2.5,'a','Tasty! A bit... woolly?'],[4.7,'c','Is it cold in here?']],
  sfx:[[.1,'slurp',.6],[.8,'slurp',.7],[1.4,'yarn',.1],[1.8,'slurp',.5],[2.2,'yarn',.2],[2.6,'slurp',.7],[3,'yarn',.35],[3.4,'slurp',.6],[3.8,'yarn',.5],[4.2,'slurp',.8],[4.5,'yarn',.65],[4.8,'slurp',.7],[5.1,'yarn',.8],[5.4,'slurp',.8],[5.6,'yarn',.9],[5.8,'yarn',1],[5.9,'slurp',1]],
  draw(t,s){s.ga=0;s.dome=0;s.plate=1;s.pile=1-seg(t,0,1.6);s.reach=1;s.pull=1;s.am='eat';s.cm='eat';s.wool=seg(t,.7,2.6);s.thread=seg(t,.5,.9)*(1-seg(t,5.9,6.2));s.sweater=1-lim((t-.8)/5.1);s.lean=.25*seg(t,1,6)}},
 {d:7.6,lines:[[2.4,'c','That was my best sweater.'],[4.1,'a','Hihi! It was delicious.'],[5.9,'a','Come here. I am warm.']],
  sfx:[[.1,'slurp',1],[1,'boop'],[2.2,'nope'],[4.1,'bubble'],[5.5,'whoosh'],[6.3,'purr'],[6.4,'boom',.6],[6.9,'boom',.9],[7.3,'boom',.5]],hush:[1,5.4],
  draw(t,s){s.sweater=0;s.thread=0;s.pile=0;s.wool=1;s.pull=t<1?1:0;s.reach=t<1?1-.999*seg(t,.1,1):0;s.lean=t<1?mix(.25,1,seg(t,.1,1)):mix(1,0,seg(t,1.7,2.2));s.boop=t>=1&&t<1.75;
   s.am=t<1?'eat':t<2.2?'shock':t<5.6?'happy':'love';s.cm=t<1?'eat':t<2.2?'shock':t<6.2?'shy':'love';s.laugh=t>4&&t<5.4;s.wrap=seg(t,5.4,6.3);s.near=seg(t,5.4,6.2);s.love=t>6.2;s.sky=t>6.2}},
 {d:4.2,lines:[[2.2,'g','Coo. (Tip not included.)']],sfx:[[.1,'whoosh'],[.5,'print'],[.7,'print'],[.9,'print'],[1.1,'print'],[1.3,'print'],[1.5,'print'],[1.8,'stamp']],
  draw(t,s){s.am=s.cm='love';s.wrap=s.near=1;s.love=s.sky=true;s.gm='smug';s.ga=seg(t,0,.5);s.gy=-300*(1-seg(t,0,.7));s.bill=s.calm?seg(t,.2,.7):lim((t-.3)/1.4)}}];
const START=()=>({iris:0,am:'wait',cm:'love',walk:true,cx:0,ca:0,step:false,gift:0,give:0,clock:1,gm:'calm',ga:0,gy:0,plate:0,dome:0,lift:0,pile:0,reach:0,pull:0,wool:0,thread:0,sweater:1,lean:0,near:0,boop:false,laugh:false,wrap:0,love:false,sky:false,bill:0});

/* ---------- the picture ---------- */
const layer=(cls,html)=>`<svg viewBox="0 0 400 800" class="${cls}" aria-hidden="true">${html}</svg>`;
// His empty chair, the same one he sits on in date-art.js.
const CHAIR=`<g transform="scale(.48)" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M-62 -118L-70 -4M84 -118L94 -4" stroke-width="25"/><path d="M-62 -118L-70 -4M84 -118L94 -4" stroke="#8a4526" stroke-width="12"/><path d="M-52 -112V-262Q-50 -318 16 -322Q96 -322 104 -262V-112Z" fill="#b5633a"/><path d="M-32 -124V-256Q-28 -298 18 -300Q78 -300 84 -256V-124Z" fill="#7b5cd6"/><path d="M-78 -92L-84 -4M78 -92L84 -4" stroke-width="27"/><path d="M-78 -92L-84 -4M78 -92L84 -4" stroke="#b5633a" stroke-width="14"/><path d="M-98 -112Q-100 -126 -84 -126H86Q100 -126 98 -112L94 -88Q92 -78 80 -78H-80Q-92 -78 -94 -88Z" fill="#b5633a"/><path d="M-96 -118Q-100 -142 -76 -142H78Q102 -142 98 -118Q60 -108 0 -108Q-60 -108 -96 -118Z" fill="#7b5cd6"/></g>`;
const paw=`<svg viewBox="0 0 60 56" class="dtPaw" aria-hidden="true"><g fill="#fff3da" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M30 26Q44 28 47 41Q47 52 36 50Q30 47 24 50Q13 52 13 41Q16 28 30 26Z"/><ellipse cx="9" cy="25" rx="6" ry="8" transform="rotate(-24 9 25)"/><ellipse cx="22" cy="12" rx="6.500" ry="9"/><ellipse cx="38" cy="12" rx="6.500" ry="9"/><ellipse cx="51" cy="25" rx="6" ry="8" transform="rotate(24 51 25)"/></g></svg>`;
const burst=(x,y,r,c,d)=>`<g transform="translate(${x} ${y})"><g class="dtFw" style="animation-delay:${d}s">${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,q=i%2?.72:1;return`<path d="M${f1(Math.cos(a)*r*.35)} ${f1(Math.sin(a)*r*.35)}L${f1(Math.cos(a)*r*q)} ${f1(Math.sin(a)*r*q)}" stroke="${i%2?'#fff3da':c}" stroke-width="${i%2?4:6}" stroke-linecap="round"/>`}).join('')}</g></g>`;
const html=()=>`<div class="dtCam">${layer('dtBack',DATE.back())}${layer('dtSky',burst(76,190,52,'#ffc531',0)+burst(318,150,62,'#ff7fb0',.5)+burst(212,96,46,'#46c5bd',.95)+burst(130,290,38,'#a06bff',1.3))}
 ${layer('dtMid',`<g class="dtG"></g><g class="dtChair" transform="translate(${P.chonk})">${CHAIR}</g><g class="dtA"></g><g class="dtC"></g><path class="dtW0"/><path class="dtW1"/><path class="dtW2"/>`)}
 ${layer('dtTable',`<g transform="translate(${P.table})">${DATE.table()}</g><g class="dtClock"></g><g class="dtPlate"></g>`)}
 ${layer('dtNood','<path class="dtT0"/><path class="dtT1"/><path class="dtN0"/><path class="dtN1"/><path class="dtN2"/><g class="dtDome"></g>')}
 ${layer('dtFront','<g class="dtGift"></g>'+[[150,340,0],[250,330,.5],[200,300,1],[120,380,1.4],[284,384,1.9]].map(([x,y,d])=>`<g class="dtH" transform="translate(${x} ${y})"><g class="dtHeart" style="animation-delay:${d}s">${DATE.prop('heart')}</g></g>`).join(''))}</div>
 <p class="dtNote"></p><div class="dtSay" aria-live="polite"><b></b><span></span></div><b class="dtBoop">Boop!</b>
 <div class="dtBill"><div><h3>Chez Gerald</h3><p><span>1 noodle</span><i></i><b>$9</b></p><p><span>1 sweater</span><i></i><b>$40</b></p><p><span>1 emotional support pigeon</span><i></i><b>$999</b></p><hr><small>Paid by</small><h2>${esc(S.brand||'You')}</h2></div></div>
 <button class="dtSkip">Skip</button>`;

let on=null;
RR.aidaDate=()=>{
 if(on||typeof DATE==='undefined'||!S.started||UI.busy())return Promise.resolve(false);
 return new Promise(ok=>{
  const mine=!!crewLv('aida'),calm=calmMode(),shadow=!mine,NAME={a:mine?'Aida':'???',c:'Chonk',g:'Gerald'};
  // 'design' tells the world behind to stop drawing. Pop-ups wait while it is set, like in every full-screen moment.
  const w=on=el('div','stFull dateS'+(calm?' calm':'')+(mine?'':' who'),html());w.setAttribute('role','dialog');w.setAttribute('aria-label','A little story');$('app').appendChild(w);const had=document.body.dataset.full;document.body.dataset.full='design';
  const q=c=>w.querySelector(c),E={cam:q('.dtCam'),A:q('.dtA'),C:q('.dtC'),G:q('.dtG'),clock:q('.dtClock'),gift:q('.dtGift'),plate:q('.dtPlate'),dome:q('.dtDome'),t0:q('.dtT0'),t1:q('.dtT1'),n0:q('.dtN0'),n1:q('.dtN1'),n2:q('.dtN2'),chair:q('.dtChair'),w0:q('.dtW0'),w1:q('.dtW1'),w2:q('.dtW2'),say:q('.dtSay'),note:q('.dtNote'),boop:q('.dtBoop'),bill:q('.dtBill'),paper:q('.dtBill>div')};
  E.clock.innerHTML=DATE.prop('clock');E.gift.innerHTML=DATE.prop('gift');E.plate.innerHTML=DATE.prop('plate');E.dome.innerHTML=DATE.prop('dome');
  let s={...START(),calm},n=0,t=0,T=0,last=0,raf=0,over=false,ended=false,line=-1,tapAt=performance.now()+250;const was={};

  /* only touch the page when something changed */
  const put=(k,v,f)=>{if(was[k]!==v){was[k]=v;f(v)}};
  const move=(k,e,x,y,r=0,a=1,sc=1)=>{put(k+'m',`translate(${f1(x)} ${f1(y)})${r?` rotate(${f1(r)})`:''}${sc!==1?` scale(${f1(sc*10)/10})`:''}`,v=>e.setAttribute('transform',v));put(k+'a',f1(a*10)/10,v=>{e.style.opacity=v;e.style.display=v<=0?'none':''})};
  let W=0,H=0,K=1,ox=0,oy=0;
  const fit=()=>{const r=w.getBoundingClientRect();W=w.clientWidth||r.width;H=w.clientHeight||r.height;K=Math.min(Math.max(W/400,H/800),H/430);ox=(W-400*K)/2;oy=lim(H/2-Math.max(400,690-H/K/2)*K,H-800*K,0);line=-2;   // fills the screen; a flat window looks at the table
   E.cam.style.cssText+=`;--ox:${f1(ox)}px;--oy:${f1(oy)}px;--vw:${f1(400*K)}px`;q('.dtBoop').style.top=oy+345*K+'px';
   const b=q('.dtBill h2'),paper=q('.dtBill>div');paper.style.marginTop='';b.style.fontSize='';const room=b.parentNode.clientWidth-44,need=b.scrollWidth;if(room>0&&need>room)b.style.fontSize=Math.max(9,Math.floor(parseFloat(getComputedStyle(b).fontSize)*room/need))+'px';
   paper.style.marginTop=-Math.max(0,Math.min(56,paper.offsetHeight-(oy+P.headG[1]*K-74)))+'px'};   // leaves room for what Gerald says
  const px=(x,y)=>[ox+x*K,oy+y*K];

  function render(){
   const wave=calm?0:1,bobA=wave*(s.laugh?Math.sin(T*22)*2.2:Math.sin(T*2.1)*.8),bobC=wave*(s.step?-Math.abs(Math.sin(T*9))*9:Math.sin(T*1.8+1)*.8),L=s.lean*P.lean;
   put('A',shadow&&s.am==='eat'?'happy':s.am,m=>E.A.innerHTML=DATE.cat('aida',{mood:m,shadow}));   // a shadow keeps its golden eyes open
   const sw=Math.ceil(s.sweater*11)/11;put('ch',s.walk,v=>E.chair.style.display=v?'':'none');put('C',s.walk?'walk':s.cm+sw,()=>E.C.innerHTML=s.walk?DATE.chonkWalk({sweater:1}):DATE.cat('chonk',{mood:s.cm,sweater:sw}));
   const ax=P.aida[0]+L*1.5+s.near*16,cx=P.chonk[0]-L*1.5-s.near*16;
   move('A',E.A,ax,P.aida[1]+bobA,L+s.near*3);move('C',E.C,cx+s.cx,P.chonk[1]+bobC,s.step&&wave?Math.sin(T*9)*2.5:-L-s.near*3,s.ca);
   put('G',s.gm,m=>E.G.innerHTML=DATE.gerald(m));move('G',E.G,P.gerald[0],P.gerald[1]+s.gy*wave,0,s.ga);
   const[x0,y0]=P.plate,gv=calm?(s.give>.5?1:0):s.give;move('k',E.clock,206,550,0,s.clock);move('g',E.gift,mix(222,58,gv),mix(548,694,gv)-Math.sin(gv*Math.PI)*70,-gv*8,s.gift>0?1:0,Math.max(.01,s.gift));move('p',E.plate,x0,y0,0,s.plate);move('d',E.dome,x0,y0-2-s.lift*wave*120,s.lift*wave*-16,s.dome);
   put('pile',s.reach>.02||s.pile===0,v=>E.plate.classList.toggle('bare',v));
   noodle(L,wave);tail();
   put('love',s.love,v=>w.classList.toggle('love',v));put('sky',s.sky,v=>w.classList.toggle('sky',v));put('boop',s.boop,v=>E.boop.classList.toggle('on',v));put('wr',s.wrap>.02,v=>w.classList.toggle('wrap',v));
   if(!ended)put('iris',f1(s.iris*100),v=>{if(calm)E.cam.style.opacity=v/100;else{const p=px(...P.eyes);E.cam.style.clipPath=v>=100?'none':`circle(${f1(v/100*Math.hypot(W,H))}px at ${f1(p[0])}px ${f1(p[1])}px)`}});
   put('bill',f1(s.bill*100),v=>{E.bill.classList.toggle('on',v>0);if(calm)E.paper.style.opacity=v/100;else E.paper.style.transform=`translateY(${f1(v-100)}%)`})}

  // Two ends go up to two mouths, the rest lies on the plate. In truth it is wool, so the colour creeps in from his side.
  function noodle(L,wave){
   const plate=[P.plate[0],P.plate[1]-8],rot=(p,o,a)=>{const r=a*Math.PI/180,x=p[0]-o[0],y=p[1]-o[1];return[o[0]+x*Math.cos(r)-y*Math.sin(r),o[1]+x*Math.sin(r)+y*Math.cos(r)]};
   const a=rot(P.mouthA,P.aida,L),c=rot(P.mouthC,P.chonk,-L);a[0]+=L*1.5;c[0]-=L*1.5;const r=s.reach,pull=s.pull*wave;let d='';   // r: 0 on the plate, 1 in both mouths
   if(r>.004&&s.boop===false){
    if(s.pile>0||s.sweater>0&&s.wool<1||s.thread>0){ // both ends dip down to the plate
     const w1=pull*Math.sin(T*17)*4,w2=pull*Math.sin(T*17+2)*4,ea=[mix(plate[0]-16,a[0],r),mix(plate[1],a[1],r)],ec=[mix(plate[0]+16,c[0],r),mix(plate[1],c[1],r)];
     d=`M${f1(ea[0])} ${f1(ea[1])}C${f1(ea[0]+18+w1)} ${f1(ea[1]+44)} ${f1(plate[0]-44-w1)} ${f1(plate[1]-26)} ${plate[0]-10} ${plate[1]}Q${plate[0]} ${plate[1]+5} ${plate[0]+10} ${plate[1]}C${f1(plate[0]+44+w2)} ${f1(plate[1]-26)} ${f1(ec[0]-18-w2)} ${f1(ec[1]+44)} ${f1(ec[0])} ${f1(ec[1])}`;
    }else{const sag=70*r+pull*Math.sin(T*19)*5;d=`M${f1(a[0])} ${f1(a[1])}Q${f1((a[0]+c[0])/2)} ${f1((a[1]+c[1])/2+sag)} ${f1(c[0])} ${f1(c[1])}`}}
   put('nd',d,v=>{for(const e of[E.n0,E.n1,E.n2])e.setAttribute('d',v)});
   put('wool',f1(s.wool*100),v=>{E.n2.setAttribute('pathLength',100);E.n2.setAttribute('stroke-dasharray',`${v} 200`);E.n2.setAttribute('stroke-dashoffset',f1(v-100));E.n2.style.opacity=v>0?1:0});
   // the give-away: a thread from the hem of the sweater over the edge of the table to the plate
   const h=DATE.hem(Math.max(.09,s.sweater)),hem=[P.chonk[0]+h[0]-L*1.5,P.chonk[1]+h[1]],z=pull*Math.sin(T*23)*3;
   put('td',s.thread>.01?`M${f1(hem[0])} ${f1(hem[1])}C${f1(hem[0]-16)} ${f1(hem[1]+34+z)} ${f1(plate[0]+36)} ${f1(plate[1]+40-z)} ${plate[0]+12} ${plate[1]+1}`:'',v=>{E.t0.setAttribute('d',v);E.t1.setAttribute('d',v)});
   put('ta',f1(s.thread*10)/10,v=>{E.t0.style.opacity=E.t1.style.opacity=v})}

  // Her tail goes around him.
  function tail(){const k=s.wrap;put('tl',f1(k*100),v=>{for(const e of[E.w0,E.w1,E.w2]){if(!e.hasAttribute('d'))e.setAttribute('d',e===E.w2?TAIL.tip:TAIL.d);e.setAttribute('pathLength',100);const x=e===E.w2?lim((v-84)/16)*100:v;e.setAttribute('stroke-dasharray',`${f1(x)} 300`);e.style.opacity=x>0?1:0}})}

  function talk(){const b=BEATS[n],N=b.note,i=b.lines.reduce((r,l,j)=>t>=l[0]?j:r,-1);
   put('note',N&&t>=N[0]&&t<N[1]?N[2]:'',v=>{E.note.classList.toggle('on',!!v);if(v)E.note.textContent=v});
   if(i===line)return;line=i;if(i<0){E.say.classList.remove('on');return}
   const[,who,text]=b.lines[i],h=who==='a'?P.headA:who==='c'?P.headC:P.headG,[x,y]=px(...h);
   E.say.className='dtSay '+who;void E.say.offsetWidth;E.say.firstChild.textContent=NAME[who];E.say.lastChild.textContent=text;E.say.style.bottom=Math.max(0,Math.min(H-y,H-E.say.offsetHeight-6))+'px';E.say.style.setProperty('--x',f1(x)+'px');E.say.classList.add('on');
   const r=E.say.offsetLeft;E.say.style.setProperty('--tip',f1(lim(x-r,26,E.say.offsetWidth-26))+'px')}

  function cues(a,b){for(const[at,name,amt]of BEATS[n].sfx)if(at>a&&at<=b)SFX.play(name,amt);const h=BEATS[n].hush;if(h){if(a<h[0]&&b>=h[0])SFX.beat.stop(.12);if(a<h[1]&&b>=h[1])SFX.beat.start('date')}}

  function next(){ // the beat is over, or the player tapped: finish the picture, go on
   const b=BEATS[n];b.draw(b.d,s);if(b.hush&&t<b.hush[1])SFX.beat.start('date');
   if(n===BEATS.length-1)return theEnd();
   n++;t=0;line=-2;s.boop=s.laugh=s.step=false}
  function loop(now){if(over)return;if(!w.isConnected)return finish();raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000||0);last=now;T+=dt;
   if(!ended){const a=t;t+=dt;cues(a,t);if(t>=BEATS[n].d)next();if(!ended){BEATS[n].draw(t,s);talk()}}
   render()}

  function theEnd(){ended=true;line=-1;E.say.classList.remove('on');E.note.classList.remove('on');w.classList.add('fin');E.bill.classList.add('off');
   const first=!S.flags.date,c=el('div','dtEnd',`<h2>The end</h2><div>${first?`<p class="dtGem">+${GIFT} ${icon('gem')}</p>`:''}<button class="btn big dtAww">${paw}Aww</button></div>`);w.appendChild(c);c.querySelector('.dtAww').onclick=()=>{SFX.play('tap');finish(c.querySelector('.dtGem'))};
   s={...s,ga:0,bill:s.bill};SFX.play('perfect');circle()}
  // The iris closes around the two of them.
  function circle(){const[x,y]=px(200,524),top=q('.dtEnd h2').getBoundingClientRect(),bot=q('.dtEnd>div').getBoundingClientRect(),r0=w.getBoundingClientRect(),y0=top.bottom-r0.top+12,y1=bot.top-r0.top-14,R=Math.max(70,Math.min(W*.46,(y1-y0)/2)),cy=(y0+y1)/2,sc=lim(R/(160*K),.45,1.15);
   E.cam.style.setProperty('--ey',f1(cy-y)+'px');E.cam.style.setProperty('--sc',sc.toFixed(3));E.cam.style.transformOrigin=`${f1(x)}px ${f1(y)}px`;E.cam.style.clipPath=calm?`circle(${f1(R/sc)}px at ${f1(x)}px ${f1(y)}px)`:`circle(${f1(Math.hypot(W,H))}px at ${f1(x)}px ${f1(y)}px)`;E.cam.style.opacity=1;
   if(!calm)requestAnimationFrame(()=>requestAnimationFrame(()=>{E.cam.style.clipPath=`circle(${f1(R/sc)}px at ${f1(x)}px ${f1(y)}px)`}))}

  function finish(from){if(over)return;over=true;cancelAnimationFrame(raf);removeEventListener('keydown',key,true);removeEventListener('resize',size);
   // Once, however it ended. The mark and the gems are saved together.
   if(!S.flags.date){S.flags.date=1;RR.gems(GIFT,'date');RR.save(true);if(from)UI.fly('gem',from,GIFT);UI.toast(`+${GIFT} gems`,'gem');SFX.play('coin')}
   SFX.beat.stop(.05);SFX.beat.start('home');w.classList.add('bye');if(had)document.body.dataset.full=had;else delete document.body.dataset.full;setTimeout(()=>{w.remove();on=null},calm?0:200);setTimeout(FLOW.next,300);ok(true)}

  const key=e=>{if(e.key==='Escape'){e.preventDefault();ended?finish(q('.dtGem')):finish()}else if(!e.repeat&&(e.key===' '||e.key==='Enter'||e.key==='ArrowRight')){e.preventDefault();e.stopPropagation();ended?finish(q('.dtGem')):tap()}};
  const tap=()=>{const x=performance.now();if(ended||x-tapAt<250)return;tapAt=x;next()};
  const size=()=>{fit();if(ended)circle();else delete was.iris};
  w.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))tap()});q('.dtSkip').onclick=()=>{SFX.play('tap');finish()};
  addEventListener('keydown',key,true);addEventListener('resize',size);
  fit();BEATS[0].draw(0,s);render();SFX.beat.start('date');last=performance.now();raf=requestAnimationFrame(loop);
  if(document.fonts?.ready)document.fonts.ready.then(()=>!over&&fit());
 })};
const TAIL={d:'M118 572Q180 590 238 582Q262 569 296 570Q337 571 331 541Q326 522 311 529',tip:'M329 556Q334 548 331 541Q326 522 311 529'};
RR.dateLab={BEATS,P,TAIL};                                // for tests
})();
