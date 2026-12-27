# Rags to Racks v3: the tower

**Pitch.** You start with one broken room at the bottom of an empty building. Each floor sews one garment **that you designed**. Build the tower taller, staff it with weird people, run live drops, and out-build the rival across the street. Then do it again in the next city.

The home screen IS the game: one tall cut-away building you scroll. Street and shop at the bottom, a sewing floor per garment above it, a rooftop billboard with your brand on top, the rival tower in the background. Nothing important hides in a menu.

## The loops
- **Seconds:** tap machines, customers pay, buy an upgrade every few seconds. Every 10/25/50/100 levels the floor visibly changes and doubles.
- **Minutes:** hire helpers so floors run alone, open the next floor (= design a new garment), fill the hype meter, run a 30 s live drop, keep 1 of 3 cards.
- **Hours:** level crew, match the hourly trend with your designs, beat the rival, move to the next city with permanent fame.
- **Days:** crew earns while you are away, daily gift, 3 daily missions, crew album.

Target: age 13+ general audience. Fair by design: no paid randomness, no fake timers, no guilt texts, missing a day costs nothing.

## Rules for all code
- Plain scripts, no build step, no libraries, no network calls. Globals are fine; load order is in `www/index.html`. Compact readable style, short comments that explain why.
- **Only edit the files you own.** Need something from another module? Use the contract below. If something is missing, call it defensively (`RR.x?.()`), and report it.
- Text is short, funny, simple English (a 10-year-old and a non-native speaker understand it). No em dashes. Player text goes through `esc()`.
- Portrait phone first: must work from 320x568 to 440x956 and with a notch (`--sat`, `--sab`). App width `--w`. Tap targets 44px+.
- 60 fps on a mid phone. In the world, no per-frame SVG or layout work: draw cached bitmaps (`sprite`).
- Respect `calmMode()`. Every meaningful tap gets sound (`SFX.play(name)`, see `SFX.names`), and `SFX.buzz(ms)` for haptics.
- Pop-ups the player did not ask for go through `FLOW.add(fn)`, so they never stack.

## Look
Hand-inked cartoon: thick dark plum outline (`INK` #23172c), flat color plus one shadow tone and one highlight, warm light, chunky shapes. Headlines in Lilita (`var(--face)`), text in Nunito. Tokens and `.btn .card .chip .bar .modal .sheet` are in `css/base.css`; reuse them. Icons: `icon('gem')`, list in `js/ui.js`. Nothing should look like a web form.

## Shared (done, owned by the lead)
`garment.js` clothing engine · `data.js` tables · `core.js` state `S`, formulas, `RR.*` actions, events · `ui.js` `UI.modal/sheet/toast/fly/confetti`, `FLOW`, `sprite()`, `icon()`, `RR.act` click handlers, mouse dragging for every row and list (`touch-action:none` opts out) · `main.js` loop.
Read `data.js`, `core.js` and `ui.js` before you start: they are short and are the truth.
Events: `cash gems fans fanLevel sale piece tap upgrade upgradeShop hire unlock design assign crew crewLevel packs hypeFull dropDone boost city trend goal goalClaim mission layer sprite`.

## Module contract
| File | Owner exposes |
|---|---|
| `hero.js` | `drawPerson(ctx,o)` animated full-body cartoon person on canvas; `heroSVG(o)` large hero; `heroHead(o)`; `HERO` options (see below) |
| `people.js` | `LOOKS[id]` for all 42 crew, `personSVG`, `personHead`, `randomLook(seed)` |
| `rooms.js` | `ROOMS.sky/tower/shop/floor/station/next/roof/rival(ctx,...)` painters (see below) |
| `world.js` | `RR.world={init,frame,focus(at),shake()}`; anchors for `floor:i hire:i unlock shop`, `boss`; customers, workers, camera, in-world buttons |
| `hud.js` | `RR.hud={init,tick}`, top bar, side buttons, goal bar, nav; `RR.openFloor(i)`, `RR.openShop()`; anchors `drop packs crew city goal` |
| `drop.js` | `RR.openDrop({boss:bool,first:bool})` |
| `cards.js` | `RR.openPacks()`, `RR.pickCards(list)` -> Promise(card), `RR.openCrew({floor})`, `crewCard(id,o)` html |
| `design.js` | `RR.openDesign(i,{unlock,first,look,done(design)})`, `RR.openWardrobe()`. `look` opens the studio with a ready design; Undo brings the saved one back |
| `logos.js` | the realistic pictures: `addIcon(key,label,group,color,silhouette,draw)` adds `PICART.r_<key>`; `REAL` is the shelf order. `looksLike(key)` in `data.js` says which trend a picture counts for |
| `ideas.js` + `ideas-*.js` | Surprise Me: `IDEAS[garment]` hand-made outfits, `surpriseLook(g,name,brandOnly)`, `surpriseHand(g,n)`. The idea format is described at the top of `ideas.js` |
| `money.js` | `RR.video(place)` -> Promise(bool), `RR.openStore()`, `RR.openDaily()`, `RR.openSettings()`, `RR.showOffline(o)`, `RR.interstitial(place)` |
| `story.js` | `RR.startGame(how)`, `RR.resume(offline)`, `RR.say(id,text)`, `RR.point(at)`, `RR.bossIntro()` -> Promise, `RR.openCity()` |

`RR.anchor[name]=arg=>element` : each module registers where its things are, so the tutorial hand can point at `at` strings like `floor:0`.
`document.body.dataset.full='drop'` is set while a full-screen moment owns the phone (put your markup in `#full`), and deleted when it ends.

### World geometry (units; the world is always 400 wide, scaled to the app width)
- The street/shop storey is `SHOP_H=214` high, floors are `FLOOR_H=150` high including a 12 slab at the bottom. Floor i's walkable line is 12 above its bottom edge. The shop's walkable line is 26 above the bottom.
- x 0-38 is the lift shaft (clothes ride down it). Room interior is 38-400. Station centres are x = 108, 160, 212, 264. The person in charge stands at x 62. In-world DOM buttons cover x 300-394, so keep art there quiet.
- Shop: door and street side at the left (x 0-70), racks x 90-250, till at x 300. Customers walk in from x -30, browse racks, pay at x 270-290, leave left. The hero hangs out at x 345 behind the till or walks around.
- A person is about 84 units tall on a floor, 96 in the shop.

### hero.js
`drawPerson(ctx,{who, x, y, h, dir:1|-1, pose, t, mood, top, pants, hat, carry, seed})`: y is the soles, h total height, t seconds.
`who` is `'hero'`, a crew id, or `{seed:n}` for a random passer-by. pose: `idle walk sew carry cheer wave sleep`. mood: `happy love meh sweat mad`. top/pants/hat/carry are design objects drawn with the player's own print, or null for their default clothes.
`HERO` = `{bases, skins, hairs, hairColors}` for the wardrobe; the player's choice is in `S.hero`.
### rooms.js
All painters take world units and draw at (x,y)=top-left. They cache heavy art with `sprite()` or offscreen canvases.
`ROOMS.sky(ctx,w,h,camY,t)` parallax background for `city().sky`; `ROOMS.rival(ctx,x,groundY,frac,t)` rival tower with the brand sign, frac 0-1 how tall; `ROOMS.shop(ctx,x,y,lv,t)`; `ROOMS.floor(ctx,i,x,y,tier,t)`; `ROOMS.station(ctx,i,x,y,tier,prog,on,t)` machine and table, y is the walkable line, prog 0-1 of the current piece; `ROOMS.front(ctx,i,x,y,tier,t)` things in front of people; `ROOMS.next(ctx,i,x,y,t)` the unbuilt floor; `ROOMS.roof(ctx,x,y,t)` rooftop with a billboard showing `S.brand` and `S.logo`.

### Brand logo and dragging
On the first screen the words and the picture are always loose (`d.place='free'`, positions in `d.la` picture and `d.lt` words). When the brand is made, `packLogo(d)` turns that arrangement into `S.logo.layout='free'` with `S.logo.pos` in the 200x200 logo box, so signs and every new garment show it the way the player built it. Never place two plain lightning bolts or two eight balls side by side: both pairs are known hate symbols.
