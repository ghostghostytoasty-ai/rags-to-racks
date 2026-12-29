// MONEY: videos, ads, real purchases, the store, daily gifts, "while you were away", settings.
// The rules that keep it fair (and approved): nothing random is sold, no countdown pressure, bought gems never run out,
// no ads at all for players under 13 or of unknown age, one grant per receipt.

/* ================= OWNER CONFIG: the only block to change before going live. See STORE.md ================= */
const ADS={
 testing:true,                                                       // set to false only when your own ad unit IDs are below
 ios:    {reward:'ca-app-pub-3940256099942544/1712485313',inter:'ca-app-pub-3940256099942544/4411468910'},   // Google's public TEST ids
 android:{reward:'ca-app-pub-3940256099942544/5224354917',inter:'ca-app-pub-3940256099942544/1033173712'}    // Google's public TEST ids
};
const CONTACT='YOUR-SUPPORT-EMAIL';                                   // shown in Support and Privacy
const COMPANY='YOUR-NAME-OR-COMPANY';
/* ========================================================================================================= */

const VID={cap:8,gifts:3,storeVids:2,boostMin:30};                    // videos a day; free gifts a day when no video can play
const INTER={cap:5,gap:4*60e3,afterVideo:2*60e3,firstDay:24*3600e3};
const FREEGEMS=5;
const STARTGEMS=200;

(()=>{
const cap=()=>window.Capacitor,native=()=>!!cap()?.isNativePlatform?.(),plug=n=>native()?cap().Plugins?.[n]||null:null;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fl=()=>S.flags;
const fitTop=on=>{$('layers').style.zIndex=on?75:''};                   // age, gate, ad and thank-you windows must also sit above a running drop
// A modal that answers a question. fn(resolve, element). Closing it any other way answers with `no`.
const ask=(o,no,fn)=>new Promise(ok=>{let done=false,w;const end=v=>{if(done)return;done=true;UI.close(w);ok(v)};fitTop(true);
 w=UI.modal({...o,cls:'mny '+(o.cls||''),onClose(){if(!document.querySelector('#layers .mny.over:not(.bye)'))fitTop(false);if(!done){done=true;ok(no)}}});w.classList.add('over');w.answer=end;fn?.(end,w)});

/* ---------- age: asked once, neutrally, the first time an ad or a purchase would need it ---------- */
let skipped=false;
// We only know the year, so we take the youngest age it could mean.
const ageGroup=()=>{const y=fl().year;return !y?'unknown':new Date().getFullYear()-y-1>=13?'teen':'child'};
RR.ageGroup=ageGroup;
const pad=()=>`<div class="mPad">${[1,2,3,4,5,6,7,8,9,'','0','del'].map(k=>k===''?'<i></i>':`<button data-act="mKey" data-v="${k}" data-fast="1" ${k==='del'?'aria-label="Delete"':''}>${k==='del'?'<svg viewBox="0 0 48 48" class="ic"><path d="M17 9h25v30H17L4 24Z" fill="#ffd9d6" stroke="#23172c" stroke-width="4" stroke-linejoin="round"/><path d="M24 18l11 12M35 18L24 30" stroke="#23172c" stroke-width="4" stroke-linecap="round"/></svg>':k}</button>`).join('')}</div>`;
RR.act.mKey=(v,b)=>{const w=b.closest('.modal'),k=w._pad;if(!k)return;if(v==='del')k.v=k.v.slice(0,-1);else if(k.v.length<k.n)k.v+=v;k.draw()};
function keypad(w,n,okFn,done){const k=w._pad={v:'',n,draw(){w.querySelector('.mBoxes').innerHTML=Array.from({length:n},(_,i)=>`<b class="${i===k.v.length?'on':''}">${k.v[i]||''}</b>`).join('');w.querySelector('.mOk').disabled=k.v.length<n}};k.draw();
 w._ok=()=>{if(okFn(+k.v))return done(+k.v);SFX.play('nope');k.v='';k.draw();const b=w.querySelector('.mBoxes');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}}
RR.act.mOk=(v,b)=>b.closest('.modal')._ok?.();
RR.act.mNo=(v,b)=>UI.close(b.closest('.modal'));
let asking=null;
function askAge(){if(fl().year||skipped)return Promise.resolve(ageGroup());if(asking)return asking;
 return asking=ask({id:'age',html:`<div class="mTop">${art.cake()}</div><h2>What year were you born?</h2><p class="mSub">We ask everyone once, to pick the right settings. It stays on this phone.</p><div class="mBoxes"></div>${pad()}<button class="btn green wide big mOk" data-act="mOk" disabled>Done</button><button class="mLink" data-act="mNo">Not now</button>`},null,
  (end,w)=>keypad(w,4,y=>y>=1900&&y<=new Date().getFullYear(),end)).then(y=>{asking=null;if(y){fl().year=y;RR.save(true)}else skipped=true;return ageGroup()})}
// Children need a grown-up before any purchase.
function grownUp(){const a=12+Math.floor(Math.random()*7),b=6+Math.floor(Math.random()*4),r=a*b,n=String(r).length;
 return ask({id:'gate',html:`<h2>Ask a grown-up</h2><p class="mSub">This part of the store costs real money. A grown-up can answer this to go on.</p><div class="mSum">${a} x ${b} = ?</div><div class="mBoxes"></div>${pad()}<button class="btn green wide big mOk" data-act="mOk" disabled>Go on</button><button class="mLink" data-act="mNo">Go back</button>`},false,(end,w)=>keypad(w,n,v=>v===r,()=>end(true)))}

/* ---------- videos ---------- */
const vids=()=>{const v=fl().vid;return v&&v.d===today()?v:(fl().vid={d:today(),n:0,g:0,s:0,t:v?.t||0})};
const giftMode=()=>ageGroup()==='child'||(ageGroup()==='unknown'&&skipped);
// Other modules can use these to draw honest buttons: how many are left today, and "Watch" or "Free".
RR.videoLeft=()=>{const v=vids();return Math.max(0,S.buys.noads?VID.cap-v.n:giftMode()?VID.gifts-v.g:VID.cap-v.n)};
RR.videoIcon=()=>S.buys.noads||giftMode()?'gift':'ad';
RR.videoWord=()=>S.buys.noads||giftMode()?'Free':'Watch';
let playing=false,lastReward=0;
const count=gift=>{const v=vids();v.n++;if(gift)v.g++;v.t=lastReward=now();S.stats.ads++;RR.save(true);RR.emit('video',{});return true};
RR.video=async place=>{if(playing)return false;playing=true;
 try{
  if(!S.buys.noads&&!fl().year)await askAge();
  if(RR.videoLeft()<=0){UI.toast(giftMode()?'No more free gifts today. More tomorrow!':'That was the last one today. More tomorrow!','clock');return false}
  if(S.buys.noads)return count();
  if(giftMode()){return count(true)}
  const r=native()?await nativeReward():await testAd();
  if(r==='ok')return count();
  if(r==='none'){ // no ad to show is not the player's fault
   if(vids().g<VID.gifts){UI.toast('No video right now, so this one is free!','gift');return count(true)}
   UI.toast('No video right now. Try again a bit later.','clock')}
  return false}
 catch(e){console.error('video',e);return false}finally{playing=false}};
// On the website there are no real ads. This stand-in shows the owner where one plays.
const testAd=()=>ask({id:'testad',cls:'m-testad',close:true,html:`<span class="mTag">TEST AD</span><div class="m-taArt">${art.sockAd()}</div><h2>Sir Oddsock's Sock Finder</h2><p class="mSub">A stand-in. Real video ads only play in the phone app.</p><div class="bar"><i></i></div>`},'no',
 (end,w)=>{const i=w.querySelector('.bar i');requestAnimationFrame(()=>requestAnimationFrame(()=>i.style.width='100%'));setTimeout(()=>end('ok'),2000)});

let adReady=null,held={};
// The ad kit starts only after the age answer, only for players 13 and older, and always with child-safe, non-personal ads.
// Google asks for one of its two tags, not both: child-directed is the stricter one and covers the other.
const canAds=()=>native()&&!!plug('AdMob')&&!S.buys.noads&&ageGroup()==='teen';
const unit=k=>ADS[cap().getPlatform?.()==='android'?'android':'ios'][k];
const startAds=()=>adReady||(adReady=plug('AdMob').initialize({tagForChildDirectedTreatment:true,maxAdContentRating:'General',initializeForTesting:ADS.testing}).catch(e=>{adReady=null;throw e}));
function preload(k){const h=held[k];if(h&&now()-h.t<50*60e3)return h.p;                    // a loaded ad goes stale after an hour
 const o={adId:unit(k),isTesting:ADS.testing,npa:true},A=plug('AdMob');
 const p=startAds().then(()=>k==='reward'?A.prepareRewardVideoAd(o):A.prepareInterstitial(o)).then(()=>true,()=>{if(held[k]?.p===p)held[k]=null;return false});held[k]={p,t:now()};return p}
// Plays one full-screen ad with the music off. `gone` resolves when it has left the screen.
async function showAd(k,events,run){const A=plug('AdMob');let out;const gone=new Promise(r=>out=r);const h=await A.addListener(events,()=>out());const music=CFG.music;
 SFX.beat.stop(.1);try{A.setApplicationMuted?.({muted:!CFG.sound})?.catch?.(()=>{})}catch(e){}
 try{await run(A);await Promise.race([gone,wait(9e4)]);return true}finally{held[k]=null;try{h?.remove?.()}catch(e){}if(music)SFX.beat.start(document.body.dataset.full?'drop':'home');if(canAds())preload(k)}}
async function nativeReward(){if(!canAds())return'none';const off=ask({id:'adwait',cls:'m-adwait',html:`<div class="m-spin">${icon('ad')}</div><h2>Getting your video</h2>`},'x');
 const w=[...document.querySelectorAll('.m-adwait')].pop(),ok=await Promise.race([preload('reward'),wait(9000).then(()=>false)]);w?.answer?.('x');await off;if(!ok)return'none';
 try{await showAd('reward','onRewardedVideoAdDismissed',A=>A.showRewardVideoAd());return'ok'}
 catch(e){return /cancel|dismiss/i.test((e?.code||'')+(e?.message||e))?'no':'none'}}

// Full-screen ad between moments. Rare on purpose. Returns true when one was shown.
RR.interstitial=async place=>{const f=fl(),t=now();
 if(!native()||playing||S.buys.noads||ageGroup()==='child')return false;
 f.since=f.since||S.born||t;if(t-f.since<INTER.firstDay)return false;
 const i=f.inter?.d===today()?f.inter:(f.inter={d:today(),n:0,t:f.inter?.t||0});
 if(i.n>=INTER.cap||t-i.t<INTER.gap||t-Math.max(lastReward,vids().t||0)<INTER.afterVideo)return false;
 if(!f.year){if(!skipped)FLOW.add(askAge);return false}                    // ask now, never show an ad in the same breath
 if(!canAds())return false;const had=held.inter;const ok=await Promise.race([preload('inter'),wait(had?1500:50).then(()=>false)]);if(!ok)return false;
 playing=true;try{await showAd('inter','interstitialAdDismissed',A=>A.showInterstitial());i.n++;i.t=now();RR.save(true);return true}catch(e){return false}finally{playing=false}};

/* ---------- purchases ---------- */
const PRODUCTS=[...GEMPACKS.map(g=>({...g,n:g.gems+' gems',use:true})),...OFFERS];
const byPid=pid=>PRODUCTS.find(p=>PID(p.id)===pid);
const BUY=RR.iap={prices:{},nums:{},state:'idle',busy:null,
 price(id){const p=PRODUCTS.find(x=>x.id===id);return native()?BUY.prices[id]||null:'$'+p.usd.toFixed(2)},
 async load(){const P=plug('NativePurchases');if(!P)return;BUY.state='loading';
  try{const r=await P.getProducts({productIdentifiers:PRODUCTS.map(p=>PID(p.id)),productType:'inapp'});
   for(const x of r.products||[]){const p=byPid(x.identifier);if(p){BUY.prices[p.id]=x.priceString;BUY.nums[p.id]=x.price}}BUY.state='ready'}catch(e){BUY.state='error'}drawStore()},
 async buy(id){const p=PRODUCTS.find(x=>x.id===id);if(!p||BUY.busy)return false;if(!p.use&&S.buys[id]){UI.toast('You already own this.','check');return false}
  if(!fl().year)await askAge();if(ageGroup()!=='teen'&&!await grownUp())return false;
  if(!native())return testBuy(p);
  const P=plug('NativePurchases');if(!P||!BUY.prices[id]){UI.toast('The store is not answering. Try again later.','clock');BUY.load();return false}
  BUY.busy=id;drawStore();
  // The receipt stays open until the goods are saved. If the app dies in between, recover() delivers on the next start.
  try{const t=await P.purchaseProduct({productIdentifier:PID(id),productType:'inapp',quantity:1,isConsumable:false,autoAcknowledgePurchases:false});return await deliver(t)}
  catch(e){const m=String(e?.message||e)+(e?.code||'');
   if(/pending/i.test(m)||/not purchased/i.test(m))note('Waiting for a yes','Your store still has to approve this. When it does, your things arrive here on their own.');
   else if(/cancel/i.test(m))UI.toast('No problem. Nothing was bought.');
   else note('That did not work','The store could not finish it. If you were charged, your things will arrive the next time you open the game.');return false}
  finally{BUY.busy=null;drawStore()}},
 async restore(){if(!native()){UI.toast('Restoring works in the phone app.');return}const P=plug('NativePurchases');if(!P)return UI.toast('The store is not answering. Try again later.');
  UI.toast('Looking for your purchases...','clock');
  try{await P.restorePurchases();await BUY.recover();const n=await owned(P);UI.toast(n?'Welcome back! Your purchases are here.':'Nothing to restore on this store account.',n?'check':'');drawStore()}
  catch(e){UI.toast('The store is not answering. Try again later.')}},
 // Anything paid for but not handed over yet.
 async recover(){const P=plug('NativePurchases');if(!P||!S.started)return;try{const r=await P.getUnfinishedTransactions();for(const t of r.transactions||[])await deliver(t)}catch(e){console.warn('recover',e)}}
};
// Permanent items this store account owns. Gems are used up, so stores do not restore them.
async function owned(P){const r=await P.getPurchases({productType:'inapp',onlyCurrentEntitlements:true});let n=0;for(const t of r.purchases||[]){const p=byPid(t.productIdentifier);if(!p||p.use||t.revocationDate||!paid(t))continue;n++;if(!S.buys[p.id]){give(p,true);(fl().tx=fl().tx||{})[txKey(t)]=p.id}}if(n)RR.save(true);return n}
const txKey=t=>String(t.transactionId||t.purchaseToken||t.orderId||'');
const paid=t=>t.purchaseState==null||!['0','2'].includes(String(t.purchaseState));                // Android: 1 = paid, 2 = pending
const saved=k=>{try{return !!JSON.parse(localStorage.getItem(KEY))?.flags?.tx?.[k]}catch(e){return false}};
async function deliver(t){const p=byPid(t?.productIdentifier),k=txKey(t);if(!p||!k||!paid(t)||t.verificationError)return false;const P=plug('NativePurchases'),tx=fl().tx=fl().tx||{};let fresh=false;
 if(t.revocationDate)tx[k]=tx[k]||'refunded';
 else if(!tx[k]){tx[k]=p.id;fresh=true;if(p.use||!S.buys[p.id])give(p)}                      // goods and receipt land in the same save
 RR.save(true);if(P&&saved(k)){try{cap().getPlatform?.()==='android'&&p.use?await P.consumePurchase({purchaseToken:t.purchaseToken}):await P.finishTransaction({transactionId:t.transactionId||k})}catch(e){}}
 if(fresh)thanks(p);return true}
function give(p,again){if(p.gems){fl().bought=(fl().bought||0)+p.gems;RR.gems(p.gems,'buy')}else S.buys[p.id]=1;
 if(p.id==='starter'){RR.addCrew('coach');if(!S.owned.includes('starter'))S.owned.push('starter');if(!again){tryArt(()=>S.hero.top=goldRush());fl().bought=(fl().bought||0)+STARTGEMS;RR.gems(STARTGEMS,'buy')}}
 RR.emit('buy',{id:p.id})}
async function testBuy(p){const yes=await ask({id:'testbuy',cls:'testbuy',html:`<span class="mTag">TEST STORE</span><div class="mTop">${art.of(p.id)}</div><h2>${p.n}</h2><p class="mSub">In the phone app this costs ${BUY.price(p.id)}. On this page nobody pays and it is a free test.</p><button class="btn green wide big" data-act="mYes">Test purchase (free here)</button><button class="mLink" data-act="mNo">Cancel</button>`},false);
 if(!yes){UI.toast('No problem. Nothing was bought.');return false}return deliver({productIdentifier:PID(p.id),transactionId:'test-'+now()+'-'+Math.random().toString(36).slice(2,7)})}
RR.act.mYes=(v,b)=>b.closest('.modal').answer(true);
RR.act.mBuy=v=>BUY.buy(v);
RR.act.mRestore=()=>BUY.restore();
const note=(h,t)=>ask({id:'note',html:`<h2>${h}</h2><p class="mSub">${t}</p><button class="btn wide big" data-act="mNo">OK</button>`});
function thanks(p){drawStore();SFX.play('legendary');SFX.buzz(30);UI.confetti(80);
 const got=p.gems?[['gem','+'+short(p.gems)+' gems']]:p.id==='starter'?[['crew','Coach Bruna card'],['gem',STARTGEMS+' gems'],['shirt','Gold Rush outfit']]:p.id==='double'?[['coin','All sales pay x2']]:[['check','No pop-up ads']];
 ask({id:'thanks',cls:'m-thanks',html:`<div class="m-rays"></div><div class="mTop big">${art.of(p.id)}</div><h2>It is yours!</h2><div class="m-got">${got.map(g=>`<span class="chip">${icon(g[0])}${g[1]}</span>`).join('')}</div><button class="btn green wide big" data-act="mNo">Sweet</button>`}).then(()=>p.gems&&UI.fly('gem',null,10))}

/* ---------- art: same ink outline as the rest of the game ---------- */
let gid=0;
const svg=(w,h,s,c='')=>`<svg viewBox="0 0 ${w} ${h}" class="${c}" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none">${s}</g></svg>`;
const gem=(x,y,s=1,r=0,c=['#46d6ff','#b8f3ff','#1b9fd6'])=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-14-18H14L26-3 0 25-26-3Z" fill="${c[0]}" stroke-width="${4/s}"/><path d="M-26-3H-9L0 25Z" fill="${c[2]}" stroke="none" opacity=".55"/><path d="M-14-18H14L9-3H-9Z" fill="${c[1]}" stroke="none"/><path d="M-14-18L-9-3 0 25 9-3 14-18M-26-3H26" stroke-width="${2/s}"/><path d="M-14-18H14L26-3 0 25-26-3Z" stroke-width="${4/s}"/><path d="M-8-13h6" stroke="#fff" stroke-width="${3.5/s}"/></g>`;
const PINK=['#ff7fb0','#ffd3e4','#d8487f'],GOLD=['#ffc531','#fff0a8','#d98a14'];
const twinkle=(x,y,s=1,d=0)=>`<path class="m-tw" style="animation-delay:${d}s;transform-origin:${x}px ${y}px" transform="translate(${x} ${y}) scale(${s})" d="M0-11Q2-2 11 0 2 2 0 11-2 2-11 0-2-2 0-11Z" fill="#fff" stroke="none"/>`;
const bill=(x,y,r=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-26 0V9H26V0" fill="#2c8c4d"/><rect x="-26" y="-11" width="52" height="15" rx="3" fill="#63d07f"/><rect x="-7" y="-11" width="14" height="20" fill="#fff3da"/></g>`;
const coin=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="17" cy="3" fill="#d98a14"/><circle r="17" fill="#ffc531"/><circle r="11" fill="#ffe27a" stroke-width="2.5"/><path d="M0-6V6M-4-3H2M-2 3H4" stroke-width="2.5"/></g>`;
const art={
 // three sizes of the same treasure, so bigger packs look bigger before you read a number
 gems180:()=>svg(120,100,`<ellipse cx="60" cy="90" rx="42" ry="7" fill="#0003" stroke="none"/>${gem(44,38,.8,-14)}${gem(76,40,.85,12,PINK)}<path d="M30 54Q16 92 34 92H86Q104 92 90 54Q60 66 30 54Z" fill="#a06bff"/><path d="M72 62Q92 70 84 90Q104 90 90 54Z" fill="#6238bd" stroke="none"/><path d="M28 52Q60 40 92 52Q96 62 88 62Q60 72 32 62Q24 62 28 52Z" fill="#8450e0"/><path d="M36 74l6-4" stroke="#fff"/>${gem(60,80,.5)}${twinkle(96,26,.9)}`),
 gems500:()=>svg(120,100,`<ellipse cx="60" cy="92" rx="44" ry="6" fill="#0003" stroke="none"/><path d="M28 28Q18 34 18 48V80Q18 92 30 92H90Q102 92 102 80V48Q102 34 92 28Z" fill="#dff7ff"/>${gem(38,74,.72,-10)}${gem(62,78,.72,8,PINK)}${gem(84,72,.72,14)}${gem(46,54,.72,12,GOLD)}${gem(72,52,.74,-8)}${gem(58,36,.6,6,PINK)}<path d="M28 28Q18 34 18 48V80Q18 92 30 92H90Q102 92 102 80V48Q102 34 92 28Z"/><path d="M27 46V72" stroke="#fff" stroke-width="6"/><rect x="26" y="8" width="68" height="20" rx="7" fill="#ffc531"/><path d="M34 15H60" stroke="#fff0a8"/>${twinkle(98,34,1,.4)}`),
 gems1200:()=>svg(120,100,`<ellipse cx="60" cy="93" rx="54" ry="6" fill="#0003" stroke="none"/><path d="M14 44Q14 8 34 6H86Q106 8 106 44Z" fill="#a4582a"/><path d="M24 44Q24 18 36 16H84Q96 18 96 44Z" fill="#5a2b1c"/>${gem(34,42,.74,-16,PINK)}${gem(60,30,.9,4)}${gem(86,42,.74,16,GOLD)}${gem(47,46,.7,-4,GOLD)}${gem(74,46,.7,8)}<path d="M10 50H110V84Q110 93 101 93H19Q10 93 10 84Z" fill="#c8703a"/><path d="M10 74H110V84Q110 93 101 93H19Q10 93 10 84Z" fill="#a4582a" stroke="none"/><path d="M10 50H110V84Q110 93 101 93H19Q10 93 10 84ZM30 50V93M90 50V93"/><path d="M8 48H112V58H8Z" fill="#ffc531"/><rect x="50" y="52" width="20" height="22" rx="5" fill="#ffc531"/><path d="M60 60V66"/>${twinkle(18,18,1.1,.2)}${twinkle(103,20,.9,.7)}`),
 double:()=>svg(120,110,`<ellipse cx="58" cy="100" rx="48" ry="7" fill="#0003" stroke="none"/>${bill(36,90)}${bill(82,90)}${bill(40,72,-2)}${bill(78,72,3)}${bill(58,55,-3)}${coin(20,62,.7)}${coin(98,54,.75)}<g transform="translate(62 30) rotate(-8)"><path d="M-34-20H34L40 0 34 20H-34L-40 0Z" fill="#f95348"/><path d="M-30-14H30" stroke="#ff9a8f"/><text x="0" y="13" text-anchor="middle" font-family="Lilita" font-size="37" fill="#fff" stroke-width="7" paint-order="stroke">x2</text></g>${twinkle(106,20,1)}${twinkle(14,30,.8,.5)}`),
 noads:()=>svg(120,110,`<ellipse cx="60" cy="101" rx="40" ry="6" fill="#0003" stroke="none"/><path d="M46 22L34 6M74 22L88 4"/><circle cx="33" cy="6" r="4" fill="#f95348"/><circle cx="88" cy="5" r="4" fill="#f95348"/><path d="M38 98L32 104M82 98L88 104" stroke-width="7"/><rect x="14" y="22" width="92" height="76" rx="15" fill="#7a5cff"/><path d="M14 80Q60 92 106 80V84Q106 98 91 98H29Q14 98 14 84Z" fill="#5236c4" stroke="none"/><rect x="24" y="32" width="72" height="54" rx="10" fill="#2b1d38"/><path d="M36 56q7 6 14 0M70 56q7 6 14 0" stroke="#fff3da"/><path d="M54 70q6 4 12 0" stroke="#fff3da"/><g fill="#8fd8ff" stroke="none" font-family="Lilita"><text x="80" y="50" font-size="13">z</text><text x="87" y="42" font-size="10">z</text></g><rect x="14" y="22" width="92" height="76" rx="15"/><g transform="translate(92 86)"><circle r="19" fill="#63d07f"/><path d="M-9 0l7 7L9-7" stroke="#fff" stroke-width="6"/></g>`),
 night:()=>svg(120,96,`<rect x="8" y="6" width="104" height="84" rx="12" fill="#33459b"/><path d="M86 12a16 16 0 1 0 16 23A14 14 0 0 1 86 12Z" fill="#ffd97a"/>${twinkle(24,22,.5)}${twinkle(44,14,.4,.5)}${twinkle(64,24,.45,.9)}<path d="M8 74H112V78Q112 90 100 90H20Q8 90 8 78Z" fill="#a4582a"/><path d="M24 74V64H70V48H36Q30 48 30 54V58H20V46Q20 36 30 36H74Q84 36 84 46V74Z" fill="#46c5bd"/><path d="M70 64V74H84V46Q84 40 80 37L70 48Z" fill="#1f8484" stroke="none"/><path d="M24 74V64H70V48H36Q30 48 30 54V58H20V46Q20 36 30 36H74Q84 36 84 46V74Z"/><path d="M25 58V66" stroke-width="3"/><rect x="60" y="26" width="12" height="10" rx="2" fill="#f95348"/><circle cx="88" cy="50" r="6" fill="#ffc531"/><path d="M12 74Q22 66 32 72L34 80Q22 86 14 80Z" fill="#ff7fb0"/><rect x="8" y="6" width="104" height="84" rx="12"/>`),
 gift:()=>svg(100,100,`<ellipse cx="50" cy="92" rx="36" ry="6" fill="#0003" stroke="none"/><rect x="16" y="44" width="68" height="46" rx="6" fill="#ff5d7a"/><path d="M66 46H84V84Q84 90 78 90H66Z" fill="#c93356" stroke="none"/><rect x="42" y="44" width="16" height="46" fill="#ffd23c"/><rect x="16" y="44" width="68" height="46" rx="6"/><g class="m-lid"><rect x="10" y="30" width="80" height="18" rx="6" fill="#ff8aa0"/><rect x="42" y="30" width="16" height="18" fill="#ffd23c"/><path d="M50 30Q20 32 26 14T50 30Q74-2 78 16T50 30Z" fill="#ffd23c"/></g>`),
 boost:()=>svg(110,100,`<g class="m-spinslow" style="transform-origin:55px 50px">${Array.from({length:10},(_,i)=>`<path d="M55 50L48 4H62Z" transform="rotate(${i*36} 55 50)" fill="#ffd23c55" stroke="none"/>`).join('')}</g><circle cx="55" cy="53" r="33" fill="#d98a14"/><circle cx="55" cy="49" r="33" fill="#ffc531"/><circle cx="55" cy="49" r="25" fill="#ffe27a" stroke-width="3"/><text x="55" y="61" text-anchor="middle" font-family="Lilita" font-size="33" fill="#f95348" stroke-width="6" paint-order="stroke">x2</text>${twinkle(24,20,.9)}${twinkle(90,26,.8,.5)}`),
 cake:()=>svg(110,84,`<ellipse cx="55" cy="76" rx="48" ry="6" fill="#0003" stroke="none"/><rect x="18" y="38" width="74" height="36" rx="8" fill="#ffd9ec"/><path d="M18 48V46Q18 34 30 34H80Q92 34 92 46V48Q86 60 80 48 74 60 67 48 61 60 55 48 49 60 43 48 36 60 30 48 24 60 18 48Z" fill="#fffaf0"/><path d="M36 34V20M55 34V16M74 34V20" stroke-width="8"/><path d="M36 34V20M55 34V16M74 34V20" stroke="#46c5bd" stroke-width="3"/><g fill="#ffc531" stroke-width="3"><path d="M36 17q-5-5 0-11 5 6 0 11Z"/><path d="M55 13q-5-5 0-11 5 6 0 11Z"/><path d="M74 17q-5-5 0-11 5 6 0 11Z"/></g>`),
 sockAd:()=>svg(160,110,`<path d="M0 0H160V110H0Z" fill="#46c5bd" stroke="none"/><path d="M0 86Q80 70 160 86V110H0Z" fill="#1f8484" stroke="none"/><g transform="translate(52 48) rotate(-14)"><path d="M-14-34H14V6Q16 16 32 18Q44 22 38 34Q34 40 20 38Q-14 38-14 10Z" fill="#f95348"/><path d="M-14-34H14V-22H-14Z" fill="#fff3da"/><path d="M-14-10H14M-14 2H14" stroke="#fff3da" stroke-width="6"/></g><g transform="translate(108 52)"><circle r="24" fill="#dff7ff"/><path d="M17 17L36 36" stroke-width="10"/><path d="M-6-8a6 6 0 1 1 8 8q-3 2-3 5M-1 13v0" stroke-width="5"/></g>`),
 of:id=>id==='starter'?starterArt():(art[id]||art.gift)()
};
// Gold Rush: the starter outfit, drawn by the real clothing engine with the player's own logo on it.
const goldRush=()=>{const d=newDraft('bomber');Object.assign(d,{color:'#6d4bb0',accent:'#ffc531'});d.logo={...d.logo,icon:'crown',tc:'#fff3d9',ic:'#ffc531'};return d};
RR.goldRush=goldRush;                                                   // the wardrobe can offer it again when S.owned has 'starter'
const tryArt=f=>{try{return f()}catch(e){console.warn('art',e);return''}};                 // a drawing must never stop a store from opening
const person=(id,mood)=>LOOKS[id]?tryArt(()=>personSVG(id,{mood})):'';
const starterArt=()=>`<div class="m-stArt"><div class="m-stFit">${tryArt(()=>garmentSVG(goldRush(),{lite:true}))}</div><div class="m-stWho">${person('coach','happy')}</div><div class="m-stGem">${svg(120,70,`${gem(26,46,.8,-14)}${gem(94,46,.8,14,PINK)}${gem(60,34,1,4)}${gem(44,56,.6,10,GOLD)}${gem(78,58,.6,-10)}`)}</div></div>`;

/* ---------- the store ---------- */
const seenPack=()=>S.stats.packs>0;                                     // nothing costs real money before the first crew pack was opened
const kid=()=>ageGroup()==='child';
const priceBtn=(id,c='green')=>{const p=BUY.price(id),b=BUY.busy===id;return `<button class="btn ${c}" data-act="mBuy" data-v="${id}" ${p&&!BUY.busy?'':'disabled'}>${b?'<i class="m-dots"><b></b><b></b><b></b></i>':p||(BUY.state==='loading'?'...':'Soon')}</button>`};
const mine='<span class="m-mine">'+icon('check')+'Yours</span>';
// Compares each pack with the smallest one, using the real local prices, so the label is always true.
const perPrice=g=>g.gems/(BUY.nums[g.id]||(native()?NaN:g.usd));
function packLabels(){const base=perPrice(GEMPACKS[0]),x=GEMPACKS.map(g=>Math.round((perPrice(g)/base-1)*100)||0),best=x.indexOf(Math.max(...x));return x.map((v,i)=>v<3?'':i===best?`Best value`:`+${v}% gems`)}
const offKey=()=>fl().free===today();
function storeHTML(){const v=vids(),lab=packLabels(),left=VID.storeVids-(v.s||0),paidOK=seenPack(),x2=S.boost.x2-now();
 const free=`<section class="m-free"><button class="m-tile m-gifty ${offKey()&&left<=0?'m-dim':''}" data-act="mFree" ${offKey()&&(left<=0||RR.videoLeft()<=0)?'disabled':''}><span class="m-tArt ${offKey()?'':'m-hop'}">${art.gift()}</span><span class="m-tTxt"><b>${offKey()?left>0?'One more gift':'All done today':'Free gift'}</b><i>${offKey()&&left<=0?'More tomorrow':icon('gem')+FREEGEMS+' gems'}</i></span>${offKey()&&left<=0?'':`<em>${offKey()?icon(RR.videoIcon())+RR.videoWord():'Take it'}</em>`}</button>
  <button class="m-tile m-boosty" data-act="mBoost"><span class="m-tArt">${art.boost()}</span><span class="m-tTxt"><b>Money x2</b><i>${x2>0?icon('clock')+dur(x2/1000):'for '+VID.boostMin+' min'}</i></span><em>${icon(RR.videoIcon())}${RR.videoWord()}</em></button></section>`;
 const star=paidOK&&!S.buys.starter?`<section class="m-hero"><div class="m-rays"></div><span class="m-ribbon">One per player</span>${starterArt()}<div class="m-heroTxt"><h3>Starter Pack</h3><ul><li>${icon('crew')}${crewLv('coach')?'1 more Coach Bruna card':'Coach Bruna joins you'}</li><li>${icon('gem')}${STARTGEMS} gems</li><li>${icon('shirt')}Gold Rush outfit</li></ul>${priceBtn('starter')}</div></section>`:'';
 const big=paidOK?`<h3 class="m-sec">Forever upgrades</h3><section class="m-duo">
  <div class="m-off m-dbl"><div class="m-oArt">${art.double()}</div><b>Double Money</b><p>Everything you sell pays x2. Forever.</p>${S.buys.double?mine:priceBtn('double')}</div>
  ${kid()?`<div class="m-off m-cam"><div class="m-oArt">${art.noads()}</div><b>No Ads</b><p>You have no ads at all. Nothing to buy here.</p>${mine}</div>`:`<div class="m-off m-cam"><div class="m-oArt">${art.noads()}</div><b>No Ads</b><p>No pop-up ads. Video gifts are just free.</p>${S.buys.noads?mine:priceBtn('noads')}</div>`}</section>`:'';
 const gems=paidOK?`<h3 class="m-sec">Gems</h3><section class="m-packs">${GEMPACKS.map((g,i)=>`<div class="m-pk m-p${i}">${lab[i]?`<span class="m-lab">${lab[i]}</span>`:''}<div class="m-pArt">${art[g.id]()}</div><b>${icon('gem')}${g.gems}</b>${priceBtn(g.id)}</div>`).join('')}</section>`:'';
 const night=S.floors.some(f=>f.hired)||S.buys.night?`<h3 class="m-sec">Spend gems</h3><section class="m-night"><div class="m-nArt">${art.night()}</div><div><b>Night Shift</b><p>Crew works 12 h while you are away, not 3 h. Forever.</p></div>${S.buys.night?mine:`<button class="btn blue" data-act="mNight">${icon('gem')}${NIGHTCOST}</button>`}</section>`:'';
 return `${star}${free}${big}${gems}${night}<footer>${paidOK?'':'<p>Open your first crew pack to see the rest of the store.</p>'}<p>${icon('check')}No mystery boxes for sale. Gems never run out of time.</p>${paidOK?`<p>${native()?'The price on the button is the full price. You pay once.':'Test page: every purchase here is free and fake.'}</p>`:''}<button class="mLink" data-act="mRestore">Restore purchases</button></footer>`}
function drawStore(){const w=document.querySelector('#layers .sheet.store:not(.bye)');if(!w)return;const b=w.querySelector('.body'),y=b.scrollTop;b.innerHTML=storeHTML();b.scrollTop=y}
RR.openStore=to=>{const w=UI.sheet('store','Store',storeHTML());w.classList.add('mny');w.querySelector('header').insertAdjacentHTML('beforeend','<div class="m-awning"></div>');SFX.play('bell');
 if(native()&&BUY.state!=='ready'&&BUY.state!=='loading')BUY.load();if(to==='gems')setTimeout(()=>w.querySelector('.m-packs')?.scrollIntoView({block:'center'}),260);return w};
RR.act.store=RR.act.store||(v=>RR.openStore(v));
RR.act.mFree=async(v,b)=>{const t=b.querySelector('.m-tArt');const get=()=>{SFX.play('coin');UI.fly('gem',t,6);RR.gems(FREEGEMS,'free');drawStore()};if(!offKey()){fl().free=today();SFX.play('win');get();RR.save(true);return}
 if((vids().s||0)<VID.storeVids&&await RR.video('gift')){vids().s=(vids().s||0)+1;get();RR.save(true)}else drawStore()};
RR.act.mNight=()=>{if(S.gems<NIGHTCOST){UI.toast(`You need ${NIGHTCOST-S.gems} more gems.`,'gem');return}if(RR.buyNight()){SFX.play('unlock');UI.confetti(50);UI.toast('Night shift is on. 12 hours, every night!','moon');drawStore()}};
RR.on('gems',()=>drawStore());

/* ---------- Starter Pack on its own, offered one single time ---------- */
const canOffer=()=>S.drops>=3&&seenPack()&&!S.buys.starter&&!fl().offered&&!kid()&&!!BUY.price('starter');
function offerStarter(){if(!canOffer())return FLOW.next();fl().offered=1;RR.save(true);SFX.play('rare');
 const w=UI.modal({id:'starter',cls:'mny m-offer',close:true,back:true,html:`<div class="m-rays"></div>${starterArt()}<h2>Starter Pack</h2><ul><li>${icon('crew')}${crewLv('coach')?'1 more Coach Bruna card':'Coach Bruna joins your crew'}</li><li>${icon('gem')}${STARTGEMS} gems</li><li>${icon('shirt')}Gold Rush outfit, only in here</li></ul>${priceBtn('starter').replace('class="btn','class="btn big wide')}<p class="mSub">No rush. It stays in the store.</p>`});
 w.querySelector('.btn').dataset.act='mOffer'}
RR.act.mOffer=async(v,b)=>{const w=b.closest('.modal');if(await BUY.buy('starter'))UI.close(w)};
RR.on('dropDone',r=>{if(!r?.boss&&!S.won&&canOffer())FLOW.add(offerStarter)});

/* ---------- Money x2 ---------- */
RR.openBoost=()=>{const draw=()=>{const l=S.boost.x2-now(),n=RR.videoLeft();return `<div class="mTop big">${art.boost()}</div><h2>Money x2</h2><p class="mSub">Every sale pays double for ${VID.boostMin} minutes.${l>0?' Watch again to add more time.':''}</p>${l>0?`<div class="m-left">${icon('clock')}<b>${dur(l/1000)}</b> left</div>`:''}<button class="btn violet wide big" data-act="mX2" ${n?'':'disabled'}>${icon(RR.videoIcon())}${n?(RR.videoWord()==='Free'?'Turn it on':'Watch a video'):'More tomorrow'}</button><p class="mTiny">${n} left today</p>`};
 const w=UI.modal({id:'boost',cls:'mny m-boost',close:true,back:true,html:`<div class="in">${draw()}</div>`});w._draw=()=>w.querySelector('.in').innerHTML=draw();
 const t=setInterval(()=>{if(!w.isConnected||w._bye)return clearInterval(t);const b=w.querySelector('.m-left b'),l=S.boost.x2-now();if(b&&l>0)b.textContent=dur(l/1000)},1000);return w};
RR.act.mBoost=()=>RR.openBoost();
RR.act.mX2=async(v,b)=>{const w=b.closest('.modal');if(await RR.video('x2')){RR.x2(VID.boostMin);SFX.play('fever');SFX.play('levelup');UI.confetti(50);UI.toast(`Money x2 for ${dur((S.boost.x2-now())/1000)}!`,'coin');drawStore();UI.close(w)}else w._draw?.()};

/* ---------- daily gifts and missions ---------- */
const giftIcon=r=>r.gems?'gem':r.cash?'cash':'pack';
const giftText=r=>r.gems?r.gems:r.cash?money(steady()*60*r.cash):r.pack>1?r.pack+' packs':'1 pack';
function dailyHTML(){const n=S.daily.n%7,ready=RR.dailyReady(),done=S.daily.claimed===today(),shown=done?(n===0?7:n):n,m=RR.missions(),all=S.missions.bonus;
 return `${[[0,4],[4,7]].map(([a,z])=>`<div class="m-rail">${DAILY.map((r,i)=>i<a||i>=z?'':`<div class="m-tagc ${i<shown?'m-have':i===n&&!done?'m-now':''} ${i===6?'big':''}" style="--r:${[-3,2,-1,3,-2,2,0][i]}deg"><u></u><small>Day ${i+1}</small>${icon(giftIcon(r))}<b>${giftText(r)}</b>${i<shown?`<em>${icon('check')}</em>`:''}</div>`).join('')}</div>`).join('')}
 ${ready?`<button class="btn green wide big pulse" data-act="mDaily">${icon('gift')}Take day ${n+1}</button>`:`<div class="m-nextg">${icon('clock')}${done?`Day ${n+1} opens tomorrow`:'Your first gift opens after one live drop'}</div>`}
 <p class="mTiny">Miss a day? Nothing is lost. You go on from here.</p>
 <h3 class="m-sec">Today's jobs</h3><div class="m-jobs">${m.map((x,j)=>{const ok=x.have>=x.n;return `<div class="m-job ${x.done?'m-done':ok?'m-ok':''}"><span class="m-ji">${icon({taps:'tap',ups:'up',drops:'bolt',perfects:'star',vips:'trophy',packs:'pack',sold:'shop'}[x.k])}</span><div><b>${x.t}</b><div class="bar"><i style="width:${Math.min(100,x.have/x.n*100)}%"></i></div></div>${x.done?icon('check','jd'):`<button class="btn ${ok?'green':'grey'}" data-act="mJob" data-v="${j}" ${ok?'':'disabled'}>${ok?icon('gem')+8:Math.max(0,x.have)+'/'+x.n}</button>`}</div>`}).join('')}
 <div class="m-bonus ${all?'m-done':''}"><span class="m-ji">${icon('pack')}</span><b>${all?'Crew pack earned. Great day!':'Finish all 3: free crew pack'}</b><span class="m-pips">${m.map(x=>`<i class="${x.done?'on':''}"></i>`).join('')}</span></div></div>`}
const drawDaily=()=>{const b=document.querySelector('#layers .sheet.daily:not(.bye) .body');if(b){const y=b.scrollTop;b.innerHTML=dailyHTML();b.scrollTop=y}};
RR.openDaily=()=>{const w=UI.sheet('daily','Daily gifts',dailyHTML());w.classList.add('mny');return w};
RR.act.daily=RR.act.daily||(()=>RR.openDaily());
RR.act.mDaily=(v,b)=>{const at=document.querySelector('.m-tagc.m-now')||b,r=RR.claimDaily();if(!r)return;SFX.play(r.pack>1?'legendary':'win');SFX.buzz(20);UI.confetti(r.pack?70:35);UI.fly(r.gems?'gem':r.cash?'coin':'pack',at,9);UI.toast(r.gems?`+${r.gems} gems`:r.cash?`+${money(steady()*60*r.cash)}`:r.pack>1?`+${r.pack} crew packs!`:'+1 crew pack!',giftIcon(r));drawDaily()};
RR.act.mJob=(v,b)=>{const had=S.missions.bonus;if(!RR.claimMission(+v))return;SFX.play('coin');UI.fly('gem',b,7);if(S.missions.bonus&&!had){SFX.play('legendary');UI.confetti(80);UI.toast('All 3 done! +1 crew pack','pack')}drawDaily()};

/* ---------- while you were away ---------- */
// The crew naps on the money it made. Sleep masks work on every face, and they are funnier.
function napArt(){const ids=[...new Set([...S.floors.map(f=>f.boss),S.shop.boss,...Object.keys(S.crew)])].filter(i=>i&&LOOKS[i]).slice(0,3);while(ids.length<3){const s=['nana','toby','mika'].find(i=>!ids.includes(i));ids.push(s)}
 const mask=(c)=>`<svg viewBox="0 0 200 200" class="m-mask"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M22 104Q100 78 178 104" fill="none" stroke-width="9"/><path d="M42 98Q100 78 160 98Q166 132 136 134Q110 134 101 118Q92 134 66 134Q36 132 42 98Z" fill="${c}"/><path d="M58 112q12 10 24 0M120 112q12 10 24 0" fill="none" stroke="#fff3da"/></g></svg>`;
 const row=(y,n,k)=>Array.from({length:n},(_,i)=>{const d=i-(n-1)/2;return bill(160+d*57+[3,-4,5][(i+k)%3],y+d*d*2.2+[0,3,-2][(i+k)%3],d*3+[-7,5,-3,8][(i*3+k)%4],1.08)}).join('');
 return `<div class="m-nap"><div class="m-win">${svg(320,190,`<path d="M0 0H320V190H0Z" fill="#26337a" stroke="none"/><path d="M250 22a26 26 0 1 0 22 40A23 23 0 0 1 250 22Z" fill="#ffd97a"/>${[[30,30,.6],[86,18,.4],[150,34,.5],[196,16,.4],[300,96,.5],[14,88,.4]].map((a,i)=>twinkle(...a,i*.3)).join('')}<path d="M0 124H26V96H60V112H84V74H118V104H150V84H186V118H214V92H250V110H284V80H320V190H0Z" fill="#1b2559" stroke="none"/><g fill="#ffd97a" stroke="none"><path d="M34 104h6v8h-6zM94 84h6v8h-6zM104 98h6v8h-6zM160 94h6v8h-6zM226 102h6v8h-6zM296 92h6v8h-6z"/></g>`)}</div>
 <div class="m-heads">${ids.map((id,i)=>`<span class="m-nh m-n${i}">${personHead(id,{mood:'happy'})}${mask(['#ff7fb0','#46c5bd','#ffb52e'][i])}<u>z</u><u>z</u><u>Z</u></span>`).join('')}</div>
 <div class="m-pile">${svg(320,96,`<path d="M-8 100V62Q60 18 160 18T328 62V100Z" fill="#1f6b3a"/>${row(24,3,0)}${row(42,4,1)}${row(60,5,2)}${row(80,7,3)}${coin(52,66,.8)}${coin(262,70,.9)}${coin(176,54,.75)}`)}</div></div>`}
let offNow=null;
RR.showOffline=o=>{if(!o||!(o.cash>0))return Promise.resolve(false);
 const old=fl().nap;if(old&&old!==o)o={secs:o.secs+old.secs,cash:o.cash+old.cash};       // an earlier one was never collected
 if(offNow){offNow.w._keep=1;UI.close(offNow.w);offNow=null}
 // Kept in the save until it is collected, so closing the app here loses nothing.
 fl().nap=o;RR.save(true);const full=!S.buys.night&&o.secs>=offCap()-5;
 return new Promise(res=>{let paidOut=false;
  const w=UI.modal({id:'offline',cls:'mny m-offline',html:`${napArt()}<h2>While you were away</h2><p class="mSub">Your crew worked ${dur(o.secs).replace(' 00m','').replace(/ \d\ds$/,'')}, then had a nap.</p><div class="m-amt">${icon('cash')}<b>$0</b></div><button class="btn violet wide big" data-act="mOff2">${icon(RR.videoIcon())}Double it</button><button class="btn wide" data-act="mOff1">Collect</button>${full?`<p class="mTiny">${icon('moon')}The crew stops after 3 h. The Night Shift in the store makes it 12 h.</p>`:''}`,onClose(){if(offNow?.w===w)offNow=null;if(!w._keep&&!paidOut)w._pay(1);res(true)}});
  offNow={o,w};
  w._pay=x=>{if(paidOut)return;paidOut=true;delete fl().nap;RR.earn(o.cash*x,'offline');RR.save(true);SFX.play('cash');if(x>1){SFX.play('win');UI.confetti(60)}UI.fly('coin',w.querySelector('.m-amt'),12)};
  const b=w.querySelector('.m-amt b'),t0=performance.now(),D=calmMode()?1:1100;let tick=0;const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/D));b.textContent=money(o.cash*(1-Math.pow(1-k,3)));if(t-tick>90&&k<1){tick=t;SFX.play('tick')}if(k<1&&w.isConnected)requestAnimationFrame(step);else if(!paidOut){b.textContent=money(o.cash);w.classList.add('m-counted');SFX.play('coin')}};requestAnimationFrame(step)})};
RR.act.mOff1=(v,b)=>{const w=b.closest('.modal');w._pay(1);UI.close(w)};
RR.act.mOff2=async(v,b)=>{const w=b.closest('.modal');if(!await RR.video('offline')||w._bye)return;const n=w.querySelector('.m-amt');n.querySelector('b').textContent=money(offNow.o.cash*2);n.classList.add('m-dbl');w._pay(2);w.querySelectorAll('.btn').forEach(x=>x.disabled=true);setTimeout(()=>UI.close(w),900)};

/* ---------- settings ---------- */
const TOG=[['sound','Sounds'],['music','Music'],['haptics','Vibration'],['calm','Calm mode','Less motion and no flying confetti']];
RR.openSettings=()=>{const row=(a,t,ic,v='')=>`<button class="m-row" data-act="${a}" data-v="${v}">${icon(ic)}<span>${t}</span><svg viewBox="0 0 20 20" class="m-go"><path d="M7 3l7 7-7 7" fill="none" stroke="#23172c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
 const w=UI.sheet('settings','Settings',`<div class="card m-togs">${TOG.map(([k,t,d])=>`<button class="m-tg" role="switch" aria-checked="${!!CFG[k]}" data-act="mTog" data-v="${k}"><span>${t}${d?`<small>${d}</small>`:''}</span><i></i></button>`).join('')}</div>
 <div class="card m-rows">${row('mStory','Watch the story again','shirt')}${row('mRestore','Restore purchases','gift')}${row('mPage','Help and support','fan','support')}${row('mPage','Privacy policy','lock','privacy')}${row('mPage','Credits','star','credits')}</div>
 <button class="mLink red" data-act="mErase">Erase my progress</button><p class="mTiny" data-act="mVer" data-quiet="1" data-fast="1">Rags to Racks 3.1</p>`);w.classList.add('mny');return w};
// Owner's code for testing: five quick taps on the version line. Browser version only, so the store app has no hidden features.
let verN=0,verT=0;const codeOf=t=>{let h=0x811c9dc5;for(const c of t.toUpperCase().replace(/[^A-Z0-9]/g,''))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
RR.unlockCrew=()=>{let n=0;for(const c of CREW)if(!crewLv(c.id)){S.crew[c.id]={lv:1,n:0};n++}if(n)RR.emit('crew',{id:CREW[0].id,n:0,isNew:false});RR.save(true);return n};
RR.act.mVer=()=>{if(native())return;const t=Date.now();verN=t-verT<1500?verN+1:1;verT=t;if(verN<5)return;verN=0;
 const w=UI.modal({id:'code',cls:'mny',close:true,back:true,html:'<h2>Secret code</h2><input class="mCode" maxlength="20" aria-label="Secret code" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done"><button class="btn green wide big" data-act="mCode">Unlock</button>'}),i=w.querySelector('input');i.onkeydown=e=>{if(e.key==='Enter')RR.act.mCode('',i)};setTimeout(()=>i.focus(),60)};
RR.act.mCode=(v,b)=>{const w=b.closest('.modal'),i=w.querySelector('input');if(codeOf(i.value)!==683520372){i.value='';UI.toast('Wrong code','lock');return}
 const n=RR.unlockCrew();UI.close(w);UI.closeSheet();UI.confetti(60);UI.toast(n?`Everybody is here! ${n} new crew`:'You already have everybody','crew')};
RR.act.mStory=()=>{UI.closeSheet();setTimeout(()=>RR.intro?.(),240)};
RR.act.settings=RR.act.settings||(()=>RR.openSettings());
RR.act.mTog=(v,b)=>{CFG[v]=!CFG[v];saveCfg();b.setAttribute('aria-checked',CFG[v]);if(v==='music')CFG.music?SFX.beat.start('home'):SFX.beat.stop(.2);if(v==='haptics'&&CFG.haptics)SFX.buzz(30);RR.emit('settings',{k:v,on:CFG[v]})};
const PAGES={
 support:()=>['Help and support',`<h3>Something broken?</h3><p>Write to <b class="m-own">${CONTACT}</b> and tell us your phone model and what happened. A person reads it.</p><h3>Missing a purchase?</h3><p>Open Settings and tap Restore purchases. No Ads, Double Money and the Starter Pack crew and outfit come back. Gems are saved with your game on this phone.</p><h3>Want a refund?</h3><p>The App Store or Google Play handles refunds, because they took the payment. Look for your purchase history in your store account.</p><h3>How do I play?</h3><p>Tap machines, hire helpers, open new floors, and run a live drop when the hype bar is full. The bar at the bottom always shows your next step.</p>`],
 privacy:()=>['Privacy policy',`<p class="m-own">Draft for the owner: fill in the marked words and have it checked before release.</p><p>Rags to Racks is made by <b class="m-own">${COMPANY}</b>.</p><h3>What stays on your phone</h3><p>Your game, your brand name, your designs, your settings and the birth year you may type in. We have no accounts and no servers. We never see any of it. Erasing the app erases it.</p><h3>Ads</h3><p>Some ads come from Google AdMob. Players under 13, and players who did not tell us their year, get no ads and the ad kit never starts for them. For everyone else we ask Google for family-safe ads that are not based on who you are. We never ask to track you and we do not use the advertising ID. Google still receives basic data to show an ad and stop fraud, like your rough area from the internet address, phone model, and which ads were seen.</p><h3>Purchases</h3><p>Apple or Google takes the payment. We never see your card or your name. The game keeps the receipt number on your phone so you get what you paid for exactly once.</p><h3>Children</h3><p>The game is made for ages 13 and up. If a younger child plays, there are no ads, and a grown-up has to help before anything can be bought.</p><h3>Your choices</h3><p>You can erase your progress in Settings. Questions: <b class="m-own">${CONTACT}</b>.</p><p>Last changed: <b class="m-own">DATE</b></p>`],
 credits:()=>['Credits',`<div class="m-cred">${person('coach','love')}</div><p>Design, story and way too many hoodies: <b class="m-own">${COMPANY}</b></p><p>Clothes, people, rooms and sounds are drawn and played by the game itself, live on your phone.</p><p>Letters: Lilita One, Nunito and friends, under the SIL Open Font License.</p><p>Every character here is made up. If you know a pigeon in a suit, that is between you and him.</p>`]};
RR.act.mPage=v=>{const[t,h]=PAGES[v]();const w=UI.modal({id:'page',cls:'mny m-page',close:true,back:true,html:`<h2>${t}</h2><div class="m-txt">${h}</div>`});w.querySelector('.m-txt').scrollTop=0};
RR.act.mErase=async()=>{const go=(h,p,y,n)=>ask({id:'erase',html:`<h2>${h}</h2><p class="mSub">${p}</p><button class="btn wide big" data-act="mNo">${n}</button><button class="btn red wide" data-act="mYes">${y}</button>`},false);
 if(!await go('Erase everything?','Your tower, crew, designs and fans will be gone. Things you bought stay yours, with any bought gems you have left.','Yes, erase','Keep my tower'))return;
 if(!await go('Really sure?','This cannot be undone. '+esc(S.brand||'Your brand')+' will miss you.','Erase it all','No, go back'))return;eraseAll()};
// Purchases survive an erase: they wait in a small separate box and move into the new game.
const BOX='rags-to-racks-bought';
function eraseAll(){const f=fl();try{localStorage.setItem(BOX,JSON.stringify({id:now(),buys:S.buys,gems:Math.min(S.gems,f.bought||0),flags:{tx:f.tx,year:f.year,since:f.since||S.born,offered:f.offered,vid:f.vid,inter:f.inter,free:f.free}}));localStorage.removeItem(KEY);localStorage.removeItem(OLDKEY)}catch(e){UI.toast('Could not erase right now.');return}S.started=false;location.reload()}
function openBox(){let b;try{b=JSON.parse(localStorage.getItem(BOX))}catch(e){}if(!b)return;if(fl().box!==b.id){Object.assign(fl(),b.flags);fl().box=b.id;Object.assign(S.buys,b.buys);if(b.gems){fl().bought=b.gems;RR.gems(b.gems,'box')}if(b.buys?.starter){if(!S.owned.includes('starter'))S.owned.push('starter');RR.addCrew('coach')}RR.save(true)}try{if(JSON.parse(localStorage.getItem(KEY))?.flags?.box===b.id)localStorage.removeItem(BOX)}catch(e){}}

/* ---------- start-up: waits for a running game, because a purchase needs a save to land in ---------- */
const go=setInterval(()=>{if(!S.started)return;clearInterval(go);openBox();fl().since=fl().since||S.born||now();
 const n=fl().nap;if(n&&!offNow)FLOW.add(()=>fl().nap&&!offNow?RR.showOffline(fl().nap):FLOW.next());
 if(native()){const P=plug('NativePurchases');if(P){P.configure?.({autoFinishTransactions:false})?.catch?.(()=>{});P.addListener?.('transactionUpdated',t=>deliver(t).then(()=>drawStore()));BUY.recover().then(()=>BUY.load())}}
 // Have a video ready, but only once the player is settled in.
 const pre=setInterval(()=>{if(S.stats.play>60&&canAds()){clearInterval(pre);preload('reward')}},5000)},400);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&native()&&S.started)BUY.recover()});
if(typeof q!=='undefined'&&q.has('dev'))window.__money={VID,INTER,ADS,BUY,deliver,ageGroup,askAge,grownUp,vids,offerStarter,canOffer,eraseAll,openBox,skip(v){skipped=v},art,thanks,byPid,PRODUCTS};
})();
