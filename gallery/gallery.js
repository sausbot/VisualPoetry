// Gallery: shows one piece at a time in a full-screen iframe, with arrows
// (and the keyboard's arrow keys) to move between them. The URL hash
// (#lens) remembers which piece is showing, so links can point at one.

(function () {
    const pages = window.PAGES;
    const stage = document.getElementById('stage');
    const counter = document.getElementById('counter');
    const title = document.getElementById('title');
    const kind = document.getElementById('kind');
    const description = document.getElementById('description');
    const open = document.getElementById('open');
    const FADE_MS = 350;

    let current = -1;

    function indexFromHash() {
        const slug = decodeURIComponent(location.hash.slice(1));
        const index = pages.findIndex((page) => page.slug === slug);
        return index === -1 ? 0 : index;
    }

    function pad(n) {
        return String(n).padStart(2, '0');
    }

    function show(index) {
        index = (index + pages.length) % pages.length;
        if (index === current) return;
        const page = pages[index];
        const firstLoad = current === -1;
        current = index;

        counter.textContent = `${pad(index + 1)} / ${pad(pages.length)}`;
        title.textContent = page.title;
        kind.textContent = page.kind;
        description.textContent = page.description;
        open.href = page.path;
        document.title = `${page.title} — visual poetry`;
        history.replaceState(null, '', `#${page.slug}`);

        // Fade out, swap the piece, fade back in once it has loaded
        if (firstLoad) {
            stage.src = page.path;
            return;
        }
        stage.classList.add('is-leaving');
        setTimeout(() => {
            stage.src = page.path;
        }, FADE_MS);
    }

    stage.addEventListener('load', () => {
        stage.classList.remove('is-leaving');
    });

    document.getElementById('prev').addEventListener('click', () => show(current - 1));
    document.getElementById('next').addEventListener('click', () => show(current + 1));

    document.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') show(current - 1);
        if (event.key === 'ArrowRight') show(current + 1);
    });

    window.addEventListener('hashchange', () => show(indexFromHash()));

    show(indexFromHash());
})();
