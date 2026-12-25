# Rags to Racks

A clothing-brand tycoon game for iPhone and Android. Start broke in a messy bedroom, design streetwear, sew it, sell it, and grow from a garage to your own factory.

## Play it in a browser
Open `www/index.html` through any local web server, for example:

```bash
npm run serve
```

Then visit http://localhost:5173/phone.html to see it inside an iPhone frame.

## Project layout
- `www/` – the game (HTML, CSS and JavaScript, no build step) and bundled fonts
- `ios/`, `android/` – native app projects made with Capacitor
- `NOTES.md` – design notes on how the game code is organised

## Build the apps
```bash
npm install
npx cap sync
npx cap open ios       # needs Xcode
npx cap open android   # needs Android Studio
```
