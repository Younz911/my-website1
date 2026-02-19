/* script.js — Luxury 3D Wedding Invitation */

const CONFIG = {
  tanggalNikah:       new Date(2026, 5, 14, 8, 0, 0),   // 14 Juni 2026 — ganti sesuai tanggal asli
  tanggalMulaiHitung: new Date(2025, 11, 1),              // titik awal progress bar
  partikelJumlah:     120,
  tiltIntensitas:     12,
};

// ── CURTAIN OPENING ──────────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('curtain').classList.add('open');
    setTimeout(() => document.getElementById('curtain')?.remove(), 3200);
  }, 2000);
});

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

// ── THREE.JS PARTICLES ───────────────────────────────
(function initThreeJS() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  camera.position.z = 5;

  const makeParticles = (count, spread, color, size, opacity) => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * spread;
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity, sizeAttenuation: true }));
  };

  const particles    = makeParticles(CONFIG.partikelJumlah, 20, 0xC9A84C, 0.05, 0.6);
  const highlights   = makeParticles(30, 15, 0xE8D07A, 0.08, 0.85);
  scene.add(particles, highlights);

  let scrollY = 0, mouseX = 0;
  window.addEventListener('scroll',    () => { scrollY = window.scrollY; });
  window.addEventListener('mousemove', e  => { mouseX = (e.clientX / innerWidth - 0.5) * 0.5; });

  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    particles.rotation.y = t * 0.02;
    particles.rotation.x = t * 0.01;
    camera.position.y    = -scrollY * 0.001;
    camera.position.x   += (mouseX - camera.position.x) * 0.05;
    camera.rotation.y    = mouseX * 0.1;
    renderer.render(scene, camera);
  })();

  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
})();

// ── CARD TILT 3D ─────────────────────────────────────
function initTilt() {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform .1s ease';
    });
    card.addEventListener('mousemove', e => {
      const { left, top, width, height } = card.getBoundingClientRect();
      const cx = (e.clientX - left) / width  - 0.5;
      const cy = (e.clientY - top)  / height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-cy * CONFIG.tiltIntensitas}deg) rotateY(${cx * CONFIG.tiltIntensitas}deg) translateZ(8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform .5s ease';
      card.style.transform  = 'perspective(800px) rotateX(0) rotateY(0) translateZ(0)';
    });
  });
}
document.addEventListener('DOMContentLoaded', initTilt);

// ── SCROLL REVEAL ────────────────────────────────────
(function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal-section').forEach(el => observer.observe(el));
})();

// ── COUNTDOWN ────────────────────────────────────────
const TOTAL_MS = CONFIG.tanggalNikah - CONFIG.tanggalMulaiHitung;

const captions = [
  'Setiap detik adalah anugerah menuju hari istimewa ✦',
  'Dua jiwa, satu takdir — sudah tertulis di lauh mahfudz',
  'Cinta sejati menanti di ujung penantian yang indah',
  'Semoga Allah meridhoi setiap langkah menuju pelaminan',
];
let captionIdx = 0;

function updateCountdown() {
  const now     = new Date();
  const selisih = CONFIG.tanggalNikah - now;

  if (selisih <= 0) {
    document.querySelector('.countdown-wrap').innerHTML =
      `<p style="font-family:'Playfair Display',serif;font-size:28px;color:#C9A84C;font-style:italic;padding:20px">
        🎉 Alhamdulillah, Hari Bahagia Telah Tiba!
      </p>`;
    document.getElementById('countdown-caption').textContent = '';
    return;
  }

  const pad = n => String(Math.floor(n)).padStart(2, '0');

  const hari  = Math.floor(selisih / 86400000);
  const jam   = Math.floor((selisih % 86400000) / 3600000);
  const menit = Math.floor((selisih % 3600000) / 60000);
  const detik = Math.floor((selisih % 60000) / 1000);

  document.getElementById('cd-hari').textContent  = pad(hari);
  document.getElementById('cd-jam').textContent   = pad(jam);
  document.getElementById('cd-menit').textContent = pad(menit);
  document.getElementById('cd-detik').textContent = pad(detik);

  // Progress bar: sisa waktu / total durasi hitung mundur
  const elapsed = TOTAL_MS - selisih;
  const pct     = Math.max(0, Math.min(100, (elapsed / TOTAL_MS) * 100));

  const setBar = (id, val, max) => {
    const el = document.getElementById(id);
    if (el) el.style.width = ((val / max) * 100) + '%';
  };
  setBar('bar-hari',  hari  % 365, 365);
  setBar('bar-jam',   jam,          24);
  setBar('bar-menit', menit,        60);
  setBar('bar-detik', detik,        60);
}

function rotateCaptions() {
  const el = document.getElementById('countdown-caption');
  if (!el) return;
  el.style.opacity = '0';
  setTimeout(() => {
    el.textContent  = captions[captionIdx % captions.length];
    el.style.opacity = '0.7';
    captionIdx++;
  }, 400);
}

updateCountdown();
setInterval(updateCountdown, 1000);
rotateCaptions();
setInterval(rotateCaptions, 5000);

// ── MUSIC PLAYER ─────────────────────────────────────
let musikBerjalan = false;
const audio     = document.getElementById('bg-music');
const musicBtn  = document.getElementById('music-btn');
const musicIcon = document.getElementById('music-icon');

if (audio) audio.volume = 0.4;

function toggleMusic() {
  if (musikBerjalan) {
    audio.pause();
    musikBerjalan = false;
    musicIcon.textContent = '♪';
    musicBtn.classList.remove('playing');
  } else {
    audio.play().catch(() => {});
    musikBerjalan = true;
    musicIcon.textContent = '♫';
    musicBtn.classList.add('playing');
  }
}

// ── AMPLOP DIGITAL ───────────────────────────────────
function salinRek(idElemen, tombol) {
  const nomor = document.getElementById(idElemen).textContent.replace(/\s/g, '');
  navigator.clipboard.writeText(nomor)
    .then(() => {
      const teksAsli     = tombol.textContent;
      tombol.textContent = '✓ Tersalin!';
      tombol.classList.add('copied');
      setTimeout(() => {
        tombol.textContent = teksAsli;
        tombol.classList.remove('copied');
      }, 2000);
    })
    .catch(() => alert('Nomor: ' + nomor));
}

// ── UCAPAN & RSVP ────────────────────────────────────
const daftarUcapan = [
  { nama: 'Keluarga H. Budi Santoso', pesan: 'Barakallahu lakuma wa baraka alaikuma wa jamaa bainakuma fi khair. Aamiin 🤲', hadir: 'hadir' },
  { nama: 'Sahabat Seperjuangan',     pesan: 'Selamat menempuh hidup baru! Semoga menjadi keluarga yang penuh berkah 🥂',      hadir: 'hadir' },
];

const labelHadir = { hadir: '✅ Hadir', tidak: '❌ Tidak Hadir', mungkin: '🤔 Belum Pasti' };

function tampilkanUcapan() {
  const list = document.getElementById('ucapan-list');
  if (!list) return;
  list.innerHTML = daftarUcapan.map(u => `
    <div class="ucapan-item">
      <div class="sender">${u.nama}</div>
      <div class="msg">${u.pesan || '—'}</div>
      ${u.hadir ? `<div class="hadir">${labelHadir[u.hadir] || ''}</div>` : ''}
    </div>
  `).join('');
}

function kirimUcapan(event) {
  event.preventDefault();
  const nama  = document.getElementById('inp-nama').value.trim();
  const pesan = document.getElementById('inp-pesan').value.trim();
  const hadir = document.getElementById('inp-hadir').value;

  if (!nama) return alert('Nama tidak boleh kosong!');

  daftarUcapan.unshift({ nama, pesan, hadir });
  tampilkanUcapan();

  document.getElementById('inp-nama').value  = '';
  document.getElementById('inp-pesan').value = '';
  document.getElementById('inp-hadir').value = '';

  alert(`Jazakallah khairan, ${nama}! ✦`);
  document.getElementById('ucapan-list').scrollIntoView({ behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', tampilkanUcapan);

// ── FALLING FLOWERS ──────────────────────────────────
(function initFlowers() {
  const PETALS = ['🌸', '🌺', '✿', '❀', '🌼', '🪷'];
  const COUNT  = 18;

  function createPetal() {
    const el = document.createElement('div');
    el.className   = 'petal';
    el.textContent = PETALS[Math.floor(Math.random() * PETALS.length)];

    const size     = Math.random() * 18 + 10;
    const startX   = Math.random() * 100;
    const duration = Math.random() * 8 + 7;
    const delay    = Math.random() * 10;
    const swing    = Math.random() * 120 + 60;
    const rotation = Math.random() * 720 - 360;

    el.style.cssText = `
      left: ${startX}vw;
      font-size: ${size}px;
      animation-duration: ${duration}s;
      animation-delay: -${delay}s;
      --swing: ${swing}px;
      --rotation: ${rotation}deg;
    `;

    document.body.appendChild(el);

    el.addEventListener('animationiteration', () => {
      el.style.left              = Math.random() * 100 + 'vw';
      el.style.fontSize          = (Math.random() * 18 + 10) + 'px';
      el.style.animationDuration = (Math.random() * 8 + 7) + 's';
      el.style.setProperty('--swing',    (Math.random() * 120 + 60) + 'px');
      el.style.setProperty('--rotation', (Math.random() * 720 - 360) + 'deg');
    });
  }

  for (let i = 0; i < COUNT; i++) createPetal();
})();