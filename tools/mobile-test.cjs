// Run with npm test on a machine with Chrome installed. All state is ephemeral.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const game = pathToFileURL(path.join(__dirname, '../www/index.html'));

test('mobile layouts, first sale, storage, orders and migration', async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const problems = [];
  try {
    for (const [width,height,sat,sab] of [[320,568,20,0],[375,667,20,0],[402,874,62,34],[440,956,62,34]]) {
      const page = await browser.newPage({ viewport:{width,height}, isMobile:true, hasTouch:true });
      page.setDefaultTimeout(5000);
      page.on('pageerror',e=>problems.push(e.message));
      page.on('requestfailed',r=>problems.push(r.url()));
      const tap = sel => page.locator(sel).first().tap();
      const state = () => page.evaluate(()=>window.__dev.S);
      const set = data => page.evaluate(o=>window.__dev.set(o),data);
      await page.goto(game+'?dev&sat='+sat+'&sab='+sab);
      await page.fill('#bn','Night Shift');
      if(width===375)await tap('#skipStart');
      await tap('[type=submit]');
      assert.equal((await state()).guide,width!==375);
      for(let n=0;n<6;n++)await tap('#scene .mess');
      await page.waitForFunction(()=>__dev.S.cash===80);
      await tap('#ready [data-a=designNow]');
      await tap('#panel [data-a=save]');
      await tap('#panel [data-a=produce]');
      await page.waitForFunction(()=>Math.abs(parseFloat(document.querySelector('#needle')?.style.left)-50)<4);
      await tap('#ready .stitchBtn');
      assert((await state()).queue[0].prog>.085,'timed stitch advances the queue');
      const id=(await state()).designs[0].id;
      await set({queue:[{id,qty:1,prog:.999,done:0}]});
      await tap('#ready [data-a=putAway]');
      assert.equal((await state()).inv[id],1);
      await tap('#ready [data-a=fillSpots]');
      assert.equal((await state()).selling[0].T,12);
      await tap('#ready [data-a=promo]');
      await tap('#postBtn');
      assert((await state()).selling[0].promoted);
      await set({selling:[{id,ch:'friends',T:12,t:11.99,miss:0}]});
      await page.waitForFunction(()=>__dev.S.stats.sold===1);
      await set({order:{garment:'tee',made:1,count:1,customer:'Sam',bonus:12}});
      const oldCash=(await state()).cash;
      await tap('#ready [data-a=order]');
      assert.equal((await state()).cash,oldCash+12);
      await page.reload();
      assert.equal((await state()).orders,1);
      assert.equal((await state()).brand,'Night Shift');
      await page.evaluate(()=>{
        const old=__dev.S;
        delete old.guide;delete old.order;delete old.orders;
        localStorage.setItem('rags-to-racks-v1',JSON.stringify(old));
      });
      await page.reload();
      assert.equal((await state()).designs[0].id,id);
      assert((await state()).order);
      assert.equal((await state()).guide,false);
      if(width===402){
        await set({cash:50000});
        await tap('#scene .player');
        const looks=new Set();
        for(let lv=0;lv<=4;lv++){
          if(lv)await tap('#panel [data-a=upMe]');
          assert.equal((await state()).me,lv);
          looks.add(await page.locator('.mehero .avsvg').innerHTML());
        }
        assert.equal(looks.size,5);
        await tap('#sheetX');
        await page.reload();
        assert.equal((await state()).me,4);
      }
      for(let loc=0;loc<5;loc++){
        await set({loc,rm:4,cash:980000,helpers:2,owned:['sew1']});
        await page.waitForFunction(()=>document.querySelector('.plate').naturalWidth>0);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      await page.close();
    }
    assert.deepEqual(problems,[]);
  } finally {
    await browser.close();
  }
});
