const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.navlinks');
const links = document.querySelectorAll('.navlinks a');
const buttons = document.querySelectorAll('.filter-button');
const cards = document.querySelectorAll('.skill-card');
const progress = document.querySelector('.scroll-progress');
const revealItems = document.querySelectorAll('.reveal');
const canvas = document.querySelector('.signal-canvas');

toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});

links.forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  });
});

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    cards.forEach((card) => {
      const categories = card.dataset.category || '';
      card.classList.toggle('is-hidden', filter !== 'all' && !categories.includes(filter));
    });
  });
});

const reveal = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      reveal.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealItems.forEach((item, index) => {
  item.style.transitionDelay = (Math.min(index % 6, 5) * 60) + 'ms';
  reveal.observe(item);
});

function updateProgress() {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const pct = total > 0 ? (window.scrollY / total) * 100 : 0;
  progress.style.width = pct + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ctx = canvas.getContext('2d');
  const palette = ['#e50914', '#ff3131', '#ffffff', '#5a5a62'];
  let width = 0;
  let height = 0;
  let points = [];

  function resize() {
    width = canvas.width = Math.floor(window.innerWidth * window.devicePixelRatio);
    height = canvas.height = Math.floor(window.innerHeight * window.devicePixelRatio);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    const count = Math.min(36, Math.max(18, Math.floor(window.innerWidth / 42)));
    points = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.26 * window.devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.26 * window.devicePixelRatio,
      color: palette[index % palette.length]
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, width, height);
    for (const point of points) {
      point.x += point.vx;
      point.y += point.vy;
      if (point.x < 0 || point.x > width) point.vx *= -1;
      if (point.y < 0 || point.y > height) point.vy *= -1;
    }
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const a = points[i];
        const b = points[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const limit = 160 * window.devicePixelRatio;
        if (dist < limit) {
          ctx.globalAlpha = (1 - dist / limit) * 0.18;
          ctx.strokeStyle = i % 4 === 0 ? '#e50914' : '#ffffff';
          ctx.lineWidth = 1 * window.devicePixelRatio;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = points[i].color === '#ffffff' ? 0.42 : 0.72;
      ctx.fillStyle = points[i].color;
      ctx.fillRect(points[i].x - 1.4, points[i].y - 1.4, 2.8, 2.8);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  frame();
}