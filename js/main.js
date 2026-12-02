/* ════════════════════════════════════════════════════════════════════════════
   MOTOR — rolagem, capítulos, contadores, parallax. Não precisa editar para
   trocar texto ou links (isso fica em js/config.js e no index.html).
   ════════════════════════════════════════════════════════════════════════════ */
(() => {
const C = window.CONFIG, col = C.colors;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth <= 760;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
const ARROW = '<svg viewBox="0 0 12 12" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M2 10L10 2M4 2h6v6"/></svg>';
const EXT = ['whatsapp', 'social', 'identidade'];
function hrefOf(h) { return C.links[h] || h || '#'; }
function setLink(a, h) { a.href = hrefOf(h); if (EXT.includes(h) || /^https?:/.test(h)) { a.target = '_blank'; a.rel = 'noopener'; } }
function addArrow(a) { if (a.classList.contains('btn')) { const s = el('span', 'arrow'); s.innerHTML = ARROW; a.appendChild(s); } }

/* *palavra* = destaque rosa · \n = quebra · palavras viram spans para a cascata */
function splitWords(node, str) {
  node.textContent = ''; let i = 0, on = false;
  String(str || '').split('\n').forEach((line, li) => {
    if (li) node.appendChild(document.createElement('br'));
    line.split(' ').filter(Boolean).forEach((w, wi, arr) => {
      let s = w; if (s.startsWith('*')) { on = true; s = s.slice(1); }
      let end = false; if (s.endsWith('*')) { end = true; s = s.slice(0, -1); }
      const o = el('span', 'w'); const sp = el('span', on ? 'hl' : null, s); sp.style.setProperty('--i', i++);
      o.appendChild(sp); node.appendChild(o); if (wi < arr.length - 1) node.appendChild(document.createTextNode(' '));
      if (end) on = false;
    });
  });
  return node;
}

/* ---------- links ---------- */
$$('[data-wa]').forEach(a => { setLink(a, 'whatsapp'); addArrow(a); });
$$('[data-form]').forEach(a => setLink(a, a.dataset.form));

/* ---------- textos (reconstruídos a cada troca de idioma) ---------- */
let chapEls = [], dots = [], fillWords = [], fmt = new Intl.NumberFormat('pt-BR');
$('#sequence').style.height = C.sequence.scrollLength + 'vh';
const mf = $('#man-fill');

function renderChapters(L) {
  const host = $('#chapters'), dh = $('#seq-dots'); host.textContent = ''; dh.textContent = '';
  chapEls = C.chapters.map((ch, idx) => {
    const o = (L && L.chapters[idx]) || {};
    const d = el('div', 'chapter ' + (ch.align || 'left') + (ch.hero ? ' hero' : ''));
    if (ch.numeral) { const n = el('span', 'numeral', ch.numeral); n.setAttribute('aria-hidden', 'true'); d.appendChild(n); }
    const kicker = o.kicker ?? ch.kicker, text = o.text ?? ch.text;
    if (kicker) d.appendChild(el('div', 'kicker', kicker));
    d.appendChild(splitWords(el(ch.hero ? 'h1' : 'h2', 'display'), o.title ?? ch.title));
    if (text) d.appendChild(el('p', null, text));
    if (ch.cta || ch.link) {
      const act = el('div', 'actions');
      if (ch.cta) { const a = el('a', 'btn btn-accent', o.cta ?? ch.cta.label); setLink(a, ch.cta.href); addArrow(a); act.appendChild(a); }
      if (ch.link) { const a = el('a', 'link-u', o.link ?? ch.link.label); setLink(a, ch.link.href); act.appendChild(a); }
      d.appendChild(act);
    }
    host.appendChild(d);
    const dot = el('button'); dot.setAttribute('aria-label', (o.aria || 'Ir para a etapa {n}').replace('{n}', idx + 1));
    dot.onclick = () => { const s = $('#sequence'); const total = s.offsetHeight - innerHeight; const mid = (ch.at[0] + ch.at[1]) / 2;
      scrollTo({ top: s.offsetTop + total * (ch.hero ? 0 : mid), behavior: reduce ? 'auto' : 'smooth' }); };
    dh.appendChild(dot);
    return d;
  });
  dots = [...dh.children];
}

/* títulos com cascata: o texto-fonte fica em data-src (o i18n.js o atualiza a cada idioma) */
function renderSplit() {
  $$('[data-split]').forEach(n => { if (n.dataset.src == null) n.dataset.src = n.textContent.trim(); splitWords(n, n.dataset.src); });
}

/* manifesto: palavras se preenchem. Separa só em espaço comum: preserva U+202F e NBSP do francês */
function renderManifesto() {
  if (mf.dataset.src == null) mf.dataset.src = mf.textContent.trim();
  mf.textContent = ''; let on = false;
  fillWords = mf.dataset.src.split(/[ \n\r\t]+/).filter(Boolean).map(w => { let s = w, k = on; if (s.startsWith('*')) { k = on = true; s = s.slice(1); }
    if (s.endsWith('*')) { s = s.slice(0, -1); on = false; } const sp = el('span', k ? 'k' : null, s + ' '); mf.appendChild(sp); return sp; });
}

/* ---------- fitas ---------- */
function fillTape(track, words) { for (let k = 0; k < 2; k++) { const g = el('span'); g.style.display = 'inline-flex';
  for (let r = 0; r < 3; r++) words.forEach(w => g.appendChild(el('span', null, w))); track.appendChild(g); } }
function renderTapes(L) { const m = (L && L.marquee) || C.marquee;
  [['#tape-a', m.a], ['#tape-b', m.b]].forEach(([id, w]) => { const t = $(id); t.textContent = ''; fillTape(t, w); }); }
const tapes = [{ el: $('#tape-a'), x: 0, dir: 1 }, { el: $('#tape-b'), x: -200, dir: -1 }];

/* ---------- flutuantes (bolhas de ícones) nos resultados ---------- */
const ICONS = {
  heart: 'M12 21s-7.5-4.6-10-9.2C.4 8.6 2.3 4.5 6.2 4.5c2.2 0 3.8 1.3 4.8 2.8 1-1.5 2.6-2.8 4.8-2.8 3.9 0 5.8 4.1 4.2 7.3C19.5 16.4 12 21 12 21z',
  play: 'M8.5 5.5v13l10.5-6.5z', bolt: 'M13.5 2L4 14h7l-1.5 8L19 10h-7z',
  chat: 'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM3 22c0-5 4-8 9-8s9 3 9 8z', star: 'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z'
};
const fl = [[7, 9, 80, -.25, 'heart', col.accent], [80, 4, 110, -.4, 'play', col.accent2], [64, 40, 56, -.15, 'chat', col.magenta],
            [16, 54, 64, -.32, 'user', col.accent2], [90, 58, 84, -.2, 'heart', col.accent], [42, 2, 44, -.45, 'bolt', col.magenta]];
const floaters = fl.map(([x, y, s, sp, ic, c], i) => {
  const f = el('div', 'floater'); f.setAttribute('aria-hidden', 'true');
  f.style.cssText = `left:${x}%;top:${y}%;width:${s}px;height:${s}px;background:radial-gradient(circle at 35% 30%, color-mix(in srgb, ${c} 55%, white), ${c} 60%, color-mix(in srgb, ${c} 65%, black))`;
  f.innerHTML = `<svg viewBox="0 0 24 24"><path d="${ICONS[ic]}"/></svg>`;
  f.dataset.speed = sp; f.dataset.rot = (i % 2 ? 1 : -1) * (14 + i * 6);
  $('#resultados').appendChild(f); return f;
});

/* ---------- serviços ---------- */
const SVC_ICON = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  pen: 'M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5zM2 2l7.6 7.6M11 11a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z'
};
const CARD = { accent: [col.accent, col.bg], paper: [col.paper, col.bg], accent2: [col.accent2, col.paper], surface: ['#211C2C', col.ink], magenta: [col.magenta, col.paper], ink: [col.ink, col.bg] };
function renderServices(L) {
$('#sv-track').textContent = '';
C.services.forEach((s0, si) => {
  const o = (L && L.services[si]) || {}, s = { ...s0, tag: o.tag ?? s0.tag, title: o.title ?? s0.title, desc: o.desc ?? s0.desc };
  const [bg, ink] = CARD[s.color] || CARD.accent;
  const c = el('a', 'card'); setLink(c, 'whatsapp'); c.setAttribute('aria-label', ((L && L.servicesAria) || '{title}: falar no WhatsApp').replace('{title}', s.title));
  c.style.setProperty('--card-bg', bg); c.style.setProperty('--card-ink', ink);
  c.appendChild(el('div', 'tag', s.tag));
  const v = el('div', 'visual'); const b = el('div', 'blob'); b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SVC_ICON[s.icon]}"/></svg>`; v.appendChild(b); c.appendChild(v);
  const f = el('div', 'foot'); const t = el('div'); t.appendChild(el('h3', null, s.title)); t.appendChild(el('div', 'desc', s.desc));
  f.appendChild(t); f.appendChild(el('span', 'plus', '+')); c.appendChild(f);
  $('#sv-track').appendChild(c);
});
}

/* ---------- portfólio ---------- */
function renderPortfolio(L) {
const plist = $('#plist'), shown = [...plist.children].map(x => x.classList.contains('in')); plist.textContent = '';
C.portfolio.forEach((p, pi) => {
  const li = el('li'); li.dataset.reveal = ''; if (shown[pi]) li.classList.add('in'); const a = el('a'); setLink(a, p.href);
  a.appendChild(el('span', 't', p.t)); a.appendChild(el('span', 'c', (L && L.portfolioCats && L.portfolioCats[p.c]) || p.c));
  const go = el('span', 'go'); go.innerHTML = ARROW; a.appendChild(go); li.appendChild(a); plist.appendChild(li);
});
}

/* ---------- parede de stickers ---------- */
const MOB = [{ x: 4, y: 2, w: 32 }, { x: 46, y: 6, w: 48 }, { x: 40, y: 46, w: 54 }, { x: 6, y: 46, w: 26 }];
const wallEls = C.wall.map((s, i) => {
  const d = el('div', 'st'); let inner;
  if (s.telao) { inner = el('div', 'telao'); const im = el('img'); im.src = s.telao; im.alt = ''; im.loading = 'lazy'; inner.appendChild(im); d.appendChild(inner); }
  else { const im = el('img'); im.src = s.src; im.alt = ''; im.loading = 'lazy'; d.appendChild(im); }
  if (s.cap) { const cp = el('span', 'cap', s.cap); cp.style.left = s.cx + '%'; cp.style.top = s.cy + '%'; d.appendChild(cp); }
  $('#wall').appendChild(d); return { d, s, i };
});
function placeWall() {
  wallEls.forEach(({ d, s, i }) => { const m = isMobile() ? MOB[i] : s;
    d.style.left = m.x + '%'; d.style.top = m.y + '%'; d.style.width = m.w + 'vw'; });
}

function renderWall(L) { wallEls.forEach(({ d, s, i }) => { const cp = $('.cap', d); if (cp) cp.textContent = (L && L.wall && L.wall[i]) || s.cap; }); }

/* ════════════════ HISTÓRIA: canvas guiado pela rolagem ════════════════ */
const canvas = $('#seq-canvas'), ctx = canvas.getContext('2d');
let W = 0, H = 0, DPR = 1, dirty = true;
const mode = C.sequence.mode;
const scene = window.HeroScene.create(C, col);

let frames = [], frameTotal = 0;
function framePath(pattern, n) { return pattern.replace(/#+/, m => String(n).padStart(m.length, '0')); }
function loadFrames(onProgress) {
  const f = C.sequence.frames, mob = isMobile() && f.mobilePath;
  const pattern = mob ? f.mobilePath : f.path; frameTotal = mob ? (f.mobileCount || f.count) : f.count;
  frames = new Array(frameTotal); let loaded = 0, qi = 0, active = 0;
  const order = []; const step = Math.max(1, Math.floor(frameTotal / 12));
  for (let i = 0; i < frameTotal; i += step) order.push(i); for (let i = 0; i < frameTotal; i++) if (!order.includes(i)) order.push(i);
  const pump = () => { while (active < 8 && qi < order.length) { const i = order[qi++]; active++;
    const im = new Image(); im.decoding = 'async';
    const done = ok => { if (ok) frames[i] = im; loaded++; active--; onProgress(loaded / frameTotal); dirty = true; pump(); };
    im.onload = () => done(true); im.onerror = () => done(false); im.src = framePath(pattern, (f.start || 1) + i); } };
  pump();
}
function drawFrames(p) {
  const target = Math.round(p * (frameTotal - 1)); let img = frames[target];
  if (!img) for (let d = 1; d < frameTotal; d++) { img = frames[target - d] || frames[target + d]; if (img) break; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = col.bg; ctx.fillRect(0, 0, W, H);
  if (img) { const s = Math.max(W / img.naturalWidth, H / img.naturalHeight), dw = img.naturalWidth * s, dh = img.naturalHeight * s; ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh); }
}

function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = canvas.width = Math.round(canvas.clientWidth * DPR);
  H = canvas.height = Math.round(canvas.clientHeight * DPR);
  sizeGallery(); placeWall(); dirty = true;
}

/* ════════════════ LOOP ════════════════ */
const seq = $('#sequence'), hint = $('#scroll-hint'), bar = $('#seq-progress'), header = $('#header');
let curP = 0, lastY = scrollY, scrollVel = 0, tLast = performance.now(), clock = 0;
const smooth = reduce ? 1 : C.sequence.smoothing;

function seqProgress() { const r = seq.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); }
function secProgress(elm, start = 1, end = 0) { const r = elm.getBoundingClientRect(); return clamp((innerHeight * start - r.top) / (r.height + innerHeight * (start - end))); }
function inView(elm) { const r = elm.getBoundingClientRect(); return r.bottom > -100 && r.top < innerHeight + 100; }

function updateChapters(p) {
  let active = 0;
  C.chapters.forEach((ch, i) => {
    const [a, b] = ch.at, fin = (b - a) * .22;
    let v = ch.hero ? 1 - range(p, b - fin, b) : range(p, a, a + fin) * (ch.last ? 1 : 1 - range(p, b - fin, b));
    const e = chapEls[i]; if (!e) return;
    e.style.opacity = v.toFixed(3);
    const off = (1 - v) * 40 * (p > (a + b) / 2 ? -1 : 1);
    e.style.transform = isMobile() ? `translateY(${off}px)` : `translateY(calc(-50% + ${off}px))`;
    e.style.filter = v < .99 ? `blur(${((1 - v) * 10).toFixed(1)}px)` : 'none';
    e.style.pointerEvents = v > .5 ? 'auto' : 'none';
    e.style.visibility = v < .01 ? 'hidden' : 'visible';
    e.classList.toggle('on', v > .35);
    if (p >= a) active = i;
  });
  dots.forEach((d, i) => d.classList.toggle('active', i === active));
}

const resWord = $('#res-word'), badge = $('#badge-svg'), mega = $('#ft-mega'), svSec = $('#servicos'), svTrack = $('#sv-track'), svBar = $('#sv-bar');
const stickers = $$('.sticker[data-speed]'), wallSec = $('#bastidores');
let galleryShift = 0;
function sizeGallery() { galleryShift = Math.max(0, svTrack.scrollWidth - innerWidth); svSec.style.height = (innerHeight + galleryShift) + 'px'; }

function frame(now) {
  const dt = Math.min(64, now - tLast) / 1000; tLast = now; clock += dt;
  const y = scrollY; scrollVel = lerp(scrollVel, (y - lastY) / Math.max(dt, .001), .15); lastY = y;
  header.classList.toggle('scrolled', y > 30);

  // história
  const targetP = seqProgress(); const prev = curP;
  curP = lerp(curP, targetP, smooth); if (Math.abs(curP - targetP) < .0002) curP = targetP;
  const vel = curP - prev;
  if (inView(seq)) {
    if (mode === 'frames') { if (dirty || vel !== 0) drawFrames(curP); }
    else scene.draw(ctx, W, H, curP, reduce ? 0 : clock, vel);
    dirty = false;
    updateChapters(curP);
    bar.style.width = (curP * 100) + '%';
    hint.style.opacity = curP > .02 ? 0 : 1;
  }

  // manifesto
  const mp = secProgress(mf, .9, .45);
  fillWords.forEach((w, i) => { w.style.opacity = (.14 + .86 * clamp(mp * fillWords.length * 1.1 - i)).toFixed(2); });

  if (!reduce) {
    const boost = 1 + Math.min(6, Math.abs(scrollVel) / 400);
    tapes.forEach(tp => { tp.x -= tp.dir * 40 * boost * dt; const half = tp.el.scrollWidth / 2; if (tp.x < -half) tp.x += half; if (tp.x > 0) tp.x -= half; tp.el.style.transform = `translate3d(${tp.x}px,0,0)`; });
    if (inView(resWord)) resWord.style.transform = `translate3d(${lerp(12, -48, secProgress($('#resultados')))}%,0,0)`;
    floaters.forEach(f => { const rr = f.getBoundingClientRect(); const c = rr.top + rr.height / 2 - innerHeight / 2;
      f.style.transform = `translate3d(0,${(c * +f.dataset.speed).toFixed(1)}px,0) rotate(${(c * .05 + +f.dataset.rot).toFixed(1)}deg)`; });
    stickers.forEach(s => { const r = s.parentElement.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2;
      s.style.translate = `0 ${(c * +s.dataset.speed).toFixed(1)}px`; });
    if (inView(wallSec)) wallEls.forEach(({ d, s }) => { const r = wallSec.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2;
      d.style.transform = `translate3d(0,${(c * s.s).toFixed(1)}px,0) rotate(${(s.r + Math.sin(clock * .8 + s.x) * 1.5).toFixed(2)}deg)`; });
    badge.style.transform = `rotate(${(clock * 8 + y * .08) % 360}deg)`;
    const fp = secProgress($('footer'), 1, 1);
    mega.style.transform = `translateY(${lerp(45, 0, easeOut(clamp(fp * 1.6)))}%)`;
  } else wallEls.forEach(({ d, s }) => { d.style.transform = `rotate(${s.r}deg)`; });

  // serviços: galeria horizontal
  const gp = clamp(-svSec.getBoundingClientRect().top / Math.max(1, svSec.offsetHeight - innerHeight));
  svTrack.style.transform = `translate3d(${-gp * galleryShift}px,0,0)`; svBar.style.transform = `scaleX(${gp})`;

  requestAnimationFrame(frame);
}

/* ---------- revelações e contadores ---------- */
function countUp(b) { const to = +b.dataset.to, suf = b.dataset.suffix || '', t0 = performance.now(), dur = reduce ? 1 : 1700;
  const tick = now => { const k = easeOut(clamp((now - t0) / dur)); b.textContent = fmt.format(Math.round(to * k)) + suf; if (k < 1) requestAnimationFrame(tick); else b.dataset.done = '1'; }; requestAnimationFrame(tick); }
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
  e.target.querySelectorAll('b[data-to]').forEach(countUp); if (e.target.matches('b[data-to]')) countUp(e.target); }), { threshold: .18, rootMargin: '0px 0px -8% 0px' });
const observeNew = () => $$('[data-reveal], [data-split]').forEach(n => { if (!n.classList.contains('in')) io.observe(n); });
$$('.res b[data-to]').forEach(b => { if (!b.closest('[data-reveal]')) io.observe(b); });

/* ---------- partida ---------- */
const plBar = $('#pl-bar'), plPct = $('#pl-pct'); let revealed = false;
function setLoad(k) { plBar.style.width = (k * 100) + '%'; plPct.textContent = Math.round(k * 100) + '%'; }
function reveal() { if (revealed) return; revealed = true; setLoad(1); I18N.ready.then(() => setTimeout(() => $('#preloader').classList.add('done'), 250)); }

/* ---------- idioma: monta os textos e remonta a cada troca ---------- */
function renderText() {
  const L = I18N.cfg();
  fmt = new Intl.NumberFormat(I18N.locale());
  renderChapters(L); renderSplit(); renderManifesto(); renderTapes(L); renderServices(L); renderPortfolio(L); renderWall(L);
  const q = (L && L.sequence) || {};
  scene.setText({ formats: q.formats || C.sequence.formats, highlights: q.highlights || C.sequence.highlights,
    notifications: q.notifications || C.sequence.notifications.map(n => n.text), scene: (L && L.scene) || C.scene });
  $$('b[data-to]').forEach(b => { if (b.dataset.done) b.textContent = fmt.format(+b.dataset.to) + (b.dataset.suffix || ''); });
  observeNew();
}
function relayout() { const y = scrollY; resize(); if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' }); dirty = true; }
I18N.ready.then(() => { renderText(); relayout(); });
I18N.onChange(() => { renderText(); relayout(); });

resize(); addEventListener('resize', resize);
if (mode === 'frames') loadFrames(k => { setLoad(k); if (k >= .25) reveal(); });
else scene.load(k => { setLoad(k); if (k >= 1) reveal(); });
setTimeout(reveal, 6000); // nunca prende o visitante no preloader
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { sizeGallery(); dirty = true; });
requestAnimationFrame(frame);
})();
