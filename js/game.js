/* ============================================
   MiMo Cosmos — Game Engine
   AI-Powered Space Adventure
   ============================================ */

// ============================================
// Stars Background
// ============================================
(function initStars() {
    const container = document.getElementById('starsBg');
    for (let i = 0; i < 200; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        const size = Math.random() * 2.5 + 0.5;
        star.style.cssText = `
            width: ${size}px; height: ${size}px;
            left: ${Math.random() * 100}%; top: ${Math.random() * 100}%;
            --dur: ${2 + Math.random() * 4}s;
            --min-op: ${0.1 + Math.random() * 0.3};
            --max-op: ${0.5 + Math.random() * 0.5};
            animation-delay: ${Math.random() * 5}s;
        `;
        container.appendChild(star);
    }
})();

// ============================================
// Screen Management
// ============================================
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id)?.classList.add('active');
}

// ============================================
// Sound System (Web Audio API)
// ============================================
const Sound = {
    ctx: null,
    enabled: true,

    init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            this.enabled = false;
        }
    },

    play(type) {
        if (!this.enabled || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);

            const now = this.ctx.currentTime;
            switch (type) {
                case 'shoot':
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(800, now);
                    osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                    osc.start(now); osc.stop(now + 0.1);
                    break;
                case 'explosion':
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(200, now);
                    osc.frequency.exponentialRampToValueAtTime(40, now + 0.3);
                    gain.gain.setValueAtTime(0.12, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                    osc.start(now); osc.stop(now + 0.3);
                    break;
                case 'token':
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(600, now);
                    osc.frequency.setValueAtTime(900, now + 0.05);
                    osc.frequency.setValueAtTime(1200, now + 0.1);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
                    osc.start(now); osc.stop(now + 0.15);
                    break;
                case 'powerup':
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(400, now);
                    osc.frequency.exponentialRampToValueAtTime(1600, now + 0.3);
                    gain.gain.setValueAtTime(0.1, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                    osc.start(now); osc.stop(now + 0.3);
                    break;
                case 'hit':
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(150, now);
                    osc.frequency.exponentialRampToValueAtTime(60, now + 0.15);
                    gain.gain.setValueAtTime(0.1, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
                    osc.start(now); osc.stop(now + 0.15);
                    break;
                case 'wave':
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(300, now);
                    osc.frequency.setValueAtTime(500, now + 0.1);
                    osc.frequency.setValueAtTime(700, now + 0.2);
                    osc.frequency.setValueAtTime(500, now + 0.3);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                    osc.start(now); osc.stop(now + 0.4);
                    break;
            }
        } catch (e) {}
    }
};

// ============================================
// AI Companion
// ============================================
const AICompanion = {
    messages: {
        start: [
            "All systems online, Commander! Let's collect those tokens! 🚀",
            "Neural link established. MiMo AI at your service!",
            "Sensors detecting token clusters ahead. Let's go!"
        ],
        wave: [
            "New wave incoming! Stay sharp, Commander!",
            "Hostile signatures detected. Engaging combat protocols!",
            "More enemies approaching. I've got your back!"
        ],
        token: [
            "Nice catch! Every token counts toward 100T!",
            "Token secured! Keep collecting, Commander!",
            "Great grab! Your token count is growing!"
        ],
        powerup: [
            "Power-up activated! MiMo model enhancement online!",
            "System upgrade detected! Utilizing MiMo capabilities!",
            "Enhanced mode engaged! Let's do this!"
        ],
        lowHealth: [
            "Warning! Hull integrity critical! Be careful!",
            "Shields are down! Evasive maneuvers recommended!",
            "Damage detected! Try to grab a shield power-up!"
        ],
        kill: [
            "Target eliminated! Excellent shot!",
            "Hostile neutralized! Clean hit!",
            "Enemy destroyed! Keep it up!"
        ],
        boss: [
            "Boss detected! This one's a big one!",
            "Mega threat incoming! Focus your fire!",
            "Boss-class enemy! Use your power-ups wisely!"
        ],
        gameOver: [
            "Mission complete. Your performance was outstanding, Commander!",
            "Great run! Your neural sync rate was impressive!",
            "Well played! The cosmos will remember your bravery!",
            "An excellent effort! Ready for another mission?"
        ]
    },

    say(category) {
        const msgs = this.messages[category];
        if (!msgs) return;
        const text = msgs[Math.floor(Math.random() * msgs.length)];
        const bubble = document.getElementById('aiBubble');
        const textEl = document.getElementById('aiText');
        if (textEl) {
            textEl.textContent = text;
            bubble.style.animation = 'none';
            bubble.offsetHeight;
            bubble.style.animation = 'bubbleIn 0.3s ease';
        }
    },

    gameOverMessage(score, tokens, waves) {
        const msgs = this.messages.gameOver;
        const base = msgs[Math.floor(Math.random() * msgs.length)];
        let bonus = '';
        if (score > 10000) bonus = ' You are a true MiMo champion!';
        else if (waves > 10) bonus = ' Surviving that many waves is remarkable!';
        else if (tokens > 50) bonus = ' Impressive token collection!';
        return base + bonus;
    }
};

// ============================================
// Leaderboard
// ============================================
const Leaderboard = {
    key: 'mimo-cosmos-leaderboard',

    get() {
        try {
            return JSON.parse(localStorage.getItem(this.key)) || this.defaultEntries();
        } catch {
            return this.defaultEntries();
        }
    },

    defaultEntries() {
        return [
            { name: 'MIMO_PRO', score: 15000, wave: 12, tokens: 85 },
            { name: 'NEURAL_X', score: 10500, wave: 9, tokens: 62 },
            { name: 'COSMOS_1', score: 7200, wave: 7, tokens: 45 },
            { name: 'AI_PILOT', score: 4800, wave: 5, tokens: 30 },
            { name: 'STAR_CMD', score: 2400, wave: 3, tokens: 18 }
        ];
    },

    add(entry) {
        const entries = this.get();
        entries.push(entry);
        entries.sort((a, b) => b.score - a.score);
        const top10 = entries.slice(0, 10);
        localStorage.setItem(this.key, JSON.stringify(top10));
        return top10;
    },

    render() {
        const table = document.getElementById('leaderboardTable');
        const entries = this.get();
        const rows = table.querySelectorAll('.lb-row');
        rows.forEach(r => r.remove());

        entries.forEach((entry, i) => {
            const row = document.createElement('div');
            row.className = 'lb-row';
            const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
            row.innerHTML = `
                <span class="lb-rank ${rankClass}">#${i + 1}</span>
                <span>${entry.name}</span>
                <span style="color: var(--neon-blue); font-family: var(--font-display); font-weight: 600;">${entry.score.toLocaleString()}</span>
                <span>${entry.wave}</span>
            `;
            table.appendChild(row);
        });
    }
};

// ============================================
// Main Game Object
// ============================================
const Game = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    running: false,
    paused: false,
    animFrame: null,
    lastTime: 0,

    // State
    score: 0,
    tokens: 0,
    lives: 3,
    wave: 1,
    enemiesDefeated: 0,
    power: 0,
    maxPower: 100,

    // Entities
    player: null,
    bullets: [],
    enemies: [],
    enemyBullets: [],
    tokenItems: [],
    powerups: [],
    particles: [],
    stars: [],
    shakeTimer: 0,

    // Timers
    spawnTimer: 0,
    spawnInterval: 2000,
    tokenTimer: 0,
    tokenInterval: 3000,
    powerupTimer: 0,
    powerupInterval: 15000,
    waveTimer: 0,
    waveEnemyCount: 0,
    waveMaxEnemies: 5,

    // Input
    keys: {},
    touch: { active: false, x: 0, y: 0 },

    // Player Power-up state
    activeEffects: { tripleShot: 0, speed: 0, shield: 0 },

    start() {
        Sound.init();
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        this.reset();
        showScreen('gameScreen');
        this.running = true;
        this.paused = false;
        this.lastTime = performance.now();
        this.initInput();
        this.announceWave();
        AICompanion.say('start');
        this.loop(performance.now());
    },

    reset() {
        this.score = 0;
        this.tokens = 0;
        this.lives = 3;
        this.wave = 1;
        this.enemiesDefeated = 0;
        this.power = 0;
        this.bullets = [];
        this.enemies = [];
        this.enemyBullets = [];
        this.tokenItems = [];
        this.powerups = [];
        this.particles = [];
        this.shakeTimer = 0;
        this.spawnTimer = 0;
        this.tokenTimer = 0;
        this.powerupTimer = 0;
        this.waveTimer = 0;
        this.waveEnemyCount = 0;
        this.waveMaxEnemies = 5;
        this.spawnInterval = 2000;
        this.activeEffects = { tripleShot: 0, speed: 0, shield: 0 };

        this.player = {
            x: this.width / 2,
            y: this.height - 80,
            w: 32,
            h: 32,
            speed: 5,
            shootCooldown: 0,
            shootRate: 200,
            invincible: 0,
            color: '#00d4ff'
        };

        this.initStarfield();
        this.updateHUD();
    },

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    },

    initStarfield() {
        this.stars = [];
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() * 1.5 + 0.3,
                speed: Math.random() * 1.5 + 0.3,
                brightness: Math.random()
            });
        }
    },

    // ============================================
    // Input Handling
    // ============================================
    initInput() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (e.key === 'Escape' && this.running) this.togglePause();
            if (e.key === 'p' || e.key === 'P') this.togglePause();
        });
        window.addEventListener('keyup', (e) => { this.keys[e.key] = false; });
        window.addEventListener('resize', () => this.resize());

        // Mobile joystick
        const joystick = document.getElementById('joystickArea');
        const knob = document.getElementById('joystickKnob');
        const fireBtn = document.getElementById('fireBtn');

        if (joystick) {
            let joyCenter = { x: 0, y: 0 };

            const handleJoyStart = (e) => {
                e.preventDefault();
                const touch = e.touches ? e.touches[0] : e;
                const rect = joystick.getBoundingClientRect();
                joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
                this.touch.active = true;
            };

            const handleJoyMove = (e) => {
                if (!this.touch.active) return;
                e.preventDefault();
                const touch = e.touches ? e.touches[0] : e;
                const dx = touch.clientX - joyCenter.x;
                const dy = touch.clientY - joyCenter.y;
                const dist = Math.min(Math.sqrt(dx * dx + dy * dy), 40);
                const angle = Math.atan2(dy, dx);
                const nx = Math.cos(angle) * dist;
                const ny = Math.sin(angle) * dist;
                knob.style.transform = `translate(${nx}px, ${ny}px)`;
                this.touch.x = nx / 40;
                this.touch.y = ny / 40;
            };

            const handleJoyEnd = () => {
                this.touch.active = false;
                this.touch.x = 0;
                this.touch.y = 0;
                knob.style.transform = 'translate(0, 0)';
            };

            joystick.addEventListener('touchstart', handleJoyStart, { passive: false });
            joystick.addEventListener('touchmove', handleJoyMove, { passive: false });
            joystick.addEventListener('touchend', handleJoyEnd);
        }

        if (fireBtn) {
            fireBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.keys[' '] = true;
            }, { passive: false });
            fireBtn.addEventListener('touchend', () => { this.keys[' '] = false; });
        }
    },

    togglePause() {
        if (!this.running) return;
        this.paused = !this.paused;
        document.getElementById('pauseOverlay')?.classList.toggle('hidden', !this.paused);
        if (!this.paused) {
            this.lastTime = performance.now();
            this.loop(performance.now());
        }
    },

    resume() {
        this.paused = false;
        document.getElementById('pauseOverlay')?.classList.add('hidden');
        this.lastTime = performance.now();
        this.loop(performance.now());
    },

    quit() {
        this.running = false;
        this.paused = false;
        cancelAnimationFrame(this.animFrame);
        document.getElementById('pauseOverlay')?.classList.add('hidden');
        showScreen('menuScreen');
    },

    restart() {
        this.start();
    },

    saveAndQuit() {
        const name = document.getElementById('playerName')?.value.trim() || 'PILOT';
        Leaderboard.add({
            name: name.toUpperCase(),
            score: this.score,
            wave: this.wave,
            tokens: this.tokens
        });
        Leaderboard.render();
        showScreen('menuScreen');
    },

    // ============================================
    // Game Loop
    // ============================================
    loop(timestamp) {
        if (!this.running || this.paused) return;

        const dt = Math.min(timestamp - this.lastTime, 50);
        this.lastTime = timestamp;

        this.update(dt);
        this.render();

        this.animFrame = requestAnimationFrame((t) => this.loop(t));
    },

    // ============================================
    // Update
    // ============================================
    update(dt) {
        const p = this.player;
        const spd = p.speed * (this.activeEffects.speed > 0 ? 1.8 : 1);

        // Player movement
        let dx = 0, dy = 0;
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) dx = -1;
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) dx = 1;
        if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) dy = -1;
        if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) dy = 1;

        if (this.touch.active) {
            dx = this.touch.x;
            dy = this.touch.y;
        }

        if (dx !== 0 || dy !== 0) {
            const len = Math.sqrt(dx * dx + dy * dy);
            p.x += (dx / len) * spd * (dt / 16);
            p.y += (dy / len) * spd * (dt / 16);
        }

        // Clamp player position
        p.x = Math.max(p.w, Math.min(this.width - p.w, p.x));
        p.y = Math.max(p.h + 60, Math.min(this.height - p.h - 10, p.y));

        // Shooting
        p.shootCooldown = Math.max(0, p.shootCooldown - dt);
        if ((this.keys[' '] || this.keys['ArrowUp']) && p.shootCooldown <= 0) {
            this.shoot();
            p.shootCooldown = p.shootRate;
        }

        // Update active effects
        for (const key in this.activeEffects) {
            if (this.activeEffects[key] > 0) {
                this.activeEffects[key] = Math.max(0, this.activeEffects[key] - dt);
            }
        }

        // Update invincibility
        if (p.invincible > 0) p.invincible -= dt;

        // Update shake
        if (this.shakeTimer > 0) this.shakeTimer -= dt;

        // Spawn timers
        this.spawnTimer += dt;
        if (this.spawnTimer >= this.spawnInterval && this.waveEnemyCount < this.waveMaxEnemies) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }

        this.tokenTimer += dt;
        if (this.tokenTimer >= this.tokenInterval) {
            this.spawnToken();
            this.tokenTimer = 0;
        }

        this.powerupTimer += dt;
        if (this.powerupTimer >= this.powerupInterval) {
            this.spawnPowerup();
            this.powerupTimer = 0;
        }

        // Wave progression
        if (this.enemies.length === 0 && this.waveEnemyCount >= this.waveMaxEnemies) {
            this.nextWave();
        }

        // Update bullets
        this.bullets = this.bullets.filter(b => {
            b.x += b.vx * (dt / 16);
            b.y += b.vy * (dt / 16);
            return b.y > -10 && b.y < this.height + 10 && b.x > -10 && b.x < this.width + 10;
        });

        // Update enemy bullets
        this.enemyBullets = this.enemyBullets.filter(b => {
            b.x += b.vx * (dt / 16);
            b.y += b.vy * (dt / 16);
            return b.y > -10 && b.y < this.height + 10;
        });

        // Update enemies
        this.enemies.forEach(e => {
            e.y += e.vy * (dt / 16);
            e.x += Math.sin(e.y * 0.02 + e.wobble) * e.wobbleAmp * (dt / 16);
            e.shootTimer += dt;
            if (e.shootTimer >= e.shootRate) {
                this.enemyShoot(e);
                e.shootTimer = 0;
            }
        });
        this.enemies = this.enemies.filter(e => e.y < this.height + 50);

        // Update tokens
        this.tokenItems.forEach(t => {
            t.y += t.vy * (dt / 16);
            t.rotation += 2 * (dt / 16);
            t.pulse += 0.05 * (dt / 16);
        });
        this.tokenItems = this.tokenItems.filter(t => t.y < this.height + 30);

        // Update powerups
        this.powerups.forEach(pu => {
            pu.y += pu.vy * (dt / 16);
            pu.pulse += 0.04 * (dt / 16);
        });
        this.powerups = this.powerups.filter(pu => pu.y < this.height + 30);

        // Update particles
        this.particles.forEach(pt => {
            pt.x += pt.vx * (dt / 16);
            pt.y += pt.vy * (dt / 16);
            pt.life -= dt;
            pt.alpha = Math.max(0, pt.life / pt.maxLife);
            pt.size *= 0.98;
        });
        this.particles = this.particles.filter(pt => pt.life > 0);

        // Update starfield
        this.stars.forEach(s => {
            s.y += s.speed * (dt / 16);
            if (s.y > this.height) {
                s.y = -5;
                s.x = Math.random() * this.width;
            }
        });

        // Collisions
        this.checkCollisions();

        // Power charge
        this.power = Math.min(this.maxPower, this.power + 0.02 * (dt / 16));

        // Update HUD
        this.updateHUD();
    },

    // ============================================
    // Spawning
    // ============================================
    shoot() {
        const p = this.player;
        Sound.play('shoot');

        if (this.activeEffects.tripleShot > 0) {
            this.bullets.push(
                { x: p.x, y: p.y - p.h, vx: 0, vy: -8, size: 4, color: '#b44aff', damage: 2 },
                { x: p.x - 10, y: p.y - p.h + 5, vx: -1.5, vy: -7.5, size: 3, color: '#b44aff', damage: 1 },
                { x: p.x + 10, y: p.y - p.h + 5, vx: 1.5, vy: -7.5, size: 3, color: '#b44aff', damage: 1 }
            );
        } else {
            this.bullets.push({
                x: p.x, y: p.y - p.h,
                vx: 0, vy: -8,
                size: 3, color: '#00d4ff', damage: 1
            });
        }

        // Muzzle flash particles
        for (let i = 0; i < 3; i++) {
            this.particles.push({
                x: p.x, y: p.y - p.h,
                vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 5 - 2,
                size: Math.random() * 3 + 1, color: '#00d4ff',
                life: 200, maxLife: 200, alpha: 1
            });
        }
    },

    spawnEnemy() {
        const types = ['basic', 'fast', 'tank'];
        const isBoss = this.wave % 5 === 0 && this.waveEnemyCount === 0;
        let type = isBoss ? 'boss' : types[Math.floor(Math.random() * Math.min(types.length, 1 + Math.floor(this.wave / 3)))];

        const configs = {
            basic: { w: 24, h: 24, hp: 1, vy: 1.5, color: '#ff2d95', score: 100, shootRate: 3000, wobbleAmp: 0.8, emoji: '👾' },
            fast:  { w: 20, h: 20, hp: 1, vy: 2.5, color: '#ff6b35', score: 150, shootRate: 2500, wobbleAmp: 1.2, emoji: '🛸' },
            tank:  { w: 30, h: 30, hp: 3, vy: 1,   color: '#b44aff', score: 250, shootRate: 2000, wobbleAmp: 0.5, emoji: '🤖' },
            boss:  { w: 50, h: 50, hp: 10 + this.wave * 2, vy: 0.5, color: '#ffe53b', score: 1000, shootRate: 800, wobbleAmp: 0.3, emoji: '👹' }
        };

        const cfg = configs[type];
        this.enemies.push({
            x: Math.random() * (this.width - 100) + 50,
            y: -50,
            ...cfg,
            maxHp: cfg.hp,
            wobble: Math.random() * Math.PI * 2,
            shootTimer: Math.random() * cfg.shootRate,
            type
        });

        this.waveEnemyCount++;

        if (isBoss) {
            AICompanion.say('boss');
        }
    },

    enemyShoot(enemy) {
        const angle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);
        const speed = enemy.type === 'boss' ? 4 : 3;
        this.enemyBullets.push({
            x: enemy.x, y: enemy.y + enemy.h,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: enemy.type === 'boss' ? 5 : 3,
            color: enemy.color
        });
    },

    spawnToken() {
        const isGold = Math.random() < 0.15;
        this.tokenItems.push({
            x: Math.random() * (this.width - 60) + 30,
            y: -20,
            vy: 1.5 + Math.random(),
            size: isGold ? 16 : 12,
            value: isGold ? 5 : 1,
            color: isGold ? '#ffe53b' : '#00d4ff',
            rotation: 0,
            pulse: 0,
            gold: isGold
        });
    },

    spawnPowerup() {
        const types = [
            { type: 'pro', color: '#b44aff', emoji: '⚡', label: 'PRO' },
            { type: 'flash', color: '#ffe53b', emoji: '💨', label: 'FLASH' },
            { type: 'shield', color: '#00d4ff', emoji: '🛡️', label: 'SHIELD' },
            { type: 'tts', color: '#00ff88', emoji: '💥', label: 'TTS' }
        ];
        const pu = types[Math.floor(Math.random() * types.length)];
        this.powerups.push({
            x: Math.random() * (this.width - 60) + 30,
            y: -20,
            vy: 1.2,
            size: 18,
            pulse: 0,
            ...pu
        });
    },

    nextWave() {
        this.wave++;
        this.waveEnemyCount = 0;
        this.waveMaxEnemies = 5 + this.wave * 2;
        this.spawnInterval = Math.max(400, 2000 - this.wave * 100);
        this.announceWave();
        Sound.play('wave');
        AICompanion.say('wave');
    },

    announceWave() {
        const el = document.getElementById('waveAnnounce');
        const text = document.getElementById('waveAnnounceText');
        const desc = document.getElementById('waveAnnounceDesc');
        if (!el) return;

        const descs = [
            'Incoming hostiles detected!',
            'Enemy reinforcements approaching!',
            'Brace yourself, Commander!',
            'Neural threat level increasing!',
            'Hostiles on approach vector!'
        ];

        text.textContent = `WAVE ${this.wave}`;
        desc.textContent = this.wave % 5 === 0 ? '⚠️ BOSS WAVE ⚠️' : descs[Math.floor(Math.random() * descs.length)];
        el.classList.remove('hidden');

        setTimeout(() => el.classList.add('hidden'), 2000);
    },

    // ============================================
    // Collisions
    // ============================================
    checkCollisions() {
        const p = this.player;

        // Bullets vs Enemies
        this.bullets.forEach(b => {
            this.enemies.forEach(e => {
                if (b.dead || e.dead) return;
                if (this.collides(b.x, b.y, b.size, e.x, e.y, e.w)) {
                    b.dead = true;
                    e.hp -= b.damage;
                    this.spawnHitParticles(b.x, b.y, e.color);

                    if (e.hp <= 0) {
                        e.dead = true;
                        this.score += e.score;
                        this.enemiesDefeated++;
                        this.spawnExplosion(e.x, e.y, e.color, e.type === 'boss' ? 40 : 15);
                        Sound.play('explosion');
                        if (Math.random() < 0.3) AICompanion.say('kill');
                    } else {
                        Sound.play('hit');
                    }
                }
            });
        });

        this.bullets = this.bullets.filter(b => !b.dead);
        this.enemies = this.enemies.filter(e => !e.dead);

        // Enemy bullets vs Player
        if (p.invincible <= 0 && this.activeEffects.shield <= 0) {
            this.enemyBullets.forEach(b => {
                if (b.dead) return;
                if (this.collides(b.x, b.y, b.size, p.x, p.y, p.w)) {
                    b.dead = true;
                    this.playerHit();
                }
            });
            this.enemyBullets = this.enemyBullets.filter(b => !b.dead);
        }

        // Enemies vs Player
        if (p.invincible <= 0 && this.activeEffects.shield <= 0) {
            this.enemies.forEach(e => {
                if (this.collides(e.x, e.y, e.w, p.x, p.y, p.w)) {
                    e.dead = true;
                    this.spawnExplosion(e.x, e.y, e.color, 10);
                    this.playerHit();
                }
            });
            this.enemies = this.enemies.filter(e => !e.dead);
        }

        // Tokens vs Player
        this.tokenItems.forEach(t => {
            if (t.dead) return;
            if (this.collides(t.x, t.y, t.size, p.x, p.y, p.w + 10)) {
                t.dead = true;
                this.tokens += t.value;
                this.score += t.value * 50;
                Sound.play('token');
                this.spawnHitParticles(t.x, t.y, t.color);
                if (this.tokens % 10 === 0) AICompanion.say('token');
            }
        });
        this.tokenItems = this.tokenItems.filter(t => !t.dead);

        // Powerups vs Player
        this.powerups.forEach(pu => {
            if (pu.dead) return;
            if (this.collides(pu.x, pu.y, pu.size, p.x, p.y, p.w + 10)) {
                pu.dead = true;
                this.activatePowerup(pu.type);
                Sound.play('powerup');
                AICompanion.say('powerup');
                this.spawnExplosion(pu.x, pu.y, pu.color, 12);
            }
        });
        this.powerups = this.powerups.filter(pu => !pu.dead);
    },

    collides(x1, y1, s1, x2, y2, s2) {
        const dx = x1 - x2;
        const dy = y1 - y2;
        return Math.sqrt(dx * dx + dy * dy) < (s1 + s2);
    },

    playerHit() {
        this.lives--;
        this.shakeTimer = 200;
        this.player.invincible = 2000;
        this.spawnExplosion(this.player.x, this.player.y, '#ff2d95', 20);
        Sound.play('hit');

        if (this.lives <= 0) {
            this.gameOver();
        } else if (this.lives === 1) {
            AICompanion.say('lowHealth');
        }
    },

    activatePowerup(type) {
        switch (type) {
            case 'pro':
                this.activeEffects.tripleShot = 8000;
                break;
            case 'flash':
                this.activeEffects.speed = 8000;
                break;
            case 'shield':
                this.activeEffects.shield = 6000;
                break;
            case 'tts':
                this.enemies.forEach(e => {
                    this.spawnExplosion(e.x, e.y, '#00ff88', 10);
                    this.score += e.score;
                    this.enemiesDefeated++;
                });
                this.enemies = [];
                this.enemyBullets = [];
                Sound.play('explosion');
                this.shakeTimer = 300;
                break;
        }
    },

    gameOver() {
        this.running = false;
        cancelAnimationFrame(this.animFrame);

        document.getElementById('goScore').textContent = this.score.toLocaleString();
        document.getElementById('goTokens').textContent = this.tokens;
        document.getElementById('goWaves').textContent = this.wave;
        document.getElementById('goEnemies').textContent = this.enemiesDefeated;
        document.getElementById('goAiMessage').textContent =
            AICompanion.gameOverMessage(this.score, this.tokens, this.wave);

        setTimeout(() => showScreen('gameoverScreen'), 500);
    },

    // ============================================
    // Particles
    // ============================================
    spawnExplosion(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
            const speed = 2 + Math.random() * 4;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: Math.random() * 5 + 2,
                color,
                life: 500 + Math.random() * 300,
                maxLife: 800,
                alpha: 1
            });
        }
    },

    spawnHitParticles(x, y, color) {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                size: Math.random() * 3 + 1,
                color,
                life: 300, maxLife: 300, alpha: 1
            });
        }
    },

    // ============================================
    // Rendering
    // ============================================
    render() {
        const ctx = this.ctx;
        const W = this.width;
        const H = this.height;

        // Screen shake
        ctx.save();
        if (this.shakeTimer > 0) {
            const intensity = (this.shakeTimer / 200) * 5;
            ctx.translate(
                (Math.random() - 0.5) * intensity,
                (Math.random() - 0.5) * intensity
            );
        }

        // Clear
        ctx.fillStyle = '#05050f';
        ctx.fillRect(0, 0, W, H);

        // Starfield
        this.stars.forEach(s => {
            ctx.fillStyle = `rgba(200, 210, 255, ${0.3 + s.brightness * 0.5})`;
            ctx.fillRect(s.x, s.y, s.size, s.size);
        });

        // Tokens
        this.tokenItems.forEach(t => {
            ctx.save();
            ctx.translate(t.x, t.y);
            const scale = 1 + Math.sin(t.pulse) * 0.15;
            ctx.scale(scale, scale);

            // Glow
            const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, t.size + 8);
            glow.addColorStop(0, t.gold ? 'rgba(255, 229, 59, 0.4)' : 'rgba(0, 212, 255, 0.3)');
            glow.addColorStop(1, 'transparent');
            ctx.fillStyle = glow;
            ctx.fillRect(-t.size - 8, -t.size - 8, (t.size + 8) * 2, (t.size + 8) * 2);

            // Token body
            ctx.beginPath();
            ctx.arc(0, 0, t.size, 0, Math.PI * 2);
            ctx.fillStyle = t.color;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.4)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // "M" label
            ctx.fillStyle = t.gold ? '#332900' : '#003344';
            ctx.font = `bold ${t.size}px ${getComputedStyle(document.documentElement).getPropertyValue('--font-display')}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('M', 0, 1);

            ctx.restore();
        });

        // Powerups
        this.powerups.forEach(pu => {
            ctx.save();
            ctx.translate(pu.x, pu.y);
            const scale = 1 + Math.sin(pu.pulse) * 0.2;
            ctx.scale(scale, scale);

            const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, pu.size + 12);
            glow.addColorStop(0, pu.color + '66');
            glow.addColorStop(1, 'transparent');
            ctx.fillStyle = glow;
            ctx.fillRect(-pu.size - 12, -pu.size - 12, (pu.size + 12) * 2, (pu.size + 12) * 2);

            ctx.beginPath();
            ctx.arc(0, 0, pu.size, 0, Math.PI * 2);
            ctx.fillStyle = pu.color + '33';
            ctx.fill();
            ctx.strokeStyle = pu.color;
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.font = `${pu.size * 1.2}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(pu.emoji, 0, 1);

            ctx.restore();
        });

        // Enemy bullets
        this.enemyBullets.forEach(b => {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
            ctx.fillStyle = b.color;
            ctx.fill();
            ctx.shadowColor = b.color;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // Enemies
        this.enemies.forEach(e => {
            ctx.save();
            ctx.translate(e.x, e.y);

            // Health bar for tanks and bosses
            if (e.maxHp > 1) {
                const barW = e.w * 2;
                const barH = 4;
                ctx.fillStyle = 'rgba(255,255,255,0.15)';
                ctx.fillRect(-barW / 2, -e.h - 12, barW, barH);
                ctx.fillStyle = e.hp / e.maxHp > 0.3 ? '#00ff88' : '#ff2d95';
                ctx.fillRect(-barW / 2, -e.h - 12, barW * (e.hp / e.maxHp), barH);
            }

            // Enemy body
            ctx.font = `${e.w * 1.5}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(e.emoji, 0, 0);

            ctx.restore();
        });

        // Player bullets
        this.bullets.forEach(b => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
            ctx.fillStyle = b.color;
            ctx.shadowColor = b.color;
            ctx.shadowBlur = 12;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Trail
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            ctx.lineTo(b.x - b.vx * 2, b.y - b.vy * 2);
            ctx.strokeStyle = b.color + '66';
            ctx.lineWidth = b.size * 0.8;
            ctx.stroke();
            ctx.restore();
        });

        // Player
        this.renderPlayer(ctx);

        // Particles
        this.particles.forEach(pt => {
            ctx.globalAlpha = pt.alpha;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, Math.max(0.5, pt.size), 0, Math.PI * 2);
            ctx.fillStyle = pt.color;
            ctx.fill();
            ctx.globalAlpha = 1;
        });

        // Shield effect
        if (this.activeEffects.shield > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.player.x, this.player.y, this.player.w + 15, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.3 + Math.sin(Date.now() * 0.005) * 0.2})`;
            ctx.lineWidth = 2;
            ctx.shadowColor = '#00d4ff';
            ctx.shadowBlur = 15;
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.restore();
        }

        ctx.restore();
    },

    renderPlayer(ctx) {
        const p = this.player;

        // Blink when invincible
        if (p.invincible > 0 && Math.floor(Date.now() / 100) % 2 === 0) return;

        ctx.save();
        ctx.translate(p.x, p.y);

        // Engine glow
        const engineGlow = ctx.createRadialGradient(0, p.h + 5, 2, 0, p.h + 5, 20);
        engineGlow.addColorStop(0, 'rgba(0, 212, 255, 0.6)');
        engineGlow.addColorStop(0.5, 'rgba(180, 74, 255, 0.2)');
        engineGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = engineGlow;
        ctx.fillRect(-20, p.h - 5, 40, 30);

        // Ship body (triangle)
        ctx.beginPath();
        ctx.moveTo(0, -p.h);
        ctx.lineTo(-p.w, p.h);
        ctx.lineTo(-p.w * 0.3, p.h * 0.6);
        ctx.lineTo(0, p.h * 0.8);
        ctx.lineTo(p.w * 0.3, p.h * 0.6);
        ctx.lineTo(p.w, p.h);
        ctx.closePath();

        const shipGrad = ctx.createLinearGradient(0, -p.h, 0, p.h);
        shipGrad.addColorStop(0, '#00d4ff');
        shipGrad.addColorStop(0.5, '#4466ff');
        shipGrad.addColorStop(1, '#b44aff');
        ctx.fillStyle = shipGrad;
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Cockpit
        ctx.beginPath();
        ctx.arc(0, -p.h * 0.2, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        // Engine flames
        const flameHeight = 8 + Math.random() * 6;
        ctx.beginPath();
        ctx.moveTo(-6, p.h * 0.8);
        ctx.lineTo(0, p.h * 0.8 + flameHeight);
        ctx.lineTo(6, p.h * 0.8);
        ctx.fillStyle = `rgba(0, 212, 255, ${0.6 + Math.random() * 0.3})`;
        ctx.fill();

        ctx.restore();
    },

    // ============================================
    // HUD
    // ============================================
    updateHUD() {
        document.getElementById('hudScore').textContent = this.score.toLocaleString();
        document.getElementById('hudTokens').textContent = this.tokens;
        document.getElementById('hudWave').textContent = this.wave;

        let hearts = '';
        for (let i = 0; i < 3; i++) hearts += i < this.lives ? '❤️' : '🖤';
        document.getElementById('hudLives').textContent = hearts;

        const powerPct = (this.power / this.maxPower) * 100;
        document.getElementById('hudPower').style.width = powerPct + '%';
    }
};

// ============================================
// Init
// ============================================
Leaderboard.render();
