/* ==========================================================================
   BEFORE THE NEXT CHAPTER - INTERACTIVE EXPERIENCE ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initParticles();
    initScrollInteractions();
    initAudioSoundscape();
    initCardParallax();
});

/* ==========================================
   1. LIVE COUNTDOWN TIMER
   ========================================== */
function initCountdown() {
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    
    // Set Target Date: September 4th (Mariam's Birthday / Milestone)
    // Bulletproof logic: If September 4th of this year has already passed,
    // count down to September 4th of the following year.
    function getTargetTime() {
        const currentYear = new Date().getFullYear();
        let target = new Date(`September 4, ${currentYear} 00:00:00`).getTime();
        const now = new Date().getTime();
        
        if (target - now < 0) {
            target = new Date(`September 4, ${currentYear + 1} 00:00:00`).getTime();
        }
        return target;
    }
    
    const targetTime = getTargetTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const timeRemaining = targetTime - now;
        
        if (timeRemaining <= 0) {
            // Completed state
            daysEl.textContent = "00";
            hoursEl.textContent = "00";
            minutesEl.textContent = "00";
            secondsEl.textContent = "00";
            return;
        }
        
        // Calculations
        const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);
        
        // Format with leading zeros
        daysEl.textContent = String(days).padStart(2, '0');
        hoursEl.textContent = String(hours).padStart(2, '0');
        minutesEl.textContent = String(minutes).padStart(2, '0');
        secondsEl.textContent = String(seconds).padStart(2, '0');
    }
    
    // Initial run and interval
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

/* ==========================================
   2. COSMIC PARTICLES BACKGROUND (CANVAS)
   ========================================== */
function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const particleCount = window.innerWidth < 768 ? 35 : 75; // Adaptive count
    
    let mouse = { x: null, y: null, radius: 130 };
    
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    
    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', () => {
        resizeCanvas();
        particles = [];
        createParticles();
    });
    
    resizeCanvas();
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5; // delicate small stars
            
            // Random colors (Gold, Purple, Warm White)
            const colors = ['rgba(212, 175, 55, 0.45)', 'rgba(138, 43, 226, 0.45)', 'rgba(255, 255, 255, 0.35)'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
            
            this.speedX = Math.random() * 0.15 - 0.075;
            this.speedY = Math.random() * 0.15 - 0.075;
            this.baseX = this.x;
            this.baseY = this.y;
            this.density = (Math.random() * 20) + 10;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = this.size * 2;
            ctx.shadowColor = this.color;
            ctx.fill();
        }
        
        update() {
            // Natural drifting movement
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Out of bounds reset
            if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
            if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;
            
            // Interactive mouse attraction/repulsion
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouse.radius) {
                    let forceDirectionX = dx / distance;
                    let forceDirectionY = dy / distance;
                    
                    // Simple interactive shifting
                    let force = (mouse.radius - distance) / mouse.radius;
                    let directionX = forceDirectionX * force * 1.5;
                    let directionY = forceDirectionY * force * 1.5;
                    
                    this.x -= directionX;
                    this.y -= directionY;
                }
            }
        }
    }
    
    function createParticles() {
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }
    
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Reset shadows before drawing
        ctx.shadowBlur = 0;
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animateParticles);
    }
    
    createParticles();
    animateParticles();
}

/* ==========================================
   3. SCROLL PROGRESS & INTERSECTION OBSERVER REVEALS
   ========================================== */
function initScrollInteractions() {
    const progressBar = document.getElementById('scroll-progress');
    
    // Scroll progress handler
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        progressBar.style.width = scrollPercent + '%';
    });
    
    // Intersection Observer for scroll-reveal animations
    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // If it is the about-section, stagger the personality cards load
                if (entry.target.classList.contains('about-card')) {
                    const cards = entry.target.querySelectorAll('.personality-card');
                    cards.forEach((card, index) => {
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, index * 120);
                    });
                }
            }
        });
    }, revealOptions);
    
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    
    // Pre-styling the personality cards for stagger animations
    document.querySelectorAll('.personality-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(25px)';
        card.style.transition = 'opacity 0.8s cubic-bezier(0.25, 1, 0.5, 1), transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)';
    });
}

/* ==========================================
   4. GENERATIVE WEB AUDIO API SOUNDSCAPE
   ========================================== */
function initAudioSoundscape() {
    const audioBtn = document.getElementById('audio-toggle');
    const playIcon = audioBtn.querySelector('.play-icon');
    const muteIcon = audioBtn.querySelector('.mute-icon');
    const audioText = audioBtn.querySelector('.audio-text');
    
    let audioCtx = null;
    let synthActive = false;
    let intervalId = null;
    let oscillators = [];
    let gains = [];
    
    audioBtn.addEventListener('click', () => {
        if (!synthActive) {
            // Enable Soundscape
            playIcon.classList.add('hidden');
            muteIcon.classList.remove('hidden');
            audioText.textContent = "Soundscape On";
            audioBtn.style.borderColor = 'var(--purple-primary)';
            audioBtn.style.boxShadow = '0 0 15px var(--purple-glow)';
            
            synthActive = true;
            startSoundscape();
        } else {
            // Mute / Disable Soundscape
            playIcon.classList.remove('hidden');
            muteIcon.classList.add('hidden');
            audioText.textContent = "Soundscape Off";
            audioBtn.style.borderColor = 'var(--border-glass)';
            audioBtn.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.3)';
            
            synthActive = false;
            stopSoundscape();
        }
    });
    
    function startSoundscape() {
        if (audioCtx === null) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        // Synthesizer Architecture
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, audioCtx.currentTime);
        filter.Q.setValueAtTime(1.8, audioCtx.currentTime);
        
        // Low Frequency Oscillator for filter sweep animation
        const lfo = audioCtx.createOscillator();
        const lfoGain = audioCtx.createGain();
        lfo.frequency.setValueAtTime(0.06, audioCtx.currentTime); // very slow 16-second sweep
        lfoGain.gain.setValueAtTime(250, audioCtx.currentTime);
        
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        
        // Delay node for spacious ambient tail
        const delay = audioCtx.createDelay(1.2);
        const delayGain = audioCtx.createGain();
        const delayFeedback = audioCtx.createGain();
        
        delay.delayTime.setValueAtTime(0.75, audioCtx.currentTime);
        delayGain.gain.setValueAtTime(0.35, audioCtx.currentTime);
        delayFeedback.gain.setValueAtTime(0.45, audioCtx.currentTime);
        
        filter.connect(audioCtx.destination);
        filter.connect(delay);
        delay.connect(delayGain);
        delayGain.connect(audioCtx.destination);
        delayGain.connect(delayFeedback);
        delayFeedback.connect(delay); // loop back
        
        // Master Volume
        const masterVolume = audioCtx.createGain();
        masterVolume.gain.setValueAtTime(0, audioCtx.currentTime);
        masterVolume.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 3); // 3 seconds fade in
        masterVolume.connect(filter);
        
        // Atmospheric progression: Ebmaj9 -> Cm9 -> Abmaj7 -> Bbadd9
        const chords = [
            [155.56, 196.00, 233.08, 293.66, 349.23], // Ebmaj9
            [130.81, 155.56, 196.00, 233.08, 293.66], // Cm9
            [207.65, 261.63, 311.13, 392.00],         // Abmaj7
            [233.08, 293.66, 349.23, 523.25]          // Bbadd9
        ];
        
        let chordIndex = 0;
        
        function playAmbientChord(frequencies) {
            if (!synthActive) return;
            const now = audioCtx.currentTime;
            
            frequencies.forEach((freq, i) => {
                const osc = audioCtx.createOscillator();
                // Alternating shapes for organic detuned texture
                osc.type = i % 2 === 0 ? 'triangle' : 'sine';
                
                // Add micro detuning (+/- 0.3 Hz) for lush chorus drift
                const detune = (Math.random() * 0.6) - 0.3;
                osc.frequency.setValueAtTime(freq + detune, now);
                
                const noteGain = audioCtx.createGain();
                noteGain.gain.setValueAtTime(0, now);
                // Slowly fade in notes to create ambient pads
                noteGain.gain.linearRampToValueAtTime(0.15 / frequencies.length, now + 4 + Math.random() * 1.5);
                
                osc.connect(noteGain);
                noteGain.connect(masterVolume);
                osc.start(now);
                
                oscillators.push(osc);
                gains.push(noteGain);
            });
            
            // Program note release after 9.5 seconds
            setTimeout(() => {
                const releaseTime = audioCtx.currentTime;
                gains.forEach(g => {
                    try {
                        g.gain.cancelScheduledValues(releaseTime);
                        g.gain.setValueAtTime(g.gain.value, releaseTime);
                        g.gain.linearRampToValueAtTime(0, releaseTime + 4.5); // long gorgeous fadeout
                    } catch (e) { /* ignore safe errors */ }
                });
                
                // Clean up oscillators after fadeout is complete
                setTimeout(() => {
                    for (let j = 0; j < frequencies.length; j++) {
                        const o = oscillators.shift();
                        const g = gains.shift();
                        if (o) try { o.stop(); o.disconnect(); } catch(e) {}
                        if (g) try { g.disconnect(); } catch(e) {}
                    }
                }, 5000);
                
            }, 9000);
        }
        
        // Initial chord play
        playAmbientChord(chords[chordIndex]);
        
        // Staggered loop
        intervalId = setInterval(() => {
            if (!synthActive) {
                clearInterval(intervalId);
                return;
            }
            chordIndex = (chordIndex + 1) % chords.length;
            playAmbientChord(chords[chordIndex]);
        }, 11000);
        
        // Keep reference to clean up master gain
        window._soundscape = {
            master: masterVolume,
            lfo: lfo,
            filter: filter,
            delay: delay
        };
    }
    
    function stopSoundscape() {
        if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
        }
        
        // Smoothly fade out the entire synthesizer
        if (window._soundscape && window._soundscape.master) {
            const now = audioCtx.currentTime;
            try {
                window._soundscape.master.gain.cancelScheduledValues(now);
                window._soundscape.master.gain.setValueAtTime(window._soundscape.master.gain.value, now);
                window._soundscape.master.gain.linearRampToValueAtTime(0, now + 2.5); // fadeout in 2.5s
            } catch(e) {}
        }
        
        // Complete sweep shutdown
        setTimeout(() => {
            if (!synthActive) {
                oscillators.forEach(o => { try { o.stop(); o.disconnect(); } catch(e) {} });
                gains.forEach(g => { try { g.disconnect(); } catch(e) {} });
                oscillators = [];
                gains = [];
                
                if (window._soundscape) {
                    try {
                        window._soundscape.lfo.stop();
                        window._soundscape.lfo.disconnect();
                        window._soundscape.filter.disconnect();
                        window._soundscape.delay.disconnect();
                    } catch(e) {}
                    window._soundscape = null;
                }
            }
        }, 3000);
    }
}

/* ==========================================
   5. INTERACTIVE 3D GLASS CARD TILT (PARALLAX)
   ========================================== */
function initCardParallax() {
    const cards = document.querySelectorAll('.personality-card');
    
    // Only apply card tilts on hover on desktop devices (touchscreen friendly)
    if (window.innerWidth < 768) return;
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // mouse position inside elements
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate tilt percentages (+/- 8deg)
            const rotateX = ((centerY - y) / centerY) * 8;
            const rotateY = ((x - centerX) / centerX) * 8;
            
            card.style.transform = `translateY(-5px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
        });
    });
}
