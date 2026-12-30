// Sin librerías. Sin JavaScript, la página se lee completa con la primera escena.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

const menu = $('.menu'), nav = $('#nav');
const abrir = (si) => { nav.classList.toggle('abierto', si); menu.setAttribute('aria-expanded', String(si)); };
menu.addEventListener('click', () => abrir(!nav.classList.contains('abierto')));
nav.addEventListener('click', () => abrir(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('abierto')) { abrir(false); menu.focus(); } });
new IntersectionObserver(([e]) => $('.cabeza').classList.toggle('lejos', !e.isIntersecting), { rootMargin: '-68px 0px 0px' }).observe($('.portada'));

const secciones = new IntersectionObserver((l) => l.forEach((e) => { const a = $(`#nav a[href="#${e.target.id}"]`); if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }), { rootMargin: '-50% 0px -50%' });
$$('#nav a').forEach((a) => secciones.observe($(a.getAttribute('href'))));
const una = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vista'); una.unobserve(e.target); } }), { threshold: 0.25 });
$$('.tiempo, .perfil dl').forEach((x) => una.observe(x));

// La dirección falsa se escribe letra por letra; los trozos impares son los que engañan.
$$('[data-letras]').forEach((p) => { let i = 0; p.dataset.letras.split('|').forEach((t, k) => { const letras = [...t].map((l) => { const s = document.createElement('span'); s.textContent = l; s.style.setProperty('--i', i++); return s; }); if (k % 2) { const m = document.createElement('mark'); m.append(...letras); p.append(m); } else p.append(...letras); }); });

// ---------- Recorrido del ataque: avanza solo mientras se ve, y se detiene al elegir un paso o al pausar ----------
const demo = $('.demo'), pasos = $$('.ruta button'), escenas = $$('.escena'), pausa = $('.pausa'), DURA = 6500;
let actual = 0, llevado = 0, antes = 0, andando = false, visible = false;
function mostrar(n) {
  actual = n; llevado = 0;
  pasos.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; b.classList.toggle('paso', i < n); b.style.setProperty('--v', i < n ? 1 : 0); });
  escenas.forEach((e, i) => { e.hidden = i !== n; e.classList.toggle('activa', i === n); });
  demo.dataset.paso = pasos[n].textContent.trim();
}
function cuadro(t) {
  if (!andando || !visible) return;
  llevado += Math.min(t - antes, 100); antes = t;
  if (llevado >= DURA) { if (actual === pasos.length - 1) { pasos[actual].style.setProperty('--v', 1); return marcha(false); } mostrar(actual + 1); }
  pasos[actual].style.setProperty('--v', llevado / DURA);
  requestAnimationFrame(cuadro);
}
function marcha(si) {
  andando = si; pausa.textContent = si ? 'Pausar' : actual === pasos.length - 1 ? 'Repetir' : 'Continuar';
  if (si && visible) { antes = performance.now(); requestAnimationFrame(cuadro); }
}
pausa.addEventListener('click', () => { if (!andando && actual === pasos.length - 1) mostrar(0); marcha(!andando); });
pasos.forEach((b, i) => {
  b.addEventListener('click', () => { mostrar(i); marcha(false); });
  b.addEventListener('keydown', (e) => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: pasos.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const d = (n + pasos.length) % pasos.length; mostrar(d); marcha(false); pasos[d].focus(); });
});
mostrar(0);
if (!quieto.matches) { pausa.hidden = false; andando = true; }
escenas[0].classList.remove('activa');
new IntersectionObserver(([e]) => { const entra = e.isIntersecting && !visible; visible = e.isIntersecting; if (entra) { escenas[actual].classList.add('activa'); if (andando) marcha(true); } }, { threshold: 0.35 }).observe(demo);

const copiar = $('.copiar');
if (navigator.clipboard) { copiar.hidden = false; copiar.addEventListener('click', async () => { let t = 'Correo copiado'; try { await navigator.clipboard.writeText($('.correo').textContent); } catch { t = 'No se pudo copiar'; } copiar.textContent = t; $('[role="status"]').textContent = t; setTimeout(() => { copiar.textContent = 'Copiar correo'; }, 2500); }); }
