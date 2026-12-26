# Going live: the owner's guide

This is the full path from "it works on my phone" to "it is in the App Store". You do not need to write code. Where a step needs a file changed, send this page to your developer or to Claude and say which step you are on.

Checked against Apple and Google pages on 26 December 2026. Lines marked **[CHECK]** could not be confirmed. Look at them yourself before you rely on them. This is not legal advice.

**Nothing here is done yet.** The game has never been built as an iPhone app on this computer, because Xcode is not installed. All ads in it are Google's test ads. No product exists in the stores.

---

## 1. What you need first

| What | Where | Note |
|---|---|---|
| Apple Developer account | developer.apple.com/programs | About 99 USD a year **[CHECK the price in your country]**. Personal account: your legal name shows as the seller. Company account: the company name shows, and Apple asks for a D-U-N-S number. |
| Xcode 26 or newer | Mac App Store, free, very large | Apple only accepts apps built with Xcode 26 or newer. Open it once and let it install the iOS parts. |
| An iPhone and a cable | | Test on a real phone, not only the simulator. |
| AdMob account | admob.google.com | Free. Pays you for ads. |
| A support email | | A new address just for the game is best. It will be public. |
| A web page with the privacy policy | | Apple wants a link. The text is in the game under Settings, Privacy policy. Copy it to a page after you fill in the yellow words. |

## 2. Fill in your details in the game

Open `www/js/money.js`. At the top there is a block called **OWNER CONFIG**. Change these two:

- `CONTACT` : your support email
- `COMPANY` : the name that should appear as the maker

Then find the word `DATE` in the privacy text in the same file and put today's date. Everything you still have to fill in is shown in yellow inside the game.

## 3. Open the project in Xcode

In the Terminal, inside the project folder, run these one by one:

```
npm install
npx cap sync
npx cap open ios
```

In Xcode:

1. Click **App** at the top left, then **Signing & Capabilities**. Tick *Automatically manage signing* and pick your team.
2. Click **+ Capability** and add **In-App Purchase**.
3. **Add the privacy file.** Right-click the App folder, *Add Files to "App"*, choose `ios/App/App/PrivacyInfo.xcprivacy`, and tick the target *App*. The file exists, but Xcode does not use it until you do this.
4. Under **General**, *Supported Destinations*: remove iPad for the first release. The game is made for a phone held upright, and with iPad you must also deliver iPad screenshots.
5. Set *Version* to 1.0.0 and *Build* to 1. Raise Build by 1 for every upload.
6. Plug in your iPhone, pick it at the top, press the play button.

## 4. App Store Connect: create the app

At appstoreconnect.apple.com, **Apps**, **+**, **New App**:

- Platform: iOS
- Name: see the listing text below
- Language: English (U.S.)
- Bundle ID: `com.ragstoracks.game` (if it is not in the list, create it at developer.apple.com under Identifiers. If someone else already has it, it must change in the project too, together with all product IDs.)
- SKU: `ragstoracks1`

Then **Business** (agreements, tax, banking): accept the **Paid Apps Agreement** and fill in bank and tax details yourself. **Purchases do not work, not even in testing, until this says Active.**

Look at Apple's **Small Business Program**. It lowers Apple's share for small developers (15 percent instead of 30) but you have to apply **[CHECK the current terms]**.

## 5. Create the products

In your app, **Monetization**, **In-App Purchases**, **+**. The Product ID must match letter by letter.

| Product ID | Type | Name | Price (USD) | Description for the store |
|---|---|---|---|---|
| `com.ragstoracks.game.gems180` | Consumable | 180 Gems | 1.99 | A pouch of 180 gems. |
| `com.ragstoracks.game.gems500` | Consumable | 500 Gems | 4.99 | A jar of 500 gems. |
| `com.ragstoracks.game.gems1200` | Consumable | 1200 Gems | 9.99 | A chest of 1200 gems. |
| `com.ragstoracks.game.starter` | Non-Consumable | Starter Pack | 2.99 | Coach Bruna, 200 gems and an outfit. |
| `com.ragstoracks.game.double` | Non-Consumable | Double Money | 6.99 | Everything you sell pays x2. Forever. |
| `com.ragstoracks.game.noads` | Non-Consumable | No Ads | 4.99 | No pop-up ads. Gifts without videos. |

For each one: choose the price, set availability, add one screenshot of the store screen for the reviewer, leave Family Sharing off.

- Your first products must be sent for review **together with** the first app version. On the version page, scroll to In-App Purchases and add all six.
- The game shows the price that Apple returns, in the player's own currency. You never type prices into the game.
- **Test it:** App Store Connect, *Users and Access*, *Sandbox*, make a test account. Buy each product once on your phone. Also try: cancel, close the app during a purchase, delete the app and use *Restore purchases*.

## 6. AdMob: swap the test ads for real ads

1. In AdMob, **Apps**, **Add app**, iOS. Say it is not published yet.
2. Create two **ad units**: one *Rewarded*, one *Interstitial*.
3. You now have three codes. Put them here:

| Code from AdMob | Looks like | Goes into |
|---|---|---|
| App ID | `ca-app-pub-0000~0000` (with ~) | `ios/App/App/Info.plist`, under `GADApplicationIdentifier` |
| Rewarded unit | `ca-app-pub-0000/0000` (with /) | `www/js/money.js`, `ADS`, `ios`, `reward` |
| Interstitial unit | `ca-app-pub-0000/0000` (with /) | `www/js/money.js`, `ADS`, `ios`, `inter` |

4. In the same `ADS` block set `testing:false`. Do this **last**, right before you upload.
5. **Never tap your own live ads.** Google closes accounts for that. Use the test setting while you play.
6. In AdMob, *Blocking controls*: limit the content rating to **G** and block categories you do not want near teenagers.
7. When the app is public, link it in AdMob to its store page and set up the `app-ads.txt` file AdMob shows you. It goes on the website you name in App Store Connect.

What the game does already: ads never start before the age question, players under 13 or without an answer get no ads, everyone else gets family-safe ads that are not based on who they are. There is no tracking pop-up because the game does not track. These safe settings earn less per ad. That is a trade for launch, and you can review it later with a lawyer.

## 7. Two legal points to settle before release

**Age laws in some US states.** Apple says that since 4 June 2026 developers must support age checks and parent consent for players in **Texas**, using Apple's *Declared Age Range* tool. News reports name Utah (May 2026) and Louisiana (July 2026) too. **The game does not have this yet.** It needs a small native part, written once Xcode is available. Read developer.apple.com/support/age-assurance and ask a lawyer if you need it on day one. **[CHECK: this has changed several times in court]**

**Europe, UK and Switzerland.** Selling in the EU needs a *trader status* in App Store Connect, and trader contact details are shown in public. Google also expects a consent message for ads there, even for ads that are not personal. The game has no such message yet. The simple way: start in the US, Canada, Australia and similar countries, and add Europe later. You choose countries under *Pricing and Availability*. **[CHECK with AdMob, Privacy & messaging]**

## 8. Age rating answers

App Store Connect, **App Information**, **Age Rating**. Answer honestly for the build you upload.

| Question | Answer | Why |
|---|---|---|
| Made for Kids | No | The game is for a general audience of 13 and up. Do not pick the Kids Category. It does not allow this kind of ads. |
| Advertising | Yes | |
| Parental controls | No | The grown-up question is a gate, not a control panel. |
| Age assurance | No | Players only type a year. Nothing is checked. |
| Chat, user content, open web | No | Designs stay on the phone. |
| Cartoon or fantasy violence | None | |
| Bad language, alcohol, horror, adult themes | None | |
| Gambling, simulated gambling, contests | None | |
| Loot boxes | No | Apple means random items *for purchase*. Crew packs are only earned by playing. **If you ever sell a pack for money or gems, this becomes Yes.** Australia then rates the game 16+. |

These answers likely give 4+ or 9+. Because the game is designed for 13 and up, choose the option to set a **higher rating, 13+**, if App Store Connect offers it **[CHECK]**.

## 9. Privacy label answers

App Store Connect, **App Privacy**. *Do you or your partners collect data?* **Yes**, because of the ad kit.

| Data type | Used for | Linked to the person | Used to track |
|---|---|---|---|
| Coarse location (from the internet address) | Third-party advertising, analytics | Yes, to be careful | No |
| Device ID | Third-party advertising, analytics | Yes, to be careful | No |
| Product interaction | Third-party advertising, analytics | Yes, to be careful | No |
| Advertising data | Third-party advertising, analytics | Yes, to be careful | No |
| Crash data | Analytics | No | No |
| Performance data | Analytics | Yes, to be careful | No |

The list comes from Google's page *AdMob, iOS, data disclosure*. That page does not say what counts as linked or tracking, so those two columns are a careful reading **[CHECK]**. The game itself sends nothing anywhere. The birth year stays on the phone.

## 10. Upload and send for review

1. In Xcode pick *Any iOS Device*, then **Product**, **Archive**, **Distribute App**, **App Store Connect**.
2. After a while the build shows up under **TestFlight**. Install it and play for a day. Let a few friends play too.
3. On the version page add screenshots, texts, the build and all six products. Then **Add for Review**.

**Screenshots:** at least one iPhone set, 1206 x 2622 or 1179 x 2556 pixels, PNG or JPG without transparency, up to 10. If you upload after April 2027 with a newer Xcode, Apple also wants iPhone Duo sizes.

**Review notes, ready to paste:**

> Rags to Racks is an idle tycoon game about a small clothing brand. No account is needed and it works offline.
> Purchases: open the store with the plus button next to the gems. Paid items appear after the first crew pack is opened, a few minutes into the game. Restore Purchases is at the bottom of the store and in Settings.
> Crew packs contain random characters. They are only earned by playing and cannot be bought with money or gems. The odds are shown on the pack.
> Age: the game asks for a birth year once, before the first ad or purchase. It stays on the device. Under 13 or no answer: no ads, and purchases sit behind a question for grown-ups. Enter 1990 to see ads.
> Ads are child-directed, non-personalized and rated G. The app does not track and does not use the IDFA.

**If Apple says no:** read the message calmly, fix that one thing, answer in the same window. The most common reasons are a dead privacy link, products that were not sent along, and a test word left somewhere in the app.

## 11. Google Play (later)

The Android project is in the repo. The same six product IDs work. Android has its own AdMob app ID, in `android/app/src/main/AndroidManifest.xml`, and its own ad units in the `ADS` block under `android`. New personal developer accounts must run a closed test before release **[CHECK the current number of testers and days]**.

---

# App Store listing

**Name** (max 30)
Rags to Racks: Brand Tycoon

**Subtitle** (max 30)
Design it. Drop it. Build it.

**Promotional text** (max 170, can change any time)
You have one broken room and one great T-shirt idea. Design it, drop it live, hire a pigeon in a suit, and build the tallest fashion tower in the city.

**Keywords** (max 100, no spaces after commas)
clothing,fashion,idle,design,clothes,shop,store,streetwear,designer,tower,boss,money,simulator,tap

**Description**

One broken room. One great T-shirt. One very rude rival across the street.

Build your own clothing brand from the ground floor up. Every floor of your tower sews something YOU designed.

DESIGN REAL CLOTHES
Pick the garment, the color, the print and the logo. Your design is on every rack, every customer and the billboard on your roof.

BUILD THE TOWER
14 floors, from the Tee Room to Puffer Peak. Every upgrade changes the room, until it shines in gold.

RUN LIVE DROPS
Fill the hype meter and open the doors. 30 seconds, a wild crowd, and you name the price.

HIRE WEIRD PEOPLE
A pigeon in a suit. A ninja who is not quiet. A baby who runs a company. Collect the crew and put them in charge.

BEAT THE RIVALS
Five cities, five rivals, five big heads. Out-build them, then move to the next city with your fame.

EARN WHILE YOU NAP
Your crew keeps sewing while you are away. Come back to a pile of cash and some very sleepy workers.

FAIR BY DESIGN
Mystery packs are earned, never sold. Miss a day and you lose nothing. No account, and you can play offline.

Free to play, with optional purchases and optional reward videos. Some full-screen ads appear after the first day. A one-time purchase removes them.

**Screenshot captions**
1. Your brand. Your tower.
2. Design clothes people fight over
3. 30 seconds. One wild live drop.
4. Hire very weird people
5. Every upgrade changes the room
6. Beat the rival across the street

**Category:** Games, then Simulation and Casual.
**Copyright:** the year and your name or company.
