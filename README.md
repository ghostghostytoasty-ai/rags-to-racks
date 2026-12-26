# Rags to Racks

You have $60, a needle and rent due on Friday. Sew clothes by hand, sell them in live street drops, read faces, beat rival brands and grow from a messy bedroom to a factory.

## The loop

1. **Morning.** Somebody knocks with a story card. Choices change today's drop and come back weeks later.
2. **Sew.** Trace the seam, then stamp the logo when the rings meet. Better grades make buyers pay more and can produce gold pieces.
3. **Drop.** Customers ask for a piece. Press and hold it to raise the price, watch the face, let go before they walk. A quick tap starts the price hands-free, a second tap sells.
4. **Night.** Count the money, see what you left on the table, pick one of three cards to keep forever.
5. **Every 5th day** is a boss: first the landlord, then rival brands that race you.

## Play and test

Run `npm run serve` and open [the phone preview](http://localhost:5173/phone.html) or [the game](http://localhost:5173/). There is no build step.

- Run `npm ci` then `npm test` with Google Chrome installed (or set `CHROME` to a Chromium path). Tests cover four phone sizes, the opening, sewing, a drop, reloading mid-drop, the night, cards, story and save migration.
- Add `?dev` to the address for `window.__dev`, which exposes the state and jumps between moments.
- Run `python3 tools/standalone.py preview.html` to build an offline phone preview with separate save keys. `python3 tools/build-tester.py` creates a separate, unlimited-cash developer copy in tester. Keep both outside www.

## Mobile build

Run `npm run sync` after editing www. Use `npm run ios` on a Mac with full Xcode or `npm run android` with Android Studio. The native projects include the illustrated icon and launch artwork. See [art credits and prompts](ART.md).

## Before release

1. Confirm the bundle identifier, developer team, product IDs and release build numbers. Sign a native build, run it on hardware and distribute to testers.
2. Exercise the keyboard, safe areas, offline resume, photos, imported fonts, memory and long-running saves. The browser build uses local storage. A device change or app deletion can lose progress.
3. Configure the consumables in both stores. Test success, cancellation, interruption, receipt verification and duplicate fulfillment in sandbox before selling cash. Web packs are simulated. Native prices come from store metadata. The current client grant still needs durable transaction validation and reconciliation.
4. Complete the store listing, privacy disclosures, rating, support contact and device screenshots. Review the balance after playtesting.
