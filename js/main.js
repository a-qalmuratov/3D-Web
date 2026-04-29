/* ================================================
   MAIN APP — Navigation, Scroll, Magnetic, Init
   ================================================ */
class App {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.burger = document.getElementById('nav-burger');
        this.fullscreenMenu = document.getElementById('fullscreen-menu');
        this.sectionDots = document.querySelectorAll('.section-dots__dot');
        this.navLinks = document.querySelectorAll('.navbar__link');
        this.sections = document.querySelectorAll('.section');
        this.menuOpen = false;
        this.lastScrollY = 0;
        this.scrollDir = 'down';

        this.init();
    }

    init() {
        this.setupNavbarScroll();
        this.setupBurgerMenu();
        this.setupSmoothScroll();
        this.setupSectionObserver();
        this.setupSkillCardTilt();
        this.setupMagneticElements();
        this.setupParallaxMouse();
    }

    /* ---- NAVBAR — Smart hide/show ---- */
    setupNavbarScroll() {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const y = window.scrollY;
                    this.scrollDir = y > this.lastScrollY ? 'down' : 'up';

                    if (y > 80) {
                        this.navbar.classList.add('scrolled');
                    } else {
                        this.navbar.classList.remove('scrolled');
                    }

                    // Smart hide: hide when scrolling down fast, show on scroll up
                    if (y > 400 && this.scrollDir === 'down' && Math.abs(y - this.lastScrollY) > 8) {
                        this.navbar.classList.add('hidden');
                    } else {
                        this.navbar.classList.remove('hidden');
                    }

                    this.lastScrollY = y;
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    /* ---- BURGER MENU ---- */
    setupBurgerMenu() {
        if (!this.burger) return;

        this.burger.addEventListener('click', () => {
            if (this.menuOpen) this.closeMenu();
            else this.openMenu();
        });

        this.fullscreenMenu?.querySelectorAll('.fullscreen-menu__link').forEach(link => {
            link.addEventListener('click', () => this.closeMenu());
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.menuOpen) this.closeMenu();
        });
    }

    openMenu() {
        this.menuOpen = true;
        this.burger.classList.add('active');
        this.fullscreenMenu.classList.add('open');
        document.body.style.overflow = 'hidden';
        if (typeof soundEngine !== 'undefined') soundEngine.playWhoosh();
    }

    closeMenu() {
        this.menuOpen = false;
        this.burger.classList.remove('active');
        this.fullscreenMenu.classList.remove('open');
        document.body.style.overflow = '';
    }

    /* ---- SMOOTH SCROLL ---- */
    setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (!target) return;

                const pos = target.getBoundingClientRect().top + window.scrollY;
                if (typeof gsap !== 'undefined') {
                    gsap.to(window, {
                        scrollTo: { y: pos, autoKill: true },
                        duration: 1.4, ease: 'power3.inOut'
                    });
                } else {
                    window.scrollTo({ top: pos, behavior: 'smooth' });
                }

                if (typeof soundEngine !== 'undefined') soundEngine.playWhoosh();
            });
        });
    }

    /* ---- SECTION OBSERVER ---- */
    setupSectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    this.sectionDots.forEach(d => d.classList.toggle('active', d.getAttribute('data-section') === id));
                    this.navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('data-section') === id));
                }
            });
        }, { root: null, rootMargin: '-35% 0px -35% 0px', threshold: 0 });

        this.sections.forEach(s => observer.observe(s));
    }

    /* ---- SKILL CARD 3D TILT ---- */
    setupSkillCardTilt() {
        document.querySelectorAll('[data-tilt]').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const cx = rect.width / 2;
                const cy = rect.height / 2;
                const rotateX = ((y - cy) / cy) * -10;
                const rotateY = ((x - cx) / cx) * 10;

                card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.02)`;

                const glow = card.querySelector('.skill-card__glow');
                if (glow) {
                    glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(0, 240, 255, 0.15), transparent 55%)`;
                    glow.style.opacity = '1';
                }
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0) scale(1)';
                const glow = card.querySelector('.skill-card__glow');
                if (glow) glow.style.opacity = '0';
            });
        });
    }

    /* ---- MAGNETIC ELEMENTS ---- */
    setupMagneticElements() {
        const magneticEls = document.querySelectorAll('.navbar__logo, .navbar__burger, .sound-toggle');

        magneticEls.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                const strength = 0.3;

                gsap.to(el, {
                    x: x * strength, y: y * strength,
                    duration: 0.4, ease: 'power3.out'
                });
            });

            el.addEventListener('mouseleave', () => {
                gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
            });
        });
    }

    /* ---- PARALLAX MOUSE (Hero) ---- */
    setupParallaxMouse() {
        const hero = document.getElementById('hero');
        if (!hero) return;

        document.addEventListener('mousemove', (e) => {
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            const mx = (e.clientX - cx) / cx;
            const my = (e.clientY - cy) / cy;

            // Move floating icons
            document.querySelectorAll('.hero__float-icon').forEach(icon => {
                const speed = parseFloat(icon.getAttribute('data-speed')) || 1;
                gsap.to(icon, {
                    x: mx * 20 * speed, y: my * 15 * speed,
                    duration: 1.2, ease: 'power2.out'
                });
            });

            // Subtle hero content parallax
            gsap.to('.hero__content', {
                x: mx * -8, y: my * -5,
                duration: 1.5, ease: 'power2.out'
            });
        });
    }
}

document.addEventListener('DOMContentLoaded', () => new App());
