#!/usr/bin/env python3
"""Build the private tester copy: the same one-file game plus a TEST button with shortcuts.

It has its own save, so it never touches the real game. The output goes to tester/
(not in git, never on the website).  Run:  python3 tools/build-tester.py
"""
import sys

from standalone import WWW, bundle, js_safe

OUT = WWW.parent / 'tester' / 'Rags to Racks - Tester.html'
KEYS, MINE = 'rags-to-racks-', 'rags-to-racks-tester3-'             # every save key of the game starts with KEYS

CSS = '''
#sTest{flex:none;background:linear-gradient(#ff8f6b,#f95348);box-shadow:inset 0 -4px 0 var(--redD),inset 0 2px 0 #ffd0bd,0 3px 0 #1b102470}
#sTest b{font:400 14px/1 var(--face);text-shadow:var(--ol);margin-top:-4px}
.tst p{margin:0 4px 10px;color:var(--mut)}.tst h3{margin:14px 4px 8px;font-size:18px}
.tst .g{display:grid;grid-template-columns:1fr 1fr;gap:9px}.tst .btn{padding:8px 6px 11px;font-size:16px;min-width:0}.tst .btn .ic{flex:none}
'''

JS = r'''
/* TESTER COPY ONLY: the TEST button and its menu. Uses the game's own actions, so it shows what players would see. */
(()=>{
const B=(k,v,ic,t,c='')=>`<button class="btn ${c}" data-act="tst" data-v="${k}:${v}">${icon(ic)}<span>${t}</span></button>`;
const html=()=>{const last=S.city>=CITIES.length-1;return`<p>${esc(city().n)}: floors ${S.floors.length}, helpers ${S.floors.filter(f=>f.hired).length}, crew ${CREW.filter(c=>crewLv(c.id)).length} of ${CREW.length}. This copy has its own save.</p>
 <div class="g">${B('cash',1e6,'coin','+$1M','green')}${B('cash',1e9,'coin','+$1B','green')}${B('cash',1e12,'coin','+$1T','green')}${B('gems',500,'gem','+500','blue')}</div>
 <h3>Tower</h3><div class="g">${B('floors',cityNeed(),'up',`Open ${cityNeed()} floors`)}${B('floors',FLOORS.length,'up',`Open all ${FLOORS.length}`)}${B('hire',1,'needle','Hire everyone')}${B('crew',1,'crew','Get all crew')}${B('packs',5,'pack','+5 packs','violet')}${last?'':B('city',1,'shop','Next city','teal')}</div>
 <h3>Live drop</h3><div class="g">${B('drop',0,'tap','Start a drop','red')}${B('drop',1,'trophy','Rival battle','red')}</div>
 <h3>Start over</h3><div class="g">${B('reset',1,'close','Reset game','grey')}</div>`};
const look=g=>{if(S.designs[g])return S.designs[g];try{return surpriseLook(g).d}catch(e){return newDraft(g)}};
const T={
 cash(n){RR.earn(n,'test');UI.toast('Added '+money(n),'coin')},
 gems(n){RR.gems(n,'test');UI.toast(`Added ${n} gems`,'gem')},
 packs(n){RR.addPack(n);UI.toast(`Added ${n} packs`,'pack')},
 // The game only allows as many floors as the city needs. Past that, floors are added by hand.
 floors(n){const a=S.floors.length;while(S.floors.length<n){const i=S.floors.length,g=FLOORS[i].g,d=look(g);
   if(nextFloor()===i){S.cash+=FLOORS[i].unlock;if(!RR.unlock(d))break}else{S.designs[g]=d;S.floors.push(newFloor(d));RR.emit('unlock',{i})}}
  UI.toast(S.floors.length>a?`${S.floors.length-a} floors opened`:'Already open','up')},
 hire(){let n=0;S.floors.forEach((f,i)=>{if(!f.hired){S.cash+=FLOORS[i].hire;if(RR.hire(i))n++}});UI.toast(n?`${n} hired`:'Every floor has a helper','needle')},
 crew(){CREW.forEach(c=>{if(!crewLv(c.id))RR.addCrew(c.id)});RR.autoAssign();UI.toast('The whole crew is here','crew')},
 city(){if(!CITIES[S.city+1])return UI.toast('This is the last city','shop');S.won=true;UI.closeSheet();RR.act.stDrive?RR.act.stDrive(0,{closest:()=>null}):RR.moveCity()},
 drop(boss){UI.closeSheet();RR.openDrop({boss:!!boss})},
 reset(n,b){if(!b.dataset.sure){b.dataset.sure=1;b.querySelector('span').textContent='Sure? Tap again';return true}
  S.started=false;try{Object.keys(localStorage).filter(k=>k.startsWith('@MINE@')).forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload();return true}
};
RR.act.tstOpen=()=>UI.sheetId()==='tst'?UI.closeSheet():UI.sheet('tst','Test menu',html());
RR.act.tst=(v,b)=>{const [k,n]=v.split(':');if(T[k](+n,b)===true)return;RR.save(true);RR.hud?.refresh?.();const s=document.querySelector('.sheet.tst:not(.bye) .body');if(s)s.innerHTML=html()};
// It sits in the row of small buttons, so the row makes room for it and it can never cover another button.
addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.id='sTest';b.className='hd-sb';b.dataset.act='tstOpen';b.setAttribute('aria-label','Test menu');b.innerHTML='<b>TEST</b>';
 const t=$('sTrend');t?t.after(b):$('side').prepend(b)});
})();
'''.replace('@MINE@', MINE)

renamed = 0


def own_save(s):
    global renamed
    renamed += s.count(KEYS)
    return s.replace(KEYS, MINE)


html = bundle(own_save, f'<style>{CSS}</style>\n<script>{js_safe(JS)}</script>\n')
if not renamed or html.count('<title>') != 1:
    sys.exit('build-tester: the save keys or the title changed, look at KEYS')
OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html.replace('<title>', '<title>TEST ', 1), encoding='utf-8')
print(f'{OUT}  {OUT.stat().st_size / 1e6:.2f} MB')
