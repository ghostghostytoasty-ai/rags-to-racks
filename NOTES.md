# Mobile edition 1.3

The current game ships directly from www. See README.md for testing and release tasks.

- index.html retains the clothing engine, design tools, economy, panel rendering, input handlers, purchases and offline simulation.
- character.js draws the customizable avatar and its poses. room.js composes the player, workbench, production line and interactive props over five local backgrounds.
- studio.js controls the intro, tutorial, orders, HUD, context actions, timing challenge and synthesized effects. mobile.css supplies the responsive theme.
- Normal sewing and sale timers are still passive. Stitch advances only the current unit. The first fairly priced listing takes 12 seconds. Regular listings start at 30–90 seconds. The game day runs for 90 seconds. Orders credit completed sales. Collecting a bonus rolls the next brief.
- The v1 save remains compatible. The standalone preview and tester use different save keys. Outside the original host, logo suggestions use the bundled local idea generator.

## Selling cash for real money (in-app purchases)

Gems were removed. The Cash Shop (top-right button) sells in-game cash through the official
App Store / Google Play payment systems via the `@capgo/native-purchases` plugin. Players pay
with what is saved in their store account; the game never sees card details.

Create these **consumable** products, with these exact IDs, in App Store Connect and Google
Play Console:

| Product ID | Cash | Price (USD) |
|---|---|---|
| com.ragstoracks.game.cash1000 | $1,000 | 1.99 |
| com.ragstoracks.game.cash3500 | $3,500 | 5.99 |
| com.ragstoracks.game.cash6500 | $6,500 | 9.99 |
| com.ragstoracks.game.cash15000 | $15,000 | 19.99 |
| com.ragstoracks.game.cash40000 | $40,000 | 49.99 |
| com.ragstoracks.game.cash90000 | $90,000 | 99.99 |

The app reads localized store prices and the website offers simulated purchases. Configure and validate the store products and fulfillment before release.
