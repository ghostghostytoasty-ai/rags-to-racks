# Rags to Racks

Start a streetwear label with $60 and a needle. Clear the bedroom, design a piece, sew it and find a buyer. Dress your character, post on Fitly and take customer orders as you grow into a factory.

## Play and test

Run `npm run serve` and open [the phone preview](http://localhost:5173/phone.html) or [the game](http://localhost:5173/). The web game works directly from www with no build step. On desktop the preview offers three phone sizes.

- Tap your label to view customer orders and goals. Tap your character to change your look.
- Tap Stitch in the green zone for faster production. The middle awards a larger bonus. Sewing also runs automatically. Reduced motion replaces timing with a tap boost.
- Tap the heart to open Fitly. Posting once per listing cuts the remaining wait for matching items by 55%.
- Settings includes a recap, sound, motion and theme controls. A new game offers a skippable walkthrough. Existing saves retain the v1 storage key and skip the walkthrough.
- Run `npm ci` then `npm test` with Google Chrome installed. Tests use a fresh profile and the developer state hook. They cover four sizes from 320 × 568 to 440 × 956, first production and sale, orders, reloads, save migration and the five rooms.
- Run `python3 tools/standalone.py preview.html` to build an offline phone preview with separate save keys. `python3 tools/build-tester.py` creates a separate, unlimited-cash developer copy in tester. Keep both outside www.

## Mobile build

Run `npm run sync` after editing www. Use `npm run ios` on a Mac with full Xcode or `npm run android` with Android Studio. The native projects include the illustrated icon and launch artwork. See [art credits and prompts](ART.md).

## Before release

1. Confirm the bundle identifier, developer team, product IDs and release build numbers. Sign a native build, run it on hardware and distribute to testers.
2. Exercise the keyboard, safe areas, offline resume, photos, imported fonts, memory and long-running saves. The browser build uses local storage. A device change or app deletion can lose progress.
3. Configure the consumables in both stores. Test success, cancellation, interruption, receipt verification and duplicate fulfillment in sandbox before selling cash. Web packs are simulated. Native prices come from store metadata. The current client grant still needs durable transaction validation and reconciliation.
4. Complete the store listing, privacy disclosures, rating, support contact and device screenshots. Review the balance after playtesting, particularly the 90-second game day and 12-second introductory listing.
