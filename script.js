// 1. Parameter URL (?to=Nama+Tamu & ?template=jawa/bali/minang/sunda/nusantara/midnight/emerald/default)
const urlParams = new URLSearchParams(window.location.search);
const guestParam = urlParams.get('to');
const templateParam = urlParams.get('template') || urlParams.get('theme');

// Kunci template otomatis jika tautan memiliki parameter tamu (?to=), ?template=, atau ?lock=1
const isTemplateLocked = Boolean(templateParam || guestParam || urlParams.get('lock') === '1');

if (guestParam) {
  document.getElementById('guestNameDisplay').textContent = guestParam;
  document.getElementById('senderName').value = guestParam;
}

// 2. Pengatur Template Budaya & Modern Mewah
const TEMPLATE_CONFIG = {
  default: {
    label: 'Modern Blush',
    opening: '',
    closing: '',
    petals: ['#f9a8d4', '#f472b6', '#e9d5ff', '#fbcfe8', '#ffffff']
  },
  jawa: {
    label: 'Adat Jawa',
    opening: 'Assalamu’alaikum Wr. Wb. • Rahayu Sagung Dumadi',
    closing: 'Matur Nuwun • Rahayu',
    petals: ['#fef3c7', '#fcd34d', '#d97706', '#fffbeb', '#f59e0b']
  },
  bali: {
    label: 'Adat Bali',
    opening: 'Om Swastiastu',
    closing: 'Om Shanti, Shanti, Shanti Om',
    petals: ['#fef08a', '#f59e0b', '#dc2626', '#fffbeb', '#fbbf24']
  },
  minang: {
    label: 'Adat Minang',
    opening: 'Assalamu’alaikum Warahmatullahi Wabarakatuh',
    closing: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh',
    petals: ['#fda4af', '#be123c', '#facc15', '#fef08a', '#fff1f2']
  },
  sunda: {
    label: 'Adat Sunda',
    opening: 'Assalamu’alaikum Wr. Wb. • Sampurasun',
    closing: 'Hatur Nuhun • Rampes',
    petals: ['#99f6e4', '#2dd4bf', '#fde68a', '#ffffff', '#5eead4']
  },
  nusantara: {
    label: 'Adat Nusantara',
    opening: 'Salam Sejahtera & Rahayu',
    closing: 'Terima Kasih & Salam Hangat',
    petals: ['#93c5fd', '#60a5fa', '#fde047', '#dbeafe', '#ffffff']
  },
  midnight: {
    label: 'Midnight Gold',
    opening: '',
    closing: '',
    petals: ['#fde047', '#eab308', '#fef9c3', '#f59e0b', '#ffffff']
  },
  emerald: {
    label: 'Modern Emerald',
    opening: '',
    closing: '',
    petals: ['#6ee7b7', '#34d399', '#a7f3d0', '#99f6e4', '#ffffff']
  }
};

const templateCards = document.querySelectorAll('.template-choice-card');
const activeThemeLabel = document.getElementById('activeThemeLabel');
const openingGreetingEl = document.getElementById('culturalOpeningGreeting');
const closingGreetingEl = document.getElementById('culturalClosingGreeting');
const openThemeStudioBtn = document.getElementById('openThemeStudioBtn');
const themeStudioModal = document.getElementById('themeStudioModal');

function applyWeddingTemplate(templateKey, persistToStorage = true) {
  const key = TEMPLATE_CONFIG[templateKey] ? templateKey : 'default';
  const cfg = TEMPLATE_CONFIG[key];

  if (key === 'default') {
    document.documentElement.removeAttribute('data-template');
  } else {
    document.documentElement.setAttribute('data-template', key);
  }

  if (activeThemeLabel) {
    activeThemeLabel.textContent = cfg.label;
  }

  if (openingGreetingEl) {
    if (cfg.opening) {
      openingGreetingEl.textContent = cfg.opening;
      openingGreetingEl.classList.remove('d-none');
    } else {
      openingGreetingEl.classList.add('d-none');
    }
  }

  if (closingGreetingEl) {
    if (cfg.closing) {
      closingGreetingEl.textContent = cfg.closing;
      closingGreetingEl.classList.remove('d-none');
    } else {
      closingGreetingEl.classList.add('d-none');
    }
  }

  templateCards.forEach((card) => {
    card.classList.toggle('active', card.getAttribute('data-template') === key);
  });

  if (persistToStorage && !isTemplateLocked) {
    localStorage.setItem('wedding_luxury_template', key);
  }
}

if (isTemplateLocked) {
  // Terapkan template pilihan pengundang secara permanen & hapus kontrol ubah tema
  const lockedKey = templateParam || 'default';
  applyWeddingTemplate(lockedKey, false);

  if (openThemeStudioBtn) openThemeStudioBtn.remove();
  if (themeStudioModal) themeStudioModal.remove();
} else {
  // Mode preview untuk pemilik acara (akses langsung tanpa parameter tamu)
  const previewTemplate = localStorage.getItem('wedding_luxury_template') || 'default';
  applyWeddingTemplate(previewTemplate, true);

  templateCards.forEach((card) => {
    card.addEventListener('click', () => {
      const selected = card.getAttribute('data-template');
      applyWeddingTemplate(selected, true);
      if (!document.body.classList.contains('locked')) {
        launchFlowerPetals(24);
      }
    });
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

// 5. Buka Sampul Undangan, Mulai Musik & Taburkan Kelopak Bunga Sesuai Template
function launchFlowerPetals(count = 42) {
  const container = document.getElementById('petalContainer');
  if (!container) return;

  const activeKey = document.documentElement.getAttribute('data-template') || 'default';
  const colors = (TEMPLATE_CONFIG[activeKey] || TEMPLATE_CONFIG.default).petals;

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
        <path d="M16 2C23 7 28 15 24 23C21 28 16 30 16 30C16 30 11 28 8 23C4 15 9 7 16 2Z" fill="${color}" fill-opacity="0.92"/>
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
  document.documentElement.classList.remove('is-locked');
  document.body.classList.remove('locked');
  document.body.classList.add('invitation-ready');
  window.scrollTo(0, 0);
  setMusicState(true);
  launchFlowerPetals(42);
});
// 6. Hitung Mundur Acara dengan Animasi Pop Lembut pada Angka
const targetDate = new Date('2026-12-19T08:00:00+07:00').getTime();
function setDigitWithPop(id, value) {
  const el = document.getElementById(id);
  if (!el || el.textContent === value) return;
  el.textContent = value;
  el.classList.remove('digit-pop');
  void el.offsetWidth;
  el.classList.add('digit-pop');
}

function updateCountdown() {
  const diff = Math.max(0, targetDate - Date.now());
  setDigitWithPop('cd-days', String(Math.floor(diff / 86400000)).padStart(2, '0'));
  setDigitWithPop('cd-hours', String(Math.floor((diff / 3600000) % 24)).padStart(2, '0'));
  setDigitWithPop('cd-minutes', String(Math.floor((diff / 60000) % 60)).padStart(2, '0'));
  setDigitWithPop('cd-seconds', String(Math.floor((diff / 1000) % 60)).padStart(2, '0'));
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
  card.className = 'wish-card-item p-3 rounded-4';
  card.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-1">
      <div>
        <strong class="small">${escapeHtml(item.nama)}</strong>
        ${item.waktu ? `<small class="muted-text ms-2" style="font-size: 0.72rem;">${escapeHtml(item.waktu)}</small>` : ''}
      </div>
      <span class="badge rounded-pill ${badgeClass} bg-opacity-75">${escapeHtml(item.kehadiran)}</span>
    </div>
    <p class="small muted-text mb-0">${escapeHtml(item.ucapan)}</p>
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
        wishesContainer.innerHTML = '<div class="text-center muted-text small py-4">Belum ada ucapan. Jadilah yang pertama mengirim doa!</div>';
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

// 11. Animasi Scroll Reveal Multi-Arah & Active Dock Indicator
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom').forEach((el) => observer.observe(el));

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

// 12. Sembunyikan otomatis badge bawaan yang menutupi navbar
function hideInjectedBadge() {
  const allowedFixed = ['openThemeStudioBtn', 'coverOverlay', 'galleryModal', 'petalContainer', 'themeStudioModal'];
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