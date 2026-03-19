// ===== State =====
let currentSlide = 1;
const totalSlides = 4;
let isTransitioning = false;
let celebrationActive = false;

// ===== Preload Images =====
function preloadImages() {
    const images = [
        'images/bg.jpg',
        'images/cat1.png',
        'images/cat2.png',
        'images/cat3.png',
        'images/cat4.png'
    ];
    images.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}
preloadImages();

// ===== Slide Navigation =====
function goToNextSlide() {
    if (isTransitioning) return;

    if (currentSlide === totalSlides) {
        if (!celebrationActive) {
            launchCelebration();
        }
        return;
    }

    isTransitioning = true;
    const current = document.getElementById(`slide-${currentSlide}`);
    const next = document.getElementById(`slide-${currentSlide + 1}`);

    // Fade out current
    current.classList.remove('active');
    current.classList.add('exiting');

    // After fade out, show next
    setTimeout(() => {
        current.classList.remove('exiting');
        // Reset animation by re-inserting content
        resetSlideAnimations(next);
        next.classList.add('active');
        currentSlide++;
        
        setTimeout(() => {
            isTransitioning = false;
        }, 400);
    }, 500);
}

function resetSlideAnimations(slide) {
    const content = slide.querySelector('.slide-content');
    if (content) {
        content.style.animation = 'none';
        content.offsetHeight; // trigger reflow
        content.style.animation = '';
    }
    const card = slide.querySelector('.text-card');
    if (card) {
        card.style.animation = 'none';
        card.offsetHeight;
        card.style.animation = '';
    }
}

// ===== Touch / Click Handling =====
document.addEventListener('click', (e) => {
    goToNextSlide();
});

document.addEventListener('touchend', (e) => {
    // Prevent double firing with click
    e.preventDefault();
    goToNextSlide();
}, { passive: false });

// Prevent scrolling
document.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, { passive: false });

// ===== Celebration Effect =====
function launchCelebration() {
    celebrationActive = true;
    
    const canvas = document.getElementById('celebration-canvas');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('celebration-overlay');
    
    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.classList.add('active');

    // Hide current slide hint
    const lastSlide = document.getElementById(`slide-${totalSlides}`);
    const hint = lastSlide.querySelector('.hint-text');
    if (hint) hint.style.display = 'none';

    // Show celebration message after delay
    setTimeout(() => {
        overlay.classList.add('active');
    }, 800);

    // Particles
    const particles = [];
    const heartEmojis = ['💖', '💕', '💗', '💓', '💝', '💘', '✨', '🌸', '💐', '🥰'];

    class Particle {
        constructor(type) {
            this.type = type; // 'heart', 'sparkle', 'firework'
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 20;
            this.size = Math.random() * 20 + 10;
            this.speedY = -(Math.random() * 3 + 1.5);
            this.speedX = (Math.random() - 0.5) * 2;
            this.opacity = 1;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = (Math.random() - 0.5) * 0.05;
            this.wobble = Math.random() * Math.PI * 2;
            this.wobbleSpeed = Math.random() * 0.03 + 0.01;
            this.emoji = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
            this.fadeStart = canvas.height * 0.3;
            
            if (type === 'sparkle') {
                this.size = Math.random() * 6 + 2;
                this.color = `hsl(${Math.random() * 60 + 320}, 100%, ${Math.random() * 30 + 60}%)`;
                this.speedY = -(Math.random() * 2 + 1);
                this.life = 1;
                this.decay = Math.random() * 0.008 + 0.003;
            }
            
            if (type === 'firework') {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height * 0.5 + canvas.height * 0.1;
                this.speedX = (Math.random() - 0.5) * 6;
                this.speedY = (Math.random() - 0.5) * 6;
                this.size = Math.random() * 4 + 2;
                this.color = `hsl(${Math.random() * 60 + 320}, 100%, ${Math.random() * 30 + 60}%)`;
                this.life = 1;
                this.decay = Math.random() * 0.015 + 0.008;
                this.gravity = 0.03;
            }
        }

        update() {
            if (this.type === 'heart') {
                this.y += this.speedY;
                this.wobble += this.wobbleSpeed;
                this.x += Math.sin(this.wobble) * 0.8 + this.speedX * 0.3;
                this.rotation += this.rotationSpeed;
                
                if (this.y < this.fadeStart) {
                    this.opacity = Math.max(0, this.y / this.fadeStart);
                }
            } else if (this.type === 'sparkle') {
                this.y += this.speedY;
                this.x += Math.sin(this.wobble) * 0.5;
                this.wobble += this.wobbleSpeed;
                this.life -= this.decay;
                this.opacity = this.life;
            } else if (this.type === 'firework') {
                this.x += this.speedX;
                this.y += this.speedY;
                this.speedY += this.gravity;
                this.speedX *= 0.99;
                this.life -= this.decay;
                this.opacity = this.life;
                this.size *= 0.998;
            }
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.opacity);

            if (this.type === 'heart') {
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rotation);
                ctx.font = `${this.size}px serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(this.emoji, 0, 0);
            } else if (this.type === 'sparkle') {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                // Draw a small star/sparkle
                const spikes = 4;
                const outerRadius = this.size;
                const innerRadius = this.size * 0.4;
                for (let i = 0; i < spikes * 2; i++) {
                    const radius = i % 2 === 0 ? outerRadius : innerRadius;
                    const angle = (i * Math.PI) / spikes - Math.PI / 2;
                    const px = this.x + Math.cos(angle) * radius;
                    const py = this.y + Math.sin(angle) * radius;
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill();
                
                // Glow effect
                ctx.shadowColor = this.color;
                ctx.shadowBlur = 10;
                ctx.fill();
            } else if (this.type === 'firework') {
                ctx.fillStyle = this.color;
                ctx.shadowColor = this.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(this.x, this.y, Math.max(0.5, this.size), 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }

        isDead() {
            if (this.type === 'heart') {
                return this.y < -50 || this.opacity <= 0;
            }
            return this.life <= 0;
        }
    }

    // Firework burst function
    function createFireworkBurst(x, y) {
        const count = 30 + Math.floor(Math.random() * 20);
        for (let i = 0; i < count; i++) {
            const p = new Particle('firework');
            p.x = x;
            p.y = y;
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
            const speed = Math.random() * 4 + 2;
            p.speedX = Math.cos(angle) * speed;
            p.speedY = Math.sin(angle) * speed;
            particles.push(p);
        }
    }

    // Initial bursts
    setTimeout(() => createFireworkBurst(canvas.width * 0.3, canvas.height * 0.25), 100);
    setTimeout(() => createFireworkBurst(canvas.width * 0.7, canvas.height * 0.2), 400);
    setTimeout(() => createFireworkBurst(canvas.width * 0.5, canvas.height * 0.15), 700);
    setTimeout(() => createFireworkBurst(canvas.width * 0.2, canvas.height * 0.3), 1100);
    setTimeout(() => createFireworkBurst(canvas.width * 0.8, canvas.height * 0.25), 1500);

    // Continuous spawning
    let spawnTimer = 0;
    let fireworkTimer = 0;
    const startTime = Date.now();

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const elapsed = Date.now() - startTime;

        // Spawn hearts continuously
        spawnTimer++;
        if (spawnTimer % 8 === 0) {
            particles.push(new Particle('heart'));
        }

        // Spawn sparkles
        if (spawnTimer % 5 === 0) {
            particles.push(new Particle('sparkle'));
        }

        // Periodic firework bursts
        fireworkTimer++;
        if (fireworkTimer % 180 === 0 && elapsed < 15000) {
            const fx = Math.random() * canvas.width * 0.6 + canvas.width * 0.2;
            const fy = Math.random() * canvas.height * 0.3 + canvas.height * 0.1;
            createFireworkBurst(fx, fy);
        }

        // Update and draw particles
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            particles[i].draw();
            if (particles[i].isDead()) {
                particles.splice(i, 1);
            }
        }

        // Keep particle count manageable
        while (particles.length > 500) {
            particles.shift();
        }

        requestAnimationFrame(animate);
    }

    animate();

    // Handle resize
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ===== Handle Window Resize =====
window.addEventListener('resize', () => {
    if (celebrationActive) {
        const canvas = document.getElementById('celebration-canvas');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
});

// ===== Prevent context menu on long press =====
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});
