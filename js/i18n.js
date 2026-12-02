/* ════════════════════════════════════════════════════════════════════════════
   I18N — idioma do site (pt, en, fr, es). O português vem do próprio HTML e do
   CONFIG: o texto original é fotografado antes de qualquer troca, então não há
   uma segunda cópia do PT para manter. Os outros idiomas ficam em js/i18n/xx.js
   e só são baixados quando necessários.
   Marcação no HTML:  data-i18n="chave"  ·  data-i18n-html="chave" (tags simples)
                      data-i18n-attr="attr:chave;attr2:chave2"
   ════════════════════════════════════════════════════════════════════════════ */
(() => {
const LANGS = {
  pt: { label: 'Português', short: 'PT', locale: 'pt-BR', html: 'pt-BR' },
  en: { label: 'English',   short: 'EN', locale: 'en-US', html: 'en' },
  fr: { label: 'Français',  short: 'FR', locale: 'fr-FR', html: 'fr' },
  es: { label: 'Español',   short: 'ES', locale: 'es-ES', html: 'es' }
};
const STORE = 'sm-lang', TIMEOUT = 3000;
const PT_EXTRA = { 'ui.langButton': 'Mudar idioma' };
const dicts = window.I18N_DICT = window.I18N_DICT || {};
const listeners = [], warned = new Set();
const $ = (s, r = document) => r.querySelector(s);
const ptHtmlLang = document.documentElement.lang || 'pt-BR';

/* ---------- fotografia do PT (DOM atual) ---------- */
const recs = [];
document.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-attr]').forEach(el => {
  if (el.dataset.i18n != null) {
    const pt = el.textContent.trim();
    recs.push({ el, kind: 'text', key: el.dataset.i18n, pt });
    if (el.hasAttribute('data-split') || el.id === 'man-fill') el.dataset.src = pt;
  }
  if (el.dataset.i18nHtml != null) recs.push({ el, kind: 'html', key: el.dataset.i18nHtml, pt: el.innerHTML });
  if (el.dataset.i18nAttr) el.dataset.i18nAttr.split(';').forEach(pair => {
    const i = pair.indexOf(':'); if (i < 1) return;
    const attr = pair.slice(0, i).trim(), key = pair.slice(i + 1).trim();
    recs.push({ el, kind: 'attr', attr, key, pt: el.getAttribute(attr) || '' });
  });
});
const ptByKey = {}; recs.forEach(r => { ptByKey[r.key] = r.pt; });

/* ---------- html com lista branca: span.classe, q, small, b, br ---------- */
const ALLOWED = new Set(['SPAN', 'Q', 'SMALL', 'B', 'BR']);
function clean(node) {
  [...node.childNodes].forEach(c => {
    if (c.nodeType === 3) return;
    if (c.nodeType !== 1 || !ALLOWED.has(c.tagName)) { c.replaceWith(document.createTextNode(c.textContent || '')); return; }
    [...c.attributes].forEach(a => { if (!(c.tagName === 'SPAN' && a.name === 'class' && /^[\w -]+$/.test(a.value))) c.removeAttribute(a.name); });
    clean(c);
  });
}
function safeHtml(str) { const t = document.createElement('template'); t.innerHTML = str; clean(t.content); return t.innerHTML; }

/* ---------- estado ---------- */
let lang = 'pt';
const dict = () => (lang === 'pt' ? null : dicts[lang] || null);
function warnOnce(k) { if (!warned.has(lang + k)) { warned.add(lang + k); console.warn('[i18n] chave ausente em ' + lang + ': ' + k); } }
function t(key) {
  const d = dict(); if (!d) return key in ptByKey ? ptByKey[key] : (PT_EXTRA[key] ?? key);
  if (d.text && key in d.text) return d.text[key];
  warnOnce(key); return key in ptByKey ? ptByKey[key] : (PT_EXTRA[key] ?? key);
}

function apply() {
  const d = dict(), T = d && d.text;
  recs.forEach(r => {
    let v = r.pt;
    if (T) { if (r.key in T) v = T[r.key]; else warnOnce(r.key); }
    if (r.kind === 'text') { r.el.textContent = v; if (r.el.dataset.src != null) r.el.dataset.src = String(v).trim(); }
    else if (r.kind === 'html') r.el.innerHTML = T && r.key in T ? safeHtml(v) : v;
    else r.el.setAttribute(r.attr, v);
  });
  document.documentElement.lang = lang === 'pt' ? ptHtmlLang : LANGS[lang].html;
  document.title = t('meta.title');
}

/* ---------- carregamento ---------- */
const loading = {};
function load(l) {
  if (l === 'pt' || dicts[l]) return Promise.resolve(true);
  if (loading[l]) return loading[l];
  return loading[l] = new Promise(res => {
    const s = document.createElement('script'); let done = false;
    const end = ok => { if (done) return; done = true; clearTimeout(tm); if (!ok) { s.remove(); delete loading[l]; } res(ok); };
    const tm = setTimeout(() => end(false), TIMEOUT);
    s.onload = () => end(!!dicts[l]); s.onerror = () => end(false);
    s.src = 'js/i18n/' + l + '.js'; document.head.appendChild(s);
  });
}
function pick() {
  const q = new URLSearchParams(location.search).get('lang'); if (q && LANGS[q.toLowerCase()]) return q.toLowerCase();
  try { const s = localStorage.getItem(STORE); if (s && LANGS[s]) return s; } catch (e) {}
  for (const n of navigator.languages || [navigator.language || '']) { const c = String(n).slice(0, 2).toLowerCase(); if (LANGS[c]) return c; }
  return 'pt';
}

async function set(l) {
  if (!LANGS[l]) return lang;
  if (!(await load(l))) return lang;
  try { localStorage.setItem(STORE, l); } catch (e) {}
  if (l === lang) return lang;
  const y = scrollY; lang = l; apply(); syncMenu();
  listeners.forEach(fn => { try { fn(lang); } catch (e) { console.error(e); } });
  if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' });
  return lang;
}

const I18N = window.I18N = {
  lang, t, set, locale: () => LANGS[lang].locale, langs: LANGS,
  cfg: () => { const d = dict(); return d && d.config || null; },
  onChange: fn => { listeners.push(fn); },
  ready: null
};
Object.defineProperty(I18N, 'lang', { get: () => lang });

/* ---------- seletor de idioma no cabeçalho ---------- */
let btn, list, items = [];
function syncMenu() {
  if (!btn) return;
  btn.firstChild.textContent = LANGS[lang].short;
  btn.setAttribute('aria-label', t('ui.langButton'));
  items.forEach(li => { const on = li.dataset.lang === lang; li.setAttribute('aria-checked', on); li.classList.toggle('on', on); });
}
function buildMenu() {
  const host = $('#header .bar-end') || $('#header .bar'); if (!host) return;
  const wrap = document.createElement('div'); wrap.className = 'lang';
  btn = document.createElement('button'); btn.type = 'button'; btn.className = 'lang-btn';
  btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
  btn.appendChild(document.createTextNode(''));
  btn.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>');
  list = document.createElement('ul'); list.setAttribute('role', 'menu'); list.className = 'lang-menu';
  Object.keys(LANGS).forEach(code => {
    const li = document.createElement('li'); li.setAttribute('role', 'menuitemradio'); li.tabIndex = -1; li.dataset.lang = code;
    li.setAttribute('lang', LANGS[code].html);
    li.innerHTML = '<span class="n"></span><span class="c"></span>';
    li.firstChild.textContent = LANGS[code].label; li.lastChild.textContent = LANGS[code].short;
    li.onclick = () => { choose(code); };
    items.push(li); list.appendChild(li);
  });
  wrap.append(btn, list); host.prepend(wrap);
  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
  const open = focusIdx => { btn.setAttribute('aria-expanded', 'true'); wrap.classList.add('open');
    const i = focusIdx ?? Math.max(0, items.findIndex(x => x.dataset.lang === lang)); items[i].focus({ preventScroll: true }); };
  const close = back => { btn.setAttribute('aria-expanded', 'false'); wrap.classList.remove('open'); if (back) btn.focus({ preventScroll: true }); };
  function choose(code) { close(true); set(code); }
  btn.addEventListener('click', () => (isOpen() ? close(true) : open()));
  btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(0); } else if (e.key === 'ArrowUp') { e.preventDefault(); open(items.length - 1); } });
  list.addEventListener('keydown', e => {
    const i = items.indexOf(document.activeElement); let n = -1;
    if (e.key === 'ArrowDown') n = (i + 1) % items.length; else if (e.key === 'ArrowUp') n = (i - 1 + items.length) % items.length;
    else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = items.length - 1;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) choose(items[i].dataset.lang); return; }
    else if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
    else if (e.key === 'Tab') { close(false); return; }
    if (n >= 0) { e.preventDefault(); items[n].focus({ preventScroll: true }); }
  });
  document.addEventListener('pointerdown', e => { if (isOpen() && !wrap.contains(e.target)) close(false); });
  syncMenu();
}

/* ---------- partida ---------- */
const first = pick();
I18N.ready = load(first).then(ok => { if (ok && first !== 'pt') { lang = first; apply(); } }).then(() => { buildMenu(); return lang; });
})();
