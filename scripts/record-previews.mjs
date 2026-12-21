// Records a looping preview GIF for each piece in gallery/pages.js.
//
//   npm run record            record every piece
//   npm run record lens       record just one (by slug)
//
// Needs: `npm install`, `npx playwright install chromium`, and ffmpeg.
// Set CHROME=/path/to/chrome to use a Chromium you already have.
//
// Time inside the page is controlled by Playwright's fake clock, so every
// frame is exactly 1/fps seconds apart however slow the screenshots are.
// ffmpeg then builds one palette for the whole GIF and stores only the
// part of each frame that changed, which keeps grainy pages small.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadPages() {
    const sandbox = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(root, 'gallery/pages.js'), 'utf8'), sandbox);
    return sandbox.window.PAGES;
}

// Mouse position at progress t (0..1): a figure of eight around the centre
function figure8(t, width, height) {
    const angle = t * Math.PI * 2;
    return {
        x: width / 2 + width * 0.2 * Math.sin(angle),
        y: height / 2 + height * 0.09 * Math.sin(angle * 2),
    };
}

async function record(browser, page) {
    const options = { fps: 15, seconds: 4, ...page.record };
    const { width, height, fps, seconds } = options;
    const frameCount = Math.round(fps * seconds);
    const frameMs = 1000 / fps;
    const frameDir = fs.mkdtempSync(path.join(os.tmpdir(), `preview-${page.slug}-`));

    const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion: options.reducedMotion ? 'reduce' : 'no-preference',
    });
    const tab = await context.newPage();
    await tab.clock.install();
    await tab.goto(pathToFileURL(path.join(root, page.path)).href, { waitUntil: 'load' });
    await tab.evaluate(() => document.fonts.ready);

    const target = options.selector ? tab.locator(options.selector).first() : tab;
    const pointerAt = (t) => (options.pointer === 'figure8' ? figure8(t, width, height) : null);

    // Put the pointer at its starting point and let the page settle
    const start = pointerAt(0);
    if (start) await tab.mouse.move(start.x, start.y);
    await tab.clock.runFor(2000);

    for (let i = 0; i < frameCount; i++) {
        const point = pointerAt(i / frameCount);
        if (point) await tab.mouse.move(point.x, point.y);
        await tab.clock.runFor(frameMs);
        const file = path.join(frameDir, `${String(i).padStart(4, '0')}.png`);
        await target.screenshot({ path: file, animations: 'allow' });
    }
    await context.close();

    const output = path.join(root, page.preview);
    execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-framerate', String(fps),
        '-i', path.join(frameDir, '%04d.png'),
        '-vf', 'split[a][b];[a]palettegen=max_colors=255:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
        '-loop', '0',
        output,
    ]);
    fs.rmSync(frameDir, { recursive: true, force: true });

    const sizeKb = Math.round(fs.statSync(output).size / 1024);
    console.log(`${page.slug}: ${path.relative(root, output)} (${frameCount} frames, ${sizeKb} KB)`);
}

const only = process.argv[2];
const pages = loadPages().filter((page) => !only || page.slug === only);
if (pages.length === 0) {
    console.error(`No piece with slug "${only}" in gallery/pages.js`);
    process.exit(1);
}

const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    // Software WebGL, so shaders render even without a GPU
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
    for (const page of pages) {
        // Software WebGL occasionally stalls a screenshot; try once more
        try {
            await record(browser, page);
        } catch (error) {
            console.warn(`${page.slug}: ${error.message.split('\n')[0]}; retrying`);
            await record(browser, page);
        }
    }
} finally {
    await browser.close();
}
