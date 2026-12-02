/* =====================================================
   ARFEDIN PORTFOLIO — SCRIPT
   1. Helper            9. Partikel latar
   2. Loader           10. Reveal & counter
   3. Tema             11. Navbar aktif & scroll
   4. Bahasa           12. Efek tilt kartu
   5. Menu mobile      13. Ripple tombol
   6. Typing           14. Modal proyek
   7. Kursor           15. Inisialisasi
   8. Spark & klik
===================================================== */

(() => {
    'use strict';

    /* ---------- 1. HELPER ---------- */
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    const body = document.body;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

    const store = {
        get(key) {
            try { return localStorage.getItem(key); } catch { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, value); } catch { /* diabaikan */ }
        }
    };

    /* ---------- 2. LOADER ---------- */
    const loader = $('#loader');

    function hideLoader() {
        setTimeout(() => {
            loader.classList.add('hide');
            setTimeout(() => loader.remove(), 700);
        }, 1200);
    }

    if (document.readyState === 'complete') {
        hideLoader();
    } else {
        addEventListener('load', hideLoader, { once: true });
    }

    /* ---------- 3. TEMA ---------- */
    const themeToggle = $('#theme-toggle');

    function setTheme(theme) {
        const light = theme === 'light';
        body.classList.toggle('light', light);
        themeToggle.textContent = light ? '🌙' : '☀️';
        themeToggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
        store.set('theme', theme);
    }

    themeToggle.addEventListener('click', () => {
        setTheme(body.classList.contains('light') ? 'dark' : 'light');
    });

    setTheme(store.get('theme') === 'light' ? 'light' : 'dark');

    /* ---------- 4. BAHASA ---------- */
    const languageToggle = $('#language-toggle');
    let currentLanguage = store.get('language') === 'id' ? 'id' : 'en';

    function changeLanguage(language) {
        currentLanguage = language;

        $$('[data-en][data-id]').forEach(el => {
            el.textContent = el.dataset[language];
        });

        document.documentElement.lang = language;
        languageToggle.textContent = language === 'en' ? 'ID' : 'EN';
        store.set('language', language);

        restartTyping();
    }

    languageToggle.addEventListener('click', () => {
        changeLanguage(currentLanguage === 'en' ? 'id' : 'en');
    });

    /* ---------- 5. MENU MOBILE ---------- */
    const menuBtn = $('#menuBtn');
    const menu = $('#menu');

    function setMenu(open) {
        menu.classList.toggle('active', open);
        menuBtn.textContent = open ? '✕' : '☰';
        menuBtn.setAttribute('aria-expanded', String(open));
    }

    menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('active')));

    $$('.menu a').forEach(link => link.addEventListener('click', () => setMenu(false)));

    document.addEventListener('click', event => {
        if (!menu.contains(event.target) && !menuBtn.contains(event.target)) setMenu(false);
    });

    /* ---------- 6. TYPING ---------- */
    const typingText = $('#typing-text');

    const typingWords = {
        en: ['Student', 'Web Developer', 'Programmer', 'Creative Learner', 'Software Engineer'],
        id: ['Pelajar', 'Pengembang Web', 'Programmer', 'Pembelajar Kreatif', 'Software Engineer']
    };

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let typingTimer;

    function typeAnimation() {
        const word = typingWords[currentLanguage][wordIndex];

        charIndex += deleting ? -1 : 1;
        typingText.textContent = word.substring(0, charIndex);

        let speed = deleting ? 55 : 100;

        if (!deleting && charIndex === word.length) {
            deleting = true;
            speed = 1400;
        } else if (deleting && charIndex === 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % typingWords[currentLanguage].length;
            speed = 400;
        }

        typingTimer = setTimeout(typeAnimation, speed);
    }

    function restartTyping() {
        clearTimeout(typingTimer);
        wordIndex = 0;
        charIndex = 0;
        deleting = false;

        if (reducedMotion) {
            typingText.textContent = typingWords[currentLanguage][0];
        } else {
            typeAnimation();
        }
    }

    /* ---------- 7. KURSOR ---------- */
    const cursor = $('#custom-cursor');
    const ring = $('#cursor-ring');
    const mouse = { x: -9999, y: -9999 };

    const sparkEmojis = ['✨', '⭐', '💫', '🌟', '💙'];
    let lastSpark = 0;
    let cursorShown = false;
    let hovering = false;

    if (finePointer) {
        body.classList.add('custom-cursor-on');

        let ringX = 0;
        let ringY = 0;

        document.addEventListener('mousemove', event => {
            mouse.x = event.clientX;
            mouse.y = event.clientY;

            cursor.style.left = mouse.x + 'px';
            cursor.style.top = mouse.y + 'px';

            if (!cursorShown) {
                cursorShown = true;
                ringX = mouse.x;
                ringY = mouse.y;
                cursor.classList.add('visible');
                ring.classList.add('visible');
            }

            // Efek saat berada di atas elemen interaktif
            const overInteractive = !!event.target.closest('a, button, .card');

            if (overInteractive !== hovering) {
                hovering = overInteractive;
                cursor.classList.toggle('active', hovering);
                ring.classList.toggle('hover', hovering);
                cursor.textContent = hovering ? '✦' : '◆';
            }

            // Percikan bintang
            if (!reducedMotion) {
                const now = Date.now();
                if (now - lastSpark > 70) {
                    lastSpark = now;
                    createBurst('spark', sparkEmojis, event.clientX, event.clientY, 1, 35, 0);
                }
            }
        });

        document.addEventListener('mouseleave', () => {
            mouse.x = mouse.y = -9999;
            cursor.classList.remove('visible');
            ring.classList.remove('visible');
            cursorShown = false;
        });

        (function followRing() {
            ringX += (mouse.x - ringX) * 0.18;
            ringY += (mouse.y - ringY) * 0.18;
            ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
            requestAnimationFrame(followRing);
        })();
    }

    /* ---------- 8. SPARK & LEDAKAN KLIK ---------- */
    function createBurst(className, emojis, x, y, count, spread, minDistance) {
        for (let i = 0; i < count; i++) {
            const item = document.createElement('span');
            item.className = className;
            item.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            item.style.left = x + 'px';
            item.style.top = y + 'px';

            const angle = Math.random() * Math.PI * 2;
            const distance = minDistance + Math.random() * spread;

            item.style.setProperty('--x', Math.cos(angle) * distance + 'px');
            item.style.setProperty('--y', Math.sin(angle) * distance + 'px');

            document.body.appendChild(item);
            setTimeout(() => item.remove(), 850);
        }
    }

    document.addEventListener('click', event => {
        if (reducedMotion) return;
        createBurst('click-particle', ['💥', '✨', '⭐', '💙', '🌟'], event.clientX, event.clientY, 8, 80, 40);
    });

    /* ---------- 9. PARTIKEL LATAR ---------- */
    const canvas = $('#particle-canvas');
    const ctx = canvas.getContext('2d');

    const PALETTE_DARK = ['#00c8ff', '#8b5cf6', '#60a5fa'];
    const PALETTE_LIGHT = ['#2563eb', '#7c3aed', '#0ea5e9'];

    let W = 0;
    let H = 0;
    let particles = [];
    let rafId = 0;

    function createParticles() {
        const amount = Math.min(90, Math.floor(W / 14));

        particles = Array.from({ length: amount }, () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            size: Math.random() * 2 + 0.8,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            opacity: Math.random() * 0.5 + 0.3,
            color: Math.floor(Math.random() * 3)
        }));
    }

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const widthChanged = innerWidth !== W;

        W = innerWidth;
        H = innerHeight;

        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (widthChanged || !particles.length) createParticles();
        if (reducedMotion) drawParticles(false);
    }

    function drawParticles(move = true) {
        ctx.clearRect(0, 0, W, H);

        const light = body.classList.contains('light');
        const palette = light ? PALETTE_LIGHT : PALETTE_DARK;
        const lineRGB = light ? '37, 99, 235' : '0, 170, 255';

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            if (move) {
                p.x += p.vx;
                p.y += p.vy;

                // Menjauh dari kursor
                const mx = p.x - mouse.x;
                const my = p.y - mouse.y;
                const md2 = mx * mx + my * my;

                if (md2 < 6400 && md2 > 0) {
                    const md = Math.sqrt(md2);
                    const force = ((80 - md) / 80) * 0.8;
                    p.x += (mx / md) * force;
                    p.y += (my / md) * force;
                }

                if (p.x < 0) p.x = W;
                if (p.x > W) p.x = 0;
                if (p.y < 0) p.y = H;
                if (p.y > H) p.y = 0;
            }

            // Cahaya + titik
            ctx.fillStyle = palette[p.color];

            ctx.globalAlpha = p.opacity * 0.22;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 3.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = p.opacity;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 1;

            // Garis antarpartikel
            for (let j = i + 1; j < particles.length; j++) {
                const q = particles[j];
                const dx = p.x - q.x;
                const dy = p.y - q.y;
                const distance = Math.hypot(dx, dy);

                if (distance < 110) {
                    ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - distance / 110) * 0.2})`;
                    ctx.lineWidth = 0.6;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.stroke();
                }
            }

            // Garis ke kursor
            const cx = p.x - mouse.x;
            const cy = p.y - mouse.y;
            const cd = Math.hypot(cx, cy);

            if (cd < 150) {
                ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - cd / 150) * 0.5})`;
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.stroke();
            }
        }
    }

    function animateParticles() {
        drawParticles(true);
        rafId = requestAnimationFrame(animateParticles);
    }

    let resizeTimer;
    addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resizeCanvas, 120);
    });

    document.addEventListener('visibilitychange', () => {
        if (reducedMotion) return;
        cancelAnimationFrame(rafId);
        if (!document.hidden) animateParticles();
    });

    resizeCanvas();
    if (!reducedMotion) animateParticles();

    /* ---------- 10. REVEAL & COUNTER ---------- */
    function countUp(element) {
        const target = Number(element.dataset.count);
        const suffix = element.dataset.suffix || '';
        const duration = 1500;
        const start = performance.now();

        function frame(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            element.textContent = Math.round(target * eased) + suffix;

            if (progress < 1) requestAnimationFrame(frame);
        }

        requestAnimationFrame(frame);
    }

    const revealTargets = $$('.hero-text, .profile, .title, .card, .skill, .stat, .code-window');
    const counters = $$('[data-count]');

    if ('IntersectionObserver' in window && !reducedMotion) {

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12 });

        revealTargets.forEach(element => {
            const index = [...element.parentElement.children].indexOf(element);
            element.style.setProperty('--d', (index % 6) * 90 + 'ms');
            element.classList.add('reveal');
            revealObserver.observe(element);
        });

        // Counter angka & bar skill
        counters.forEach(counter => {
            counter.textContent = '0' + (counter.dataset.suffix || '');
        });

        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                const element = entry.target;
                const skill = element.closest('.skill');

                countUp(element);
                if (skill) $('.bar span', skill).classList.add('animated');

                observer.unobserve(element);
            });
        }, { threshold: 0.4 });

        counters.forEach(counter => counterObserver.observe(counter));

    } else {
        revealTargets.forEach(element => element.classList.add('visible'));
        $$('.bar span').forEach(bar => bar.classList.add('animated'));
    }

    /* ---------- 11. NAVBAR AKTIF & SCROLL ---------- */
    const sections = $$('main section[id]');
    const navLinks = $$('.menu a');

    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        sections.forEach(section => sectionObserver.observe(section));
    }

    const header = $('header');
    const backToTop = $('#backToTop');
    const progress = $('#scroll-progress');
    let ticking = false;

    function onScroll() {
        const scrollTop = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - innerHeight;

        progress.style.transform = `scaleX(${maxScroll > 0 ? scrollTop / maxScroll : 0})`;
        header.classList.toggle('scrolled', scrollTop > 10);
        backToTop.classList.toggle('show', scrollTop > 400);

        ticking = false;
    }

    addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(onScroll);
        }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });

    onScroll();

    /* ---------- 12. EFEK TILT KARTU ---------- */
    if (finePointer && !reducedMotion) {
        $$('.card').forEach(card => {
            card.addEventListener('pointermove', event => {
                const rect = card.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;

                card.style.setProperty('--mx', x + 'px');
                card.style.setProperty('--my', y + 'px');
                card.style.setProperty('--rx', ((y / rect.height) - 0.5) * -8 + 'deg');
                card.style.setProperty('--ry', ((x / rect.width) - 0.5) * 8 + 'deg');
            });

            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            });
        });
    }

    /* ---------- 13. RIPPLE TOMBOL ---------- */
    document.addEventListener('click', event => {
        const button = event.target.closest('.btn, .project-btn');
        if (!button || reducedMotion) return;

        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');

        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = event.clientX - rect.left - size / 2 + 'px';
        ripple.style.top = event.clientY - rect.top - size / 2 + 'px';

        button.appendChild(ripple);
        setTimeout(() => ripple.remove(), 650);
    });

    /* ---------- 14. MODAL PROYEK ---------- */
    const modal = $('#project-modal');
    const modalClose = $('#modal-close');
    let lastFocused = null;

    const modalLabels = {
        en: { features: 'Features', close: 'Close' },
        id: { features: 'Fitur', close: 'Tutup' }
    };

    const projectFeatures = {
        portfolio: { en: ['Profile, about, projects, skills, certificates, and contact sections', 'Responsive layout and animated digital-style background', 'Theme and language switch controls', 'Custom cursor and interactive card effects'], id: ['Bagian profil, tentang, proyek, keahlian, sertifikat, dan kontak', 'Layout responsif dengan latar digital animasi', 'Pengaturan tema dan bahasa', 'Kursor khusus dan efek kartu interaktif'] },
        python: { en: ['Enter starting stock and drink price', 'Repeatedly input purchase quantity and payment', 'Check stock and payment validity', 'Update stock and calculate income/change'], id: ['Input stok awal dan harga minuman', 'Input jumlah pembelian dan uang secara berulang', 'Memeriksa stok dan kecukupan pembayaran', 'Memperbarui stok serta menghitung pendapatan/kembalian'] },
        calculator: { en: ['Input two numbers and an operator', 'Supports +, -, *, /, %, and power operation in the exercise', 'Uses conditions to select operation', 'Includes division-by-zero checking'], id: ['Input dua angka dan operator', 'Mendukung +, -, *, /, %, dan pangkat sesuai latihan', 'Menggunakan kondisi untuk memilih operasi', 'Memeriksa pembagian dengan nol'] },
        cashier: { en: ['Choose or input product details', 'Enter quantity and calculate subtotal/total', 'Input payment amount', 'Display payment summary and change'], id: ['Memilih atau memasukkan data barang', 'Input jumlah dan menghitung subtotal/total', 'Input uang pembayaran', 'Menampilkan ringkasan transaksi dan kembalian'] },
        library: { en: ['Book class with private attributes', 'Constructor and default stock concept', 'Input book code, title, author, stock, and category', 'Practice encapsulation and object-oriented programming'], id: ['Class Buku dengan atribut private', 'Constructor dan konsep stok default', 'Input kode, judul, pengarang, stok, dan kategori', 'Latihan enkapsulasi dan pemrograman berorientasi objek'] },
        vending: { en: ['Show product choices', 'Choose a product and quantity', 'Calculate purchase total and process payment', 'Check payment and calculate change'], id: ['Menampilkan pilihan produk', 'Memilih produk dan jumlah', 'Menghitung total pembelian dan memproses pembayaran', 'Memeriksa pembayaran dan menghitung kembalian'] }
    };

    function openModal(button) {
        const card = button.closest('.project');
        const features = projectFeatures[button.dataset.project];
        const labels = modalLabels[currentLanguage];

        $('#modal-icon').textContent = $('.icon', card).textContent;
        $('#modal-title').textContent = $('h3', card).textContent;
        $('#modal-desc').textContent = $('p', card).textContent.trim();
        $('#modal-features-title').textContent = labels.features;
        modalClose.setAttribute('aria-label', labels.close);

        const tags = $('#modal-tags');
        tags.replaceChildren(...$$('.tags span', card).map(tag => tag.cloneNode(true)));

        const list = $('#modal-features');
        list.replaceChildren(...(features ? features[currentLanguage] : []).map(text => {
            const item = document.createElement('li');
            item.textContent = text;
            return item;
        }));

        lastFocused = button;
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        body.classList.add('no-scroll');
        modalClose.focus();
    }

    function closeModal() {
        if (!modal.classList.contains('open')) return;

        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        body.classList.remove('no-scroll');
        if (lastFocused) lastFocused.focus();
    }

    $$('.project-btn').forEach(button => {
        button.addEventListener('click', () => openModal(button));
    });

    modalClose.addEventListener('click', closeModal);

    modal.addEventListener('click', event => {
        if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeModal();
            closeCertModal();
            closeLiModal();
            setMenu(false);
        }

        // Fokus tetap berada di dalam modal
        if (event.key === 'Tab' && modal.classList.contains('open')) {
            event.preventDefault();
            modalClose.focus();
        }
    });


    /* ---------- 14B. MODAL SERTIFIKAT ---------- */
    const certModal = $('#cert-modal');
    const certModalClose = $('#cert-modal-close');
    const certViewer = $('#cert-modal-viewer');
    const certDownload = $('#cert-modal-download');
    let lastCertFocused = null;

    const certificateData = {
        html: {
            title: 'Introduction to HTML',
            meta: {
                en: 'Muhammad Arfedin Kaafi Izudin Haq • Sololearn (ID: CC-OBWJB07H) • 28 November 2026',
                id: 'Muhammad Arfedin Kaafi Izudin Haq • Sololearn (ID: CC-OBWJB07H) • 28 November 2026'
            },
            file: 'sertifikat/html.jpg',
            type: 'image'
        },
        css: {
            title: 'Introduction to CSS',
            meta: {
                en: 'Muhammad Arfedin Kaafi Izudin Haq • Sololearn (ID: CC-ADEPULJ2) • 30 November 2026',
                id: 'Muhammad Arfedin Kaafi Izudin Haq • Sololearn (ID: CC-ADEPULJ2) • 30 November 2026'
            },
            file: 'sertifikat/css.png',
            type: 'image'
        }
    };

    function openCertModal(certKey, triggerEl) {
        const data = certificateData[certKey];
        if (!data || !certModal) return;

        $('#cert-modal-title').textContent = data.title;
        $('#cert-modal-meta').textContent = data.meta[currentLanguage];
        certDownload.href = data.file;
        certDownload.textContent = currentLanguage === 'en' ? 'Open Full File' : 'Buka File Penuh';

        if (data.type === 'pdf') {
            certViewer.innerHTML = `<iframe src="${data.file}" title="${data.title}"></iframe>`;
        } else {
            certViewer.innerHTML = `<img src="${data.file}" alt="${data.title}">`;
        }

        lastCertFocused = triggerEl || null;
        certModal.classList.add('open');
        certModal.setAttribute('aria-hidden', 'false');
        body.classList.add('no-scroll');
        certModalClose.focus();
    }

    function closeCertModal() {
        if (!certModal || !certModal.classList.contains('open')) return;

        certModal.classList.remove('open');
        certModal.setAttribute('aria-hidden', 'true');
        body.classList.remove('no-scroll');
        certViewer.innerHTML = '';
        if (lastCertFocused) lastCertFocused.focus();
    }

    $$('.cert-view-btn, .cert-preview').forEach(el => {
        el.addEventListener('click', () => openCertModal(el.dataset.cert, el));
    });

    if (certModalClose) certModalClose.addEventListener('click', closeCertModal);

    if (certModal) {
        certModal.addEventListener('click', event => {
            if (event.target === certModal) closeCertModal();
        });
    }


    /* ---------- 14C. MODAL INFO LINKEDIN ---------- */
    const liModal = $('#linkedin-modal');
    const liModalClose = $('#li-modal-close');
    const liOpenBtn = $('#linkedin-info-btn');
    const copyContactBtn = $('#copy-contact-btn');

    function openLiModal() {
        if (!liModal) return;
        liModal.classList.add('open');
        liModal.setAttribute('aria-hidden', 'false');
        body.classList.add('no-scroll');
        if (liModalClose) liModalClose.focus();
    }

    function closeLiModal() {
        if (!liModal || !liModal.classList.contains('open')) return;
        liModal.classList.remove('open');
        liModal.setAttribute('aria-hidden', 'true');
        body.classList.remove('no-scroll');
        if (liOpenBtn) liOpenBtn.focus();
    }

    if (liOpenBtn) liOpenBtn.addEventListener('click', openLiModal);
    if (liModalClose) liModalClose.addEventListener('click', closeLiModal);
    if (liModal) {
        liModal.addEventListener('click', event => {
            if (event.target === liModal) closeLiModal();
        });
    }

    if (copyContactBtn) {
        copyContactBtn.addEventListener('click', async () => {
            const text = 'Muhammad Arfedin Kaafi Izudin Haq - muhammadarfedin@gmail.com';
            try {
                await navigator.clipboard.writeText(text);
                copyContactBtn.textContent = currentLanguage === 'en' ? 'Copied! ✔' : 'Tersalin! ✔';
                setTimeout(() => {
                    copyContactBtn.textContent = currentLanguage === 'en' ? 'Copy Name & Email' : 'Salin Nama & Email';
                }, 2000);
            } catch {
                alert(text);
            }
        });
    }

    /* ---------- 15. INISIALISASI ---------- */
    $('#year').textContent = new Date().getFullYear();
    changeLanguage(currentLanguage);

})();
