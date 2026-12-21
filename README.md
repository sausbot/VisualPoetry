# Visual Poetry

Exploring creative coding: small poems in code, and a growing collection of landing pages in different designs, made to practise web development.

Open [`index.html`](index.html) in a browser for the gallery: every piece, live, with arrows to flip through them.

## Gallery

<p>
  <a href="landing_pages/lens/"><img src="landing_pages/lens/preview.gif" width="49%" alt="lens: a grainy orange and blue gradient with a lens that translates the headline into Japanese"></a>
  <a href="little_break/"><img src="little_break/preview.gif" width="49%" alt="little break: a poem with falling snow"></a>
</p>

## Running locally

Every piece is plain HTML, CSS and JavaScript with no build step. Open `index.html` (the gallery) or any piece's HTML file in a browser.

## Adding a piece

1. Make a folder for it, for example `landing_pages/<name>/` with an `index.html`.
2. Add an entry to [`gallery/pages.js`](gallery/pages.js). The gallery picks it up from there.
3. Record its preview GIF (below) and add it to the gallery grid in this README, two to a row.

## Recording previews

The preview GIFs are recorded automatically in a headless browser.

```bash
npm install
npx playwright install chromium   # one-time browser download
npm run record                    # record every piece
npm run record lens               # or just one, by slug
```

This also needs [ffmpeg](https://ffmpeg.org) (`sudo apt install ffmpeg` on Ubuntu). Recording options (size, length, mouse path) are set per piece in `gallery/pages.js`.
