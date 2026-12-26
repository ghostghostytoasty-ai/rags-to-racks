// Run with npm test on a machine with Chrome installed. All state is ephemeral.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const game = pathToFileURL(path.join(__dirname, '../www/index.html'));

test('opening, sewing, drop, night, perks, story, migration', async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
  const problems = [];
  try {
    for (const [width, height, sat, sab] of [[320,568,20,0],[375,667,20,0],[402,874,62,34],[440,956,62,34]]) {
      const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
      page.setDefaultTimeout(12000);
      page.on('pageerror', e => problems.push(width + ': ' + e.message));
      const click = async sel => { await page.waitForSelector(sel); await page.waitForTimeout(330); await page.locator(sel).first().click({ force: true }); }; // the game ignores a second tap within 300 ms
      const state = () => page.evaluate(() => window.__dev.S);
      const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
      await page.goto(game + '?dev&sat=' + sat + '&sab=' + sab);

      // Opening, first shirt
      await click(width === 375 ? '[data-p=skip]' : '[data-p=begin]');
      while (await page.locator('.cp').count()) { await click('.cp'); await page.waitForTimeout(60); }
      await page.fill('#qN', 'Night Shift');
      await fits();
      await click('[data-p=made]');

      // Trace the seam, stamp the logo
      const seam = async () => {
        await page.waitForSelector('#cSvg');
        await page.waitForTimeout(250);
        const pts = await page.evaluate(() => { const m = document.querySelector('#cSvg').getScreenCTM(); return __dev.seam.pts.map(p => [p[0]*m.a + m.e, p[1]*m.d + m.f]); });
        await page.mouse.move(...pts[0]); await page.mouse.down();
        for (let i = 0; i < pts.length; i += 3) await page.mouse.move(...pts[i]);
        await page.mouse.move(...pts.at(-1)); await page.mouse.up();
        await page.waitForFunction(() => __dev.seam?.stamp && Math.abs(__dev.seam.stamp.v - 1) < .15);
        await page.mouse.click(width / 2, height / 2);
        await page.waitForSelector('#play.sewDone');
      };
      await seam();
      const made = (await state()).stats.made;
      assert(made >= 5);
      await fits();

      // The first drop: hold a piece, let go, get paid
      await click('[data-p=openDrop]');
      await page.waitForFunction(() => __dev.D?.phase === 'ready');
      const card = await page.locator('#dRack button').first().boundingBox();
      await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2);
      await page.mouse.down();
      await page.waitForFunction(() => __dev.D.hold && __dev.D.price / __dev.D.cust.L > .6);
      await page.mouse.up();
      assert.equal((await state()).stats.sold, 1);
      await fits();

      // Closing the app in the middle of a drop never loses stock
      await page.reload();
      const kept = await state();
      assert.equal(Object.values(kept.inv).reduce((a, b) => a + b, 0) + kept.stats.sold, made);
      assert.equal(kept.rack, null);

      // Night report, a card, a new day
      await page.evaluate(() => __dev.openDrop());
      await page.waitForFunction(() => __dev.D?.run);
      await page.evaluate(() => { __dev.D.tut = false; __dev.D.t = 0; });
      await page.waitForSelector('#play.night');
      await fits();
      await click('[data-p=perks]');
      await page.waitForTimeout(1200);
      await click('.pc');
      await page.waitForFunction(() => __dev.S.day === 2);
      assert.equal(Object.values((await state()).perks).reduce((a, b) => a + b, 0), 1);
      await page.waitForSelector('#play.story');
      await click('.opts button');
      await click('[data-p=morning]');

      // Every room still renders
      for (let loc = 0; loc < 5; loc++) {
        await page.evaluate(loc => __dev.set({ loc, rm: 4, cash: 980000, helpers: 2, owned: ['sew1'] }), loc);
        await page.waitForFunction(() => document.querySelector('.plate').naturalWidth > 0);
        await fits();
      }

      // A save from the previous version
      await page.evaluate(() => {
        const old = JSON.parse(JSON.stringify(__dev.S));
        for (const k of ['perks','flags','seen','dropN','gold','mod','trophies','rent','craft','rack','night','today','recent','bestDrop','legacy','grades']) delete old[k];
        old.day = 121; old.loc = 2;
        localStorage.clear(); localStorage.setItem('rags-to-racks-v1', JSON.stringify(old));
        Storage.prototype.setItem = () => {};
      });
      await page.reload();
      const moved = await state();
      assert.equal(moved.legacy, true);
      assert.equal(moved.loc, 2);
      assert.equal(moved.brand, 'Night Shift');
      assert.equal(await page.locator('#tabs .locked').count(), 0);
      await page.close();
    }
    assert.deepEqual(problems, []);
  } finally {
    await browser.close();
  }
});
