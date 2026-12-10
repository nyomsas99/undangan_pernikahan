document.addEventListener('DOMContentLoaded', () => {
  // =========================================================
  // 1. KONFIGURASI UTAMA (TANGGAL ACARA, AUDIO & GOOGLE SHEETS RSVP)
  // =========================================================
  const WEDDING_TARGET_DATE = new Date('2026-12-19T08:00:00+07:00').getTime();

  // URL Web App Google Apps Script Anda
  const GAS_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbyb48IAz6q6H3uhUWtRkRZjOQKJNJ9Zrz_X-bjLFE2Fnsha5iSEMtBdyX_tvogLzbDCKw/exec';

  // Ubah ke true jika ingin 1 perangkat bisa mengirim ucapan berkali-kali
  const ALLOW_MULTIPLE_RSVP = false;

  const WISHES_STORAGE_KEY = 'wedding_rsvp_wishes_v2';
  const DEVICE_LOCK_KEY = 'wedding_rsvp_submitted_v2';
  const TEMPLATE_STORAGE_KEY = 'wedding_luxury_template';

  const TEMPLATES = {
    default: {
      label: 'Modern Blush',
      opening: '',
      closing: '',
      music: 'assets/audio/modern-blush.mp3',
      musicTitle: 'A Thousand Years (Piano & Cello)'
    },
    jawa: {
      label: 'Adat Jawa',
      opening: 'Sugeng Rawuh • Rahayu Sagung Dumadi',
      closing: 'Matur Nuwun Sanget',
      music: 'assets/audio/adat-jawa.mp3',
      musicTitle: 'Ladrang Wilujeng (Gamelan Jawa)'
    },
    bali: {
      label: 'Adat Bali',
      opening: 'Om Swastiastu',
      closing: 'Om Shanti, Shanti, Shanti Om',
      music: 'assets/audio/adat-bali.mp3',
      musicTitle: 'Instrumen Rindik Bali'
    },
    minang: {
      label: 'Adat Minang',
      opening: 'Assalamu’alaikum Warahmatullahi Wabarakatuh',
      closing: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh',
      music: 'assets/audio/adat-minang.mp3',
      musicTitle: 'Saluang & Talempong Akustik'
    },
    sunda: {
      label: 'Adat Sunda',
      opening: 'Sampurasun • Wilujeng Sumping',
      closing: 'Hatur Nuhun',
      music: 'assets/audio/adat-sunda.mp3',
      musicTitle: 'Kecapi Suling Parahyangan'
    },
    nusantara: {
      label: 'Adat Bugis / Nusantara',
      opening: 'Salama’ki Tapada Salama’',
      closing: 'Kurru Sumange’ • Terima Kasih',
      music: 'assets/audio/adat-nusantara.mp3',
      musicTitle: 'Anging Mammiri (Instrumen)'
    },
    midnight: {
      label: 'Midnight Gold',
      opening: '',
      closing: '',
      music: 'assets/audio/midnight-gold.mp3',
      musicTitle: 'Canon in D (Strings & Piano)'
    },
    emerald: {
      label: 'Modern Emerald',
      opening: '',
      closing: '',
      music: 'assets/audio/modern-emerald.mp3',
      musicTitle: 'Perfect (Acoustic Violin)'
    },
    noir: {
      label: 'Editorial Noir',
      opening: '',
      closing: '',
      music: 'assets/audio/editorial-noir.mp3',
      musicTitle: 'Until I Found You (Piano)'
    },
    ivory: {
      label: 'Ivory Silk',
      opening: '',
      closing: '',
      music: 'assets/audio/ivory-silk.mp3',
      musicTitle: 'Clair de Lune (Soft Piano)'
    }
  };

  // =========================================================
  // 2. PARAMETER URL (?to=NamaTamu & ?template=KodeTemplate) + VIP E-PASS
  // =========================================================
  const urlParams = new URLSearchParams(window.location.search);
  const guestParam = urlParams.get('to');
  const lockedTemplateParam = urlParams.get('template') || urlParams.get('theme');

  // Buka kunci form RSVP jika URL diberi ?reset_rsvp=1 (untuk uji coba)
  if (urlParams.get('reset_rsvp') === '1') {
    localStorage.removeItem(DEVICE_LOCK_KEY);
  }

  const guestNameDisplay = document.getElementById('guestNameDisplay');
  const senderNameInput = document.getElementById('senderName');
  const vipGuestName = document.getElementById('vipGuestName');
  const vipQrImage = document.getElementById('vipQrImage');
  const vipPassCode = document.getElementById('vipPassCode');

  function generateGuestPassCode(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = (hash * 31 + name.charCodeAt(i)) % 900;
    }
    const num = String(Math.abs(hash) + 100).padStart(3, '0');
    return `RN-${num}`;
  }

  if (guestParam && guestParam.trim()) {
    const cleanGuest = guestParam.trim();
    if (guestNameDisplay) guestNameDisplay.textContent = cleanGuest;
    if (senderNameInput) senderNameInput.value = cleanGuest;
    if (vipGuestName) vipGuestName.textContent = cleanGuest;

    const passId = generateGuestPassCode(cleanGuest);
    if (vipPassCode) vipPassCode.textContent = passId;

    if (vipQrImage) {
      const qrPayload = `VIP-GUEST|${cleanGuest}|${passId}|RAKA-NADYA-2026`;
      vipQrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(qrPayload)}`;
    }
  }

  // =========================================================
  // 3. KONTROL AUDIO ADAPTIF & MANAJEMEN TEMPLATE BUDAYA
  // =========================================================
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicIcon = document.getElementById('musicIcon');
  const audioEqualizer = document.getElementById('audioEqualizer');
  const currentMusicTitleEl = document.getElementById('currentMusicTitle');

  const defaultAudioSrc = bgMusic
    ? (bgMusic.getAttribute('src') || bgMusic.querySelector('source')?.getAttribute('src') || '')
    : '';

  let isMusicPlaying = false;
  let currentTrackPath = '';

  function fadeInAudio(audioEl, targetVol = 1, duration = 650) {
    if (!audioEl) return;
    if (audioEl._fadeTimer) clearInterval(audioEl._fadeTimer);
    audioEl.volume = 0.05;
    const stepTime = 40;
    const steps = Math.max(1, Math.round(duration / stepTime));
    const stepVol = (targetVol - 0.05) / steps;

    audioEl._fadeTimer = setInterval(() => {
      if (audioEl.volume + stepVol >= targetVol) {
        audioEl.volume = targetVol;
        clearInterval(audioEl._fadeTimer);
      } else {
        audioEl.volume += stepVol;
      }
    }, stepTime);
  }

  function setMusicState(play, withFade = false) {
    if (!bgMusic) return;
    if (play) {
      bgMusic.play().then(() => {
        isMusicPlaying = true;
        if (withFade) fadeInAudio(bgMusic);
        if (musicIcon) musicIcon.classList.add('music-spinning');
        if (musicToggleBtn) musicToggleBtn.classList.add('is-playing');
        if (audioEqualizer) audioEqualizer.classList.add('is-playing');
      }).catch(() => {
        isMusicPlaying = false;
      });
    } else {
      bgMusic.pause();
      isMusicPlaying = false;
      if (musicIcon) musicIcon.classList.remove('music-spinning');
      if (musicToggleBtn) musicToggleBtn.classList.remove('is-playing');
      if (audioEqualizer) audioEqualizer.classList.remove('is-playing');
    }
  }

  function switchTemplateAudio(nextSrc) {
    if (!bgMusic) return;
    const resolvedSrc = nextSrc || defaultAudioSrc;
    if (!resolvedSrc || currentTrackPath === resolvedSrc) return;

    currentTrackPath = resolvedSrc;

    // Otomatis kembali ke lagu bawaan jika file MP3 tema tertentu belum tersedia
    bgMusic.onerror = () => {
      if (defaultAudioSrc && currentTrackPath !== defaultAudioSrc) {
        currentTrackPath = defaultAudioSrc;
        bgMusic.src = defaultAudioSrc;
        bgMusic.load();
        if (isMusicPlaying) {
          setMusicState(true, true);
        }
      }
    };

    bgMusic.src = resolvedSrc;
    bgMusic.load();

    if (isMusicPlaying) {
      setMusicState(true, true);
    }
  }

  const activeThemeLabel = document.getElementById('activeThemeLabel');
  const openThemeStudioBtn = document.getElementById('openThemeStudioBtn');
  const culturalOpeningEl = document.getElementById('culturalOpeningGreeting');
  const culturalClosingEl = document.getElementById('culturalClosingGreeting');
  const templateCards = document.querySelectorAll('.template-choice-card');

  function applyTemplate(tplKey, persist = true) {
    const validKey = TEMPLATES[tplKey] ? tplKey : 'default';
    const meta = TEMPLATES[validKey];

    if (validKey === 'default') {
      document.documentElement.removeAttribute('data-template');
    } else {
      document.documentElement.setAttribute('data-template', validKey);
    }

    if (activeThemeLabel) activeThemeLabel.textContent = meta.label;
    if (currentMusicTitleEl && meta.musicTitle) currentMusicTitleEl.textContent = meta.musicTitle;

    if (culturalOpeningEl) {
      if (meta.opening) {
        culturalOpeningEl.textContent = meta.opening;
        culturalOpeningEl.classList.remove('d-none');
      } else {
        culturalOpeningEl.classList.add('d-none');
      }
    }

    if (culturalClosingEl) {
      if (meta.closing) {
        culturalClosingEl.textContent = meta.closing;
        culturalClosingEl.classList.remove('d-none');
      } else {
        culturalClosingEl.classList.add('d-none');
      }
    }

    templateCards.forEach((card) => {
      card.classList.toggle('active', card.dataset.template === validKey);
    });

    switchTemplateAudio(meta.music);

    if (persist) {
      localStorage.setItem(TEMPLATE_STORAGE_KEY, validKey);
    }
  }

  const initialTpl = lockedTemplateParam || localStorage.getItem(TEMPLATE_STORAGE_KEY) || 'default';
  applyTemplate(initialTpl, !lockedTemplateParam);

  if (lockedTemplateParam && openThemeStudioBtn) {
    openThemeStudioBtn.classList.add('d-none');
  }

  templateCards.forEach((card) => {
    card.addEventListener('click', () => {
      applyTemplate(card.dataset.template, true);
    });
  });

  // =========================================================
  // 4. BUKA SAMPUL, KETIK NAMA MEMPELAI, MUSIK & KELOPAK BUNGA
  // =========================================================
  const coverOverlay = document.getElementById('coverOverlay');
  const openInvitationBtn = document.getElementById('openInvitationBtn');
  const petalContainer = document.getElementById('petalContainer');
  const coverTitleEl = document.querySelector('.cover-editorial-title');
  const heroTitleEl = document.querySelector('.hero-editorial-title');

  function prepareTypewriter(el) {
    if (!el) return '';
    if (!el.dataset.fullText) {
      el.dataset.fullText = el.textContent.trim();
    }
    if (el._typeTimeout) clearTimeout(el._typeTimeout);
    if (el._typeInterval) clearInterval(el._typeInterval);

    el.innerHTML =
      '<span class="typed-couple-text"></span><span class="typing-caret" aria-hidden="true"></span>';
    return el.dataset.fullText;
  }

  function typeCoupleTitle(el, speed = 155, startDelay = 350) {
    if (!el) return;
    const fullText = prepareTypewriter(el);
    const textSpan = el.querySelector('.typed-couple-text');
    const caretSpan = el.querySelector('.typing-caret');

    let index = 0;
    el._typeTimeout = setTimeout(() => {
      el._typeInterval = setInterval(() => {
        if (index < fullText.length) {
          textSpan.textContent += fullText.charAt(index);
          index++;
        } else {
          clearInterval(el._typeInterval);
          setTimeout(() => {
            if (caretSpan) caretSpan.classList.add('is-done');
          }, 900);
        }
      }, speed);
    }, startDelay);
  }

  // Jalankan ketikan perlahan pada sampul depan saat halaman dimuat
  if (coverTitleEl) {
    typeCoupleTitle(coverTitleEl, 155, 400);
  }

  function spawnPetals(count = 16) {
    if (!petalContainer) return;
    const colors = ['#f9a8d4', '#fbcfe8', '#fde68a', '#e9d5ff', '#ffffff'];

    for (let i = 0; i < count; i++) {
      const drop = document.createElement('span');
      drop.className = 'petal-drop';
      drop.style.left = `${Math.random() * 100}%`;
      drop.style.setProperty('--fall-duration', `${5.5 + Math.random() * 4.5}s`);
      drop.style.setProperty('--fall-delay', `${Math.random() * 2.5}s`);
      drop.style.setProperty('--petal-opacity', `${0.65 + Math.random() * 0.3}`);

      const sway = document.createElement('span');
      sway.className = 'petal-sway';
      const size = 10 + Math.random() * 9;
      const color = colors[Math.floor(Math.random() * colors.length)];
      sway.style.width = `${size}px`;
      sway.style.height = `${size * 0.72}px`;
      sway.style.background = color;
      sway.style.borderRadius = '60% 40% 60% 40%';
      sway.style.boxShadow = '0 2px 6px rgba(0,0,0,0.08)';
      sway.style.setProperty('--sway-duration', `${2.6 + Math.random() * 2}s`);
      sway.style.setProperty('--sway-x', `${(Math.random() > 0.5 ? 1 : -1) * (25 + Math.random() * 35)}px`);

      drop.appendChild(sway);
      petalContainer.appendChild(drop);

      setTimeout(() => drop.remove(), 11000);
    }
  }

  if (openInvitationBtn) {
    openInvitationBtn.addEventListener('click', () => {
      document.documentElement.classList.remove('is-locked');
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);

      // Kosongkan dulu teks di bawah "The Wedding of" sebelum sampul terbuka
      prepareTypewriter(heroTitleEl);

      if (coverOverlay) coverOverlay.classList.add('opened');

      requestAnimationFrame(() => {
        document.body.classList.add('invitation-ready');
        initScrollChoreography();
        // Mulai ketik perlahan tepat setelah sampul terbuka
        typeCoupleTitle(heroTitleEl, 155, 850);
      });

      setMusicState(true, true);
      spawnPetals(18);
    });
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      setMusicState(!isMusicPlaying);
    });
  }

  // =========================================================
  // 5. KOREOGRAFI SCROLL BERULANG & CARD LOVE STORY SATU PER SATU
  // =========================================================
  function initScrollChoreography() {
    // Inisialisasi Lenis Smooth Inertia Scroll setelah sampul dibuka
    if (typeof window.Lenis === 'function' && !window.weddingLenis) {
      const lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4
      });
      window.weddingLenis = lenis;

      function lenisRaf(time) {
        lenis.raf(time);
        requestAnimationFrame(lenisRaf);
      }
      requestAnimationFrame(lenisRaf);

      // Sinkronkan klik navigasi Floating Dock dengan Lenis
      document.querySelectorAll('.dock-link[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
          const targetId = link.getAttribute('href');
          const targetEl = targetId ? document.querySelector(targetId) : null;
          if (targetEl) {
            e.preventDefault();
            lenis.scrollTo(targetEl, { offset: -16 });
          }
        });
      });

      // Hentikan inertia scroll saat modal terbuka tanpa memicu lompatan layout
      document.querySelectorAll('.modal').forEach((modalEl) => {
        modalEl.addEventListener('show.bs.modal', () => lenis.stop());
        modalEl.addEventListener('hidden.bs.modal', () => lenis.start());
      });
    }

    // Gandakan item filmstrip otomatis agar menutup penuh layar laptop/monitor lebar
    const filmstripTrack = document.getElementById('filmstripTrack');
    if (filmstripTrack && filmstripTrack.children.length > 0) {
      const baseItems = Array.from(filmstripTrack.children).slice(0, 5);
      while (filmstripTrack.scrollWidth < window.innerWidth * 2.4) {
        baseItems.forEach((item) => {
          const clone = item.cloneNode(true);
          filmstripTrack.appendChild(clone);
        });
      }
    }

    const animatedSelector = [
      '.reveal',
      '.reveal-left',
      '.reveal-right',
      '.reveal-story-left',
      '.reveal-story-right',
      '.reveal-zoom',
      '.reveal-curtain',
      '.reveal-couple',
      '.reveal-connector'
    ].join(', ');

    const storySteps = Array.from(document.querySelectorAll('.story-step'));
    const targets = Array.from(document.querySelectorAll(animatedSelector)).filter(
      (el) => !el.classList.contains('story-step') && !el.closest('.story-step')
    );

    const storyTimeline = document.getElementById('storyTimeline');
    const sections = document.querySelectorAll('header[id], section[id]');
    const dockLinks = document.querySelectorAll('.dock-link[href^="#"]');
    const monogramWatermark = document.querySelector('.monogram-watermark');

    let scrollTicking = false;

    function updateScrollAnimations() {
      scrollTicking = false;
      const scrollY = window.scrollY;
      const vh = window.innerHeight;

      const enterTopLimit = vh * 0.92;
      const enterBottomLimit = vh * 0.08;
      const exitBuffer = 45;

      // 1. Transisi elemen umum
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const isVisible = el.classList.contains('visible');

        if (!isVisible) {
          if (rect.top < enterTopLimit && rect.bottom > enterBottomLimit) {
            el.classList.add('visible');
          }
        } else if (rect.bottom < -exitBuffer || rect.top > vh + exitBuffer) {
          el.classList.remove('visible');
        }
      });

      // 2. Transisi card Love Story muncul berurutan satu per satu
      const newlyVisibleSteps = [];
      storySteps.forEach((step) => {
        const rect = step.getBoundingClientRect();
        const isVisible = step.classList.contains('visible');

        if (!isVisible) {
          if (rect.top < enterTopLimit && rect.bottom > enterBottomLimit) {
            newlyVisibleSteps.push(step);
          }
        } else if (rect.bottom < -exitBuffer || rect.top > vh + exitBuffer) {
          step.classList.remove('visible');
          step.style.setProperty('--story-delay', '0s');
        }
      });

      newlyVisibleSteps.forEach((step, idx) => {
        step.style.setProperty('--story-delay', `${idx * 0.26}s`);
        step.classList.add('visible');
      });

      // 3. Garis progres vertikal Love Story
      if (storyTimeline) {
        const rect = storyTimeline.getBoundingClientRect();
        const triggerPoint = vh * 0.68;
        const rawProgress = ((triggerPoint - rect.top) / rect.height) * 100;
        const clamped = Math.max(0, Math.min(100, rawProgress));
        storyTimeline.style.setProperty('--timeline-progress', `${clamped}%`);
      }

      // 4. Parallax halus monogram watermark
      if (monogramWatermark) {
        monogramWatermark.style.setProperty('--watermark-y', `${scrollY * 0.08}px`);
      }

      // 5. Sinkronisasi Floating Dock
      let currentId = 'home';
      sections.forEach((sec) => {
        const top = sec.offsetTop - vh * 0.35;
        if (scrollY >= top) {
          currentId = sec.getAttribute('id');
        }
      });

      dockLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
      });
    }

    function requestScrollUpdate() {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollAnimations);
      }
    }

    if (window.weddingLenis) {
      window.weddingLenis.on('scroll', requestScrollUpdate);
    }
    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', requestScrollUpdate, { passive: true });
    updateScrollAnimations();
  }

  // Efek sorot kaca lembut saat kursor bergerak di desktop
  document.querySelectorAll('.liquid-glass').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });

  // Kilau holografik pada VIP Guest E-Pass
  const vipEpassCard = document.querySelector('.vip-epass-card');
  if (vipEpassCard) {
    const updateFoil = (clientX, clientY) => {
      const rect = vipEpassCard.getBoundingClientRect();
      vipEpassCard.style.setProperty('--foil-x', `${clientX - rect.left}px`);
      vipEpassCard.style.setProperty('--foil-y', `${clientY - rect.top}px`);
    };
    vipEpassCard.addEventListener('mousemove', (e) => updateFoil(e.clientX, e.clientY));
    vipEpassCard.addEventListener('touchmove', (e) => {
      if (e.touches[0]) updateFoil(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
  }

  // =========================================================
  // 6. COUNTDOWN TIMER REAL-TIME & SIMPAN KALENDER (.ICS)
  // =========================================================
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');

  function updateDigit(el, val) {
    if (!el) return;
    const str = String(val).padStart(2, '0');
    if (el.textContent !== str) {
      el.textContent = str;
      el.classList.remove('digit-pop');
      void el.offsetWidth;
      el.classList.add('digit-pop');
    }
  }

  function tickCountdown() {
    const diff = Math.max(0, WEDDING_TARGET_DATE - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    updateDigit(cdDays, days);
    updateDigit(cdHours, hours);
    updateDigit(cdMinutes, minutes);
    updateDigit(cdSeconds, seconds);
  }

  tickCountdown();
  setInterval(tickCountdown, 1000);

  const downloadIcsBtn = document.getElementById('downloadIcsBtn');
  if (downloadIcsBtn) {
    downloadIcsBtn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//The Wedding of Raka & Nadya//ID',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:raka-nadya-wedding-20261219@raka-nadya.pages.dev',
        'DTSTAMP:20261201T000000Z',
        'DTSTART:20261219T010000Z',
        'DTEND:20261219T073000Z',
        'SUMMARY:The Wedding of Raka & Nadya',
        'DESCRIPTION:Acara Akad Nikah (08.00 - 10.00 WIB) & Resepsi Pernikahan (11.30 - 14.30 WIB) Raka & Nadya.',
        'LOCATION:Masjid Agung Al-Azhar & The Glass House Hall, Kebayoran Baru, Jakarta Selatan',
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'The-Wedding-of-Raka-Nadya.ics';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  // =========================================================
  // 7. PETA INTERAKTIF, LIGHTBOX GALERI ANTI-KEDIP & SALIN REKENING
  // =========================================================
  const venueMapFrame = document.getElementById('venueMapFrame');
  const mapSwitchBtns = document.querySelectorAll('.map-switch-btn');

  mapSwitchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mapSwitchBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (venueMapFrame && btn.dataset.map) {
        venueMapFrame.src = btn.dataset.map;
      }
    });
  });

  const galleryModalEl = document.getElementById('galleryModal');
  const modalPreviewImg = document.getElementById('modalPreviewImg');
  const modalPreviewCaption = document.getElementById('modalPreviewCaption');

  if (galleryModalEl && modalPreviewImg) {
    galleryModalEl.addEventListener('show.bs.modal', (event) => {
      const trigger = event.relatedTarget;
      if (!trigger) return;

      const nextSrc = trigger.dataset.img || '';
      const nextCaption = trigger.dataset.caption || '';

      if (modalPreviewCaption) {
        modalPreviewCaption.textContent = nextCaption;
      }

      if (!nextSrc) return;

      modalPreviewImg.style.opacity = '0';
      const preloader = new Image();
      preloader.onload = () => {
        modalPreviewImg.src = nextSrc;
        requestAnimationFrame(() => {
          modalPreviewImg.style.opacity = '1';
        });
      };
      preloader.onerror = () => {
        modalPreviewImg.src = nextSrc;
        modalPreviewImg.style.opacity = '1';
      };
      preloader.src = nextSrc;
    });

    galleryModalEl.addEventListener('hidden.bs.modal', () => {
      modalPreviewImg.style.opacity = '0';
      modalPreviewImg.removeAttribute('src');
      if (modalPreviewCaption) {
        modalPreviewCaption.textContent = '';
      }
    });
  }

  // =========================================================
  // 7B. BUKA / TUTUP MENU WEDDING GIFT SAAT TOMBOL DIKLIK
  // =========================================================
  const toggleGiftBtn = document.getElementById('toggleGiftBtn');
  const giftRevealWrapper = document.getElementById('giftRevealWrapper');

  if (toggleGiftBtn && giftRevealWrapper) {
    toggleGiftBtn.addEventListener('click', () => {
      const isOpen = giftRevealWrapper.classList.toggle('is-open');
      toggleGiftBtn.setAttribute('aria-expanded', String(isOpen));
      giftRevealWrapper.setAttribute('aria-hidden', String(!isOpen));

      toggleGiftBtn.innerHTML = isOpen
        ? '<i class="bi bi-chevron-up me-2"></i><span>Sembunyikan</span>'
        : '<i class="bi bi-gift me-2"></i><span>Klik Disini</span>';
    });
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetEl = document.getElementById(btn.dataset.target);
      if (!targetEl) return;
      navigator.clipboard.writeText(targetEl.textContent.trim());
      const origHtml = btn.innerHTML;
      btn.innerHTML = '<i class="bi bi-check2 me-1"></i>Tersalin';
      setTimeout(() => {
        btn.innerHTML = origHtml;
      }, 1600);
    });
  });

  // =========================================================
  // 8. RSVP & UCAPAN DOA (TERHUBUNG GOOGLE SHEETS)
  // =========================================================
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpLockedBox = document.getElementById('rsvpLockedBox');
  const lockedGuestName = document.getElementById('lockedGuestName');
  const lockedGuestStatus = document.getElementById('lockedGuestStatus');
  const wishesContainer = document.getElementById('wishesContainer');
  const wishCountEl = document.getElementById('wishCount');
  const hadirCountEl = document.getElementById('hadirCount');
  const berhalanganCountEl = document.getElementById('berhalanganCount');

  const defaultWishes = [
    {
      name: 'Budi Santoso, S.T.',
      status: 'Hadir',
      message: 'Selamat menempuh hidup baru Raka & Nadya! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.',
      time: 'Baru saja'
    },
    {
      name: 'Dewi Kartika',
      status: 'Hadir',
      message: 'Barakallah untuk kalian berdua. Lancar sampai hari H dan bahagia selamanya.',
      time: '1 jam lalu'
    }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getStoredWishes() {
    try {
      const raw = localStorage.getItem(WISHES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return defaultWishes;
  }

  function renderWishes(list) {
    if (!wishesContainer) return;
    let hadirTotal = 0;
    let berhalanganTotal = 0;

    list.forEach((item) => {
      const st = String(item.status || '').toLowerCase();
      if (st === 'hadir') hadirTotal++;
      else berhalanganTotal++;
    });

    if (wishCountEl) wishCountEl.textContent = `${list.length} Ucapan`;
    if (hadirCountEl) hadirCountEl.textContent = hadirTotal;
    if (berhalanganCountEl) berhalanganCountEl.textContent = berhalanganTotal;

    wishesContainer.innerHTML = list
      .map((item, idx) => {
        const isHadir = String(item.status || '').toLowerCase() === 'hadir';
        const badgeClass = isHadir ? 'text-bg-success' : 'text-bg-secondary';
        return `
          <div class="wish-card-item p-3 rounded-4" style="animation-delay: ${Math.min(idx * 0.08, 0.45)}s;">
            <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
              <strong class="small">${escapeHtml(item.name)}</strong>
              <span class="badge rounded-pill ${badgeClass}" style="font-size: 0.7rem;">${escapeHtml(item.status)}</span>
            </div>
            <p class="small muted-text mb-1">${escapeHtml(item.message)}</p>
            <small class="muted-text opacity-75" style="font-size: 0.7rem;">${escapeHtml(item.time || 'Baru saja')}</small>
          </div>
        `;
      })
      .join('');
  }

  function checkDeviceLock() {
    if (ALLOW_MULTIPLE_RSVP) return;
    try {
      const saved = JSON.parse(localStorage.getItem(DEVICE_LOCK_KEY) || 'null');
      if (saved && rsvpForm && rsvpLockedBox) {
        rsvpForm.classList.add('d-none');
        rsvpLockedBox.classList.remove('d-none');
        if (lockedGuestName) lockedGuestName.textContent = saved.name;
        if (lockedGuestStatus) lockedGuestStatus.textContent = saved.status;
      }
    } catch (e) {}
  }

  async function loadWishes() {
    const localList = getStoredWishes();
    renderWishes(localList);

    if (!GAS_WEBAPP_URL || !GAS_WEBAPP_URL.startsWith('http')) return;

    try {
      const fetchUrl = `${GAS_WEBAPP_URL}${GAS_WEBAPP_URL.includes('?') ? '&' : '?'}t=${Date.now()}`;
      const res = await fetch(fetchUrl);
      const json = await res.json();
      const rawList = Array.isArray(json)
        ? json
        : (json && (json.data || json.wishes || json.records || json.result));

      if (Array.isArray(rawList) && rawList.length > 0) {
        const normalized = rawList.map((item) => ({
          name: item.name || item.nama || 'Tamu',
          status: item.status || item.kehadiran || 'Hadir',
          message: item.message || item.ucapan || '',
          time: item.time || item.waktu || 'Baru saja'
        }));
        localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(normalized));
        renderWishes(normalized);
      }
    } catch (err) {
      console.error('Gagal memuat ucapan dari Google Sheets:', err);
    }
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameEl = document.getElementById('senderName');
      const statusEl = document.getElementById('attendanceStatus');
      const messageEl = document.getElementById('wishMessage');
      const submitBtn = rsvpForm.querySelector('button[type="submit"]');

      const name = nameEl ? nameEl.value.trim() : '';
      const status = statusEl ? statusEl.value : 'Hadir';
      const message = messageEl ? messageEl.value.trim() : '';
      if (!name || !message) return;

      const origBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Mengirim...';
      }

      const newEntry = {
        name,
        nama: name,
        status,
        kehadiran: status,
        message,
        ucapan: message,
        time: 'Baru saja'
      };

      const currentList = getStoredWishes();
      const updatedList = [newEntry, ...currentList];
      localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(updatedList));

      if (!ALLOW_MULTIPLE_RSVP) {
        localStorage.setItem(DEVICE_LOCK_KEY, JSON.stringify({ name, status }));
      }

      renderWishes(updatedList);

      if (GAS_WEBAPP_URL && GAS_WEBAPP_URL.startsWith('http')) {
        try {
          await fetch(GAS_WEBAPP_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(newEntry)
          });
          setTimeout(loadWishes, 1800);
        } catch (err) {
          console.error('Gagal mengirim RSVP ke Google Sheets:', err);
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origBtnHtml;
      }

      if (ALLOW_MULTIPLE_RSVP) {
        if (messageEl) messageEl.value = '';
      } else {
        checkDeviceLock();
      }
    });
  }

  checkDeviceLock();
  loadWishes();

  // =========================================================
  // 9. SCROLL TOUCH & TOMBOL GULIR KE BAWAH OTOMATIS UNTUK MODAL
  // =========================================================
  document.querySelectorAll('.modal').forEach((modalEl) => {
    const modalDialog = modalEl.querySelector('.modal-dialog');
    const modalContent = modalEl.querySelector('.modal-content');
    const scrollTarget = modalEl.querySelector('.modal-body') || modalContent;
    if (!modalDialog || !modalContent || !scrollTarget) return;

    modalEl.setAttribute('data-lenis-prevent', '');
    modalDialog.setAttribute('data-lenis-prevent', '');
    modalContent.setAttribute('data-lenis-prevent', '');
    scrollTarget.setAttribute('data-lenis-prevent', '');

    const scrollBtn = document.createElement('button');
    scrollBtn.type = 'button';
    scrollBtn.className = 'modal-scroll-cue-btn';
    scrollBtn.innerHTML = '<i class="bi bi-arrow-down-circle-fill"></i><span>Gulir ke Bawah</span>';
    modalDialog.appendChild(scrollBtn);

    const updateScrollBtn = () => {
      const hasOverflow = scrollTarget.scrollHeight > scrollTarget.clientHeight + 8;
      modalContent.classList.toggle('has-scroll-cue', hasOverflow);

      if (!hasOverflow) {
        scrollBtn.classList.remove('is-visible');
        return;
      }

      scrollBtn.classList.add('is-visible');
      const atBottom = scrollTarget.scrollTop + scrollTarget.clientHeight >= scrollTarget.scrollHeight - 14;

      if (atBottom) {
        scrollBtn.dataset.dir = 'up';
        scrollBtn.innerHTML = '<i class="bi bi-arrow-up-circle-fill"></i><span>Ke Atas</span>';
      } else {
        scrollBtn.dataset.dir = 'down';
        scrollBtn.innerHTML = '<i class="bi bi-arrow-down-circle-fill"></i><span>Gulir ke Bawah</span>';
      }
    };

    scrollBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (scrollBtn.dataset.dir === 'up') {
        scrollTarget.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const step = Math.max(280, Math.round(scrollTarget.clientHeight * 0.65));
        scrollTarget.scrollBy({ top: step, behavior: 'smooth' });
      }
    });

    scrollTarget.addEventListener('scroll', updateScrollBtn, { passive: true });
    scrollTarget.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });

    modalEl.addEventListener('show.bs.modal', () => {
      scrollTarget.scrollTop = 0;
      if (window.weddingLenis) window.weddingLenis.stop();
    });

    modalEl.addEventListener('shown.bs.modal', () => {
      updateScrollBtn();
      setTimeout(updateScrollBtn, 120);
      setTimeout(updateScrollBtn, 320);
    });

    modalEl.addEventListener('hidden.bs.modal', () => {
      if (window.weddingLenis) window.weddingLenis.start();
    });

    window.addEventListener('resize', updateScrollBtn, { passive: true });
  });
});