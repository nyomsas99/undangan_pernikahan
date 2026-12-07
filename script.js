// 1. Parameter URL (?to=Nama+Tamu & ?theme=ocean/ruby/emerald/gold)
    const urlParams = new URLSearchParams(window.location.search);
    const guestParam = urlParams.get('to');
    if (guestParam) {
      document.getElementById('guestNameDisplay').textContent = guestParam;
      document.getElementById('senderName').value = guestParam;
    }

    // 2. Pengatur 5 Tema Liquid Glass (Buka-Tutup di Mobile)
    const themeOrbs = document.querySelectorAll('.theme-orb');
    const themePill = document.getElementById('themeSwitcherPill');
    const themeToggleBtn = document.getElementById('themeToggleBtn');

    function applyGlassTheme(themeName) {
      if (themeName === 'default') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', themeName);
      }
      themeOrbs.forEach((orb) => {
        orb.classList.toggle('active', orb.getAttribute('data-set-theme') === themeName);
      });
      localStorage.setItem('wedding_liquid_theme', themeName);
    }

    const initialTheme = urlParams.get('theme') || localStorage.getItem('wedding_liquid_theme') || 'default';
    applyGlassTheme(initialTheme);

    themeOrbs.forEach((orb) => {
      orb.addEventListener('click', () => {
        applyGlassTheme(orb.getAttribute('data-set-theme'));
        if (themePill) themePill.classList.remove('expanded');
      });
    });

    if (themeToggleBtn && themePill) {
      themeToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        themePill.classList.toggle('expanded');
      });
      document.addEventListener('click', (e) => {
        if (!themePill.contains(e.target)) {
          themePill.classList.remove('expanded');
        }
      });
    }

    // 3. Efek Kilau Specular + Kemiringan 3D (Khusus Perangkat Bermouse, Bebas Flicker di HP)
    const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (isDesktopPointer) {
      document.querySelectorAll('.liquid-glass').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty('--mouse-x', `${x}px`);
          card.style.setProperty('--mouse-y', `${y}px`);

          if (card.classList.contains('tilt-card')) {
            const rotateY = ((x / rect.width) - 0.5) * 6;
            const rotateX = ((y / rect.height) - 0.5) * -6;
            card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
          }
        });

        card.addEventListener('mouseleave', () => {
          if (card.classList.contains('tilt-card')) {
            card.style.transform = '';
          }
        });
      });
    }

    // 4. Kontrol Musik Latar Belakang (<audio id="bgMusic"> + Fallback Melodi Lembut)
    const bgAudio = document.getElementById('bgMusic');
    const musicBtn = document.getElementById('musicToggleBtn');
    let isPlaying = false;
    let audioCtx = null;
    let synthInterval = null;

    function playFallbackMelody() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const chords = [
        [261.63, 329.63, 392.00, 493.88],
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 349.23],
        [196.00, 246.94, 293.66, 392.00]
      ];
      let idx = 0;
      const playStep = () => {
        const now = audioCtx.currentTime;
        chords[idx % chords.length].forEach((freq) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.022, now + 0.7);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 3.1);
        });
        idx++;
      };
      playStep();
      synthInterval = setInterval(playStep, 3200);
    }

    function setMusicState(play) {
      if (play && !isPlaying) {
        bgAudio.play()
          .then(() => {
            isPlaying = true;
            musicBtn.classList.add('music-spinning');
          })
          .catch(() => {
            playFallbackMelody();
            isPlaying = true;
            musicBtn.classList.add('music-spinning');
          });
      } else if (!play && isPlaying) {
        bgAudio.pause();
        if (synthInterval) {
          clearInterval(synthInterval);
          synthInterval = null;
        }
        isPlaying = false;
        musicBtn.classList.remove('music-spinning');
      }
    }

    musicBtn.addEventListener('click', () => setMusicState(!isPlaying));

    // 5. Buka Sampul Undangan, Mulai Musik & Taburkan Kelopak Bunga
    function launchFlowerPetals(count = 42) {
      const container = document.getElementById('petalContainer');
      if (!container) return;

      const theme = document.documentElement.getAttribute('data-theme') || 'default';
      const palettes = {
        default: ['#f9a8d4', '#f472b6', '#e9d5ff', '#fbcfe8', '#ffffff'],
        ocean:   ['#7dd3fc', '#38bdf8', '#bae6fd', '#a5f3fc', '#ffffff'],
        ruby:    ['#fda4af', '#fb7185', '#fecdd3', '#f43f5e', '#fff1f2'],
        emerald: ['#6ee7b7', '#34d399', '#a7f3d0', '#99f6e4', '#ffffff'],
        gold:    ['#fcd34d', '#fbbf24', '#fde68a', '#fdba74', '#fefce8']
      };
      const colors = palettes[theme] || palettes.default;

      for (let i = 0; i < count; i++) {
        const drop = document.createElement('div');
        drop.className = 'petal-drop';

        const size = (Math.random() * 12 + 12).toFixed(1);
        const startLeft = (Math.random() * 100).toFixed(2);
        const fallDuration = (Math.random() * 3.2 + 4.5).toFixed(2);
        const fallDelay = (Math.random() * 2.2).toFixed(2);
        const swayDuration = (Math.random() * 1.8 + 2.2).toFixed(2);
        const swayX = ((Math.random() * 55 + 25) * (Math.random() > 0.5 ? 1 : -1)).toFixed(0);
        const opacity = (Math.random() * 0.25 + 0.72).toFixed(2);
        const color = colors[Math.floor(Math.random() * colors.length)];

        drop.style.left = `${startLeft}%`;
        drop.style.setProperty('--fall-duration', `${fallDuration}s`);
        drop.style.setProperty('--fall-delay', `${fallDelay}s`);
        drop.style.setProperty('--petal-opacity', opacity);

        const sway = document.createElement('span');
        sway.className = 'petal-sway';
        sway.style.setProperty('--sway-duration', `${swayDuration}s`);
        sway.style.setProperty('--sway-x', `${swayX}px`);
        sway.innerHTML = `
          <svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none">
            <path d="M16 2C23 7 28 15 24 23C21 28 16 30 16 30C16 30 11 28 8 23C4 15 9 7 16 2Z" fill="${color}" fill-opacity="0.9"/>
            <path d="M16 5C19 10 21 17 16 27" stroke="rgba(255,255,255,0.65)" stroke-width="1.2" stroke-linecap="round"/>
          </svg>
        `;

        drop.appendChild(sway);
        container.appendChild(drop);

        drop.addEventListener('animationend', () => drop.remove());
      }
    }

    document.getElementById('openInvitationBtn').addEventListener('click', () => {
      document.getElementById('coverOverlay').classList.add('opened');
      document.body.classList.remove('locked');
      setMusicState(true);
      launchFlowerPetals(42);
    });

    // 6. Hitung Mundur Acara
    const targetDate = new Date('2026-12-19T08:00:00+07:00').getTime();
    function updateCountdown() {
      const diff = Math.max(0, targetDate - Date.now());
      document.getElementById('cd-days').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
      document.getElementById('cd-hours').textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
      document.getElementById('cd-minutes').textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
      document.getElementById('cd-seconds').textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // 7. Switcher Peta Lokasi dengan Transisi Fade Halus
    const mapFrame = document.getElementById('venueMapFrame');
    document.querySelectorAll('.map-switch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.map-switch-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mapFrame.style.opacity = '0.35';
        mapFrame.src = btn.getAttribute('data-map');
        mapFrame.onload = () => { mapFrame.style.opacity = '1'; };
      });
    });

    // 8. Preview Lightbox Galeri
    document.querySelectorAll('.gallery-item').forEach((item) => {
      item.addEventListener('click', () => {
        document.getElementById('modalPreviewImg').src = item.getAttribute('data-img');
      });
    });

    // 9. Salin Rekening, E-Wallet & Alamat Kado
    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = document.getElementById(btn.getAttribute('data-target')).textContent.trim();
        navigator.clipboard.writeText(text);
        const original = btn.innerHTML;
        btn.innerHTML = '<i class="bi bi-check2-circle me-1"></i>Tersalin!';
        setTimeout(() => (btn.innerHTML = original), 2000);
      });
    });

    // 10. Integrasi RSVP & Buku Tamu Permanen (JSONP + Hidden Iframe + Kunci 1 Perangkat)
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyb48IAz6q6H3uhUWtRkRZjOQKJNJ9Zrz_X-bjLFE2Fnsha5iSEMtBdyX_tvogLzbDCKw/exec';
    const RSVP_LOCK_KEY = 'wedding_rsvp_submitted_v1';

    const wishesContainer = document.getElementById('wishesContainer');
    const wishCountBadge = document.getElementById('wishCount');
    const rsvpForm = document.getElementById('rsvpForm');
    const rsvpLockedBox = document.getElementById('rsvpLockedBox');

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function applySubmissionLock() {
      const saved = localStorage.getItem(RSVP_LOCK_KEY);
      if (!saved) return;

      try {
        const info = JSON.parse(saved);
        document.getElementById('lockedGuestName').textContent = info.nama || 'Tamu';
        document.getElementById('lockedGuestStatus').textContent = info.kehadiran || 'Hadir';
        rsvpForm.classList.add('d-none');
        rsvpLockedBox.classList.remove('d-none');
      } catch (e) {
        rsvpForm.classList.add('d-none');
        rsvpLockedBox.classList.remove('d-none');
      }
    }

    function renderWishCard(item) {
      const badgeClass = item.kehadiran === 'Hadir' ? 'text-bg-success' : 'text-bg-secondary';
      const card = document.createElement('div');
      card.className = 'p-3 rounded-4';
      card.style.cssText = 'background: rgba(255,255,255,0.62); border: 1px solid rgba(255,255,255,0.92);';
      card.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-1">
          <div>
            <strong class="small">${escapeHtml(item.nama)}</strong>
            ${item.waktu ? `<small class="text-muted ms-2" style="font-size: 0.72rem;">${escapeHtml(item.waktu)}</small>` : ''}
          </div>
          <span class="badge rounded-pill ${badgeClass} bg-opacity-75">${escapeHtml(item.kehadiran)}</span>
        </div>
        <p class="small text-muted mb-0">${escapeHtml(item.ucapan)}</p>
      `;
      return card;
    }

    function loadWishes() {
      const baseUrl = SCRIPT_URL.split('?')[0].trim();
      const hadirCountEl = document.getElementById('hadirCount');
      const berhalanganCountEl = document.getElementById('berhalanganCount');
      wishCountBadge.textContent = 'Memuat...';

      const callbackName = 'onWishesLoaded_' + Date.now();
      const scriptTag = document.createElement('script');

      window[callbackName] = function (result) {
        delete window[callbackName];
        if (scriptTag.parentNode) scriptTag.parentNode.removeChild(scriptTag);

        if (result && result.status === 'success' && Array.isArray(result.data)) {
          wishesContainer.innerHTML = '';
          let hadirTotal = 0;
          let berhalanganTotal = 0;

          if (result.data.length === 0) {
            wishesContainer.innerHTML = '<div class="text-center text-muted small py-4">Belum ada ucapan. Jadilah yang pertama mengirim doa!</div>';
          } else {
            result.data.forEach((item) => {
              const status = String(item.kehadiran || '').trim().toLowerCase();
              if (status === 'hadir') {
                hadirTotal++;
              } else if (status.includes('berhalangan')) {
                berhalanganTotal++;
              }
              wishesContainer.appendChild(renderWishCard(item));
            });
          }

          wishCountBadge.textContent = `${result.data.length} Ucapan`;
          if (hadirCountEl) hadirCountEl.textContent = hadirTotal;
          if (berhalanganCountEl) berhalanganCountEl.textContent = berhalanganTotal;
        }
      };

      scriptTag.onerror = function () {
        delete window[callbackName];
        if (scriptTag.parentNode) scriptTag.parentNode.removeChild(scriptTag);
        wishesContainer.innerHTML = '<div class="text-center text-danger small py-3">Gagal memuat ucapan. Periksa koneksi internet Anda.</div>';
        wishCountBadge.textContent = '0 Ucapan';
        if (hadirCountEl) hadirCountEl.textContent = '0';
        if (berhalanganCountEl) berhalanganCountEl.textContent = '0';
      };

      scriptTag.src = `${baseUrl}?callback=${callbackName}&_t=${Date.now()}`;
      document.body.appendChild(scriptTag);
    }

    function sendViaIframe(url) {
      return new Promise((resolve) => {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = url;
        const done = () => {
          setTimeout(() => {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            resolve();
          }, 800);
        };
        iframe.onload = done;
        iframe.onerror = done;
        document.body.appendChild(iframe);
        setTimeout(done, 5000);
      });
    }

    rsvpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (localStorage.getItem(RSVP_LOCK_KEY)) return;

      const submitBtn = rsvpForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn.innerHTML;
      const baseUrl = SCRIPT_URL.split('?')[0].trim();

      const nama = document.getElementById('senderName').value.trim();
      const kehadiran = document.getElementById('attendanceStatus').value;
      const ucapan = document.getElementById('wishMessage').value.trim();

      if (!nama || !ucapan) return;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Mengirim...';

      const queryParams = new URLSearchParams({
        action: 'insert',
        nama: nama,
        kehadiran: kehadiran,
        ucapan: ucapan
      });

      await sendViaIframe(`${baseUrl}?${queryParams.toString()}`);

      localStorage.setItem(RSVP_LOCK_KEY, JSON.stringify({ nama, kehadiran }));
      applySubmissionLock();

      document.getElementById('wishMessage').value = '';
      loadWishes();
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    });

    applySubmissionLock();
    loadWishes();

    // 11. Animasi Scroll Reveal & Active Dock Indicator
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    const sections = document.querySelectorAll('header[id], section[id]');
    const dockLinks = document.querySelectorAll('.dock-link[href]');
    window.addEventListener('scroll', () => {
      let current = 'home';
      sections.forEach((sec) => {
        if (window.scrollY >= sec.offsetTop - 220) current = sec.getAttribute('id');
      });
      dockLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
      });
    });

    // 12. Sembunyikan otomatis badge bawaan Netlify yang menutupi navbar
    function hideInjectedBadge() {
      const allowedFixed = ['themeSwitcherPill', 'coverOverlay', 'galleryModal', 'petalContainer'];
      document.querySelectorAll('body > *').forEach((el) => {
        if (
          allowedFixed.includes(el.id) ||
          el.classList.contains('liquid-canvas') ||
          el.classList.contains('floating-dock') ||
          el.classList.contains('modal-backdrop')
        ) {
          return;
        }
        const pos = window.getComputedStyle(el).position;
        const raw = `${el.tagName} ${el.id} ${el.className} ${el.textContent} ${el.shadowRoot ? el.shadowRoot.textContent : ''}`.toLowerCase();
        if (pos === 'fixed' || raw.includes('netlify')) {
          el.style.setProperty('display', 'none', 'important');
        }
      });
    }
    hideInjectedBadge();
    new MutationObserver(hideInjectedBadge).observe(document.body, { childList: true });