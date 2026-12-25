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

## Selling gems for real money (in-app purchases)

The gem shop uses the official App Store / Google Play payment systems through the
`@capgo/native-purchases` plugin. Players pay with the card or Apple Pay / Google Pay
saved in their store account; the game never sees card details (Apple and Google
require this for in-game items).

Before purchases work in the apps, create these **consumable** products, with these
exact IDs, in App Store Connect (In-App Purchases) and Google Play Console (In-app products):

| Product ID | Gems | Base price (USD) |
|---|---|---|
| com.ragstoracks.game.gems80 | 80 | 0.99 |
| com.ragstoracks.game.gems500 | 500 | 4.99 |
| com.ragstoracks.game.gems1200 | 1,200 | 9.99 |
| com.ragstoracks.game.gems2500 | 2,500 | 19.99 |
| com.ragstoracks.game.gems6500 | 6,500 | 49.99 |
| com.ragstoracks.game.gems14000 | 14,000 | 99.99 |

Also needed: a paid-apps agreement plus bank and tax details in both consoles, and the
real app ID (change `com.ragstoracks.game` in `capacitor.config.json` and the IDs above
together). In the apps, prices come from the store in the player's store currency. On
the website, prices are estimated in the currency of the country picked in Settings,
and packs can only be tried for free.
