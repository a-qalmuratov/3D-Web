/* ================================================
   THREE.JS — 3D PARTICLE NETWORK (Hero)
   ================================================ */
class ParticleNetwork {
    constructor() {
        this.canvas = document.getElementById('hero-canvas');
        if (!this.canvas) return;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });

        this.particles = [];
        this.lines = [];
        this.mouse = { x: 0, y: 0 };
        this.targetMouse = { x: 0, y: 0 };
        this.particleCount = window.innerWidth < 768 ? 80 : 180;
        this.connectionDistance = window.innerWidth < 768 ? 3 : 4.5;
        this.time = 0;
        this.colorPhase = 0;

        this.init();
    }

    init() {
        // Renderer setup
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);

        // Camera
        this.camera.position.z = 12;

        // Create particles
        this.createParticles();

        // Create line material for connections
        this.lineMaterial = new THREE.LineBasicMaterial({
            color: 0x00f0ff,
            transparent: true,
            opacity: 0.08
        });

        // Mouse movement
        document.addEventListener('mousemove', (e) => {
            this.targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        // Resize
        window.addEventListener('resize', () => this.onResize());

        // Start animation
        this.animate();
    }

    createParticles() {
        const geometry = new THREE.SphereGeometry(0.04, 8, 8);

        for (let i = 0; i < this.particleCount; i++) {
            const material = new THREE.MeshBasicMaterial({
                color: this.getRandomColor(),
                transparent: true,
                opacity: Math.random() * 0.5 + 0.3
            });

            const particle = new THREE.Mesh(geometry, material);
            particle.position.set(
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 14,
                (Math.random() - 0.5) * 8
            );

            particle.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.008,
                    (Math.random() - 0.5) * 0.008,
                    (Math.random() - 0.5) * 0.004
                ),
                originalPos: particle.position.clone(),
                phase: Math.random() * Math.PI * 2
            };

            this.particles.push(particle);
            this.scene.add(particle);
        }
    }

    getRandomColor() {
        const colors = [0x00f0ff, 0x7b2ff7, 0xff2d75, 0x00ff88];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    updateConnections() {
        // Remove old lines
        this.lines.forEach(line => this.scene.remove(line));
        this.lines = [];

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dist = this.particles[i].position.distanceTo(this.particles[j].position);
                if (dist < this.connectionDistance) {
                    const opacity = (1 - dist / this.connectionDistance) * 0.12;

                    const geometry = new THREE.BufferGeometry().setFromPoints([
                        this.particles[i].position,
                        this.particles[j].position
                    ]);

                    const material = new THREE.LineBasicMaterial({
                        color: 0x00f0ff,
                        transparent: true,
                        opacity: opacity
                    });

                    const line = new THREE.Line(geometry, material);
                    this.lines.push(line);
                    this.scene.add(line);
                }
            }
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.time += 0.005;

        // Smooth mouse
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;

        // Update particles
        this.particles.forEach((p, i) => {
            // Organic movement
            const ud = p.userData;
            p.position.x += ud.velocity.x + Math.sin(this.time + ud.phase) * 0.002;
            p.position.y += ud.velocity.y + Math.cos(this.time + ud.phase * 1.3) * 0.002;
            p.position.z += ud.velocity.z + Math.sin(this.time * 0.5 + ud.phase) * 0.001;

            // Boundary bounce
            ['x', 'y'].forEach(axis => {
                const limit = axis === 'x' ? 10 : 7;
                if (Math.abs(p.position[axis]) > limit) {
                    ud.velocity[axis] *= -1;
                    p.position[axis] = Math.sign(p.position[axis]) * limit;
                }
            });
            if (Math.abs(p.position.z) > 4) {
                ud.velocity.z *= -1;
            }

            // Mouse influence
            const mouseInfluence = 0.3;
            p.position.x += this.mouse.x * mouseInfluence * 0.02;
            p.position.y += this.mouse.y * mouseInfluence * 0.02;

            // Pulse opacity
            p.material.opacity = 0.3 + Math.sin(this.time * 2 + ud.phase) * 0.2;
        });

        // Update connections every 3 frames for performance
        if (Math.floor(this.time * 200) % 3 === 0) {
            this.updateConnections();
        }

        // Slight camera movement following mouse
        this.camera.position.x += (this.mouse.x * 0.5 - this.camera.position.x) * 0.02;
        this.camera.position.y += (this.mouse.y * 0.3 - this.camera.position.y) * 0.02;
        this.camera.lookAt(this.scene.position);

        // Slow scene rotation
        this.scene.rotation.y = this.time * 0.05;

        this.renderer.render(this.scene, this.camera);
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

/* ================================================
   FOOTER — Wave Canvas
   ================================================ */
class FooterWave {
    constructor() {
        this.canvas = document.getElementById('footer-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.time = 0;
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = 80;
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.time += 0.015;

        const { width, height } = this.canvas;
        this.ctx.clearRect(0, 0, width, height);

        // Draw multiple wave layers
        this.drawWave(height * 0.5, 20, 0.01, this.time, 'rgba(0, 240, 255, 0.06)');
        this.drawWave(height * 0.6, 15, 0.015, this.time * 1.3, 'rgba(123, 47, 247, 0.04)');
        this.drawWave(height * 0.7, 10, 0.02, this.time * 0.7, 'rgba(255, 45, 117, 0.03)');
    }

    drawWave(baseY, amplitude, frequency, phase, color) {
        const { width, height } = this.canvas;
        this.ctx.beginPath();
        this.ctx.moveTo(0, height);

        for (let x = 0; x <= width; x++) {
            const y = baseY + Math.sin(x * frequency + phase) * amplitude +
                      Math.sin(x * frequency * 2.5 + phase * 1.5) * (amplitude * 0.3);
            this.ctx.lineTo(x, y);
        }

        this.ctx.lineTo(width, height);
        this.ctx.closePath();
        this.ctx.fillStyle = color;
        this.ctx.fill();
    }
}

// Initialize when DOM ready
let particleNetwork, footerWave;

window.addEventListener('loaderComplete', () => {
    particleNetwork = new ParticleNetwork();
    footerWave = new FooterWave();
});

// Fallback if loader already done
setTimeout(() => {
    if (!particleNetwork) {
        particleNetwork = new ParticleNetwork();
        footerWave = new FooterWave();
    }
}, 5000);
