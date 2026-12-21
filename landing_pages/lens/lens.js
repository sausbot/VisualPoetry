// The translation lens: a glass disc that follows the pointer. Inside it the
// headline shows in Japanese; outside it, in English.
//
// Both headline layers sit on top of each other. CSS uses three variables
// on #headline (--x, --y: lens centre relative to the headline; --r: radius)
// to mask the English layer and clip the Japanese one to the same circle.

(function () {
    const headline = document.getElementById('headline');
    const lens = document.getElementById('lens');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const FOLLOW = 0.12;          // how quickly the lens catches up (0..1)
    const IDLE_AFTER_MS = 2500;   // start drifting on its own after this

    let radius = 0;
    let target = null;            // where the pointer is, or null if idle
    let lastPointerTime = -Infinity;
    const position = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    // Make each Japanese line exactly as wide as the English line underneath
    // (CSS justifies the characters across it), so the lens never shows a gap.
    function fitJapaneseLines() {
        const enLines = headline.querySelectorAll('.headline-en .line');
        const jpLines = headline.querySelectorAll('.headline-jp .line');
        jpLines.forEach((jp, i) => {
            if (enLines[i]) {
                jp.style.width = `${enLines[i].getBoundingClientRect().width}px`;
            }
        });
    }

    function measure() {
        fitJapaneseLines();
        const fontSize = parseFloat(getComputedStyle(headline).fontSize);
        radius = fontSize * 1.45;
        lens.style.width = `${radius * 2}px`;
        lens.style.height = `${radius * 2}px`;
        headline.style.setProperty('--r', `${radius}px`);
    }

    // When nobody is moving the pointer, wander slowly around the headline
    function idleTarget(time) {
        const rect = headline.getBoundingClientRect();
        const t = time / 1000;
        return {
            x: rect.left + rect.width * (0.5 + 0.32 * Math.sin(t * 0.45)),
            y: rect.top + rect.height * (0.5 + 0.28 * Math.sin(t * 0.7 + 1.3)),
        };
    }

    window.addEventListener('pointermove', (event) => {
        target = { x: event.clientX, y: event.clientY };
        lastPointerTime = performance.now();
    });

    document.addEventListener('pointerleave', () => {
        lastPointerTime = -Infinity;
    });

    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    measure();

    function frame(now) {
        const idle = now - lastPointerTime > IDLE_AFTER_MS;
        const goal = idle || !target ? idleTarget(reducedMotion ? 0 : now) : target;
        const ease = idle ? FOLLOW * 0.25 : FOLLOW;

        position.x += (goal.x - position.x) * ease;
        position.y += (goal.y - position.y) * ease;

        lens.style.left = `${position.x}px`;
        lens.style.top = `${position.y}px`;

        const rect = headline.getBoundingClientRect();
        headline.style.setProperty('--x', `${position.x - rect.left}px`);
        headline.style.setProperty('--y', `${position.y - rect.top}px`);

        requestAnimationFrame(frame);
    }

    lens.classList.add('is-ready');
    requestAnimationFrame(frame);
})();
