// BOOT and the main loop. Loaded last.
let _last=0;
function loop(t){const dt=Math.min(.25,(t-_last)/1000||0);_last=t;
 if(!document.hidden&&S.started){RR.step(dt);RR.world?.frame?.(dt,t);RR.hud?.tick?.(dt,t)}
 requestAnimationFrame(loop)}
function boot(){
 const how=RR.load();RR.hud?.init?.();RR.world?.init?.();
 if(how==='v3'){SFX.beat.start('home');SFX.beat.level(0);const o=RR.offline();RR.resume?.(o)}
 else RR.startGame?RR.startGame(how):devStart();
 requestAnimationFrame(loop);setInterval(()=>RR.save(),5000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)RR.save(true);else{const o=RR.offline();if(o&&S.started)RR.resume?.(o);_last=performance.now()}});
 addEventListener('pagehide',()=>RR.save(true))}
function devStart(){RR.reset();S.started=true;S.brand='Night Shift';const d=newDraft('tee');d.color='#c8262c';d.logo.text=S.brand;S.logo=d.logo;S.floors.push(newFloor(d));S.designs.tee=d}
// ?dev exposes helpers. ?dev&floors=5&lv=30&cash=1e9&city=1 jumps to a state. Nothing is saved in that case.
if(q.has('dev')){window.__dev={get S(){return S},RR,FLOW,set:o=>Object.assign(S,o),jump(o={}){devStart();S.city=+(o.city||0);const n=+(o.floors||1);for(let i=1;i<n;i++){const d=newDraft(FLOORS[i].g);d.color=rnd(TREND_COL)[1];d.logo.icon=rnd(TREND_IC);d.logo.text=S.brand;S.designs[FLOORS[i].g]=d;S.floors.push(newFloor(d))}
  S.floors.forEach((f,i)=>{f.lv=Math.max(1,Math.round(+(o.lv||1)*(1-i*.12)));f.hired=o.hired!=='0'});S.shop.lv=+(o.shop||Math.max(1,+(o.lv||1)));S.cash=+(o.cash||0);S.gems=+(o.gems||300);S.fans=+(o.fans||500);S.drops=+(o.drops||3);S.goal=+(o.goal||99);S.stats.packs=1;S.hype=+(o.hype||0);S.packs=+(o.packs||0);
  CREW.slice(0,+(o.crew||8)).forEach(c=>S.crew[c.id]={lv:1+(c.id.length%3),n:2});RR.autoAssign();RR.newTrend();RR.emit('unlock',{i:0});RR.emit('city',{})}}}
window.addEventListener('DOMContentLoaded',()=>{if(q.has('dev')&&(q.has('floors')||q.has('lv'))){RR.save=()=>{};RR.load=()=>'v3';RR.offline=()=>null;__dev.jump(Object.fromEntries(q))}boot()});
