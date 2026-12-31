{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Portada: el logo se pinta una vez y se queda. El texto entra cuando el pincel deja sitio. */
const porta = $('.portada'), peli = $('.pelicula'), base = peli.dataset.ancha, HUECO = 2.25;
const estrecha = matchMedia('(max-width: 619px)').matches, cartel = base + (estrecha ? '-movil.jpg' : '.jpg');
if (estrecha) peli.poster = cartel;
let guardia = 0;
const muestra = () => { clearTimeout(guardia); porta.classList.remove('rodando'); document.body.classList.remove('intro'); };
const planB = () => {                                   // red lenta o vídeo bloqueado: el logo ya pintado
  if (!porta.classList.contains('rodando') || peli.currentTime > HUECO) return muestra();
  peli.poster = cartel; peli.removeAttribute('src'); peli.load(); muestra();
};
peli.addEventListener('timeupdate', () => { if (peli.currentTime > HUECO) muestra(); });
peli.addEventListener('ended', muestra); peli.addEventListener('error', planB);
const rueda = () => {
  porta.classList.add('rodando'); document.body.classList.add('intro'); peli.removeAttribute('poster');
  if (!peli.src) peli.src = base + (estrecha ? '-movil.mp4' : '.mp4');
  clearTimeout(guardia); guardia = setTimeout(planB, 5500); peli.play().catch(planB);
};
if (!quieto && scrollY < 200 && !document.hidden) rueda();
$('#sonido').onclick = () => { peli.muted = false; peli.currentTime = 0; scrollTo({ top: 0 }); rueda(); };

/* Vídeos de los juegos: solo se descargan y se mueven mientras se ven. */
const ojo = new IntersectionObserver(l => { for (const { target: v, isIntersecting: si } of l) {
  if (si && !quieto && !v.dataset.parado) { v.src ||= v.dataset.v; v.play().catch(() => {}); } else v.pause();
} }, { rootMargin: '120px 0px', threshold: .1 });
for (const v of $$('.movil video')) ojo.observe(v);
const quietos = $('#quietos');
if (quieto) quietos.textContent = quietos.dataset.b;
quietos.onclick = () => {
  const para = quietos.textContent === quietos.dataset.a; quietos.textContent = para ? quietos.dataset.b : quietos.dataset.a;
  for (const v of $$('.movil video')) if (para) { v.dataset.parado = 1; v.pause(); } else { delete v.dataset.parado; v.src ||= v.dataset.v; v.play().catch(() => {}); }
};
for (const v of $$('.cine video')) {
  const b = v.nextElementSibling, pon = () => b.textContent = v.paused ? b.dataset.b : b.dataset.a;
  v.addEventListener('play', pon); v.addEventListener('pause', pon); ojo.observe(v);
  b.onclick = () => { if (v.paused) { delete v.dataset.parado; v.src ||= v.dataset.v; v.play().catch(() => {}); } else { v.dataset.parado = 1; v.pause(); } };
}

/* Capturas en grande */
const caja = $('#grande');
for (const f of $$('.foto')) f.onclick = () => { const i = $('img', f), g = $('img', caja); g.src = i.src; g.alt = i.alt; caja.showModal(); };
caja.onclick = e => { if (e.target === caja) caja.close(); };

/* Cabecera: transparente sobre la película, de papel al bajar */
const barra = $('.barra'), abre = $('.abre');
new IntersectionObserver(([e]) => barra.classList.toggle('solida', !e.isIntersecting), { rootMargin: '-230px 0px 0px' }).observe(peli);
const cierra = () => { barra.classList.remove('abierta'); abre.setAttribute('aria-expanded', 'false'); };
abre.onclick = () => abre.setAttribute('aria-expanded', barra.classList.toggle('abierta'));
$('#menu').onclick = e => { if (e.target.closest('a')) cierra(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && barra.classList.contains('abierta')) { cierra(); abre.focus(); } });
}

// Sobre mí: sube la foto y el nombre sale de detrás
const yo = document.querySelector('#yo');
if (yo && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  yo.classList.add('espera');
  const mira = new IntersectionObserver(([e]) => { if (e.isIntersecting) { yo.classList.add('sale'); mira.disconnect(); } }, { rootMargin: '0px 0px -25%' });
  mira.observe(document.querySelector('.nombre'));
}
