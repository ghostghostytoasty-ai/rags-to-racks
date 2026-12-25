# Rags to Racks: handoff notes

A clothing-brand tycoon game, currently a single self-contained HTML file (`rags-to-racks.html`): HTML + CSS + vanilla JS, with no build step. Open it in a browser to play.

## Structure (all inside the one `<script>` block)
- **DATA**: garments `G`, fabrics, palettes, fonts, icons, equipment `EQ`, locations `LOC`, storage `STORE`, sales channels `CH`, marketing `MK`, goals `GOALS`.
- **STATE**: `S` (save object, see `fresh()`), plus the `draft` design being edited.
- **GARMENT SHAPES / RENDER**: `shapeTop`, `shapePants`, `shapeCap`, `shapeBeanie` and `garmentSVG()`, which draws garments as SVG with shading, textures, seams and logos.
- **LOGO**: preset layouts (`logoInner`), free drag placement (`freeLogo`), and a drawing pad / photo upload saved as data URLs.
- **ECONOMY**: quality, cost, sew time, fair price, sale time (30–90 s), sale spots, storage capacity.
- **SCENE**: `scene()` draws the room (bedroom → garage → loft → warehouse → factory) as SVG.
- **UI PANELS**: Design, Workshop, Shop, Storage, Upgrades, Brand.
- **LOOP**: `tick(dt)` runs every 250 ms (sewing, finished table, listings, daily rent and wages, trends, goals).

## Version 1.2: player, room levels, social
- **Player** (`avatarSVG`): `S.me` (0-4) is his level, `S.av` his skin, hair and what he wears. `top`, `pants` and `hat` hold design ids, so he can wear the player's own clothes. He sits and sews when the queue runs (`seatBody`, `seatHands`, `avBubble`) and stands around when it does not (`avStand`).
- **Room levels**: each location has 4 upgrades in `ROOM`; `S.rm` counts them. The next location can only be bought at 4/4. `roomBack` and `roomFloor` draw what each level changes.
- **Machine levels**: `S.eqv[id]` (1-4) for anything with speed or quality. Costs are in `EQK`. Everything else is a one-time unlock.
- **Finished pieces**: `updReady` is the Sell/Store bar in the room, `finishedPop` the pop-up.
- **Sell tab** has three pages (`sellSub`): My shop, Fitly (the social app, `S.posts`) and Where I sell.
- **Upgrades tab** has five pages (`upSub`): Room, Gear, Me, Clothes, Promo.
- Old saves load fine; new fields get defaults in `loadState`.

## Claude-artifact-only features (replace when porting)
- `window.claude.use('db')` / `use('user')`: cloud save. Outside claude.ai this is skipped, and the game saves to `localStorage` (key `rags-to-racks-v1`).
- `window.claude.use('sample')`: the AI logo assistant. Outside claude.ai it falls back to a built-in idea generator (`localIdea`). For iOS, wire it to your own backend that calls an LLM API (never put an API key in the app).
- `window.claude.hot`: hot-reload state keeping. Safe to remove.
- Fonts load from Google Fonts. Bundle them for offline iOS use.

## Gameplay rules the player asked for
- A T-shirt takes 30 s to sew by hand; bigger pieces take longer, and machines speed sewing up.
- Finished pieces wait on a table (limited) and must be **Stored** or **Sold**.
- Storage is limited: bed, then boxes (cheapest), shelves, rails, pallet racks.
- Each sale takes 30–90 s; overpriced pieces may not sell.
- Garment colors unlock with progress (Dye Kit → Color Lab); logo colors are free.
- Custom logos: draw, insert a photo (with white-background removal), and drag the text and graphic anywhere on the garment.
- The player wants to handle graphics themselves, so keep the focus on gameplay.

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

The game shows the same US-dollar price in every country (the owner's choice). Apple and
Google still charge in each store's local currency, so when setting prices pick the USD
price and keep every country at its equivalent instead of using regional price changes.

Also needed: a paid-apps agreement plus bank and tax details in both consoles, and the
real app ID (change `com.ragstoracks.game` in `capacitor.config.json` and the IDs above
together). On the website, packs can only be tried for free.
