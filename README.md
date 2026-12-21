# Visual Poetry

Exploring creative coding: small poems in code, and a growing collection of landing pages in different designs, made to practise web development.

Open [`index.html`](index.html) in a browser for the gallery: every piece, live, with arrows to flip through them.

## Gallery

### lens
[![lens: a grainy gradient with a lens that translates the headline into Japanese](landing_pages/lens/preview.gif)](landing_pages/lens/)

A landing page for a made-up design studio. A grainy WebGL gradient of orange and blue flows through black behind the headline, and a glass lens follows the pointer, translating the headline into Japanese inside it.
[Code](landing_pages/lens/)

### little break
[![little break: a p5.js poem with falling snow](little_break/preview.gif)](little_break/)

Sometimes we all need a little break. A p5.js poem with falling snow.
[Code](little_break/)

## Running locally

Every piece is plain HTML, CSS and JavaScript with no build step. Open `index.html` (the gallery) or any piece's HTML file in a browser.

## Adding a piece

1. Make a folder for it, for example `landing_pages/<name>/` with an `index.html`.
2. Add an entry to [`gallery/pages.js`](gallery/pages.js). The gallery picks it up from there.
3. Record its preview GIF (below) and add it to the gallery section of this README.

## Recording previews

The preview GIFs are recorded automatically in a headless browser.

```bash
npm install
npx playwright install chromium   # one-time browser download
npm run record                    # record every piece
npm run record lens               # or just one, by slug
```

This also needs [ffmpeg](https://ffmpeg.org) (`sudo apt install ffmpeg` on Ubuntu). Recording options (size, length, mouse path) are set per piece in `gallery/pages.js`.
