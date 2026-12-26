# Version 2.0

The game ships directly from www. See README.md for the loop, testing and release tasks. Scripts are plain globals loaded in this order.

- character.js draws the player. room.js composes the home room. studio.js holds the wordmark, title, HUD and customer orders.
- sound.js synthesizes all music and effects (`SFX`). No audio files.
- story.js is pure data: cast, drop dialogue, 70 story events, bosses, headlines and the opening. Money in events is in "sale units" so it scales. Add an event by copying one; `need` and `not` read flags set by earlier choices.
- people.js draws characters and random passers-by with five faces. venue.js draws the five drop venues and stalls.
- craft.js is sewing. `batchPower` decides batch size from machines, helpers and rooms.
- drop.js is the live sale. `KIND` sets how each character pays, `dropDown` works out the hidden limit, `priceStep` maps price to face.
- season.js is the calendar: home bar, night report, perk cards (`PERKS`), new day, bosses, story cards and `resume`.
- index.html keeps the clothing engine, design studio, economy, team, online sales, storage, upgrades, purchases and offline progress.

Rules worth knowing

- A day only ends when a drop ends. Rent and wages are paid in the night report. Helpers and online sales keep running in real time and while the app is closed.
- During a drop the stock lives in `S.rack`. It returns to `S.inv` at the end, or on the next load if the app was closed.
- `S.gold` counts gold pieces that are part of the normal stock of that design.
- Saves from 1.x load with `S.legacy` set: all tabs open, no first rent, calendar starts at day 6.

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
