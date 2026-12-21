// Every piece in the collection. Used by the gallery (index.html) and by
// scripts/record-previews.mjs, which records each piece's preview GIF.
//
// To add a page: add an entry here, run `npm run record <slug>`, and add it
// to the README gallery.
//
// record options:
//   width, height   size of the recording, in CSS pixels
//   seconds, fps    length and smoothness of the GIF
//   reducedMotion   hold background animation still, so the GIF stays small
//                   and only the interaction moves
//   pointer         'figure8' moves the mouse in a figure of eight around the
//                   centre; leave out for no mouse movement
//   selector        record just this element instead of the whole page

window.PAGES = [
    {
        slug: 'lens',
        title: 'lens',
        kind: 'Landing page',
        description: 'A grainy WebGL gradient, and a glass lens that translates the headline into Japanese.',
        path: 'landing_pages/lens/index.html',
        preview: 'landing_pages/lens/preview.gif',
        record: { width: 960, height: 600, seconds: 4, fps: 15, reducedMotion: true, pointer: 'figure8' },
    },
    {
        slug: 'little-break',
        title: 'little break',
        kind: 'Poem',
        description: 'Sometimes we all need a little break. A p5.js poem with falling snow.',
        path: 'little_break/base.html',
        preview: 'little_break/preview.gif',
        record: { width: 600, height: 600, seconds: 4, fps: 15, selector: 'canvas' },
    },
];
