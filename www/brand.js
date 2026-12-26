// MAKE YOUR BRAND: name it, pick a font theme, drag the name and the graphic anywhere on the first shirt.
const QCOL=['#1d1d1f','#f3f1ec','#c8262c','#e2631f','#f2c230','#3ca35a','#2747a8','#e8a7b8'];
// Where things start on the shirt. a: graphic x,y,size,tilt. t: text x,y,largest width,largest size,tilt.
const QARR={
 over:{a:[200,176,1.4],t:[200,264,170,1.8]},
 big:{a:[200,170,1.85],t:[200,277,172,1.7]},
 top:{a:[200,240,1.65],t:[200,140,168,1.7]},
 tilt:{a:[200,170,1.4,6],t:[200,262,166,1.9,-8]},
 tag:{a:[246,136,.62],t:[200,218,172,1.9]},
 small:{a:[200,144,.72],t:[200,192,124,1.05]}
};
// id, name, font, graphics that suit it, graphic colour (0 = the graphic's own), text colour, arrangements, shirts Surprise me may use
const QTH=[
 ['thug','Thug','UnifrakturMaguntia',['skull','dagger','rose','snake','fireskull','crown'],0,'#ffffff',['big','over','top'],[0,2,1,6]],
 ['normal','Normal','Archivo Black',['bolt','star','smile','flame','diamond'],0,'#fff3d9',['over','tag','top'],[2,0,1,4,5,6]],
 ['street','Street','Permanent Marker',['flame','spraycan','boombox','boltring','dice'],0,'#ffffff',['tilt','over'],[0,3,6,1]],
 ['sport','Sport','Bebas Neue',['star','nautical','starbolt','wolf','tiger','boltring'],0,'#ffffff',['top','over'],[6,2,5,0]],
 ['luxe','Luxe','Playfair Display',['crown','diamond','moon','butterfly','gothstar'],'#dcb45c','#f6e7c1',['small','over'],[0,1,6]],
 ['retro','Retro','Monoton',['shooting','boombox','orbitstar','starcluster','smile'],0,'#ffe08a',['over','top'],[6,0,2]],
 ['script','Script','Pacifico',['heart','rose','butterfly','wingheart','starcluster'],0,'#ffffff',['tilt','over'],[7,2,1,5]],
 ['scratch','Scratch','Rock Salt',['spider','skull','brokenheart','smile','moon'],0,'#ffffff',['tilt','big'],[0,4,1,3]],
 ['heavy','Heavy','Anton',['bolt','tiger','flame','scorpion','shatter','eightball'],0,'#ffffff',['big','top','over'],[2,0,4,3]],
 ['techno','Techno','Rubik Mono One',['forked','ring','storm','orbitstar','chromestar'],'#5fe3f2','#f3f1ec',['top','over'],[0,6,1]]
].map(a=>({id:a[0],n:a[1],f:a[2],ics:a[3],ic:a[4],tc:a[5],arr:a[6],sh:a[7]}));
let qName='',Q={};
const qTheme=()=>QTH.find(t=>t.id===Q.theme)||QTH[0];
const qIcons=t=>t.ics.filter(k=>ICONS[k]);
// Thunder and stars come first, then every other group.
function qIconList(){const g=['thunder','stars','street','wild','nature','classic'],r=k=>{const i=g.indexOf(ICON_META[k]?.group||(k==='bolt'?'thunder':k==='star'||k==='spark'?'stars':'classic'));return i<0?9:i};return Object.keys(ICONS).map((k,i)=>[k,r(k),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0])}

/* --- colours that can always be read --- */
function qRatio(a,b){const l=h=>{const[r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},x=l(a),y=l(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const qSee=(c,min)=>{const s=draft.color;if(qRatio(c,s)>=min)return c;return ['#fff3d9','#23172c'].sort((a,b)=>qRatio(b,s)-qRatio(a,s))[0]};

/* --- sizes --- */
let qPen=null;
// Real width of the brand name at size 1. The font's average is only a guess for capitals.
function qWide(txt=draft.logo.text,f=draft.logo.font){qPen=qPen||document.createElement('canvas').getContext('2d');qPen.font=`30px '${f}',Impact,sans-serif`;return Math.max(12,qPen.measureText(txt).width)}
const qHalf=()=>qBox(Q.sel);
const qBox=k=>k==='art'?[40,40]:[qWide()/2+5,{'Rock Salt':24,Pacifico:22}[draft.logo.font]||18];
const qPart=k=>k==='art'?draft.la:draft.lt;
const qSpan=k=>{if(k==='art')return[.4,2.8];const hi=Math.min(4,220/qWide());return[Math.min(.3,hi*.4),hi]};
// Keeps most of a part on the shirt: anywhere on the body, and up on the sleeves too.
function qHold(k){const o=qPart(k),w=qBox(k)[0]*o.s*.4,f=clamp((190-o.y)/25,0,1),m=Math.min(200,Math.max(125,107+w)*(1-f)+Math.max(70,45+w)*f);o.y=clamp(o.y,92,350);o.x=clamp(o.x,m,400-m)}

// A name moved close to the edge gets smaller instead of losing letters, and grows back in the middle.
// Making it bigger by hand (Q.over) is a choice, so then it may run off the shirt.
function qFit(){
  const o=draft.lt,base=Math.min(Q.ts,Q.tw/qWide());if(!Q.hand.text||Q.over)return o.s=+base.toFixed(3);
  const a=(o.r||0)*Math.PI/180,[w,h]=qBox('text'),f=clamp((190-o.y)/25,0,1),edge=109*(1-f)+60*f,room=Math.min(o.x,400-o.x)-edge;
  o.s=+clamp(room/(w*Math.abs(Math.cos(a))+h*Math.abs(Math.sin(a))),base*.45,base).toFixed(3);
}
function setTeeName(){
  const L=draft.logo,t=qTheme();S.brand=qName.trim()||'Loose Thread';L.text=S.brand.slice(0,18);
  if(!Q.theme||!draft.lt)return;
  L.font=t.f;L.tc=qSee(t.tc,t.id==='retro'?4:3);L.ic=qSee(Q.ic||iconColour(L.icon),1.6);
  qFit();
}
// Puts every part the player has not moved by hand where the theme wants it.
function qPlace(){
  const A=QARR[Q.arr]||QARR.over,t=draft.logo.icon==='none'?[200,196,172,2.6,A.t[4]||0]:A.t;
  if(!Q.hand.art||!draft.la)draft.la={x:A.a[0],y:A.a[1],s:A.a[2],r:A.a[3]||0};
  if(!Q.hand.text||!draft.lt){draft.lt={x:t[0],y:t[1],s:1,r:t[4]||0};Q.tw=t[2];Q.ts=t[3];Q.over=false}
  draft.place='free';
}
function qWear(id,arr){
  const t=QTH.find(x=>x.id===id)||QTH[0];Q.theme=t.id;Q.arr=arr||t.arr[0];
  if(!Q.hand.icon){draft.logo.icon=qIcons(t)[0]||'none';Q.ic=t.ic}
  qPlace();setTeeName();
}
function quickDesign(){
  editId=null;draft=newDraft('tee');draft.color='#c8262c';draft.logo={text:'',font:'Anton',icon:'none',layout:'stacked',tc:'#ffffff',ic:'#ffffff',style:'print',path:''};
  const own=S.brand&&S.brand!=='BRAND'&&!labels.includes(S.brand);qName=S.brand&&S.brand!=='BRAND'?S.brand:rnd(labels);
  Q={hand:{},typed:own,sel:'text',tab:'font',hint:true};qWear('thug');drawQuick();
}

/* --- the screen --- */
const Q_RESET='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v5h5M5.6 10A7.5 7.5 0 1 1 5 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function drawQuick(){
  const b=(v,cls,label,inner,more='')=>`<button type="button" class="${cls}" data-p="tee" data-v="${v}" ${label?`aria-label="${label}"`:''} ${more}>${inner}</button>`;
  openPlay('quick',`<div class="qk" id="qk" data-tab="${Q.tab}">
   <div class="qHead"><h2>Make your brand</h2><div class="nameInput"><input id="qN" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Brand name" placeholder="Brand name" value="${esc(qName)}">${b('n:','dice','Random name',symbol('dice'))}</div></div>
   <div class="qLeft"><div class="qStage" id="qTee" tabindex="0" role="group" aria-label="Your shirt. Drag the name or the graphic, or move it with the arrow keys."></div>
   <div class="qBar"><div class="qSeg">${b('s:text','','Move the name','Aa')}${b('s:art','','Move the graphic','<i id="qArtPic"></i>')}</div>
    <label>Size<input type="range" id="qSize" min="0" max="100" aria-label="Size"></label><label>Tilt<input type="range" id="qTilt" min="-45" max="45" aria-label="Tilt"></label>
    ${b('r:','qReset','Reset position',Q_RESET)}</div></div>
   <div class="qPick"><div class="qTabs">${[['font','Font'],['shirt','Shirt'],['pic','Graphic']].map(t=>b('g:'+t[0],'','',t[1])).join('')}</div>
    <div class="qLine font" role="group" aria-label="Font theme">${QTH.map(t=>b('t:'+t.id,'qTh','',`<b style="font-family:'${t.f}'"></b><small>${t.n}</small>`)).join('')}</div>
    <div class="qLine shirt" role="group" aria-label="Shirt colour">${QCOL.map(c=>b('c:'+c,'qC','Shirt '+colorName(c),'',`style="background:${c}"`)).join('')}</div>
    <div class="qLine pic" role="group" aria-label="Graphic">${b('i:none','qI none','','None')}${qIconList().map(k=>b('i:'+k,'qI',iconLabel(k),iconPic(k))).join('')}</div>
   </div>
   <div class="qGo"><button type="button" class="qLuck" data-p="mix2">${symbol('dice')}<span>Surprise me</span></button><button type="button" class="mega" data-p="made">Sew it ${symbol('next')}</button></div></div>`);
  $('qN').oninput=e=>{qName=e.target.value;Q.typed=!!qName.trim();setTeeName();teeShow();qCards()};
  $('qN').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
  $('qSize').oninput=e=>{const[a,z]=qSpan(Q.sel);qResize(a*(z/a)**(e.target.value/100));qMoved()};
  $('qTilt').oninput=e=>{const v=+e.target.value;qPart(Q.sel).r=Math.abs(v)<4?0:v;qMoved()};
  const st=$('qTee');st.onpointerdown=qDown;st.onpointermove=qMove;st.onpointerup=st.onpointercancel=st.onlostpointercapture=qUp;
  st.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();const o=qPart(Q.sel),n=e.shiftKey?15:4;o.x+=d[0]*n;o.y+=d[1]*n;qHold(Q.sel);Q.hand[Q.sel]=true;if(Q.sel==='text')qFit();qMoved()};
  teeShow();qCards();qMarks();
  // names are measured again once the real fonts are in
  const now=Q;Promise.all(QTH.map(t=>document.fonts.load(`30px '${t.f}'`,qName||'A'))).then(()=>{if(Q===now&&$('qTee')){setTeeName();teeShow();qCards();qMarks()}}).catch(()=>{});
}
const qResize=s=>{const o=qPart(Q.sel),[a,z]=qSpan(Q.sel);o.s=+clamp(s,a,z).toFixed(3);if(Q.sel==='text'){Q.ts=o.s;Q.tw=Math.max(172,qWide()*o.s);Q.over=true}};
function qMoved(){Q.hand[Q.sel]=true;Q.hint=false;qLift();qLive()}
// The shirt, the moving print, the frame and the hint are separate layers, so a drag never repaints the cloth.
function teeShow(){const st=$('qTee');if(!st)return;clearTimeout(Q.set);Q.up=false;
  const vb='viewBox="22 40 356 348"';st.innerHTML=garmentSVG(draft,{lite:true}).replace('viewBox="0 0 400 440"',vb)+['qPrint','qSel','qHint'].map(i=>`<svg id="${i}" ${vb} aria-hidden="true"></svg>`).join('');qLive()}
function qLift(){
  clearTimeout(Q.set);Q.set=setTimeout(qSettle,220);if(Q.up)return;Q.up=true;const m=$('qTee').firstChild;m.classList.add('lift');
  $('qPrint').innerHTML=`<g clip-path="url(#${m.querySelector('clipPath').id})" opacity="${has('print')?1:.93}">${freeLogo(draft,'ql')}</g>`;
}
function qSettle(){if(Q.d){Q.set=setTimeout(qSettle,220);return}const m=$('qTee')?.firstChild;if(!m||!Q.up)return;Q.up=false;qMove2(m);m.classList.remove('lift');$('qPrint').innerHTML=''}
const qMove2=root=>{for(const k of['art','text'])root.querySelectorAll(`[data-drag="${k}"]`).forEach(g=>g.setAttribute('transform',tf(qPart(k))))};
const qScale=()=>$('qTee').firstChild.getScreenCTM()?.a||1;
// The resize handle sits on whichever corner is still in view.
function qGrip(o,W,H){const c=Math.cos((o.r||0)*Math.PI/180),n=Math.sin((o.r||0)*Math.PI/180),at=(i,j)=>[o.x+i*W*c-j*H*n,o.y+i*W*n+j*H*c],k=[[1,1],[1,-1],[-1,1],[-1,-1]];
  if(!Q.d?.grip)Q.c=k.find(q=>{const[x,y]=at(...q);return x>34&&x<366&&y>52&&y<376})||k[0];return at(...Q.c)}
function qLive(){
  const st=$('qTee');if(!st?.firstChild)return;qMove2(Q.up?$('qPrint'):st);
  const o=qPart(Q.sel),[w,h]=qHalf(),p=1/qScale(),W=w*o.s+5*p,H=h*o.s+5*p,up=o.y>300,box=`x="${-W}" y="${-H}" width="${2*W}" height="${2*H}" rx="${7*p}" fill="none"`,g=qGrip(o,W,H),turn=Q.c[0]*Q.c[1]<0?90:0;
  $('qSel').innerHTML=`<g transform="translate(${o.x} ${o.y}) rotate(${o.r||0})"><rect ${box} stroke="#25192e" stroke-width="${5*p}"/><rect ${box} stroke="#ffca3c" stroke-width="${2.5*p}" stroke-dasharray="${8*p} ${5*p}"/></g>
   <g transform="translate(${g[0]} ${g[1]}) rotate(${(o.r||0)+turn}) scale(${p})"><circle r="12.5" fill="#ffca3c" stroke="#25192e" stroke-width="3"/><path d="M-4.5 -4.5L4.5 4.5M-5 0V-5H0M5 0V5H0" fill="none" stroke="#25192e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  $('qHint').innerHTML=Q.hint?`<g transform="translate(${o.x} ${o.y+(up?-H-25*p:H+25*p)}) scale(${p})"><path d="M-46 -16h92a9 9 0 0 1 9 9v14a9 9 0 0 1 -9 9h-92a9 9 0 0 1 -9 -9v-14a9 9 0 0 1 9 -9z${up?'M-8 15h16l-8 10z':'M-8 -15h16l-8 -10z'}" fill="#25192e" stroke="#fff2d8" stroke-width="2.5" paint-order="stroke"/><text y="6" text-anchor="middle" font-family="Lilita" font-size="17" fill="#fff2d8">Drag me</text></g>`:'';
  const[a,z]=qSpan(Q.sel),v=Math.round(100*Math.log(o.s/a)/Math.log(z/a));$('qSize').value=v;$('qSize').setAttribute('aria-valuetext',v+'%');$('qTilt').value=o.r||0;
  document.querySelector('.qReset').disabled=!Q.hand.art&&!Q.hand.text;
}
// Every theme card shows the player's own name.
function qCards(){const low=getComputedStyle($('qk')).display==='grid'?7:10;document.querySelectorAll('.qTh').forEach((b,i)=>{const el=b.firstChild,t=draft.logo.text;el.textContent=t;el.style.fontSize=clamp(108/qWide(t,QTH[i].f)*30,low,25).toFixed(1)+'px'})}
function qMarks(){
  const on={c:draft.color,i:draft.logo.icon,t:Q.theme,s:Q.sel,g:Q.tab};
  document.querySelectorAll('#qk [data-p=tee]').forEach(b=>{const k=b.dataset.v[0];if(k in on)b.setAttribute('aria-pressed',b.dataset.v.slice(2)===on[k])});
  const n=draft.logo.icon==='none';$('qArtPic').innerHTML=n?'':iconPic(draft.logo.icon,draft.logo.ic);$('qArtPic').parentNode.disabled=n;
}
// Brings the chosen card of a row into view without moving the page.
function qReveal(){document.querySelectorAll('.qLine').forEach(l=>{const b=l.querySelector('[aria-pressed=true]');if(!b||!l.clientWidth)return;const r=l.getBoundingClientRect(),c=b.getBoundingClientRect(),o={behavior:calmMode()?'auto':'smooth'};
  if(c.left<r.left||c.right>r.right)o.left=l.scrollLeft+c.left-r.left-(r.width-c.width)/2;if(c.top<r.top||c.bottom>r.bottom)o.top=l.scrollTop+c.top-r.top-(r.height-c.height)/2;if('left'in o||'top'in o)l.scrollTo(o)})}

/* --- drag --- */
function qHit(e){
  const p=svgPt($('qTee').firstChild,e),k=qScale(),loc=(o)=>{const a=-(o.r||0)*Math.PI/180,x=p.x-o.x,y=p.y-o.y;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]};
  const s=qPart(Q.sel),[w,h]=qHalf(),l=loc(s);
  const far=n=>{const o=qPart(n),[bw,bh]=qBox(n),q=loc(o);return Math.hypot(Math.max(0,Math.abs(q[0])-bw*o.s),Math.max(0,Math.abs(q[1])-bh*o.s))*k};
  const c=Q.c||[1,1],hd=Math.hypot(l[0]-c[0]*(w*s.s+5/k),l[1]-c[1]*(h*s.s+5/k))*k,parts=draft.logo.icon==='none'?['text']:['text','art'];
  if(hd<(e.pointerType==='mouse'?15:24)&&(hd<15||!parts.some(n=>n!==Q.sel&&!far(n))))return{k:Q.sel,p,grip:true};
  const best=parts.map(n=>[n,far(n)]).sort((a,b)=>a[1]-b[1])[0];return best[1]<=16?{k:best[0],p}:null;
}
function qDown(e){
  if(Q.d||e.button)return;const h=qHit(e);if(document.activeElement===$('qN'))$('qN').blur();if(!h)return;
  if(h.k!==Q.sel){Q.sel=h.k;qMarks()}
  const o=qPart(h.k);Q.d={id:e.pointerId,grip:h.grip,x:e.clientX,y:e.clientY,dx:h.p.x-o.x,dy:h.p.y-o.y,s:o.s,r:o.r||0};
  try{$('qTee').setPointerCapture(e.pointerId)}catch{}
  $('qTee').classList.add('held');SFX.play('tap');qLive();
}
function qMove(e){
  const d=Q.d;if(!d){if(e.pointerType==='mouse'){const h=qHit(e);$('qTee').style.cursor=h?h.grip?'pointer':'grab':''}return}
  if(e.pointerId!==d.id)return;
  if(!d.go){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<3)return;d.go=true}
  const p=svgPt($('qTee').firstChild,e),o=qPart(Q.sel);
  if(d.grip){
    const x=p.x-o.x,y=p.y-o.y;qResize(d.s*Math.hypot(x,y)/Math.max(8,Math.hypot(d.dx,d.dy)));
    let r=d.r+(Math.atan2(y,x)-Math.atan2(d.dy,d.dx))*180/Math.PI;r=((r+540)%360)-180;o.r=Math.abs(r)<6?0:Math.round(clamp(r,-45,45));
  }else{o.x=Math.round(p.x-d.dx);o.y=Math.round(p.y-d.dy);qHold(Q.sel);Q.hand[Q.sel]=true;if(Q.sel==='text')qFit()}
  qMoved();
}
function qUp(e){const d=Q.d;if(!d||e.pointerId!==d.id)return;Q.d=null;$('qTee')?.classList.remove('held');if(d.go)SFX.play('pop');if(d.grip)qLive()}

/* --- taps --- */
function qPop(){const s=$('qTee');if(s&&!calmMode())s.animate?.([{transform:'scale(.93) rotate(-2deg)'},{transform:'scale(1.04) rotate(1deg)',offset:.5},{transform:'none'}],{duration:280,easing:'ease-out'})}
function qdSet(v){
  const k=v[0],x=v.slice(2),h=Q.hand,L=draft.logo;
  if(k==='c')draft.color=x;
  else if(k==='t')qWear(x);
  else if(k==='i'){L.icon=x;h.icon=true;Q.ic=0;Q.sel=x==='none'?'text':'art';qPlace()}
  else if(k==='n'){qName=rnd(labels.filter(l=>l!==qName));Q.typed=false;$('qN').value=qName}
  else if(k==='s')Q.sel=x;
  else if(k==='r'){h.art=h.text=false;qPlace()}
  else if(k==='g'){Q.tab=x;$('qk').dataset.tab=x}
  setTeeName();if(k!=='s'&&k!=='g')teeShow();else qLive();
  if(k==='n')qCards();qMarks();if(k==='g')qReveal();
  if('st'.includes(k))$('qTee').focus({preventScroll:true});if('tirn'.includes(k))qPop();SFX.play(k==='g'||k==='s'?'tick':'pop');
}
// A whole new look in one tap. Only a name the player typed stays.
function shuffleTee(){
  const t=rnd(QTH.filter(t=>t.id!==Q.theme)),not=(l,x)=>{const o=l.filter(y=>y!==x);return o.length?o:l};
  Q.hand={};Q.d=null;draft.color=rnd(not(t.sh.map(i=>QCOL[i]),draft.color));
  if(!Q.typed){qName=rnd(not(labels,qName));$('qN').value=qName}
  const ic=rnd(not(qIcons(t),draft.logo.icon))||'none';qWear(t.id,rnd(t.arr));draft.logo.icon=ic;Q.sel='text';
  qPlace();setTeeName();teeShow();qCards();qMarks();qReveal();qPop();SFX.play('card');
}
