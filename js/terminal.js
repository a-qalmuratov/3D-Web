/* ================================================
   INTERACTIVE TERMINAL CONTACT FORM
   ================================================ */
class Terminal {
    constructor() {
        this.input = document.getElementById('terminal-input');
        this.output = document.getElementById('terminal-output');
        if (!this.input || !this.output) return;

        this.state = 'idle'; // idle, name, email, message, confirm
        this.data = { name: '', email: '', message: '' };
        this.history = [];
        this.historyIndex = -1;

        this.init();
    }

    init() {
        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (typeof soundEngine !== 'undefined') soundEngine.playEnter();
                this.handleCommand(this.input.value.trim());
                this.input.value = '';
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (this.historyIndex < this.history.length - 1) {
                    this.historyIndex++;
                    this.input.value = this.history[this.history.length - 1 - this.historyIndex];
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (this.historyIndex > 0) {
                    this.historyIndex--;
                    this.input.value = this.history[this.history.length - 1 - this.historyIndex];
                } else {
                    this.historyIndex = -1;
                    this.input.value = '';
                }
            }
        });

        // Key sound on any typing
        this.input.addEventListener('input', () => {
            if (typeof soundEngine !== 'undefined') soundEngine.playKey();
        });

        // Focus terminal on click
        const terminal = document.getElementById('contact-terminal');
        if (terminal) {
            terminal.addEventListener('click', () => this.input.focus());
        }
    }

    handleCommand(cmd) {
        if (!cmd) return;
        this.history.push(cmd);
        this.historyIndex = -1;

        // Echo the command
        this.addLine(`<span class="text-green">guest@portfolio</span>:<span class="text-cyan">~</span>$ ${this.escapeHtml(cmd)}`);

        if (this.state !== 'idle') {
            this.handleFormInput(cmd);
            return;
        }

        const command = cmd.toLowerCase().split(' ')[0];

        switch (command) {
            case 'help':
                this.showHelp();
                break;
            case 'about':
                this.addLine('<span class="text-cyan">╔══════════════════════════════════════╗</span>');
                this.addLine('<span class="text-cyan">║</span>  Alex Koderov — Senior DevOps Engineer');
                this.addLine('<span class="text-cyan">║</span>  7+ years | Python, Node.js, K8s');
                this.addLine('<span class="text-cyan">║</span>  Building infrastructure at scale');
                this.addLine('<span class="text-cyan">╚══════════════════════════════════════╝</span>');
                break;
            case 'skills':
                this.addLine('<span class="text-cyan">──── Tech Stack ────</span>');
                this.addLine('  Backend:  <span class="text-green">Python</span> | <span class="text-green">Node.js</span> | <span class="text-green">Go</span>');
                this.addLine('  DevOps:   <span class="text-cyan">Docker</span> | <span class="text-cyan">Kubernetes</span> | <span class="text-cyan">Terraform</span>');
                this.addLine('  CI/CD:    <span class="text-purple">GitHub Actions</span> | <span class="text-purple">Jenkins</span> | <span class="text-purple">ArgoCD</span>');
                this.addLine('  Cloud:    <span style="color:#ffcc00">AWS</span> | <span style="color:#ffcc00">GCP</span> | <span style="color:#ffcc00">Azure</span>');
                break;
            case 'contact':
            case 'send':
                this.addLine('<span class="text-cyan">Starting contact form...</span>');
                this.addLine('<span class="text-muted">Enter your name:</span>');
                this.state = 'name';
                break;
            case 'social':
                this.addLine('<span class="text-cyan">──── Social Links ────</span>');
                this.addLine('  GitHub:    <a href="https://github.com" target="_blank" style="color:#00f0ff">github.com/alexkoderov</a>');
                this.addLine('  LinkedIn:  <a href="https://linkedin.com" target="_blank" style="color:#00f0ff">linkedin.com/in/alexkoderov</a>');
                this.addLine('  Telegram:  <a href="https://t.me" target="_blank" style="color:#00f0ff">@alexkoderov</a>');
                this.addLine('  Email:     <a href="mailto:alex@koderov.dev" style="color:#00f0ff">alex@koderov.dev</a>');
                break;
            case 'clear':
                this.output.innerHTML = '';
                this.addLine('<span class="text-green">Terminal cleared.</span>');
                break;
            case 'neofetch':
                this.showNeofetch();
                break;
            case 'sudo':
                this.addLine('<span style="color:#ff2d75">⚠ Nice try! You don\'t have sudo access here 😏</span>');
                break;
            case 'ls':
                this.addLine('<span class="text-cyan">projects/</span>  <span class="text-cyan">skills/</span>  <span class="text-green">resume.pdf</span>  <span class="text-green">README.md</span>');
                break;
            case 'whoami':
                this.addLine('guest (you\'re visiting Alex Koderov\'s portfolio)');
                break;
            case 'date':
                this.addLine(new Date().toLocaleString());
                break;
            case 'exit':
                this.addLine('<span class="text-muted">You can\'t escape. Stay a while... ☕</span>');
                break;
            default:
                this.addLine(`<span style="color:#ff2d75">Command not found: ${this.escapeHtml(cmd)}</span>`);
                this.addLine('<span class="text-muted">Type "help" for available commands.</span>');
        }

        this.scrollToBottom();
    }

    handleFormInput(value) {
        switch (this.state) {
            case 'name':
                this.data.name = value;
                this.addLine(`<span class="text-green">✓</span> Name: ${this.escapeHtml(value)}`);
                this.addLine('<span class="text-muted">Enter your email:</span>');
                this.state = 'email';
                break;
            case 'email':
                if (!this.isValidEmail(value)) {
                    this.addLine('<span style="color:#ff2d75">Invalid email. Please enter a valid email:</span>');
                    return;
                }
                this.data.email = value;
                this.addLine(`<span class="text-green">✓</span> Email: ${this.escapeHtml(value)}`);
                this.addLine('<span class="text-muted">Enter your message:</span>');
                this.state = 'message';
                break;
            case 'message':
                this.data.message = value;
                this.addLine(`<span class="text-green">✓</span> Message: ${this.escapeHtml(value)}`);
                this.addLine('');
                this.addLine('<span class="text-cyan">╔══════════════════════════════════════╗</span>');
                this.addLine(`<span class="text-cyan">║</span> Name:    ${this.escapeHtml(this.data.name)}`);
                this.addLine(`<span class="text-cyan">║</span> Email:   ${this.escapeHtml(this.data.email)}`);
                this.addLine(`<span class="text-cyan">║</span> Message: ${this.escapeHtml(this.data.message)}`);
                this.addLine('<span class="text-cyan">╚══════════════════════════════════════╝</span>');
                this.addLine('<span class="text-muted">Send this message? (yes/no)</span>');
                this.state = 'confirm';
                break;
            case 'confirm':
                if (value.toLowerCase() === 'yes' || value.toLowerCase() === 'y') {
                    this.addLine('<span class="text-green">✓ Message sent successfully!</span>');
                    this.addLine('<span class="text-green">Thank you for reaching out. I\'ll get back to you soon!</span>');
                    // In real implementation, send via API
                    this.createMailtoLink();
                } else {
                    this.addLine('<span style="color:#ffcc00">Message cancelled.</span>');
                }
                this.state = 'idle';
                this.data = { name: '', email: '', message: '' };
                break;
        }
        this.scrollToBottom();
    }

    showHelp() {
        this.addLine('<span class="text-cyan">╔══════════════════════════════════════╗</span>');
        this.addLine('<span class="text-cyan">║</span>       <span class="text-green">AVAILABLE COMMANDS</span>          <span class="text-cyan">║</span>');
        this.addLine('<span class="text-cyan">╠══════════════════════════════════════╣</span>');
        this.addLine('<span class="text-cyan">║</span>  <span style="color:#ffcc00">help</span>     — Show this menu');
        this.addLine('<span class="text-cyan">║</span>  <span style="color:#ffcc00">about</span>    — About me');
        this.addLine('<span class="text-cyan">║</span>  <span style="color:#ffcc00">skills</span>   — My tech stack');
        this.addLine('<span class="text-cyan">║</span>  <span style="color:#ffcc00">contact</span>  — Send me a message');
        this.addLine('<span class="text-cyan">║</span>  <span style="color:#ffcc00">social</span>   — Social media links');
        this.addLine('<span class="text-cyan">║</span>  <span style="color:#ffcc00">neofetch</span> — System info');
        this.addLine('<span class="text-cyan">║</span>  <span style="color:#ffcc00">clear</span>    — Clear terminal');
        this.addLine('<span class="text-cyan">║</span>  <span style="color:#ffcc00">whoami</span>   — Who are you?');
        this.addLine('<span class="text-cyan">╚══════════════════════════════════════╝</span>');
    }

    showNeofetch() {
        this.addLine('<span class="text-cyan">       ▄▄▄▄▄▄▄</span>     <span class="text-green">guest</span>@<span class="text-green">portfolio</span>');
        this.addLine('<span class="text-cyan">      ███████████</span>   ─────────────────');
        this.addLine('<span class="text-cyan">    ▄█████████████▄</span> <span style="color:#ffcc00">OS:</span> Linux x86_64');
        this.addLine('<span class="text-cyan">   ████████████████</span> <span style="color:#ffcc00">Host:</span> Docker Container');
        this.addLine('<span class="text-cyan">   ████████████████</span> <span style="color:#ffcc00">Kernel:</span> 6.1.0-k8s');
        this.addLine('<span class="text-cyan">    ▀█████████████▀</span> <span style="color:#ffcc00">Shell:</span> bash 5.2');
        this.addLine('<span class="text-cyan">      ███████████</span>   <span style="color:#ffcc00">Packages:</span> 200+ (pip, npm)');
        this.addLine('<span class="text-cyan">       ▀▀▀▀▀▀▀</span>     <span style="color:#ffcc00">Uptime:</span> 99.9%');
        this.addLine('                    <span style="color:#ffcc00">Memory:</span> 128GB / 256GB');
    }

    addLine(html) {
        const line = document.createElement('div');
        line.className = 'terminal-line';
        line.innerHTML = html;
        this.output.appendChild(line);
    }

    scrollToBottom() {
        this.output.scrollTop = this.output.scrollHeight;
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    createMailtoLink() {
        const subject = encodeURIComponent(`Portfolio Contact from ${this.data.name}`);
        const body = encodeURIComponent(`Name: ${this.data.name}\nEmail: ${this.data.email}\n\nMessage:\n${this.data.message}`);
        const mailtoLink = `mailto:alex@koderov.dev?subject=${subject}&body=${body}`;
        window.open(mailtoLink, '_blank');
    }
}

// Initialize
const terminal = new Terminal();
