import { nevoa } from './nevoa.js';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, liso = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const num = s => s.split(' ').map(Number), pronta = i => (i.complete && i.naturalWidth ? Promise.resolve() : new Promise((o, e) => { i.addEventListener('load', o, { once: true }); i.addEventListener('error', e, { once: true }); })).then(() => i.decode().catch(() => 0));
/** Abre a caixa com as fotos em neblina. `onde()` diz a posição (0 é a primeira foto, 1 a segunda). */
function liga(caixa, onde) {
  const imgs = [...caixa.querySelectorAll('img')], F = [], tela = document.createElement('canvas'); tela.setAttribute('aria-hidden', 'true');
  const simples = () => { const s = onde(), i = Math.min(imgs.length - 1, Math.floor(s)), p = liso(.3, .8, s - i); imgs.forEach((x, k) => { x.style.opacity = k < i || k > i + 1 ? 0 : k === i ? 1 : p; }); };
  const N = calmo ? null : nevoa(tela, { teto: matchMedia('(max-width:860px)').matches ? 1.35 : 1.25 }); if (!N) { simples(); addEventListener('scroll', simples, { passive: true }); return; }
  let vis = true, s = onde(), t0 = 0, mx = 0, my = 0, ax = 0, ay = 0, sujo = true, ult = 0;
  const poe = async (i, k) => { try { await pronta(i); const [x, y] = num(i.dataset.foco); F[k] = { ...N.foto(i, x, y), c: num(i.dataset.nevoa), f: +i.dataset.fogo || 0, s: +i.dataset.solta || 0 }; sujo = true; if (!k) { caixa.prepend(tela); N.mede(); t0 = performance.now(); caixa.classList.add('viva'); requestAnimationFrame(quadro); } } catch { /* a foto normal continua no lugar */ } };
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); vis = false; tela.remove(); caixa.classList.remove('viva'); simples(); addEventListener('scroll', simples, { passive: true }); });
  function quadro(a) {
    if (!tela.isConnected) return; requestAnimationFrame(quadro); if (!vis || document.hidden) return;
    const alvo = onde(); s += (alvo - s) * .14; if (Math.abs(alvo - s) < .0008) s = alvo; ax += (mx - ax) * .06; ay += (my - ay) * .06;
    const i = Math.min(imgs.length - 1, Math.floor(s)), A = F[i] || F[0], B = F[i + 1] || A, p = B === A ? 0 : liso(.28, .82, s - i), ini = Math.min(1, (a - t0) / 2200), vivo = ini < 1 || (p > 0 && p < 1) || (p < 1 ? A.f || A.s : B.f || B.s) || Math.abs(mx - ax) + Math.abs(my - ay) > .004;
    if (!vivo && !sujo && s === alvo) return; if (ini === 1 && s === alvo && a - ult < 30) return; ult = a; sujo = s !== alvo;
    N.pinta({ a: A, b: B, p, t: a / 1000 % 900, ini: 1 - (1 - ini) ** 2, mx: ax, my: ay, ca: A.c, cb: B.c, fogo: [A.f, B.f], solta: [A.s, B.s] });
  }
  poe(imgs[0], 0).then(() => imgs.slice(1).forEach((x, k) => poe(x, k + 1)));
  new IntersectionObserver(e => { vis = e.at(-1).isIntersecting; sujo = true; }).observe(caixa); new ResizeObserver(() => { N.mede(); sujo = true; }).observe(tela);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
}
const dia = document.getElementById('dia'), topo = document.querySelector('.topo');
if (dia) {
  const palco = dia.querySelector('.dia-palco'), cenas = [...dia.querySelectorAll('.cena')], paradas = [...dia.querySelectorAll('.trilha button')], traco = dia.querySelector('.trilha .feito'), n = cenas.length;
  const onde = () => { const r = dia.getBoundingClientRect(), v = r.height - palco.offsetHeight; return Math.min(n - 1, Math.max(0, -r.top / v * (n - 1))) || 0; }; let era = -1;
  const passa = () => { const s = onde(), k = Math.round(s); cenas.forEach((c, i) => { const o = 1 - liso(.24, .42, Math.abs(s - i)); c.style.opacity = o; c.style.visibility = o < .02 ? 'hidden' : 'visible'; if (!calmo) c.style.transform = `translateY(${(i - s) * 70}px)`; }); traco.style.strokeDashoffset = 1 - s / (n - 1); palco.style.setProperty('--sobra', Math.max(0, Math.round(dia.getBoundingClientRect().top)) + 'px');
    if (k !== era) { era = k; paradas.forEach((b, i) => { b.classList.toggle('aberta', i <= k); i === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); }); palco.style.setProperty('--cor', cenas[k].dataset.cor); palco.style.setProperty('--luz', cenas[k].dataset.luz); palco.dataset.lado = cenas[k].dataset.lado; }
    topo.classList.toggle('sobre', dia.getBoundingClientRect().bottom > 90); };
  passa(); addEventListener('scroll', passa, { passive: true }); addEventListener('resize', passa);
  paradas.forEach((b, i) => b.addEventListener('click', () => { const r = dia.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + i * (r.height - palco.offsetHeight) / (n - 1), behavior: calmo ? 'instant' : 'smooth' }); }));
  liga(dia.querySelector('.dia-fotos'), onde);
}
const ab = document.querySelector('.entra-foto'); if (ab) { liga(ab, () => 0); const v = () => topo.classList.toggle('sobre', ab.getBoundingClientRect().bottom > 90); v(); addEventListener('scroll', v, { passive: true }); addEventListener('resize', v); }
/** Tira de fotos: rola com o dedo, com os botões ou arrastando com o mouse. */
for (const f of document.querySelectorAll('.filme')) {
  const t = f.querySelector('.filme-tira'), [x, y] = f.querySelectorAll('.filme-bt button'), passo = s => t.scrollBy({ left: s * t.clientWidth * .7, behavior: calmo ? 'instant' : 'smooth' }), ve = () => { x.disabled = t.scrollLeft < 4; y.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 4; };
  x.addEventListener('click', () => passo(-1)); y.addEventListener('click', () => passo(1)); t.addEventListener('scroll', ve, { passive: true }); new ResizeObserver(ve).observe(t); ve();
  let de = null, anda = 0; t.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { de = [e.clientX, t.scrollLeft]; anda = 0; } }); addEventListener('pointermove', e => { if (!de) return; const d = e.clientX - de[0]; if (Math.abs(d) > 5) { anda = 1; t.classList.add('puxa'); } if (anda) t.scrollLeft = de[1] - d; }); addEventListener('pointerup', () => { de = null; t.classList.remove('puxa'); });
  t.addEventListener('dragstart', e => e.preventDefault()); t.addEventListener('click', e => { if (anda) { e.preventDefault(); e.stopPropagation(); anda = 0; } }, true);
}
const flor = document.querySelector('.nota-flor'); if (flor) new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { flor.classList.add('aberta'); o.disconnect(); } }, { threshold: .35 }).observe(flor);
