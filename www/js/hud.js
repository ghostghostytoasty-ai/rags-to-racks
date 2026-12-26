// HUD: everything that is always on screen (top bar, row of small buttons, goal bar, nav) plus the floor and shop sheets.
// Exposes RR.hud={init,tick,insets,go}, RR.openFloor(i), RR.openShop(), and RR.openTrend/openFans.
(()=>{
const ART=(s,c='')=>`<svg viewBox="0 0 48 48" class="hd-nart ${c}" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`;
const A={
 store:'<path d="M15 17v-4q0-9 9-9t9 9v4" stroke-width="7"/><path d="M15 17v-4q0-9 9-9t9 9v4" stroke="#ffc531" stroke-width="2.6"/><path d="M7 15h34l3 25q0 5-5 5H9q-5 0-5-5Z" fill="#f95348"/><path d="M5.5 36L4 40q0 5 5 5h30q5 0 5-5l-.8-5Q24 42 5.5 36Z" fill="#b52d33" stroke="none"/><path d="M11 19h9" stroke="#ffa39b"/><path d="M7 15h34l3 25q0 5-5 5H9q-5 0-5-5Z"/><path d="M18 22h12l5 6-11 12-11-12Z" fill="#46d6ff" stroke-width="2.4"/><path d="M13 28h22M18 22l6 18 6-18" stroke-width="1.6"/><path d="M18 22h7l-3 6h-9Z" fill="#c4f5ff" stroke="none" opacity=".75"/>',
 city:'<path d="M29 45V19l5-4h9v30Z" fill="#8d86a8"/><path d="M38 45V15h5v30Z" fill="#6d6688" stroke="none"/><path d="M29 45V19l5-4h9v30Z"/><path d="M33 24h1M33 30h1M33 36h1M39 24h1M39 30h1M39 36h1" stroke="#ffe27a" stroke-width="3.4"/><path d="M5 45V13h20v32Z" fill="#ff8a3c"/><path d="M19 13h6v32h-6Z" fill="#d8602a" stroke="none"/><path d="M5 45V13h20v32ZM5 23h20M5 34h20"/><path d="M9 18h3M16 18h3M9 28.5h3M16 28.5h3M9 39.5h3M16 39.5h3" stroke="#fff3c4" stroke-width="4"/><path d="M15 13V3"/><path d="M15 3l11 3.5L15 10Z" fill="#63d07f"/><path d="M2 45h44" stroke-width="3.5"/>',
 live:'<rect x="4" y="13" width="28" height="23" rx="6" fill="#fff3da"/><path d="M32 21l12-7v21l-12-7Z" fill="#ffc531"/><circle cx="18" cy="24.5" r="6" fill="#f95348"/><path d="M9 18h4" stroke="#fff"/>',
 fight:'<path d="M13 19q-2-9 5-9 2-5 7-3 5-3 8 1 6 0 6 7v11q0 8-7 10H20Q8 33 7 25q0-6 6-6Z" fill="#ffc531"/><path d="M18 10v10M25 7v12M33 8v11M13 19q7-1 12 2 3 4-1 6-6 1-9-1" /><path d="M18 36h16v8H18Z" fill="#fff3da"/>'
};
const tee=(c,ic)=>`<path d="M24 9V7q4-1 3-4-3-3-6 0" stroke-width="2.6"/><path d="M8 17L24 8l16 9" stroke-width="4"/><path d="M17 13q7 6 14 0l13 7-4 11-6-2v16H14V29l-6 2-4-11Z" fill="${c}"/><path d="M29 14.5q2-.5 2-1.5l13 7-4 11-6-2v16h-7Z" fill="#000" opacity=".16" stroke="none"/><path d="M17 13q7 6 14 0l13 7-4 11-6-2v16H14V29l-6 2-4-11Z"/>${ic?`<path transform="translate(17.5 24) scale(.13)" d="${ic}" fill="${lum(c)>.6?'#f95348':'#ffd23c'}" stroke="none"/>`:''}`;
const headOf=(id,o)=>personHead(LOOKS[id]?id:randomLook(id.length*7+id.charCodeAt(0)),o);
const rate=n=>money(n)+'/s', el=(p,q)=>p&&p.querySelector(q);
const mult=x=>'x'+(x>=10?Math.round(x):+x.toFixed(2));
const setT=(e,t)=>{if(e&&e._t!==t){e._t=t;e.textContent=t}}, setH=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h;return true}}, cls=(e,c,on)=>{if(e&&e.classList.contains(c)!==!!on)e.classList.toggle(c,!!on)};
const kick=(e,k,ms=320)=>{if(!e||calmMode())return;const s={bump:[{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(.97)'},{transform:'scale(1)'}],no:[{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],pop:[{transform:'scale(0)'},{transform:'scale(1.3)'},{transform:'scale(.9)'},{transform:'scale(1)'}]}[k];e.animate(s,{duration:ms,easing:'ease-out'})};

/* ---------- what a new player already sees ---------- */
const far=()=>S.drops>0||S.city>0;
const SHOW={
 gems:()=>S.goal>0||far(), fans:()=>far(),
 style:()=>S.floors.length>1||far(), crew:()=>S.packs>0||S.stats.packs>0||S.goal>6||far(),
 store:()=>S.goal>8||S.drops>1||S.city>0, city:()=>S.goal>9||S.drops>2||S.city>0,
 trend:()=>!!S.trend&&(S.goal>11||S.drops>2||S.city>0),
 x2:()=>S.boost.x2>now()||S.goal>8||S.drops>1||S.city>0,
 jobs:()=>S.goal>8||S.drops>1||S.city>0, gift:()=>RR.dailyReady()&&S.goal>7,
 bulk:()=>S.stats.ups>15
};
const slot=(id,k,label,art)=>`<button class="hd-slot hdOff" id="${id}" data-act="hudNav" data-v="${k}" aria-label="${label}"><span class="hd-art">${art}</span><b>${label}</b><em class="dot" hidden></em></button>`;
const E={};let ready=false,live=false;

function init(){
 $('hud').innerHTML=`<button id="hCash" class="hd-res" data-act="hudCash" aria-label="Cash">${icon('coin')}<span><b>$0</b><small>$0/s</small></span></button>
 <button id="hGems" class="hd-res hdOff" data-act="hudStore" aria-label="Gems. Open the store">${icon('gem')}<b>0</b><i class="hd-plus">+</i></button>
 <button id="hFans" class="hdOff" data-act="hudFans" aria-label="Fans"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24.5" fill="${INK}"/><circle cx="26" cy="26" r="20" fill="none" stroke="#57406e" stroke-width="6"/><circle class="arc" cx="26" cy="26" r="20" fill="none" stroke="#ff6f8c" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 26 26)"/><path d="M26 41C14 33 12 27 13 21c1-7 10-8 13-1 3-7 12-6 13 1 1 6-1 12-13 20Z" fill="#ff5d7a"/><path d="M17 21q1-3 4-3" stroke="#ffc2cd" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg><b>0</b><small>0</small></button>
 <button id="hSet" data-act="hudSettings" aria-label="Settings">${icon('cog')}</button>`;
 $('side').innerHTML=`<button id="sTrend" class="hdOff" data-act="hudTrend" aria-label="Trend of the hour"></button><i class="gap"></i>
 <button id="sX2" class="hd-sb hdOff" data-act="hudX2" aria-label="Double money"><b>x2</b><small></small><em class="dot" hidden>!</em></button>
 <button id="sGift" class="hd-sb hdOff" data-act="hudDaily" aria-label="Daily gift and missions"><span></span><small></small><em class="dot" hidden></em></button>`;
 $('goal').innerHTML=`<button id="nudge" class="hdOff" data-act="hudNudge">${icon('shop')}<span><b>Shop is jammed!</b><small>Upgrade it to sell more</small></span></button>
 <button id="gCard" data-act="hudGoal"><span class="hd-gi"></span><span class="hd-gm"><b></b><span class="hd-gb"><i></i><small></small></span></span><span class="hd-gr"></span></button>
 <button id="bulk" class="hdOff" data-act="hudBulk" data-fast="1" aria-label="How many levels to buy"><small>BUY</small><b>x1</b></button>`;
 const wave=`<svg class="hd-wave" viewBox="0 0 120 12" preserveAspectRatio="none"><path d="M0 6q7.5-7 15 0t15 0 15 0 15 0 15 0 15 0 15 0 15 0V12H0Z"/></svg>`;
 $('nav').innerHTML=slot('navCrew','crew','Crew','')+slot('navStyle','style','Style','')+
 `<button id="navDrop" data-act="hudDrop" aria-label="Live drop"><i class="hd-rays"></i><span class="dBody"><span class="hd-tank"><span class="hd-liq">${wave}</span><span class="dIc"></span><b class="hd-pct"></b><i class="hd-shine"></i></span><strong><span>DROP</span></strong></span></button>`+
 slot('navStore','store','Store',ART(A.store))+slot('navCity','city','City',ART(A.city));
 Object.assign(E,{cash:el($('hCash'),'b'),inc:el($('hCash'),'small'),gems:el($('hGems'),'b'),fan:el($('hFans'),'b'),fanN:el($('hFans'),'small'),arc:el($('hFans'),'.arc'),
  gCard:$('gCard'),gi:el($('gCard'),'.hd-gi'),gt:el($('gCard'),'.hd-gm b'),gf:el($('gCard'),'.hd-gb i'),gl:el($('gCard'),'.hd-gb small'),gr:el($('gCard'),'.hd-gr'),
  drop:$('navDrop'),liq:el($('navDrop'),'.hd-liq'),pct:el($('navDrop'),'.hd-pct'),dic:el($('navDrop'),'.dIc'),dl:el($('navDrop'),'strong span'),bulk:$('bulk')});
 holdToBuy();ready=true;shownCash=S.cash;shownGems=S.gems;slow();fast(1);setTimeout(()=>live=true,900)}

/* ---------- ticking ---------- */
let shownCash=0,shownGems=0,aF=0,aS=0,dirty=false,bumpAt=0;
function tick(dt){if(!ready)return;
 aF+=dt;aS+=dt;if(aS>.5||dirty){aS=0;dirty=false;slow()}
 if(aF>=.08){fast(aF);aF=0}}
function fast(dt){
 const k=Math.min(1,dt*7);                            // numbers roll towards the real value
 shownCash+=(S.cash-shownCash)*k;if(Math.abs(S.cash-shownCash)<Math.max(.5,S.cash*.002))shownCash=S.cash;
 shownGems+=(S.gems-shownGems)*k;if(Math.abs(S.gems-shownGems)<.6)shownGems=S.gems;
 const c=money(shownCash);setT(E.cash,c);cls(E.cash,'long',c.length>5);setT(E.gems,S.gems>99999?short(shownGems):String(Math.round(shownGems)));
 hype();goalBar();sheetFast()}
function show(e,on,sound){const off=e.classList.contains('hdOff');if(off===!on)return;e.classList.toggle('hdOff',!on);if(on&&live){kick(e,'pop',480);if(sound){SFX.play('pop');e.classList.add('hdNew')}}}
function slow(){
 cls(document.body,'hudCalm',calmMode());
 const inc=income();setT(E.inc,inc>0?rate(inc):'');cls($('hCash'),'jam',shopFull());
 const l=fanLv(),a=fanNeed(l),b=fanNeed(l+1);setT(E.fan,String(l));setT(E.fanN,short(S.fans));
 const arc=Math.round(clamp((S.fans-a)/(b-a),.02,1)*100)+' 100';if(E._arc!==arc){E._arc=arc;E.arc.setAttribute('stroke-dasharray',arc)}
 show($('hGems'),SHOW.gems());show($('hFans'),SHOW.fans());
 // small buttons
 const t=S.trend;show($('sTrend'),SHOW.trend());
 if(SHOW.trend()){const hit=S.floors.filter(f=>trendParts(f.design)).length;cls($('sTrend'),'miss',!hit);
  setH($('sTrend'),`<i class="hd-sw" style="background:${t.hex}">${glyph(t.icon,lum(t.hex)>.6?INK:'#fff')}</i><span><b>${hit?'Trending':'Match it'}</b><small>${left(t.until)}</small></span>${hit?'':'<em class="dot">!</em>'}`)}
 const on=S.boost.x2>now(),X=$('sX2');show(X,SHOW.x2());cls(X,'on',on);setT(el(X,'small'),on?left(S.boost.x2):RR.videoWord?.()||'Video');el(X,'.dot').hidden=on;
 // One button for gifts and missions, they live on the same sheet. It shows whichever can be collected.
 const g=SHOW.gift(),m=SHOW.jobs()?RR.missions():[],r=m.filter(x=>!x.done&&x.have>=x.n).length,n=r+(g?1:0),G1=$('sGift');show(G1,g||m.some(x=>!x.done));
 setH(el(G1,'span'),icon(g||r?'gift':'goal'));cls(G1,'yes',n);setT(el(G1,'small'),g?'Gift':m.filter(x=>x.done).length+'/'+m.length);const gd=el(G1,'.dot');setT(gd,String(n));gd.hidden=!n;
 // nav
 for(const[k,id]of[['crew','navCrew'],['style','navStyle'],['store','navStore'],['city','navCity']])show($(id),SHOW[k](),true);
 const own=CREW.filter(c=>crewLv(c.id)),best=own.sort((x,y)=>bossMult(y.id)-bossMult(x.id)).slice(0,2).map(c=>c.id),two=[best[0]||'nana',best[1]||(best[0]==='toby'?'nana':'toby')];
 if(E._crew!==two.join()){E._crew=two.join();el($('navCrew'),'.hd-art').innerHTML=headOf(two[1],{cls:'h2'})+headOf(two[0],{cls:'h1'})}
 const up=own.some(c=>RR.canLevel(c.id)),cd=el($('navCrew'),'.dot');setT(cd,S.packs>0?String(S.packs):'!');cd.hidden=!S.packs&&!up;cls($('navCrew'),'pkWait',S.packs>0);
 const d=S.floors[S.floors.length-1]?.design,key=(d?.color||'#f95348')+(d?.logo?.icon||'');if(E._tee!==key){E._tee=key;el($('navStyle'),'.hd-art').innerHTML=ART(tee(okHex(d?.color)?d.color:'#f95348',ICONS[d?.logo?.icon]))}
 const c=el($('navCity'),'.dot');cls(c,'info',!S.won&&!bossReady());setT(c,S.won||bossReady()?'!':S.floors.length+'/'+cityNeed());c.hidden=false;
 show(E.bulk,SHOW.bulk());setT(el(E.bulk,'b'),BULKN[S.bulk]||'x1');cls(E.bulk,'long',S.bulk==='step');
 nudge();sheetSlow()}
const left=t=>{const s=Math.max(0,(t-now())/1000);return s>=3600?Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m':s>=60?Math.ceil(s/60)+'m':Math.ceil(s)+'s'};
const glyph=(k,c)=>`<svg viewBox="0 0 100 100" class="hd-gl"><path d="${ICONS[k]||''}" fill="${c}" fill-rule="evenodd"/></svg>`;

/* ---------- the drop button is a gauge ---------- */
let dMode='',dPct=-1;
function hype(){const full=S.hype>=1,boss=bossReady(),m=full?(boss?'boss':'go'):boss?'wait':'fill',p=Math.floor(S.hype*100);
 if(p!==dPct){dPct=p;E.liq.style.transform=`translateY(${full?-4:92-p*.86}%)`;setT(E.pct,p+'%')}
 if(m!==dMode){dMode=m;E.drop.className='hd_'+m;E.dic.innerHTML=ART(boss?A.fight:A.live);setT(E.dl,m==='boss'?'BATTLE!':m==='go'?'GO LIVE!':boss?'BATTLE':'DROP')}}
const hypeLeft=()=>Math.ceil((1-S.hype)*hypeTime()/((S.floors.some(f=>f.hired)?1:.4)*(1+skill('hype'))));
function burst(e,n=16){if(calmMode())return;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,c=['#ffc531','#f95348','#46c5bd','#ff8aa0','#fff3da'];
 for(let i=0;i<n;i++){const b=document.createElement('i');b.className='bit';b.style.background=c[i%5];$('fx').appendChild(b);const a=-Math.PI*(i+.5)/n,v=80+Math.random()*90;
  b.animate([{transform:`translate(${x}px,${y}px) scale(.5)`},{transform:`translate(${x+Math.cos(a)*v}px,${y+Math.sin(a)*v}px) rotate(${Math.random()*500}deg)`,offset:.45,easing:'ease-in'},{transform:`translate(${x+Math.cos(a)*v*1.25}px,${innerHeight+20}px) rotate(900deg)`}],{duration:1000+Math.random()*500,easing:'ease-out'}).onfinish=()=>b.remove()}}

/* ---------- goal bar ---------- */
const GI={floor:'up',hire:'crew',unlock:'lock',shop:'shop',drop:'bolt',packs:'pack',crew:'crew',design:'shirt',boss:'trophy',city:'plane'};
function progress(g){const v=g.get(),n=g.n,[a,i]=g.at.split(':');
 if(a==='unlock'&&n-v===1&&nextFloor()!=null){const c=FLOORS[nextFloor()].unlock;return S.cash>=c?[1,'Ready! Tap to go']:[S.cash/c,money(S.cash)+' of '+money(c)]}
 if(a==='hire'){const c=FLOORS[+i].hire;return S.cash>=c?[1,'Ready! Tap to go']:[S.cash/c,money(S.cash)+' of '+money(c)]}
 if(a==='drop'||a==='boss'){const c=n>1&&n-v>1?`${v}/${n}  `:'';return S.hype>=1?[1,a==='boss'?'Ready! Press BATTLE':'Ready! Press GO LIVE']:[S.hype,c+'Hype '+Math.floor(S.hype*100)+'%']}
 if(a==='packs')return S.packs?[1,'Tap to open it']:[0,'Run a drop to win one'];
 if(n===1)return[0,'Tap to go'];
 return[v/n,/level/.test(g.t)?`Level ${v} of ${n}`:`${v} of ${n}`]}
let gKey='',gDone=false;
function goalBar(){const g=RR.goal(),done=g.get()>=g.n,key=g.t+S.goal;
 if(key!==gKey||done!==gDone){const fresh=key!==gKey;gKey=key;gDone=done;setT(E.gt,g.t);cls(E.gCard,'done',done);
  E.gi.innerHTML=icon(done?'check':GI[g.at.split(':')[0]]||'goal');
  E.gr.innerHTML=done?'<strong>Claim!</strong>':(g.gems?`<span>${icon('gem')}<b>${g.gems}</b></span>`:'')+(g.pack?icon('pack'):'')||icon('star');
  if(fresh&&live&&!calmMode())E.gCard.animate([{transform:'translateY(26px)',opacity:0},{transform:'translateY(-5px)',opacity:1},{transform:'none'}],{duration:380,easing:'ease-out'});
  if(done&&live){SFX.play('bell');kick(E.gCard,'bump',420)}}
 const[f,l]=done?[1,'Done!']:progress(g),w=Math.round(clamp(f,0,1)*100);if(E.gf._w!==w){E.gf._w=w;E.gf.style.transform=`scaleX(${w/100})`}setT(E.gl,l)}
// Take the player to the thing an `at` string talks about.
function go(at){const[a,i]=at.split(':');
 if(a==='drop'||a==='boss'){if(S.hype>=1)return RR.act.hudDrop();RR.point?.('drop');return hypeTip()}
 if(a==='packs')return S.packs?RR.openPacks?.():RR.point?.('drop');
 if(a==='crew')return S.packs?RR.openPacks?.():RR.openCrew?.({});
 if(a==='design')return RR.openDesign?.(+i||0);
 if(a==='city')return RR.openCity?.();
 UI.closeSheet();RR.world?.focus?.(at);setTimeout(()=>RR.point?.(at),350)}
function hypeTip(){kick(E.drop,'no',300);UI.toast(`Hype is ${Math.floor(S.hype*100)}%. Tap machines, or wait ${dur(hypeLeft())}`,'bolt')}

/* ---------- "the shop is the bottleneck" ---------- */
let jam=0,jamHide=0;
function nudge(){const n=$('nudge'),on=S.goal>9&&shopFull()&&!RR.world?.sees?.('shop')&&!UI.busy();jam=on?jam+1:0;
 if(jam>10&&now()>jamHide){if(n.classList.contains('hdOff')){show(n,true);n._at=now()}else if(now()-n._at>14000){show(n,false);jamHide=now()+120000}}
 else if(!on)show(n,false)}

/* ---------- taps ---------- */
const BULK=[1,10,'step','max'],BULKN={1:'x1',10:'x10',step:'NEXT x2',max:'MAX'};
Object.assign(RR.act,{
 hudNav(k,e){e.classList.remove('hdNew');if(k==='crew')return S.packs>0&&RR.openPacks?RR.openPacks():RR.openCrew?.({});if(k==='style')return RR.openWardrobe?.();if(k==='store')return RR.openStore?.();RR.openCity?.()},
 hudDrop(){if(S.hype<1)return hypeTip();SFX.buzz(25);const boss=bossReady();UI.closeSheet();RR.openDrop?.({boss,first:!S.drops})},
 hudGoal(){const g=RR.goal();if(!RR.goalReady()){kick(E.gCard,'bump',220);return go(g.at)}
  const c=RR.claimGoal();if(!c)return;SFX.play('levelup');SFX.buzz(20);UI.fly('gem',E.gr,Math.max(3,c.gems||0));if(c.pack)UI.fly('pack',E.gi,1);burst(E.gCard,10);dirty=true;fast(.05)},
 hudBulk(){S.bulk=BULK[(BULK.indexOf(S.bulk)+1)%4];kick(E.bulk,'bump',200);RR.emit('bulk',{});dirty=true;slow();sheetFast()},
 hudCash(){RR.openShop()},hudFans(){RR.openFans()},hudStore(){RR.openStore?.()},hudSettings(){RR.openSettings?.()},hudDaily(){RR.openDaily?.()},
 hudTrend(){RR.openTrend()},hudX2(){RR.openBoost?.()},
 hudNudge(){jamHide=now()+30000;show($('nudge'),false);RR.openShop()},
 hudDesign(i){UI.closeSheet();RR.openDesign?.(+i)},hudBoss(v){RR.openCrew?.({floor:v==='shop'?'shop':+v})},
 hudHire(i){if(RR.hire(+i))SFX.play('levelup');else poor()},
 hudBuy(){if(held){held=false;return}buy()},
});
const poor=()=>{SFX.play('tock');kick(el(sh,'.hd-buy'),'no',260)};
function buy(){if(!sh)return false;const ok=sh._i==='shop'?RR.upgradeShop():RR.upgrade(sh._i);if(ok){SFX.play('coin');SFX.buzz(8);kick(el(sh,'.lvBig'),'bump',220)}else poor();return ok}
// Holding the upgrade button keeps buying.
let held=false,holdT=0;
function holdToBuy(){const stop=()=>{clearTimeout(holdT);clearInterval(holdT)};
 document.addEventListener('pointerdown',e=>{held=false;stop();if(!e.target.closest?.('.hudSheet .hd-buy'))return;holdT=setTimeout(()=>{holdT=setInterval(()=>{held=true;if(!sh||!buy())stop()},130)},380)});
 for(const k of['pointerup','pointercancel','blur'])addEventListener(k,stop)}

/* ---------- floor and shop sheets ---------- */
let sh=null;                                          // the open sheet, sh._i = floor number or 'shop'
const LOOK=['Bare','Clean','Cozy','Fancy','Gold'],NTH=['','','2nd','3rd','4th'];
const perk=l=>{const a=[];if(stationsAt(l)>stationsAt(l-1))a.push(NTH[stationsAt(l)]+' machine');if(tierAt(l)>tierAt(l-1))a.push(LOOK[tierAt(l)]+' look');return a};
function track(lv,steps,x,info){                      // four stops: the last one you passed and the next three
 const nx=steps.findIndex(s=>s>lv);if(nx<0)return'<p class="hd-tip">Every gift is unlocked. This place is legendary.</p>';
 const from=Math.max(0,nx-1),list=steps.slice(from,from+4),a=nx?steps[nx-1]:1,b=steps[nx],at=nx?0:-1;
 const f=(lv-a)/(b-a),n=list.length,pos=((at<0?0:.5)+(at<0?f*.5:f))/n;
 return`<div class="hd-track" style="--n:${n}"><div class="hd-rail"><i style="width:${clamp(pos,0,1)*100}%"></i></div>${list.map(s=>{const d=s<=lv,k=info(s);return`<div class="hd-stop ${d?'hd-got':s===b?'hd-nxt':''}"><i>${d?icon('check'):s}</i><b>${x}</b><small>${k.join('<br>')}</small></div>`}).join('')}</div>`}
const bossRow=(id,v)=>{const c=id&&crewById(id),any=CREW.some(q=>crewLv(q.id));
 return c?`<button class="card hd-who" data-act="hudBoss" data-v="${v}"><span class="hd-face" style="background:${RAR[c.r].col}">${headOf(id)}</span><span class="hd-tx"><small>In charge</small><b>${c.n}</b><small>Money <u>${mult(bossMult(id))}</u> &nbsp; Level ${crewLv(id)}</small></span><span class="btn teal">Swap</span></button>`
 :`<button class="card hd-who hd-empty" data-act="hudBoss" data-v="${v}" ${any?'':'disabled'}><span class="hd-face">${icon('crew')}</span><span class="hd-tx"><small>In charge</small><b>Nobody yet</b><small>${any?'A boss here earns you '+mult(1.5)+' or more':'Win your first crew in a live drop'}</small></span>${any?'<span class="btn green">Pick</span>':''}</button>`};
const line=(ic,t,v,c='')=>`<li class="${c}">${icon(ic)}<span>${t}</span><b>${v}</b></li>`;
function multLines(boss,design){const L=[],c=boss&&crewById(boss),add=(m,ic,t)=>{if(Math.abs(m-1)>.004)L.push(line(ic,t,mult(m)))};
 if(c)add(bossMult(boss),'crew',c.n+' in charge');
 if(design){const k=trendParts(design);add(trendMult(design),'trend',k>1?'On trend: color and graphic':'On trend')}
 if(design)add(towerSum(),'star','Floors, fans and crew');add(S.fame,'trophy','City fame');
 if(S.buys.double)add(2,'cash','Double Money');if(S.boost.x2>now())add(2,'ad','Boost, '+left(S.boost.x2)+' left');if(S.boost.rush>now())add(S.boost.rushX,'bolt','After-drop rush');return L.join('')}
const foot=hire=>`<footer class="hd-hf">${hire!=null?`<button class="btn yellow wide big hireB" data-act="hudHire" data-v="${hire}">${icon('crew')}<span>Hire a helper<small>Works by itself</small></span><b>${money(FLOORS[hire].hire)}</b></button>`:''}
 <div class="hd-hfr"><button class="btn teal bulkB" data-act="hudBulk" data-fast="1"><span><small>Buy</small><b></b></span></button><button class="btn green big hd-buy" data-act="hudBuy" data-fast="1" data-quiet="1"><span class="hd-gain"><i></i><small></small></span><b class="hd-price"></b></button></div></footer>`;
function open(i,title){sh=UI.sheet('hudSheet',title,'<div class="hd-s1"></div><div class="hd-s2"></div><div class="hd-s3"></div><div class="hd-s4"></div>');sh._i=i;const w=sh;w._close=()=>{if(sh===w)sh=null};
 w.querySelector('.sheetIn').insertAdjacentHTML('beforeend','<div class="hd-hfw"></div>');w.querySelector('header').insertAdjacentHTML('beforeend','<span class="lvBig"></span>');sheetSlow(true);sheetFast();SFX.play('card')}
RR.openFloor=i=>{if(S.floors[i])open(+i,FLOORS[i].n)};
RR.openShop=()=>open('shop','The Shop');
function sheetSlow(force){if(!sh)return;if(!sh.isConnected||sh._bye){sh=null;return}
 const i=sh._i,q=c=>el(sh,c);
 if(i==='shop'){const a=autoInc(),c=shopCap(),bad=a>c*1.02,m=Math.max(a,c,1),lv=S.shop.lv,st=[];for(let s=SHOP.step;st.length<40;s+=SHOP.step)st.push(s);
  setT(q('.lvBig'),'Lv '+lv);if(force||sh._b!==S.brand){sh._b=S.brand;setH(q('.hd-s1'),shopArt())}
  setH(q('.hd-s2'),`<div class="card hd-flow ${bad?'bad':'ok'}"><h3>${bad?'Too many clothes, slow tills!':'The tills keep up'}</h3>
   <div class="hd-fl"><span>Your crew makes</span><b>${rate(a)}</b><div class="bar"><i style="width:${a/m*100}%;background:var(--yellow)"></i></div></div>
   <div class="hd-fl"><span>Your tills can take</span><b>${rate(c)}</b><div class="bar"><i style="width:${c/m*100}%;background:var(--${bad?'red':'green'})"></i></div></div>
   <p class="hd-tip">${bad?`You miss <b>${rate(a-c)}</b>. Upgrade the shop to sell it all.`:a?'Good. Now grow your floors.':'Hire helpers and the clothes come by themselves.'}</p></div>`);
  setH(q('.hd-s3'),`<div class="card"><h3>Every ${SHOP.step} levels: extra fast tills</h3>${track(lv,st,mult(SHOP.stepx),()=>['tills'])}</div>`);
  setH(q('.hd-s4'),bossRow(S.shop.boss,'shop'));if(setH(q('.hd-hfw'),foot()))sheetFast();return}
 const f=S.floors[i];if(!f)return UI.close(sh);const F=FLOORS[i],d=f.design,k=JSON.stringify(d||0)+(S.trend?.until||0);
 setT(q('.lvBig'),'Lv '+f.lv);
 if(sh._d!==k&&d){sh._d=k;const p=trendParts(d),t=S.trend;q('.hd-s1').innerHTML=`<div class="hd-hero"><button class="hd-stage" data-act="hudDesign" data-v="${i}" aria-label="Redesign"><i class="hd-spin"></i>${garmentSVG(d)}</button>
  <div class="hd-hx"><h3>${esc(d.name||S.brand||'Your brand')}</h3><small>${esc(G[d.garment].n||F.n)}, designed by you</small>${t?`<span class="hd-tr ${p?'hit':''}"><i style="background:${t.hex}">${glyph(t.icon,lum(t.hex)>.6?INK:'#fff')}</i>${p?'On trend! '+mult(trendMult(d)):'Match for '+mult(TREND_X+skill('trend')*.5)}</span>`:''}<button class="btn" data-act="hudDesign" data-v="${i}">${icon('shirt')}Redesign</button></div></div>`}
 const ns=nextStep(f.lv);
 setH(q('.hd-s2'),`<div class="card"><h3>${ns?`${ns-f.lv} more level${ns-f.lv>1?'s':''} to the next gift`:'Top of the world'}</h3>${track(f.lv,STEPS,'x2',l=>perk(l).length?perk(l):['money'])}</div>`);
 setH(q('.hd-s3'),bossRow(f.boss,i));
 setH(q('.hd-s4'),`<div class="card hd-inc"><h3>What it earns<b>${rate(floorInc(i))}</b></h3>${f.hired?'':'<p class="hd-tip">It only sews while you tap. Hire a helper so it runs alone.</p>'}<ul>${line('needle','Sewing at level '+f.lv,rate(F.inc*lvMult(f.lv)))}${multLines(f.boss,d)}</ul></div>`);
 if(setH(q('.hd-hfw'),foot(f.hired?null:i)))sheetFast()}
function sheetFast(){if(!sh||sh._bye)return;const b=el(sh,'.hd-buy');if(!b)return;const shop=sh._i==='shop',f=shop?S.shop:S.floors[sh._i];if(!f)return;
 const n=shop?bulkFor(f.lv,shopCost):bulkFor(f.lv,k=>upCost(sh._i,k)),c=shop?shopCost(n):upCost(sh._i,n),a=f.lv,x=shop?shopCap(a):floorInc(sh._i),y=shop?shopCap(a+n):x/lvMult(a)*lvMult(a+n);
 setT(el(b,'.hd-gain i'),n>1?`Upgrade x${n}`:'Upgrade');setT(el(b,'.hd-gain small'),`+${rate(y-x)}${shop?' tills':''}`);setT(el(b,'.hd-price'),money(c));cls(b,'cant',S.cash<c);setT(el(sh,'.bulkB b'),BULKN[S.bulk]||'x1');
 const h=el(sh,'.hireB');if(h)cls(h,'cant',S.cash<FLOORS[sh._i].hire)}
function shopArt(){const n=(S.brand||'YOUR SHOP').toUpperCase(),z=Math.min(27,250/(n.length*.58));let aw='';for(let i=0;i<10;i++)aw+=`<path d="M${20+i*32} 56h32v24q0 13-16 13t-16-13Z" fill="${i%2?'#fff3da':'#f95348'}"/>`;
 const ds=S.floors.slice(-4).map(f=>f.design).filter(Boolean),it=ds.map((d,i)=>garmentSVG(d,{lite:true,x:46+i*48,y:100,w:44,h:49})).join('');
 return`<svg class="hd-front" viewBox="0 0 360 168"><rect width="360" height="168" fill="#ffd9a0"/><path d="M0 0h360v60H0Z" fill="#ffc97c"/><path d="M0 154h360v14H0Z" fill="#b9a2c9"/><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><rect x="26" y="60" width="308" height="95" fill="#7c4f86"/><rect x="40" y="94" width="206" height="54" rx="5" fill="#bff0ee"/><rect x="262" y="94" width="54" height="61" rx="4" fill="#46c5bd"/><path d="M262 125h54" stroke-width="3"/><circle cx="305" cy="134" r="3" fill="#ffc531"/></g><path d="M56 98l-12 40M74 98l-16 46" stroke="#fff" stroke-width="5" opacity=".7"/>${it}<path d="M42 105h202" stroke="${INK}" stroke-width="3.5"/><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${aw}<rect x="42" y="12" width="276" height="42" rx="12" fill="${INK}"/><rect x="47" y="17" width="266" height="32" rx="8" fill="#3d2a50" stroke="#ffc531" stroke-width="3"/></g><text x="180" y="${33+z*.36}" text-anchor="middle" font-family="Lilita" font-size="${z}" fill="#fff3da">${esc(n)}</text></svg>`}

/* ---------- small pop-ups behind the row of buttons ---------- */
RR.openTrend=()=>{const t=S.trend;if(!t)return;const x=TREND_X+skill('trend')*.5,ink=lum(t.hex)>.6?INK:'#fff';
 const w=UI.sheet('trendSheet','Trend of the hour',`<div class="card tHead"><i class="big" style="background:${t.hex}">${glyph(t.icon,ink)}</i><div><h3>${t.col} + ${t.icon}</h3><p>The city wants this for <b class="tl">${left(t.until)}</b>. Match it and that floor earns more.</p></div></div>
 <div class="tRule"><span><i style="background:${t.hex}"></i>Color <b>${mult(x)}</b></span><span><i class="pl">${glyph(t.icon,INK)}</i>Graphic <b>${mult(x)}</b></span><span class="both">Both <b>${mult(x*x)}</b></span></div>
 <div class="tList">${S.floors.map((f,i)=>[f,i]).sort((a,b)=>floorInc(b[1])-floorInc(a[1])).map(([f,i])=>{const d=f.design,p=trendParts(d),g=p&&d.logoOn!==false&&looksLike(d.logo?.icon)===t.icon?1:0,c=p-g;
  return`<div class="card tRow ${p?'hit':''}"><span class="hd-mini">${d?garmentSVG(d,{lite:true}):''}</span><span class="hd-tx"><b>${FLOORS[i].n}</b><small><u class="${c?'y':''}">Color</u><u class="${g?'y':''}">Graphic</u></small></span>${p>1?`<strong>${mult(trendMult(d))}</strong>`:`<button class="btn ${p?'teal':''}" data-act="hudDesign" data-v="${i}">${p?'Add':'Match'}</button>`}</div>`}).join('')}</div>`);SFX.play('card');return w};
RR.openFans=()=>{const l=fanLv(),a=fanNeed(l),b=fanNeed(l+1);UI.modal({id:'fans',cls:'fanM',close:true,back:true,html:`<div class="hd-heart">${icon('fan')}<b>${l}</b></div><h2>${short(S.fans)} fans</h2><p>Fan level ${l} makes <b>everything</b> earn <b>+${l*5}%</b>.</p><div class="hd-gb"><i style="transform:scaleX(${clamp((S.fans-a)/(b-a),0,1)})"></i><small>${short(S.fans)} of ${short(b)}</small></div><p>Next level: +5% more and ${icon('gem')} 5.<br>Live drops bring the most fans.</p>`})};
// Fan level up: a banner that leaves by itself. Several levels at once become one.
let fanUp=null;
RR.on('fanLevel',e=>{dirty=true;if(fanUp){fanUp.lv=e.lv;fanUp.gems+=e.gems;return}fanUp={...e};FLOW.add(()=>{const u=fanUp;fanUp=null;const w=document.createElement('div');w.className='fanUp';w.innerHTML=`<i class="hd-rays"></i><div class="hd-heart">${icon('fan')}<b>${u.lv}</b></div><div class="hd-rib"><b>Fan level ${u.lv}!</b><small>Everything earns +${u.lv*5}% ${icon('gem')} +${u.gems}</small></div>`;
 w.addEventListener('pointerdown',()=>UI.close(w));$('layers').appendChild(w);SFX.play('levelup');SFX.buzz(30);UI.confetti(u.lv%5?26:70);UI.fly('gem',w.querySelector('.hd-heart'),6);kick($('hFans'),'bump',500);setTimeout(()=>UI.close(w),2300)})});

/* ---------- events ---------- */
RR.on('cash',e=>{const t=performance.now();if(!ready||t-bumpAt<260||e.n<=0)return;bumpAt=t;kick($('hCash').querySelector('b'),'bump',240)});
RR.on('gems',e=>{if(ready&&e.n>0)setTimeout(()=>kick($('hGems').querySelector('b'),'bump',360),500)});
RR.on('fans',()=>{dirty=true;if(ready)kick($('hFans'),'bump',360)});
RR.on('hypeFull',()=>{if(!ready)return;fast(.05);if(document.body.dataset.full)return;kick(E.drop,'pop',520);burst(E.drop,20);SFX.play(S.drops<3?'fever':'bell');SFX.buzz(40)});
RR.on('packs',()=>{dirty=true;if(ready)kick($('navCrew'),'bump',420)});
for(const e of['upgrade','upgradeShop','hire','unlock','design','assign','crew','crewLevel','dropDone','boost','city','trend','goalClaim','mission','layer'])RR.on(e,()=>{dirty=true});
RR.on('city',()=>{shownCash=S.cash});

/* ---------- contract ---------- */
const vis=(id,alt)=>{const e=$(id);return e&&!e.classList.contains('hdOff')?e:$(alt||'gCard')};
Object.assign(RR.anchor,{drop:()=>E.drop,packs:()=>vis('navCrew'),crew:()=>vis('navCrew'),city:()=>vis('navCity'),goal:()=>E.gCard,design:()=>document.querySelector('.hudSheet [data-act=hudDesign].btn')||vis('navStyle'),
 style:()=>vis('navStyle'),store:()=>vis('navStore'),gems:()=>$('hGems'),fans:()=>$('hFans'),cash:()=>$('hCash'),trend:()=>vis('sTrend'),x2:()=>vis('sX2'),bulk:()=>vis('bulk')});
// insets(): how many pixels of the screen the HUD covers at the top and the bottom, for the camera.
RR.hud={init,tick,go,refresh(){dirty=true},insets(){const a=$('app').getBoundingClientRect();return{top:($('hud').getBoundingClientRect().bottom||0)-a.top,bottom:a.bottom-(E.gCard?.getBoundingClientRect().top??a.bottom)}}};
})();
