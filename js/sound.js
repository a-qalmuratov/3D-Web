/* ================================================
   SOUND EFFECTS — Sci-Fi Ambient UI Sounds
   ================================================ */
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = false;
        this.initialized = false;
        this.masterGain = null;
        this.toggle = document.getElementById('sound-toggle');
        this.setupToggle();
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.25;
            this.masterGain.connect(this.ctx.destination);

            // Create reverb for spatial feel
            this.reverb = this.createReverb();
            this.initialized = true;
        } catch (e) { console.warn('Web Audio not supported'); }
    }

    createReverb() {
        const convolver = this.ctx.createConvolver();
        const rate = this.ctx.sampleRate;
        const length = rate * 1.5;
        const impulse = this.ctx.createBuffer(2, length, rate);
        for (let ch = 0; ch < 2; ch++) {
            const data = impulse.getChannelData(ch);
            for (let i = 0; i < length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
            }
        }
        convolver.buffer = impulse;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.15;
        convolver.connect(wet);
        wet.connect(this.masterGain);
        return convolver;
    }

    setupToggle() {
        if (!this.toggle) return;
        this.toggle.classList.add('muted');
        this.toggle.addEventListener('click', () => {
            this.enabled = !this.enabled;
            if (this.enabled) {
                this.init();
                this.toggle.classList.remove('muted');
                this.playBootUp();
            } else {
                this.toggle.classList.add('muted');
                this.stopAmbient();
            }
        });
    }

    // Hover — crystalline ping
    playHover() {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, t);
        osc.frequency.exponentialRampToValueAtTime(2200, t + 0.06);

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1800, t);
        osc2.frequency.exponentialRampToValueAtTime(2600, t + 0.05);

        gain.gain.setValueAtTime(0.04, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(this.masterGain);
        gain.connect(this.reverb);

        osc.start(t); osc.stop(t + 0.12);
        osc2.start(t); osc2.stop(t + 0.1);
    }

    // Click — liquid bubble pop
    playClick() {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, t);
        osc.frequency.exponentialRampToValueAtTime(120, t + 0.08);

        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

        osc.connect(gain);
        gain.connect(this.masterGain);
        gain.connect(this.reverb);
        osc.start(t); osc.stop(t + 0.1);
    }

    // Whoosh — deep 3D spatial sweep
    playWhoosh() {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        const len = 0.6;
        const bufferSize = this.ctx.sampleRate * len;
        const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);

        for (let ch = 0; ch < 2; ch++) {
            const data = buffer.getChannelData(ch);
            for (let i = 0; i < bufferSize; i++) {
                const env = Math.sin(Math.PI * i / bufferSize);
                data[i] = (Math.random() * 2 - 1) * env * env;
            }
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(200, t);
        filter.frequency.exponentialRampToValueAtTime(3000, t + len * 0.4);
        filter.frequency.exponentialRampToValueAtTime(150, t + len);
        filter.Q.value = 3;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.linearRampToValueAtTime(0.14, t + len * 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, t + len);

        // Add sub-bass sweep
        const sub = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(80, t);
        sub.frequency.exponentialRampToValueAtTime(40, t + len);
        subGain.gain.setValueAtTime(0.06, t);
        subGain.gain.exponentialRampToValueAtTime(0.001, t + len);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        sub.connect(subGain);
        subGain.connect(this.masterGain);
        subGain.connect(this.reverb);

        source.start(t);
        sub.start(t); sub.stop(t + len);
    }

    // Boot up — cinematic power-on sequence 
    playBootUp() {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;

        // Rising shimmer
        for (let i = 0; i < 6; i++) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = i < 3 ? 'sine' : 'triangle';
            const baseFreq = 220 * Math.pow(2, i / 3);
            osc.frequency.setValueAtTime(baseFreq, t + i * 0.08);
            osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, t + i * 0.08 + 0.3);
            gain.gain.setValueAtTime(0, t + i * 0.08);
            gain.gain.linearRampToValueAtTime(0.03, t + i * 0.08 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.4);
            osc.connect(gain);
            gain.connect(this.masterGain);
            gain.connect(this.reverb);
            osc.start(t + i * 0.08);
            osc.stop(t + i * 0.08 + 0.4);
        }
    }

    // Terminal key — soft glass tap
    playKey() {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const freq = 2000 + Math.random() * 800;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.7, t + 0.025);
        gain.gain.setValueAtTime(0.02, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t); osc.stop(t + 0.03);
    }

    // Terminal enter — ethereal confirmation
    playEnter() {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        [440, 554, 660].forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, t + i * 0.04);
            gain.gain.linearRampToValueAtTime(0.04, t + i * 0.04 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.04 + 0.2);
            osc.connect(gain);
            gain.connect(this.masterGain);
            gain.connect(this.reverb);
            osc.start(t + i * 0.04);
            osc.stop(t + i * 0.04 + 0.2);
        });
    }

    // Section reveal — deep cinematic boom
    playReveal() {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(80, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.5);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc.connect(gain);
        gain.connect(this.masterGain);
        gain.connect(this.reverb);
        osc.start(t); osc.stop(t + 0.5);
    }

    playScrollTick() {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 1800 + Math.random() * 600;
        gain.gain.setValueAtTime(0.008, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t); osc.stop(t + 0.02);
    }

    // Ambient — deep space drone
    startAmbient() {
        if (!this.enabled || !this.ctx || this.ambientRunning) return;
        this.ambientRunning = true;

        const createDrone = (freq, vol) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.value = vol;

            lfo.type = 'sine';
            lfo.frequency.value = 0.08 + Math.random() * 0.05;
            lfoGain.gain.value = vol * 0.4;

            lfo.connect(lfoGain);
            lfoGain.connect(gain.gain);
            osc.connect(gain);
            gain.connect(this.masterGain);

            osc.start(); lfo.start();
            return { osc, lfo, gain };
        };

        this.ambientNodes = [
            createDrone(55, 0.006),
            createDrone(82.5, 0.004),
            createDrone(110, 0.003),
        ];
    }

    stopAmbient() {
        if (this.ambientNodes) {
            this.ambientNodes.forEach(n => { n.osc.stop(); n.lfo.stop(); });
            this.ambientNodes = null;
        }
        this.ambientRunning = false;
    }
}

const soundEngine = new SoundEngine();
