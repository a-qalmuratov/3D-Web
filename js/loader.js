/* ================================================
   LOADER — Cinematic with counter & sound
   ================================================ */
class Loader {
    constructor() {
        this.loader = document.getElementById('loader');
        this.lines = document.querySelectorAll('.loader__line');
        this.progressBar = document.getElementById('loader-progress');
        this.counter = document.getElementById('loader-counter');
        this.totalDuration = 3000;
        this.currentProgress = 0;
        this.init();
    }

    init() {
        document.body.style.overflow = 'hidden';

        // Animate counter from 0 to 100
        this.animateCounter();

        // Show lines one by one
        this.lines.forEach((line, i) => {
            const delay = parseInt(line.getAttribute('data-delay')) || i * 300;
            setTimeout(() => {
                line.classList.add('visible');
                // Progress bar
                const progress = ((i + 1) / this.lines.length) * 100;
                this.progressBar.style.width = progress + '%';
            }, delay + 400);
        });

        // Hide loader
        setTimeout(() => {
            this.hide();
        }, this.totalDuration + 800);
    }

    animateCounter() {
        const duration = this.totalDuration + 500;
        const startTime = Date.now();

        const update = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-in-out
            const eased = progress < 0.5
                ? 4 * progress * progress * progress
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;
            const value = Math.round(eased * 100);
            if (this.counter) this.counter.textContent = value;
            if (progress < 1) requestAnimationFrame(update);
        };
        update();
    }

    hide() {
        // Cinematic exit — clip-path wipe
        this.loader.classList.add('exit');

        setTimeout(() => {
            document.body.style.overflow = '';
            window.dispatchEvent(new CustomEvent('loaderComplete'));
            // Play sound
            if (typeof soundEngine !== 'undefined') soundEngine.playWhoosh();
        }, 600);

        setTimeout(() => {
            this.loader.remove();
        }, 1500);
    }
}

const loader = new Loader();
