/* ================================================
   GSAP ANIMATIONS — Clean reveals, NO scroll transitions
   ================================================ */
class Animations {
    constructor() {
        this.initialized = false;
        window.addEventListener('loaderComplete', () => this.init());
        setTimeout(() => { if (!this.initialized) this.init(); }, 6000);
    }

    init() {
        if (this.initialized) return;
        this.initialized = true;
        gsap.registerPlugin(ScrollTrigger);
        this.heroAnimations();
        this.aboutAnimations();
        this.skillsAnimations();
        this.projectsAnimations();
        this.experienceAnimations();
        this.contactAnimations();
        this.generalReveals();
    }

    heroAnimations() {
        const tl = gsap.timeline({ delay: 0.3 });
        tl.to('.hero__subtitle', { opacity: 1, duration: 1, ease: 'power3.out' });
        tl.from('.hero__line', { width: 0, duration: 0.6, ease: 'power3.out' }, '-=0.8');
        tl.to('.hero__char-wrap', {
            y: 0, duration: 1.2, stagger: { amount: 0.5, from: 'random' }, ease: 'expo.out',
            onStart: () => document.querySelectorAll('.hero__char-wrap').forEach(c => c.classList.add('revealed'))
        }, '-=0.5');
        tl.to('.hero__role', { opacity: 1, duration: 0.6, ease: 'power2.out', onComplete: () => this.startTyping() }, '-=0.6');
        tl.to('.hero__tech-badges', { opacity: 1, duration: 0.5 }, '-=0.3');
        tl.from('.hero__badge', { scale: 0.5, y: 25, opacity: 0, stagger: { amount: 0.4, from: 'center' }, duration: 0.7, ease: 'back.out(1.5)' }, '-=0.4');
        tl.to('.hero__scroll-indicator', { opacity: 1, duration: 1.2 }, '-=0.2');
        ScrollTrigger.create({ trigger: '#about', start: 'top 85%', onEnter: () => gsap.to('.hero__scroll-indicator', { opacity: 0, y: -20, duration: 0.5 }) });
        if (typeof soundEngine !== 'undefined') setTimeout(() => soundEngine.startAmbient(), 1000);
    }

    startTyping() {
        const texts = ['Building scalable infrastructure...', 'Automating CI/CD pipelines...', 'Orchestrating Kubernetes clusters...', 'Deploying with Docker containers...', 'Writing Python & Node.js backends...'];
        let ti = 0, ci = 0, del = false;
        const el = document.getElementById('typing-text');
        if (!el) return;
        const type = () => {
            const cur = texts[ti];
            if (!del) {
                el.textContent = cur.substring(0, ci + 1); ci++;
                if (ci % 4 === 0 && typeof soundEngine !== 'undefined') soundEngine.playKey();
                if (ci === cur.length) { del = true; setTimeout(type, 2200); return; }
                setTimeout(type, 45 + Math.random() * 35);
            } else {
                el.textContent = cur.substring(0, ci - 1); ci--;
                if (ci === 0) { del = false; ti = (ti + 1) % texts.length; setTimeout(type, 400); return; }
                setTimeout(type, 20);
            }
        };
        type();
    }

    aboutAnimations() {
        const tl = gsap.timeline({ scrollTrigger: { trigger: '#about', start: 'top 65%', toggleActions: 'play none none none' } });
        tl.to('#about .about__label', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
        tl.fromTo('#about-image', { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0 }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: 1, duration: 1.2, ease: 'power4.out' }, '-=0.3');
        tl.to('#about .reveal-text', { opacity: 1, y: 0, stagger: 0.2, duration: 0.9, ease: 'power3.out' }, '-=0.8');
        ScrollTrigger.create({ trigger: '.about__stats', start: 'top 80%', onEnter: () => { this.animateCounters(); if (typeof soundEngine !== 'undefined') soundEngine.playReveal(); } });
        tl.from('.about__stat', { scale: 0.8, y: 30, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'back.out(1.3)' }, '-=0.4');
    }

    animateCounters() {
        document.querySelectorAll('.about__stat-number').forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const dur = 2200, start = Date.now();
            const update = () => { const p = Math.min((Date.now() - start) / dur, 1); counter.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(update); };
            update();
        });
    }

    skillsAnimations() {
        const sidebar = document.querySelector('.skills__sidebar');
        if (sidebar) {
            const hTl = gsap.timeline({ scrollTrigger: { trigger: sidebar, start: 'top 75%', toggleActions: 'play none none none' } });
            hTl.to('#skills .about__label', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
            hTl.to('#skills .reveal-text', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.4');
            hTl.from('.skills__nav-item', { x: -20, opacity: 0, stagger: 0.08, duration: 0.5, ease: 'power3.out' }, '-=0.4');
            hTl.from('.skills__ask-btn', { y: 10, opacity: 0, duration: 0.5, ease: 'power3.out' }, '-=0.2');
        }

        // Cards stagger reveal
        gsap.utils.toArray('.skill-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 40 },
                {
                    opacity: 1, y: 0, duration: 0.8,
                    delay: (i % 3) * 0.1,
                    ease: 'power3.out',
                    scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none none' }
                }
            );
            const fill = card.querySelector('.skill-card__fill');
            if (fill) {
                ScrollTrigger.create({
                    trigger: card, start: 'top 85%',
                    onEnter: () => gsap.to(fill, { width: fill.getAttribute('data-level') + '%', duration: 1.5, ease: 'power3.out', delay: 0.3 })
                });
            }
        });

        // Filter nav
        const nav = document.getElementById('skills-nav');
        if (nav) {
            nav.addEventListener('click', (e) => {
                const btn = e.target.closest('.skills__nav-item');
                if (!btn) return;
                nav.querySelectorAll('.skills__nav-item').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.dataset.filter;
                document.querySelectorAll('.skill-card').forEach((card, i) => {
                    const cat = card.dataset.category;
                    const show = filter === 'all' || cat === filter;
                    if (show) {
                        card.classList.remove('hidden');
                        gsap.fromTo(card, { opacity: 0, y: 20, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, delay: i * 0.04, ease: 'power3.out' });
                    } else {
                        gsap.to(card, { opacity: 0, scale: 0.9, duration: 0.3, ease: 'power2.in', onComplete: () => card.classList.add('hidden') });
                    }
                });
            });
        }
    }

    projectsAnimations() {
        const track = document.getElementById('projects-track');
        if (!track) return;

        const pTl = gsap.timeline({ scrollTrigger: { trigger: '#projects .projects__header', start: 'top 75%', toggleActions: 'play none none none' } });
        pTl.to('#projects .about__label', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
        pTl.to('#projects .reveal-text', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.4');

        const totalScroll = track.scrollWidth - window.innerWidth;
        gsap.to(track, {
            x: () => -totalScroll, ease: 'none',
            scrollTrigger: { trigger: '#projects', start: 'top top', end: () => '+=' + totalScroll * 1.2, pin: true, scrub: 1.5, invalidateOnRefresh: true, anticipatePin: 1 }
        });

        // Cards appear cleanly
        track.querySelectorAll('.project-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 60 },
                {
                    opacity: 1, y: 0, duration: 1, ease: 'power3.out',
                    scrollTrigger: { trigger: '#projects', start: `top ${90 - i * 5}%`, toggleActions: 'play none none none' }
                }
            );
        });
    }

    experienceAnimations() {
        const hTl = gsap.timeline({ scrollTrigger: { trigger: '#experience .experience__header', start: 'top 75%', toggleActions: 'play none none none' } });
        hTl.to('#experience .about__label', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
        hTl.to('#experience .reveal-text', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.4');

        const line = document.querySelector('.timeline__line');
        if (line) ScrollTrigger.create({ trigger: '.timeline', start: 'top 60%', end: 'bottom 30%', scrub: 1, onUpdate: (s) => line.style.setProperty('--progress', (s.progress * 100) + '%') });

        gsap.utils.toArray('.timeline__item').forEach(item => {
            gsap.to(item, {
                opacity: 1, duration: 0.9, ease: 'power3.out',
                scrollTrigger: { trigger: item, start: 'top 78%', toggleActions: 'play none none none', onEnter: () => { item.classList.add('visible'); if (typeof soundEngine !== 'undefined') soundEngine.playScrollTick(); } }
            });
        });
    }

    contactAnimations() {
        const tl = gsap.timeline({ scrollTrigger: { trigger: '#contact', start: 'top 68%', toggleActions: 'play none none none' } });
        tl.to('#contact .about__label', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
        tl.to('#contact .reveal-text', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.4');
        tl.fromTo('.contact__terminal', { y: 60, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 1, ease: 'power4.out' }, '-=0.5');
        tl.from('.contact__info-item', { x: 40, opacity: 0, stagger: 0.12, duration: 0.7, ease: 'power3.out' }, '-=0.6');
    }

    generalReveals() {
        gsap.utils.toArray('.section__bg-text').forEach(text => {
            gsap.to(text, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: text.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
        });
        gsap.utils.toArray('.hero__float-icon').forEach(icon => {
            const s = parseFloat(icon.getAttribute('data-speed')) || 1;
            gsap.to(icon, { y: -100 * s, rotation: s * 10, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 } });
        });
        gsap.utils.toArray('.section-glow').forEach(glow => {
            gsap.fromTo(glow, { opacity: 0, scaleX: 0.5 }, { opacity: 1, scaleX: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: glow, start: 'top 85%', toggleActions: 'play none none none' } });
        });
    }
}

const animations = new Animations();
