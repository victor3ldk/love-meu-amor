/* ═══════════════════════════════════════════════════════════
   LOVE SITE — script.js
   100% vanilla JS, compatível com GitHub Pages
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ════════════════════════════════════════════════
   DATAS OFICIAIS (module-level — nunca recriar)
════════════════════════════════════════════════ */
const DATE_CONHECEMOS = new Date(2026, 5,  6,  0, 0, 0); // 06/06/2026
const DATE_FICANDO    = new Date(2026, 5, 27,  0, 0, 0); // 27/06/2026
const DATE_NAMORANDO  = new Date(2026, 6, 11,  0, 0, 0); // 11/07/2026
const DATE_BIRTHDAY   = new Date(2027, 0,  2,  0, 0, 0); // 02/01/2027

/* ════════════════════════════════════════════════
   UTILITÁRIOS
════════════════════════════════════════════════ */
function pad(n) { return String(n).padStart(2, '0'); }

/**
 * Calcula tempo decorrido com meses calendário precisos.
 * Retorna { months, days, hours, minutes, seconds }
 */
function calcElapsed(from) {
  const now = new Date();
  if (now <= from) return { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };

  let months = (now.getFullYear() - from.getFullYear()) * 12
             + (now.getMonth()    - from.getMonth());

  // âncora = from + meses inteiros
  const anchor = new Date(from);
  anchor.setMonth(anchor.getMonth() + months);
  if (anchor > now) { months--; anchor.setMonth(anchor.getMonth() - 1); }

  const diffMs  = now - anchor;
  const diffSec = Math.floor(diffMs / 1000);
  const days    = Math.floor(diffSec / 86400);
  const hours   = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600)  / 60);
  const seconds = diffSec % 60;

  return { months, days, hours, minutes, seconds };
}

/**
 * Formata em linguagem natural:
 * "1 mês, 19 dias, 3 horas, 42 minutos e 15 segundos"
 */
function formatElapsed(t) {
  const parts = [];
  if (t.months  > 0)               parts.push(`${t.months}  ${t.months  === 1 ? 'mês'    : 'meses'}`);
  if (t.days    > 0 || t.months > 0) parts.push(`${t.days}  ${t.days    === 1 ? 'dia'    : 'dias'}`);
  parts.push(`${t.hours}   ${t.hours   === 1 ? 'hora'   : 'horas'}`);
  parts.push(`${t.minutes} ${t.minutes === 1 ? 'minuto' : 'minutos'}`);
  parts.push(`${t.seconds} ${t.seconds === 1 ? 'segundo': 'segundos'}`);
  if (!parts.length) return '0 segundos';
  const last = parts.pop();
  return parts.length ? `${parts.join(', ')} e ${last}` : last;
}

/* ════════════════════════════════════════════════
   1. STARFIELD
════════════════════════════════════════════════ */
function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [];

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    createStars();
  }

  function createStars() {
    stars = [];
    const n = Math.floor((canvas.width * canvas.height) / 3000);
    for (let i = 0; i < n; i++) {
      stars.push({
        x:       Math.random() * canvas.width,
        y:       Math.random() * canvas.height,
        r:       Math.random() * 1.8 + 0.2,
        alpha:   Math.random(),
        speed:   Math.random() * 0.005 + 0.002,
        phase:   Math.random() * Math.PI * 2,
      });
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      const a = 0.3 + 0.7 * Math.abs(Math.sin(s.phase + t * s.speed));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
}

/* ════════════════════════════════════════════════
   2. PARTICLES CANVAS
════════════════════════════════════════════════ */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    spawnParticles();
  }

  function heartX(t) { return 16 * Math.pow(Math.sin(t), 3); }
  function heartY(t) { return -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)); }

  function spawnParticles() {
    particles = [];
    const cx = canvas.width  / 2;
    const cy = canvas.height / 2;
    const scale = Math.min(canvas.width, canvas.height) / 22;
    const count = 220;

    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const tx = cx + heartX(t) * scale;
      const ty = cy + heartY(t) * scale;
      particles.push({
        x:    Math.random() * canvas.width,
        y:    Math.random() * canvas.height,
        tx, ty,
        vx: 0, vy: 0,
        size: Math.random() * 3 + 1,
        color: `hsl(${330 + Math.random() * 40}, 100%, ${60 + Math.random() * 20}%)`,
        alpha: 0,
        gathered: false,
      });
    }
  }

  let frame = 0;
  function draw() {
    animId = requestAnimationFrame(draw);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frame++;

    for (const p of particles) {
      // ease toward target
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      p.vx = p.vx * 0.88 + dx * 0.04;
      p.vy = p.vy * 0.88 + dy * 0.04;
      p.x += p.vx;
      p.y += p.vy;

      const dist = Math.sqrt(dx*dx + dy*dy);
      p.alpha = Math.min(1, p.alpha + 0.015);
      if (dist < 2) p.gathered = true;

      // gentle floating once gathered
      if (p.gathered) {
        p.ty += Math.sin(frame * 0.02 + p.size) * 0.15;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha * 0.9;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
}

/* ════════════════════════════════════════════════
   3. HEART CANVAS (seção final)
════════════════════════════════════════════════ */
function initHeartCanvas() {
  const canvas = document.getElementById('heart-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let petals = [];

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function createPetal() {
    return {
      x:       Math.random() * canvas.width,
      y:       -20,
      size:    Math.random() * 14 + 6,
      speedY:  Math.random() * 1.2 + 0.4,
      speedX:  (Math.random() - 0.5) * 0.6,
      rot:     Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 2,
      alpha:   Math.random() * 0.6 + 0.3,
      hue:     300 + Math.random() * 60,
    };
  }

  function drawHeart(ctx, x, y, size, alpha, hue) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = `hsl(${hue}, 100%, 65%)`;
    ctx.beginPath();
    ctx.arc(-size/4, 0, size/4, 0, Math.PI * 2);
    ctx.arc( size/4, 0, size/4, 0, Math.PI * 2);
    ctx.moveTo(-size/2, 0);
    ctx.lineTo(0, size/2);
    ctx.lineTo(size/2, 0);
    ctx.fill();
    ctx.restore();
  }

  let frame = 0;
  function draw() {
    requestAnimationFrame(draw);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frame++;

    if (frame % 8 === 0 && petals.length < 60) {
      petals.push(createPetal());
    }

    petals = petals.filter(p => p.y < canvas.height + 30);
    for (const p of petals) {
      p.y   += p.speedY;
      p.x   += p.speedX + Math.sin(frame * 0.02 + p.size) * 0.3;
      p.rot += p.rotSpeed;
      drawHeart(ctx, p.x, p.y, p.size, p.alpha, p.hue);
    }
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
}

/* ════════════════════════════════════════════════
   4. CONFETTI (aniversário)
════════════════════════════════════════════════ */
let confettiActive = false;
function startConfetti() {
  if (confettiActive) return;
  confettiActive = true;
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  const pieces = Array.from({ length: 120 }, () => ({
    x:      Math.random() * canvas.width,
    y:      Math.random() * canvas.height - canvas.height,
    w:      Math.random() * 10 + 5,
    h:      Math.random() * 5  + 3,
    color:  `hsl(${Math.random()*360}, 100%, 60%)`,
    rot:    Math.random() * 360,
    speed:  Math.random() * 3 + 1,
    swing:  (Math.random() - 0.5) * 2,
    rotSpd: (Math.random() - 0.5) * 4,
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.y   += p.speed;
      p.x   += p.swing;
      p.rot += p.rotSpd;
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* ════════════════════════════════════════════════
   5. CONTADORES AO VIVO
════════════════════════════════════════════════ */
function initCounters() {
  const elKnow = document.getElementById('counter-conhecemos');
  const elFick = document.getElementById('counter-ficando');
  const elNam  = document.getElementById('counter-namorando');

  function update() {
    if (elKnow) elKnow.textContent = formatElapsed(calcElapsed(DATE_CONHECEMOS));
    if (elFick) elFick.textContent = formatElapsed(calcElapsed(DATE_FICANDO));
    if (elNam)  elNam.textContent  = formatElapsed(calcElapsed(DATE_NAMORANDO));
  }

  update();
  setInterval(update, 1000);
}

/* ════════════════════════════════════════════════
   6. COUNTDOWN — ANIVERSÁRIO
════════════════════════════════════════════════ */
function initBirthday() {
  const elDays = document.getElementById('bd-days');
  const elHrs  = document.getElementById('bd-hours');
  const elMins = document.getElementById('bd-minutes');
  const elSecs = document.getElementById('bd-seconds');
  const cdDiv  = document.getElementById('birthday-countdown');
  const bdDiv  = document.getElementById('birthday-message');

  function update() {
    const now  = new Date();
    const diff = DATE_BIRTHDAY - now;

    if (diff <= 0) {
      // É o aniversário!
      if (cdDiv) cdDiv.style.display = 'none';
      if (bdDiv) bdDiv.style.display = 'block';
      startConfetti();
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days    = Math.floor(totalSec / 86400);
    const hours   = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600)  / 60);
    const seconds = totalSec % 60;

    if (elDays) elDays.textContent = pad(days);
    if (elHrs)  elHrs.textContent  = pad(hours);
    if (elMins) elMins.textContent = pad(minutes);
    if (elSecs) elSecs.textContent = pad(seconds);
  }

  update();
  setInterval(update, 1000);
}

/* ════════════════════════════════════════════════
   7. ENVELOPE / CARTA
════════════════════════════════════════════════ */
function openEnvelope() {
  const env = document.getElementById('envelope');
  const letter = document.getElementById('letter-content');
  if (!env || !letter) return;

  if (env.classList.contains('open')) return; // já aberto

  env.classList.add('open');
  setTimeout(() => {
    env.style.display = 'none';
    letter.style.display = 'block';
  }, 700);
}

/* ════════════════════════════════════════════════
   8. GALERIA — LIGHTBOX
════════════════════════════════════════════════ */
function initGallery() {
  const lightbox = document.getElementById('lightbox');
  const lbImg    = document.getElementById('lightbox-img');
  const lbCap    = document.getElementById('lightbox-caption');

  document.querySelectorAll('.gallery-card').forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const cap = card.querySelector('.gallery-caption');
      if (!img || !lightbox) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      if (lbCap) lbCap.textContent = cap ? cap.textContent : '';
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (lightbox) lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

// Fechar lightbox com ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

/* ════════════════════════════════════════════════
   9. SCROLL REVEAL (Intersection Observer)
════════════════════════════════════════════════ */
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ════════════════════════════════════════════════
   10. MUSIC PLAYER
════════════════════════════════════════════════ */
function initMusicPlayer() {
  const audio    = new Audio('assets/music.mp3');
  audio.loop     = true;
  audio.volume   = 0;
  audio.preload  = 'auto';

  const btnPlay  = document.getElementById('btn-play');
  const btnMute  = document.getElementById('btn-mute');
  const volSlide = document.getElementById('volume-slider');
  const iconPlay = document.getElementById('icon-play');
  const iconPause= document.getElementById('icon-pause');
  const iconSnd  = document.getElementById('icon-sound');
  const iconMute = document.getElementById('icon-mute');
  const eqBars   = document.getElementById('equaliser');

  let isPlaying  = false;
  let isMuted    = false;
  let targetVol  = 0.7;

  function setPlayIcons(playing) {
    iconPlay.style.display  = playing ? 'none'  : 'block';
    iconPause.style.display = playing ? 'block' : 'none';
    eqBars.style.display    = playing ? 'flex'  : 'none';
  }

  function fadeIn(duration = 4000) {
    const step  = 50;
    const delta = targetVol / (duration / step);
    const iv = setInterval(() => {
      audio.volume = Math.min(targetVol, audio.volume + delta);
      if (audio.volume >= targetVol) clearInterval(iv);
    }, step);
  }

  // Auto-play on first user interaction (workaround para políticas de browser)
  function tryAutoPlay() {
    audio.play().then(() => {
      isPlaying = true;
      setPlayIcons(true);
      fadeIn(4000);
    }).catch(() => {
      // silencioso — usuária precisa clicar
    });
  }

  // Tenta após 1s de carregamento
  setTimeout(tryAutoPlay, 1000);

  // Também tenta no primeiro toque/clique
  const firstTouch = () => {
    if (!isPlaying) tryAutoPlay();
    document.removeEventListener('click',     firstTouch);
    document.removeEventListener('touchstart', firstTouch);
  };
  document.addEventListener('click',     firstTouch, { once: true });
  document.addEventListener('touchstart', firstTouch, { once: true });

  // Play / Pause
  btnPlay.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isPlaying) {
      audio.pause();
      isPlaying = false;
      setPlayIcons(false);
    } else {
      audio.play().then(() => {
        isPlaying = true;
        setPlayIcons(true);
        if (audio.volume < 0.05) fadeIn(2000);
      });
    }
  });

  // Mute
  btnMute.addEventListener('click', (e) => {
    e.stopPropagation();
    isMuted = !isMuted;
    audio.muted = isMuted;
    iconSnd.style.display  = isMuted ? 'none'  : 'block';
    iconMute.style.display = isMuted ? 'block' : 'none';
  });

  // Volume slider
  volSlide.addEventListener('input', (e) => {
    e.stopPropagation();
    targetVol    = parseFloat(e.target.value);
    audio.volume = targetVol;
    if (targetVol > 0 && isMuted) {
      isMuted = false;
      audio.muted = false;
      iconSnd.style.display  = 'block';
      iconMute.style.display = 'none';
    }
  });

  // Erro ao carregar (arquivo não existe)
  audio.addEventListener('error', () => {
    const player = document.getElementById('music-player');
    if (player) {
      player.title = 'Adicione assets/music.mp3 para ativar a música';
      player.style.opacity = '0.4';
      player.style.pointerEvents = 'none';
    }
  });
}

/* ════════════════════════════════════════════════
   INIT — DOMContentLoaded
════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  initParticles();
  initHeartCanvas();
  initCounters();
  initBirthday();
  initGallery();
  initReveal();
  initMusicPlayer();
});
