# lens

![preview](preview.gif)

**[Live](https://sausbot.github.io/VisualPoetry/landing_pages/lens/)**

A landing page for a made-up design studio, **nagare**. Inspired by the hero of monopo.london.

- **Flowing gradient:** a WebGL fragment shader (`gradient.js`) uses domain-warped noise, mapped onto a warm near-black → red → coral → peach palette. Each pixel gets random noise before its colour is chosen, so the colours dissolve into fine grain. It moves slowly and drifts slightly towards the pointer.
- **Translation lens:** a glass disc (`lens.js`) follows the pointer. Inside it the headline reads in Japanese, with a red/blue fringe like a real lens; outside it stays in English. The two headline layers are stacked: CSS masks the English layer and clips the Japanese one to the same circle. Each Japanese line is spaced out to the width of its English line. When the pointer stops, the lens drifts around the headline on its own.
- **Live clocks** for the studio's two cities (`clocks.js`).

No build step. Open `index.html` in a browser.

The page respects `prefers-reduced-motion`: the gradient and its grain hold still, and the lens only moves when you move the pointer.
