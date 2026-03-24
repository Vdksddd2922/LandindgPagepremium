document.addEventListener("DOMContentLoaded", () => {
    
    // --- 1. MENU HAMBURGUER FULLSCREEN ---
    const menuToggle = document.querySelector('.menu-toggle');
    const fullScreenMenu = document.querySelector('.full-screen-menu');
    const menuLinks = document.querySelectorAll('.full-screen-menu a');

    menuToggle.addEventListener('click', () => {
        const isActive = menuToggle.classList.toggle('active');
        fullScreenMenu.classList.toggle('open');
        document.body.style.overflow = isActive ? 'hidden' : '';
    });

    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            menuToggle.classList.remove('active');
            fullScreenMenu.classList.remove('open');
            document.body.style.overflow = '';
            
            // Navegação nativa que garante offset sem bugs do GSAP ScrollTo
        });
    });

    // Registra o plugin apenas necessário
    gsap.registerPlugin(ScrollTrigger);

    // --- 1.5 CUSTOM CURSOR (MAGNETIC EFFECT) ---
    const cursor = document.querySelector('.custom-cursor');
    // Adicionei any-pointer: fine para garantir que o script de cursor custom só rode em Mouse reais (ignora Telas Touch do Windows que bugam o cursor)
    if (cursor && window.matchMedia("(any-pointer: fine)").matches) { 
        
        // Esconde o cursor padrão SOMENTE DEPOIS que a gente confirmar que o dispositivo aguenta o custom cursor
        document.body.style.cursor = 'none';
        
        gsap.set(cursor, {xPercent: -50, yPercent: -50});
        
        // Voltei a duração de 0.1 para que o GSAP consiga registrar a animação perfeitamente em todas as versões sem quebrar
        let xTo = gsap.quickTo(cursor, "x", {duration: 0.1, ease: "power3.out"}),
            yTo = gsap.quickTo(cursor, "y", {duration: 0.1, ease: "power3.out"});
            
        window.addEventListener("mousemove", e => {
            xTo(e.clientX);
            yTo(e.clientY);
        });

        // Expande nos links e botões
        document.querySelectorAll('a, button, .port-card, .menu-toggle').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('hover');
                el.style.cursor = 'none'; // garante hiding no hover
            });
            el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });
    } else if (cursor) {
        // Se for tela touch, desliga o custom cursor div sumariamente para não quebrar a UI
        cursor.style.display = 'none';
    }

    // --- 2. ANIMAÇÕES GSAP (SCROLLTRIGGER) ---

    // Timeline Hero Elements
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1.2 }});
    heroTl.fromTo(".gsap-hero", 
        { y: 50, opacity: 0 }, 
        { y: 0, opacity: 1, stagger: 0.15, delay: 0.5 }
    );

    // Fade up genérico
    gsap.utils.toArray('.gsap-fade-up').forEach((elem) => {
        gsap.fromTo(elem, 
            { y: 40, opacity: 0 },
            { 
                y: 0, 
                opacity: 1, 
                duration: 1,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Apple Style "MUNDO" Zoom Reveal
    const problemaTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#problema",
            start: "top top", // Trava a tela quando chega no topo
            end: "+=1500", // Dura 1500px de rolagem
            pin: true,     // Efeito "trava tela"
            scrub: 1
        }
    });

    problemaTl
        .to(".giant-word", { scale: window.innerWidth < 768 ? 8 : 40, opacity: 0, duration: 2, ease: "power3.in" }) // Palavra cresce ate sumir
        .to(".reveal-text", { opacity: 1, scale: 1, duration: 2, ease: "power2.out" }, "-=1.5"); // Texto entra logo em seguida

    // Efeito Asymétrico "Solução" (Sticky Scroll com opacity trigger)
    const glassPanels = gsap.utils.toArray('.glass-panel');
    glassPanels.forEach((panel) => {
        ScrollTrigger.create({
            trigger: panel,
            start: "top 60%", // Quando o card chegar em 60% da tela
            end: "top 20%",
            onEnter: () => panel.classList.add("active"),
            onLeaveBack: () => panel.classList.remove("active"),
            // Desativei o onLeave pra manter ativo acima se quiser, ou pode apagar
        });
    });

    // --- 3. RESPONSIVE GSAP SCROLL (MATCHMEDIA) ---
    let mm = gsap.matchMedia();

    mm.add("(min-width: 769px)", () => {
        // Timeline Vertical Progress Bar
        gsap.to('.timeline-progress', {
            height: "100%", ease: "none",
            scrollTrigger: { trigger: ".timeline-container", start: "top 50%", end: "bottom 80%", scrub: 1 }
        });

        // Timeline Desktop Nodes
        const timelineSteps = gsap.utils.toArray('.timeline-step');
        timelineSteps.forEach((step, i) => {
            gsap.fromTo(step, 
                { opacity: 0, y: 50 }, 
                { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: step, start: "top 85%", onEnter: () => step.classList.add('active'), onLeaveBack: () => step.classList.remove('active') } }
            );
        });

        // Horizontal Scroll Portfolio Pin
        const sections = gsap.utils.toArray(".port-panel");
        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: ".horizontal-portfolio", pin: true, scrub: 1,
                end: () => "+=" + document.querySelector(".horizontal-portfolio").offsetWidth * 2
            }
        });
        tl.to(sections, { xPercent: -100 * (sections.length - 1), ease: "none" });

        // Laptop 3D Desktop
        const laptop = document.getElementById('laptop-obj');
        if(laptop) {
            gsap.fromTo(laptop,
                { rotateX: 25, rotateY: -45, rotateZ: 10, y: 50, scale: 0.8 },
                {
                    rotateX: -5, rotateY: 25, rotateZ: -5, y: -150, scale: 1.25, ease: "none",
                    scrollTrigger: { trigger: ".diferencial", start: "top top", end: "+=2200", pin: true, scrub: 1 }
                }
            );
        }
    });

    mm.add("(max-width: 768px)", () => {
        // Safe Mobile Timeline animation (Y-axis only to prevent X-scroll bugs)
        const timelineStepsMobile = gsap.utils.toArray('.timeline-step');
        timelineStepsMobile.forEach((step, i) => {
            gsap.fromTo(step,
                { opacity: 0, y: 40 },
                {
                    opacity: 1, y: 0, duration: 0.8, ease: "power2.out",
                    scrollTrigger: { trigger: step, start: "top 85%", onEnter: () => step.classList.add('active'), onLeaveBack: () => step.classList.remove('active') }
                }
            );
        });

        // Safe Mobile 3D Laptop (Rotation only. Scale is locked cleanly in CSS!)
        const laptop = document.getElementById('laptop-obj');
        if(laptop) {
            gsap.fromTo(laptop,
                { rotateX: 10, rotateY: 0, rotateZ: 0, y: 0 },
                {
                    rotateX: 3, rotateY: 15, rotateZ: 0, y: 0, ease: "none",
                    scrollTrigger: { trigger: ".diferencial", start: "top 30%", end: "+=800", pin: true, scrub: 1 }
                }
            );
        }
    });

    // CTA Pulse infinito
    gsap.to(".gsap-pulse", {
        scale: 1.05,
        boxShadow: "0 0 30px rgba(131, 39, 255, 0.5)",
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        duration: 2
    });

    
    // --- 4. ANIMAÇÃO CANVAS 3D/PARTICLES LIGHTWEIGHT ---
    const initCanvas = () => {
        const canvas = document.getElementById('diferencial-canvas');
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = canvas.parentElement.offsetHeight;
        
        // REDUZIDO para 35 partículas para rodar leve a 60 FPS
        const PARTICLE_COUNT = window.innerWidth < 768 ? 15 : 35;
        let particles = [];
        
        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.4; // Movimento suave
                this.vy = (Math.random() - 0.5) * 0.4;
                this.radius = Math.random() * 2 + 1;
                // Cacheando a cor roxa
                this.color = `hsla(${260 + Math.random() * 30}, 100%, 65%, ${Math.random() * 0.5 + 0.1})`;
            }
            
            update() {
                this.x += this.vx;
                this.y += this.vy;
                
                // Bounce edges
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;
            }
            
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
                // Sem shadowBlur para excelente FPS! O brilho foi removido intencionalmente
            }
        }
        
        for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
        
        function animate() {
            // Fundo transparente com leve trail
            ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
            ctx.fillRect(0, 0, width, height);
            
            for(let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
                
                // Conectar
                for(let j = i + 1; j < particles.length; j++) { // j = i + 1 corta processamento pela metade
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distSq = dx*dx + dy*dy; // Evitar Math.sqrt pra + FPS!
                    
                    if(distSq < 15000) { // aprox 120px
                        const opacity = 0.15 - (distSq/15000)*0.15;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(131, 39, 255, ${opacity})`;
                        ctx.lineWidth = 1;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }
        
        animate();
        
        // Timeout para debounce no resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                width = canvas.width = window.innerWidth;
                height = canvas.height = canvas.parentElement.offsetHeight;
            }, 200);
        });
    };

    // Atraso de 800ms para evitar engasgo com o scroll trigger
    setTimeout(initCanvas, 800);

});
