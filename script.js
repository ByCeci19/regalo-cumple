// =============================================
// BIRTHDAY COUNTDOWN - Main Script
// =============================================

(function () {
    'use strict';

    // Target date: March 9, 2026 at 18:00 (Spanish timezone CET/CEST)
    // We use a fixed timezone offset to ensure consistency
    const TARGET_DATE = new Date('2026-03-09T18:00:00+01:00');

    // DOM Elements
    const countdownSection = document.getElementById('countdownSection');
    const giftSection = document.getElementById('giftSection');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    const confettiCanvas = document.getElementById('confettiCanvas');

    let countdownInterval = null;
    let heartsInterval = null;
    let giftRevealed = false;

    // =============================================
    // FLOATING HEARTS
    // =============================================
    function createHeart() {
        const container = document.getElementById('heartsContainer');
        const heart = document.createElement('div');
        heart.classList.add('floating-heart');

        const hearts = ['💕', '💖', '💗', '✨', '💝', '🌸', '🌺', '💐'];
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];

        const size = Math.random() * 20 + 12;
        heart.style.fontSize = size + 'px';
        heart.style.left = Math.random() * 100 + '%';
        heart.style.animationDuration = (Math.random() * 8 + 8) + 's';
        heart.style.animationDelay = (Math.random() * 2) + 's';

        container.appendChild(heart);

        // Clean up after animation
        setTimeout(() => {
            if (heart.parentNode) {
                heart.parentNode.removeChild(heart);
            }
        }, 18000);
    }

    function startHearts() {
        // Create initial batch
        for (let i = 0; i < 5; i++) {
            setTimeout(() => createHeart(), i * 600);
        }
        // Keep creating
        heartsInterval = setInterval(createHeart, 2500);
    }

    // =============================================
    // COUNTDOWN LOGIC
    // =============================================
    function updateCountdown() {
        const now = new Date();
        const diff = TARGET_DATE.getTime() - now.getTime();

        if (diff <= 0) {
            // Time's up! Reveal the gift
            clearInterval(countdownInterval);
            if (!giftRevealed) {
                revealGift();
            }
            return;
        }

        const totalSeconds = Math.floor(diff / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        animateNumber(hoursEl, padNumber(hours));
        animateNumber(minutesEl, padNumber(minutes));
        animateNumber(secondsEl, padNumber(seconds));
    }

    function padNumber(num) {
        return num.toString().padStart(2, '0');
    }

    function animateNumber(element, newValue) {
        if (element.textContent !== newValue) {
            element.style.transform = 'scale(1.15)';
            element.style.color = '#ff6b9d';
            element.textContent = newValue;

            setTimeout(() => {
                element.style.transform = 'scale(1)';
                element.style.color = '';
            }, 200);
        }
    }

    // =============================================
    // GIFT REVEAL
    // =============================================
    function revealGift() {
        giftRevealed = true;

        // Smooth transition
        countdownSection.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        countdownSection.style.opacity = '0';
        countdownSection.style.transform = 'scale(0.95)';

        setTimeout(() => {
            countdownSection.style.display = 'none';
            giftSection.classList.remove('hidden');

            // Start confetti
            launchConfetti();

            // More intense hearts
            clearInterval(heartsInterval);
            heartsInterval = setInterval(createHeart, 800);
        }, 800);
    }

    // =============================================
    // CONFETTI ANIMATION
    // =============================================
    function launchConfetti() {
        const ctx = confettiCanvas.getContext('2d');
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;

        const particles = [];
        const colors = ['#ff6b9d', '#f8b500', '#ff7979', '#c44569', '#ffd700', '#ff9ff3', '#feca57'];

        // Create particles
        for (let i = 0; i < 150; i++) {
            particles.push({
                x: Math.random() * confettiCanvas.width,
                y: Math.random() * confettiCanvas.height - confettiCanvas.height,
                w: Math.random() * 10 + 5,
                h: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                speedY: Math.random() * 3 + 1.5,
                speedX: (Math.random() - 0.5) * 2,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                opacity: 1,
                fadeRate: Math.random() * 0.002 + 0.001
            });
        }

        let animationFrame;

        function animate() {
            ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

            let allDone = true;

            particles.forEach(p => {
                if (p.opacity <= 0) return;
                allDone = false;

                p.y += p.speedY;
                p.x += p.speedX;
                p.rotation += p.rotationSpeed;

                // Slow fade after passing midpoint
                if (p.y > confettiCanvas.height * 0.6) {
                    p.opacity -= p.fadeRate * 3;
                }

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.globalAlpha = Math.max(0, p.opacity);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            });

            if (!allDone) {
                animationFrame = requestAnimationFrame(animate);
            } else {
                ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            }
        }

        animate();

        // Multiple waves of confetti
        setTimeout(() => {
            particles.forEach(p => {
                p.y = Math.random() * -confettiCanvas.height;
                p.x = Math.random() * confettiCanvas.width;
                p.opacity = 1;
            });
        }, 3000);

        // Handle resize
        window.addEventListener('resize', () => {
            confettiCanvas.width = window.innerWidth;
            confettiCanvas.height = window.innerHeight;
        });
    }

    // =============================================
    // INITIALIZATION
    // =============================================
    function init() {
        const now = new Date();

        if (now >= TARGET_DATE) {
            // Already past the target date - show gift directly
            countdownSection.style.display = 'none';
            giftSection.classList.remove('hidden');
            startHearts();
            clearInterval(heartsInterval);
            heartsInterval = setInterval(createHeart, 800);
            launchConfetti();
        } else {
            // Start countdown
            updateCountdown();
            countdownInterval = setInterval(updateCountdown, 1000);
            startHearts();
        }
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
