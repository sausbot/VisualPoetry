// Live local times for each studio city.
(function () {
    const clocks = document.querySelectorAll('time[data-tz]');

    function update() {
        const now = new Date();
        clocks.forEach((clock) => {
            clock.textContent = now.toLocaleTimeString('en-GB', {
                timeZone: clock.dataset.tz,
                hour: '2-digit',
                minute: '2-digit',
            });
        });
    }

    update();
    setInterval(update, 10000);
})();
