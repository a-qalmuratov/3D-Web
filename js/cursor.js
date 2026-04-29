/* ================================================
   CUSTOM CURSOR — Enhanced with Trail
   ================================================ */
class CustomCursor {
    constructor() {
        this.outer = document.getElementById('cursor-outer');
        this.inner = document.getElementById('cursor-inner');
        this.trailContainer = document.getElementById('cursor-trail-container');
        this.mouseX = 0;
        this.mouseY = 0;
        this.outerX = 0;
        this.outerY = 0;
        this.innerX = 0;
        this.innerY = 0;
        this.trail = [];
        this.trailLength = 12;
        this.lastTrailTime = 0;

        if (window.innerWidth <= 768) return;
        this.createTrail();
        this.init();
    }

    createTrail() {
        for (let i = 0; i < this.trailLength; i++) {
            const dot = document.createElement('div');
            dot.className = 'cursor-trail';
            dot.style.width = (4 - (i * 0.25)) + 'px';
            dot.style.height = (4 - (i * 0.25)) + 'px';
            dot.style.opacity = (0.3 - (i * 0.02));
            this.trailContainer.appendChild(dot);
            this.trail.push({ el: dot, x: 0, y: 0 });
        }
    }

    init() {
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        document.addEventListener('mousedown', () => {
            this.outer.classList.add('clicking');
            if (typeof soundEngine !== 'undefined') soundEngine.playClick();
        });
        document.addEventListener('mouseup', () => {
            this.outer.classList.remove('clicking');
        });

        // Hover targets
        const hoverTargets = document.querySelectorAll('a, button, input, .skill-card, .project-card, .timeline__card, .hero__badge, .contact__info-item');
        hoverTargets.forEach(target => {
            target.addEventListener('mouseenter', () => {
                this.outer.classList.add('hover');
                this.inner.classList.add('hover');
                if (typeof soundEngine !== 'undefined') soundEngine.playHover();
            });
            target.addEventListener('mouseleave', () => {
                this.outer.classList.remove('hover');
                this.inner.classList.remove('hover');
            });
        });

        this.animate();
    }

    animate() {
        const outerSpeed = 0.1;
        const innerSpeed = 0.22;

        this.outerX += (this.mouseX - this.outerX) * outerSpeed;
        this.outerY += (this.mouseY - this.outerY) * outerSpeed;
        this.innerX += (this.mouseX - this.innerX) * innerSpeed;
        this.innerY += (this.mouseY - this.innerY) * innerSpeed;

        this.outer.style.left = this.outerX + 'px';
        this.outer.style.top = this.outerY + 'px';
        this.inner.style.left = this.innerX + 'px';
        this.inner.style.top = this.innerY + 'px';

        // Trail
        let prevX = this.mouseX;
        let prevY = this.mouseY;
        for (let i = 0; i < this.trail.length; i++) {
            const t = this.trail[i];
            const speed = 0.15 - (i * 0.008);
            t.x += (prevX - t.x) * speed;
            t.y += (prevY - t.y) * speed;
            t.el.style.left = t.x + 'px';
            t.el.style.top = t.y + 'px';
            prevX = t.x;
            prevY = t.y;
        }

        requestAnimationFrame(() => this.animate());
    }
}

const customCursor = new CustomCursor();
