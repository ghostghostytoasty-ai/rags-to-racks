#!/usr/bin/env python3
"""Build the private tester copy of Rags to Racks.

One self-contained HTML file (fonts inside) with everything unlocked, unlimited
cash and gems, and a Tester menu to jump between rooms. It uses its own save, so
it never touches the real game. The output goes to tester/ (not in git, not on the
website). Run:  python3 tools/build-tester.py
"""
import base64, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = os.path.join(ROOT, 'www')
OUT_DIR = os.path.join(ROOT, 'tester')
NAME = 'Rags to Racks - Tester.html'

s = open(os.path.join(WWW, 'index.html'), encoding='utf-8').read()

def rep(a, b):
    global s
    if s.count(a) != 1:
        sys.exit(f'build-tester: expected one match for {a[:70]!r}, found {s.count(a)}')
    s = s.replace(a, b)

# Fonts inside the file, so it works anywhere with no other files.
css = open(os.path.join(WWW, 'fonts', 'fonts.css'), encoding='utf-8').read()
def embed(m):
    data = open(os.path.join(WWW, 'fonts', m.group(1)), 'rb').read()
    return 'url(data:font/woff2;base64,' + base64.b64encode(data).decode() + ')'
css = re.sub(r'url\(([^)]+\.woff2)\)', embed, css)
rep('<link rel="stylesheet" href="fonts/fonts.css">', '<style>' + css + '</style>')

# Own save, separate from the real game.
rep("const KEY='rags-to-racks-v1';", "const KEY='rags-to-racks-tester-v1';")
rep("const CFGKEY='rags-to-racks-settings';", "const CFGKEY='rags-to-racks-tester-settings';")
rep("const FONTKEY='rags-to-racks-fonts';", "const FONTKEY='rags-to-racks-tester-fonts';")
rep('<title>Rags to Racks</title>', '<title>Rags to Racks (Tester)</title>')

# Tester button in the top-right corner.
rep('<div id="corner"><button id="gemBtn"',
    '<div id="corner"><button id="testBtn" aria-label="Tester menu">TEST</button><button id="gemBtn"')
rep("#modal .csel{margin-top:6px}",
    "#modal .csel{margin-top:6px}\n#testBtn{background:linear-gradient(180deg,#ff7a2e,#e2400f);color:#fff;border:0;border-radius:999px;padding:0 12px;min-height:40px;font:900 12px/1 Archivo,sans-serif;letter-spacing:.06em;box-shadow:0 6px 16px rgba(0,0,0,.35)}#stage #trend{max-width:calc(100% - 300px)}"
    "\n.tst .card{margin-bottom:12px}.tst h3{margin:0 0 4px;font-size:18px}.tst .mut{margin:0 0 10px;font-size:14px}.tst .rooms{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tst .rooms button[aria-pressed=true]{background:var(--acc);color:#fff;border-color:var(--acc)}.tst .row{display:flex;flex-wrap:wrap;gap:8px}")

# Tester menu as a popup sheet.
rep("S.tab==='settings'?'Settings':", "S.tab==='settings'?'Settings':S.tab==='tester'?'Tester':")
rep("settings:pSettings}", "settings:pSettings,tester:pTester}")

TESTER = r'''
/* ================= TESTER BUILD ================= */
function unlockAll(){S.unl=Object.keys(G);for(const e of EQ)if(!S.owned.includes(e.id))S.owned.push(e.id);S.ch=CH.map(c=>c.id)}
setInterval(()=>{if(!S.started)return;let ch=false;
 if(!S.testerReady){S.testerReady=true;unlockAll();ch=true;toast('Tester: everything unlocked, unlimited cash and gems.')}
 if(S.cash<1e9){S.cash=1e9;ch=true}if((S.gems||0)<999999){S.gems=999999;ch=true}
 if(ch){sceneDirty=true;hud();if(sheetOpen)render()}},400);
function pTester(p){p.innerHTML=`<div class="tst">
 <section class="card"><h3>Tester copy</h3><p class="mut">Everything is unlocked and cash and gems never run out. This copy has its own save and is not on the website.</p></section>
 <section class="card"><h3>Go to a room</h3><p class="mut">Jump straight to any location.</p><div class="rooms">${LOC.map((l,i)=>`<button class="btn ghost" data-t="room" data-v="${i}" aria-pressed="${S.loc===i}">${l.n}</button>`).join('')}</div></section>
 <section class="card"><h3>Shortcuts</h3><div class="row">
  <button class="btn ghost" data-t="team">Fill the team</button>
  <button class="btn ghost" data-t="storage">Max storage</button>
  <button class="btn ghost" data-t="mk">All marketing</button>
  <button class="btn ghost" data-t="mess">Bring back the mess</button>
  <button class="btn ghost" data-t="skip">Skip 1 hour</button>
 </div></section>
 <section class="card"><h3>Start over</h3><p class="mut">Go back to the start screen with a fresh game.</p><button class="btn acc" data-t="fresh">Start fresh</button></section></div>`}
$('testBtn').addEventListener('click',()=>{if(sheetOpen&&S.tab==='tester')closeSheet();else openSheet('tester')});
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t,v=+b.dataset.v;
 if(t==='room'){S.loc=v;S.mess=v?[]:S.mess;S.helpers=Math.min(S.helpers,Math.max(0,LOC[v].cap-(workers()-S.helpers)));toast(`You are in the ${LOC[v].n}.`)}
 if(t==='team'){S.helpers=Math.max(0,LOC[S.loc].cap-(workers()-S.helpers));toast(`Team full: ${workers()} people sewing.`)}
 if(t==='storage'){for(const k of STORE)S.storage[k.id]=k.max[S.loc];toast('Storage maxed out.')}
 if(t==='mk'){for(const m of MK)if(!S.mk.includes(m.id)){S.mk.push(m.id);if(m.f)S.fol+=m.f}toast('All marketing done.')}
 if(t==='mess'){S.mess=[...MESS];if(S.loc!==0)toast('The mess only shows in the bedroom.')}
 if(t==='skip'){closeSheet();catchUp(3600,true);return}
 if(t==='fresh'){if(!confirm('Start a fresh tester game?'))return;closeSheet();act('resetYes');return}
 sceneDirty=true;save(true);scene();hud();render()});
'''
rep('/* ================= BOOT ================= */', TESTER + '/* ================= BOOT ================= */')
# A fresh tester game keeps the tester powers.
rep("case 'resetYes':{const g=S.gems;S=fresh();S.gems=g;}", "case 'resetYes':{const g=S.gems;S=fresh();S.gems=g;S.testerReady=false;}")

os.makedirs(OUT_DIR, exist_ok=True)
out = os.path.join(OUT_DIR, NAME)
open(out, 'w', encoding='utf-8').write(s)
print(out)
if len(sys.argv) > 1:
    shutil.copy(out, os.path.join(os.path.expanduser(sys.argv[1]), NAME))
    print('copied to', sys.argv[1])
