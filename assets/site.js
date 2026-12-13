/* This is not a Brand — site.js (compartido por todas las páginas) */
(() => {
'use strict';
const C = JSON.parse(document.getElementById('cfg').textContent), U = C.ui;
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const G = window.gsap, ST = window.ScrollTrigger;
const anim = !!(G && ST) && !RM;
if (G) G.registerPlugin(...[ST, window.SplitText, window.ScrambleTextPlugin].filter(Boolean));
const fmt = n => '$' + Math.round(n).toLocaleString('en-US') + ' MXN';
const tpl = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const work = id => C.works.find(w => w.id === id);
const waUrl = t => 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(t);
const SCR = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789■/';

/* ---------- toast ---------- */
let tt; const toastEl = $('#toast');
function toast(m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600); }
async function copyText(text, el) {
  try { await navigator.clipboard.writeText(text); toast(U.copied); }
  catch (e) { if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }
}

/* ---------- smooth scroll ---------- */
let lenis = null;
if (window.Lenis && !RM) {
  lenis = new Lenis({ lerp: .09 });
  if (G) { lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
}
let locks = 0;
function lock(on) { locks = Math.max(0, locks + (on ? 1 : -1)); const l = locks > 0; if (lenis) l ? lenis.stop() : lenis.start(); document.documentElement.style.overflow = l ? 'hidden' : ''; }
function scrollToEl(el) { lenis ? lenis.scrollTo(el, { offset: -10, duration: 1.4 }) : el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }

/* ---------- curtain: intro + page transitions ---------- */
const curtain = $('#curtain'); curtain.classList.add('js');
const norm = p => p.replace(/index\.html$/, '');
let seen = true; try { seen = !!sessionStorage.getItem('tinab-seen'); sessionStorage.setItem('tinab-seen', '1'); } catch (e) {}
const introHooks = [];
function reveal() {
  const done = () => { curtain.style.visibility = 'hidden'; curtain.classList.remove('intro'); };
  introHooks.forEach(f => f());
  if (!G || RM) { curtain.style.transform = 'translateY(-100%)'; done(); return; }
  G.to(curtain, { yPercent: -100, duration: .95, ease: 'expo.inOut', onComplete: done });
}
function boot() {
  if (C.page === 'home' && !seen && G && !RM) {
    curtain.classList.add('intro');
    const pct = $('#pct'), o = { v: 0 }, first = $('.slide img');
    const ready = first && !first.complete ? new Promise(r => { first.addEventListener('load', r); first.addEventListener('error', r); setTimeout(r, 4000); }) : Promise.resolve();
    const tw = G.to(o, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => pct.textContent = Math.round(o.v) });
    Promise.all([ready, new Promise(r => tw.eventCallback('onComplete', r))]).then(() => setTimeout(reveal, 150));
  } else if (C.page === 'conoce' && !RM) { curtain.style.visibility = 'hidden'; introHooks.forEach(f => f()); }
  else reveal();
}
addEventListener('pageshow', e => { if (e.persisted) { curtain.style.visibility = 'hidden'; locks = 0; lock(false); } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
  if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
  if (u.origin !== location.origin && location.origin !== 'null') return;
  if (u.protocol !== location.protocol) return;
  if (norm(u.pathname) === norm(location.pathname)) {            // misma página: ancla
    if (!u.hash) return;
    const el = document.getElementById(u.hash.slice(1)); if (!el) return;
    e.preventDefault(); closeSheet(); scrollToEl(el);
    try { history.replaceState(null, '', u.hash); } catch (err) {}
    return;
  }
  if (!/\.html?$|\/$/.test(u.pathname)) return;
  if (!G || RM) return;
  e.preventDefault();
  curtain.style.visibility = 'visible';
  G.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: .55, ease: 'expo.inOut', onComplete: () => { location.href = u.href; setTimeout(() => { curtain.style.visibility = 'hidden'; }, 2500); } });
});

/* ---------- cursor + magnetic ---------- */
if (FINE && G && !RM) {
  const c = $('#cur'), lab = c.firstElementChild;
  G.set(c, { x: -200, y: -200, scale: 0 });
  const xTo = G.quickTo(c, 'x', { duration: .3, ease: 'power3' }), yTo = G.quickTo(c, 'y', { duration: .3, ease: 'power3' });
  let cur = null;
  addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
  document.addEventListener('mouseover', e => {
    const t = e.target.closest ? e.target.closest('[data-cur]') : null;
    if (t === cur) return; cur = t;
    if (t) { lab.textContent = t.dataset.cur; G.to(c, { scale: 1, duration: .4, ease: 'back.out(1.7)' }); }
    else G.to(c, { scale: 0, duration: .25, ease: 'power2.in' });
  });
  addEventListener('mousedown', () => cur && G.to(c, { scale: .8, duration: .15 }));
  addEventListener('mouseup', () => cur && G.to(c, { scale: 1, duration: .3 }));
  $$('[data-mag]').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); G.to(b, { x: (e.clientX - r.left - r.width / 2) * .22, y: (e.clientY - r.top - r.height / 2) * .3, duration: .4, ease: 'power3' }); });
    b.addEventListener('mouseleave', () => G.to(b, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.4)' }));
  });
}

/* ---------- nav ---------- */
const sheet = $('#sheet'), menuBtn = $('#menuOpen');
function openSheet(on) {
  if (sheet.classList.contains('on') === on) return;
  sheet.classList.toggle('on', on); sheet.setAttribute('aria-hidden', !on); menuBtn.setAttribute('aria-expanded', on); lock(on);
  if (on && anim) G.from('#sheet nav a', { yPercent: 60, opacity: 0, duration: .8, ease: 'expo.out', stagger: .06, delay: .25 });
  if (on) $('#menuClose').focus(); else menuBtn.focus();
}
function closeSheet() { openSheet(false); }
menuBtn.addEventListener('click', () => openSheet(true));
$('#menuClose').addEventListener('click', closeSheet);
if (G && window.ScrambleTextPlugin && !RM) $$('.menu .sc').forEach(el => {
  const tx = el.textContent;
  el.addEventListener('mouseenter', () => { if (!G.isTweening(el)) G.to(el, { duration: .6, scrambleText: { text: tx, chars: SCR, speed: .8 } }); });
});
const prog = $('#prog');
function onScroll() { const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; }
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- cart ---------- */
const drawer = $('#drawer'), scrim = $('#scrim'), fall = $('#fall');
let cart = store.get('tinab-cart', {}), lastFocus = null;
Object.keys(cart).forEach(id => { const w = work(id); if (!w || !(w.st === 'sale' || w.st === 'made') || !(cart[id] > 0)) delete cart[id]; });
const totals = () => { let n = 0, s = 0; for (const id in cart) { n += cart[id]; s += cart[id] * work(id).price; } const ship = !n ? 0 : (C.freeFrom && s >= C.freeFrom ? 0 : C.ship); return { n, s, ship }; };
function orderText() {
  const { s, ship } = totals();
  return [U.order, ...Object.keys(cart).map(id => `• ${cart[id]} × ${work(id).t} — ${fmt(cart[id] * work(id).price)}`), `Subtotal: ${fmt(s)}`, `${ship ? fmt(ship) : U.free} (envío / shipping MX)`, `Total: ${fmt(s + ship)}`].join('\n');
}
function renderCart() {
  const { n, s, ship } = totals();
  $('#lines').innerHTML = Object.keys(cart).map(id => {
    const w = work(id), q = cart[id];
    return `<div class="ln"><img src="${w.img}" alt="" width="64" height="64"><div><a href="${w.url}">${w.t}</a>${w.stock > 1
      ? `<div class="q"><button type="button" data-dec="${id}" aria-label="${U.less}">−</button><span>${q}</span><button type="button" data-add="${id}" aria-label="${U.more}">+</button></div>`
      : `<div class="muted" style="margin-top:6px">${U.one}</div>`}<button class="rm" type="button" data-rm="${id}">${U.rm}</button></div><span>${fmt(q * w.price)}</span></div>`;
  }).join('') || `<p class="muted">${U.empty}</p>`;
  $$('.cnt').forEach(c => c.textContent = n);
  $('#sub').textContent = fmt(s); $('#shipv').textContent = !n ? '—' : ship ? fmt(ship) : U.free; $('#tot').textContent = fmt(s + ship);
  $('#checkout').disabled = !n; if (!n) fall.hidden = true;
  if (!fall.hidden) { $('#fallTxt').textContent = orderText(); $('#fallWa').href = waUrl(orderText()); }
  store.set('tinab-cart', cart);
}
function add(id, quiet) {
  const w = work(id), q = cart[id] || 0;
  if (!w || !(w.st === 'sale' || w.st === 'made')) { toast(tpl(U.soldNow, w || { t: '' })); return false; }
  if (q >= w.stock) { toast(w.stock > 1 ? tpl(U.only, { n: w.stock }) : U.inCart); return q > 0; }
  cart[id] = q + 1; renderCart();
  if (!quiet) { toast(tpl(U.added, w)); if (anim) G.fromTo('.cartOpen .cnt', { scale: 1.9, color: '#e0301e' }, { scale: 1, color: 'inherit', duration: .6, ease: 'back.out(2)', clearProps: 'all' }); }
  return true;
}
function openCart(on) {
  if (drawer.classList.contains('on') === on) return;
  drawer.classList.toggle('on', on); scrim.classList.toggle('on', on); drawer.setAttribute('aria-hidden', !on); lock(on);
  if (on) { lastFocus = document.activeElement; $('#cartClose').focus(); } else { fall.hidden = true; lastFocus && lastFocus.focus && lastFocus.focus(); }
}
function markSold(id) {
  const w = work(id); if (!w || w.st === 'sold') return; w.st = 'sold'; w.stock = 0; delete cart[id];
  $$(`[data-add="${id}"],[data-buy="${id}"]`).forEach(b => { b.disabled = true; b.firstElementChild && (b.firstElementChild.textContent = U.sold); });
  $$(`[data-price="${id}"]`).forEach(p => p.textContent = U.sold);
  $$(`.prod[data-work="${id}"]`).forEach(p => { p.classList.add('is-sold'); const t = $('.tag', p); if (t) { t.textContent = U.sold; t.classList.add('sold'); } });
  renderCart();
}
async function checkout() {
  const btn = $('#checkout'); if (!totals().n) return;
  btn.disabled = true; const lab = btn.firstElementChild, old = lab.textContent; lab.textContent = U.going;
  try {
    if (!/^https?:$/.test(location.protocol)) throw 0;
    const r = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lang: C.lang, items: Object.keys(cart).map(id => ({ id, qty: cart[id] })) }) });
    const j = await r.json();
    if (r.ok && j.url) { location.href = j.url; return; }
    if (r.status === 409 && j.id) { toast(tpl(U.soldNow, work(j.id))); markSold(j.id); lab.textContent = old; return; }
    throw 0;
  } catch (e) {
    fall.hidden = false; $('#fallTxt').textContent = orderText(); $('#fallWa').href = waUrl(orderText());
    fall.scrollIntoView({ block: 'nearest' });
  }
  lab.textContent = old; btn.disabled = false;
}
$('#fallCopy').addEventListener('click', () => copyText(orderText(), $('#fallTxt')));
$('#checkout').addEventListener('click', checkout);
scrim.addEventListener('click', () => openCart(false));
$('#cartClose').addEventListener('click', () => openCart(false));
$('#lines').setAttribute('data-lenis-prevent', '');
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  if (t.classList.contains('cartOpen')) openCart(true);
  if (t.dataset.add) { e.preventDefault(); add(t.dataset.add); }
  if (t.dataset.buy) { if (add(t.dataset.buy, true)) { openCart(true); checkout(); } }
  if (t.dataset.dec) { const id = t.dataset.dec; cart[id] > 1 ? cart[id]-- : delete cart[id]; renderCart(); }
  if (t.dataset.rm) { delete cart[t.dataset.rm]; renderCart(); }
  if (t.dataset.ask) store.set('tinab-ask', t.dataset.ask);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if ($('.zoomer')) return;
  openCart(false); closeSheet();
});
renderCart();
if (C.page === 'thanks' && /session_id=/.test(location.search)) { cart = {}; renderCart(); }
if (/^https?:$/.test(location.protocol)) fetch('/api/stock').then(r => r.ok ? r.json() : null).then(j => {
  if (!j || typeof j !== 'object') return;
  for (const id in j) { const w = work(id); if (!w) continue; if (j[id] <= 0 && w.st === 'sale') markSold(id); else if (w.st === 'sale') w.stock = j[id]; }
}).catch(() => {});

/* ---------- forms ---------- */
async function post(data) {
  if (!/^https?:$/.test(location.protocol)) return false;
  try { const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }); return r.ok; } catch (e) { return false; }
}
const form = $('#form');
if (form) {
  const ask = store.get('tinab-ask', null);
  if (ask && work(ask)) { $('#tipo').selectedIndex = 2; $('#msg').value = tpl(U.askMsg, work(ask)); store.set('tinab-ask', null); }
  form.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target;
    if (!f.checkValidity()) { toast(U.formErr); const bad = $(':invalid', f); bad && bad.focus(); return; }
    const d = Object.fromEntries(new FormData(f)); if (d.website) return; d.lang = C.lang;
    const btn = $('button[type=submit]', f); btn.disabled = true;
    const ok = await post(d); btn.disabled = false;
    $('.note', f)?.remove(); const n = document.createElement('div'); n.className = 'note'; n.setAttribute('role', 'status');
    if (ok) { n.textContent = U.formOk; f.reset(); }
    else {
      const text = `${U.req} — This is not a Brand\n${U.name}: ${d.name}\n${U.mail}: ${d.email}\n${U.kind}: ${d.type}\n${U.size}: ${d.size || '—'}\n${U.idea}: ${d.msg}`;
      n.innerHTML = `<span></span><div class="acts"><a class="btn r" target="_blank" rel="noopener"><span>${U.sendWa}</span><span class="ar">↗</span></a><button class="btn o" type="button"><span>${U.copy}</span><span>⧉</span></button></div>`;
      n.firstElementChild.textContent = U.formFall; $('a', n).href = waUrl(text); $('button', n).addEventListener('click', () => copyText(text));
    }
    f.append(n);
  });
}
$('#news').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (!f.checkValidity()) { toast(U.newsErr); return; }
  const ok = await post({ type: 'newsletter', email: f.email.value, lang: C.lang });
  toast(ok ? U.newsOk : U.newsFall); if (ok) f.reset();
});

/* ---------- draggable carousels ---------- */
$$('.track').forEach(track => {
  let down = false, sx = 0, sl = 0, moved = false;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 6 && !moved) { moved = true; track.classList.add('drag'); } if (moved) track.scrollLeft = sl - d; });
  addEventListener('pointerup', () => { if (!down) return; down = false; if (moved) setTimeout(() => track.classList.remove('drag'), 0); });
  track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  track.addEventListener('dragstart', e => e.preventDefault());
});
const mainTrack = $('#track'), bars = $('#bars');
if (mainTrack && bars) {
  const n = mainTrack.children.length; bars.innerHTML = '<i></i>'.repeat(n);
  const step = () => mainTrack.firstElementChild.offsetWidth + 10;
  const sync = () => { const i = Math.round(mainTrack.scrollLeft / step()), max = mainTrack.scrollWidth - mainTrack.clientWidth;
    $$('i', bars).forEach((b, k) => b.classList.toggle('on', k === Math.min(i, n - 1)));
    $('#prev').disabled = mainTrack.scrollLeft < 4; $('#next').disabled = mainTrack.scrollLeft > max - 4; };
  mainTrack.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  $('#prev').onclick = () => mainTrack.scrollBy({ left: -step(), behavior: 'smooth' });
  $('#next').onclick = () => mainTrack.scrollBy({ left: step(), behavior: 'smooth' });
}

/* ---------- HOME ---------- */
function home() {
  /* hero slides */
  const slides = $$('.slide'), ths = $$('#nowTh img'), bar = $('#nowBar'), hero = $('.hero');
  let si = 0, tw = null, vis = true;
  const cycle = () => { if (!anim) return; tw && tw.kill(); tw = G.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 6, ease: 'none', onComplete: () => go((si + 1) % slides.length) }); if (!vis) tw.pause(); };
  function go(n) {
    if (n === si) return; const a = slides[si], b = slides[n], w = work(b.dataset.work);
    a.classList.remove('on'); a.classList.add('prev'); b.classList.add('on');
    if (anim) {
      G.fromTo(b, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, ease: 'expo.inOut', onComplete: () => a.classList.remove('prev') });
      G.fromTo(b.firstElementChild, { scale: 1.3 }, { scale: 1.04, duration: 7.5, ease: 'power2.out' });
      G.fromTo(['#nowT', '#nowS'], { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .06, delay: .45 });
    } else a.classList.remove('prev');
    ths.forEach((t, k) => t.hidden = k !== n);
    $('#nowN').textContent = `(0${n + 1}/0${slides.length})`; $('#nowT').textContent = w.t; $('#nowS').textContent = w.tec.split(' ')[0] + ', ' + w.yr; $('#now').href = w.url;
    si = n; cycle();
  }
  if (anim) {
    new IntersectionObserver(es => { vis = es[0].isIntersecting && !document.hidden; tw && (vis ? tw.resume() : tw.pause()); }).observe(hero);
    document.addEventListener('visibilitychange', () => { tw && (document.hidden ? tw.pause() : vis && tw.resume()); });
    introHooks.push(() => {
      const d = seen ? .25 : .1;
      G.from(slides[0].firstElementChild, { scale: 1.35, duration: 2.4, ease: 'expo.out', delay: d });
      G.from('#stamp h1', { opacity: 0, scale: .86, rotate: -12, duration: 1.4, ease: 'expo.out', delay: d + .2 });
      G.from('#stamp b', { opacity: 0, scale: 2.6, duration: 1.2, ease: 'expo.out', stagger: .05, delay: d + .2 });
      G.from('.hero .blurb > *, .now', { opacity: 0, y: 22, duration: 1, ease: 'expo.out', delay: d + .55, stagger: .08 });
      G.from('.nav > *', { opacity: 0, y: -14, duration: .9, ease: 'expo.out', delay: d + .4, stagger: .08 });
      cycle();
    });
    G.to('#slides', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    G.to('#stamp', { yPercent: -70, opacity: .15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    if (FINE) {
      const sx = G.quickTo('#slides', 'x', { duration: 1.2, ease: 'power3' }), sy = G.quickTo('#slides', 'y', { duration: 1.2, ease: 'power3' });
      const tx = G.quickTo('#stamp h1', 'x', { duration: 1, ease: 'power3' }), ty = G.quickTo('#stamp h1', 'y', { duration: 1, ease: 'power3' });
      hero.addEventListener('mousemove', e => { const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5; sx(-dx * 26); sy(-dy * 18); tx(dx * 22); ty(dy * 14); });
    }
  } else if (!RM) setInterval(() => go((si + 1) % slides.length), 6000);

  /* marquee: velocidad ligada al scroll */
  const mq = $('#mq');
  if (mq && anim) {
    mq.classList.add('js'); const t = mq.firstElementChild; let x = 0, half = t.scrollWidth / 2, dir = -1, sk = 0;
    addEventListener('resize', () => half = t.scrollWidth / 2);
    document.fonts.ready.then(() => half = t.scrollWidth / 2);
    G.ticker.add(() => {
      const v = lenis ? lenis.velocity : 0; if (Math.abs(v) > .5) dir = v > 0 ? -1 : 1;
      x += dir * (1.1 + Math.min(40, Math.abs(v)) * .55); if (x <= -half) x += half; if (x > 0) x -= half;
      sk += (Math.max(-12, Math.min(12, v * .35)) - sk) * .1;
      t.style.transform = `translate3d(${x}px,0,0) skewX(${-sk}deg)`;
    });
  }

  /* shop: vista cuadrícula / lista con vista previa */
  const shopEl = $('#shop'), idx = $('#idx'), prev = $('#idxPrev');
  $$('[data-view]').forEach(b => b.addEventListener('click', () => {
    const list = b.dataset.view === 'list'; $$('[data-view]').forEach(x => x.setAttribute('aria-pressed', x === b));
    shopEl.hidden = list; idx.hidden = !list;
    if (anim) { G.from(list ? '#idx a' : '#shop .prod', { opacity: 0, y: 24, duration: .7, ease: 'expo.out', stagger: .05 }); ST.refresh(); }
  }));
  if (FINE && G && !RM) {
    const px = G.quickTo(prev, 'x', { duration: .5, ease: 'power3' }), py = G.quickTo(prev, 'y', { duration: .5, ease: 'power3' }), imgs = $$('img', prev);
    idx.addEventListener('mousemove', e => { px(e.clientX + 44); py(e.clientY - prev.offsetHeight / 2); });
    idx.addEventListener('mouseenter', e => { G.set(prev, { x: e.clientX + 44, y: e.clientY - prev.offsetHeight / 2 }); G.to(prev, { opacity: 1, scale: 1, duration: .35 }); });
    idx.addEventListener('mouseleave', () => G.to(prev, { opacity: 0, scale: .92, duration: .3 }));
    $$('a', idx).forEach(a => a.addEventListener('mouseenter', () => imgs.forEach((im, k) => im.classList.toggle('on', k === +a.dataset.i))));
  }

  /* clock */
  const clk = () => { try { $('#clock').textContent = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mazatlan', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date()); } catch (e) {} };
  clk(); setInterval(clk, 1000);
  globe();
  if (anim) G.from('#globe', { opacity: 0, scale: .88, rotate: -10, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '#globe', start: 'top 85%', once: true } });
}

/* ---------- globe (proyección ortográfica propia, sin librerías) ---------- */
function globe() {
  const cv = $('#globe'); if (!cv || !window.LAND) return;
  const ctx = cv.getContext('2d'), S = cv.width, R = S / 2 - 8, cx = S / 2, cy = S / 2, D = Math.PI / 180, TAU = Math.PI * 2;
  const vec = (lo, la) => { const c = Math.cos(la * D); return [c * Math.sin(lo * D), Math.sin(la * D), c * Math.cos(lo * D)]; };
  const rings = window.LAND.map(r => { const a = new Float32Array(r.length / 2 * 3); for (let i = 0, j = 0; i < r.length; i += 2, j += 3) { const v = vec(r[i], r[i + 1]); a[j] = v[0]; a[j + 1] = v[1]; a[j + 2] = v[2]; } return { a, ll: r }; });
  const grat = []; for (let lo = -180; lo < 180; lo += 30) { const p = []; for (let la = -90; la <= 90; la += 5) p.push(vec(lo, la)); grat.push(p); }
  for (let la = -60; la <= 60; la += 30) { const p = []; for (let lo = -180; lo <= 180; lo += 5) p.push(vec(lo, la)); grat.push(p); }
  const HOME = [-106.4111, 23.2494], hv = vec(...HOME);
  let lon = -40, lat = 8, mode = 'studio', drag = null, on = false, t0 = performance.now(), cl, sl, cp, sp;
  const tgt = [HOME[0], HOME[1] - 8];
  const pr = (x, y, z) => { const x1 = x * cl - z * sl, z1 = x * sl + z * cl; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; };
  function inside(ll, lo, la) { let c = false; for (let i = 0, j = ll.length - 2; i < ll.length; j = i, i += 2) { const xi = ll[i], yi = ll[i + 1], xj = ll[j], yj = ll[j + 1]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) c = !c; } return c; }
  function draw(t) {
    cl = Math.cos(lon * D); sl = Math.sin(lon * D); cp = Math.cos(lat * D); sp = Math.sin(lat * D);
    ctx.clearRect(0, 0, S, S);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (const g of grat) { let pen = false; for (const v of g) { const p = pr(v[0], v[1], v[2]); if (p[2] < 0) { pen = false; continue; } const X = cx + R * p[0], Y = cy - R * p[1]; pen ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); pen = true; } }
    ctx.stroke();
    ctx.fillStyle = '#cfcfcf';
    for (const { a, ll } of rings) {
      let any = false, wind = 0, pa = 0; const n = a.length / 3, P = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { const p = pr(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); let X = p[0], Y = p[1];
        if (p[2] < 0) { const h = Math.hypot(X, Y) || 1; X /= h; Y /= h; } else any = true;
        P[i * 2] = X; P[i * 2 + 1] = Y; const ang = Math.atan2(Y, X); if (i) { let d = ang - pa; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; wind += d; } pa = ang; }
      if (!any) continue;
      ctx.beginPath(); for (let i = 0; i < n; i++) { const X = cx + R * P[i * 2], Y = cy - R * P[i * 2 + 1]; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.closePath();
      if (Math.abs(wind) > 5 && !inside(ll, ((lon + 540) % 360) - 180, lat)) { ctx.moveTo(cx + R, cy); ctx.arc(cx, cy, R, 0, TAU); ctx.fill('evenodd'); } else ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
    const h = pr(hv[0], hv[1], hv[2]);
    if (h[2] > 0) { const x = cx + R * h[0], y = cy - R * h[1], p = ((t - t0) / 1600) % 1;
      ctx.beginPath(); ctx.arc(x, y, 8 + p * 36, 0, TAU); ctx.strokeStyle = `rgba(224,48,30,${1 - p})`; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fillStyle = '#e0301e'; ctx.fill();
      ctx.font = "500 22px 'Chivo Mono',monospace"; ctx.fillStyle = '#000'; ctx.fillText('MAZATLÁN', x + 18, y - 12); }
  }
  function loop(t) {
    if (!on) return;
    if (!drag) { if (mode === 'spin' && !RM) lon += .2; else { let d = tgt[0] - lon; d = ((d + 540) % 360) - 180; lon += d * .04; lat += (tgt[1] - lat) * .04; } }
    draw(t); requestAnimationFrame(loop);
  }
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(loop); } else if (!v) on = false; }, { rootMargin: '100px' }).observe(cv);
  draw(t0);
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, lon, lat }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', e => { if (!drag) return; const k = 180 / cv.clientWidth; lon = drag.lon - (e.clientX - drag.x) * k; lat = Math.max(-70, Math.min(70, drag.lat + (e.clientY - drag.y) * k)); });
  const up = () => { drag = null; cv.style.cursor = ''; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $$('[data-g]').forEach(b => b.onclick = () => { mode = b.dataset.g; $$('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
}

/* ---------- WORK: visor con lupa y ampliación ---------- */
function workPage() {
  const stage = $('#stage'), im = $('#mainImg'), lens = $('#lens'); if (!stage) return;
  let full = im.dataset.full, loaded = {};
  const pre = src => { if (!loaded[src]) { loaded[src] = 1; new Image().src = src; } };
  $$('#thumbs button').forEach(b => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    $$('#thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b)); full = b.dataset.full; lens.style.backgroundImage = '';
    const swap = () => { im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.src = b.dataset.src; };
    if (anim) G.to(im, { opacity: 0, scale: .97, duration: .22, onComplete: () => { swap(); const sh = () => G.to(im, { opacity: 1, scale: 1, duration: .5, ease: 'expo.out' }); im.complete ? sh() : (im.onload = sh); } }); else swap();
  }));
  if (FINE) {
    const Z = 2.6, H = 115;
    stage.addEventListener('mouseenter', () => pre(full));
    stage.addEventListener('mousemove', e => {
      const r = im.getBoundingClientRect(), s = stage.getBoundingClientRect(), x = e.clientX, y = e.clientY;
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) { stage.classList.remove('z'); return; }
      stage.classList.add('z'); if (!lens.style.backgroundImage) lens.style.backgroundImage = `url("${full}")`;
      lens.style.transform = `translate(${x - s.left}px,${y - s.top}px)`;
      lens.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
      lens.style.backgroundPosition = `${-((x - r.left) * Z - H)}px ${-((y - r.top) * Z - H)}px`;
    });
    stage.addEventListener('mouseleave', () => stage.classList.remove('z'));
  }
  stage.addEventListener('click', e => {
    const r = im.getBoundingClientRect(), fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    const z = document.createElement('div'); z.className = 'zoomer'; z.setAttribute('data-lenis-prevent', ''); z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.tabIndex = -1;
    const big = new Image(); big.alt = im.alt; big.draggable = false;
    const x = document.createElement('button'); x.className = 'zoomer-x'; x.type = 'button'; x.textContent = U.close + ' ✕';
    const h = document.createElement('span'); h.className = 'zoomer-h'; h.textContent = U.zoomHint;
    big.onload = () => { const w = Math.min(big.naturalWidth * 1.25, Math.max(innerWidth * 1.7, 1100)); big.style.width = w + 'px'; const hh = w * big.naturalHeight / big.naturalWidth;
      if (hh < innerHeight) big.style.marginTop = (innerHeight - hh) / 2 + 'px';
      z.scrollLeft = fx * w - innerWidth / 2; z.scrollTop = fy * hh - innerHeight / 2; };
    big.src = full; z.append(big); document.body.append(z, x, h); lock(true);
    if (anim) G.from(z, { opacity: 0, duration: .35 });
    let d = null;
    z.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') return; d = { x: ev.clientX, y: ev.clientY, l: z.scrollLeft, t: z.scrollTop }; z.classList.add('drag'); z.setPointerCapture(ev.pointerId); });
    z.addEventListener('pointermove', ev => { if (!d) return; z.scrollLeft = d.l - (ev.clientX - d.x); z.scrollTop = d.t - (ev.clientY - d.y); });
    z.addEventListener('pointerup', () => { d = null; z.classList.remove('drag'); });
    const close = () => { z.remove(); x.remove(); h.remove(); lock(false); removeEventListener('keydown', key); };
    const key = ev => { if (ev.key === 'Escape') close(); };
    x.addEventListener('click', close); addEventListener('keydown', key); x.focus();
  });
  if (anim) introHooks.push(() => {
    G.from(im, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08, duration: 1.4, ease: 'expo.out', delay: .25, clearProps: 'clipPath' });
    G.from('.info > *:not(h1)', { opacity: 0, y: 22, duration: 1, ease: 'expo.out', stagger: .06, delay: .5 });
    G.from('#thumbs button', { opacity: 0, y: 14, duration: .7, ease: 'expo.out', stagger: .05, delay: .8, clearProps: 'all' });
  });
}

/* ---------- CONOCE ---------- */
function conoce() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('c'); io.unobserve(e.target); } }), { threshold: .35 });
  $$('.bw').forEach(i => io.observe(i));
  function lines() {
    $$('.anno').forEach(a => {
      const r = a.getBoundingClientRect(), t = $('.thumb img', a).getBoundingClientRect(), b = $('.bigimg', a).getBoundingClientRect(), rev = a.classList.contains('rev');
      const x1 = t.left + t.width / 2 - r.left, y1 = t.bottom - r.top + 42, y2 = Math.max(y1 + 10, b.top + b.height * .62 - r.top), x2 = (rev ? b.right : b.left) - r.left;
      const p = $('path', a), c = $$('circle', a); p.setAttribute('d', `M${x1},${y1} V${y2} H${x2}`);
      c[0].setAttribute('cx', x1); c[0].setAttribute('cy', y1); c[1].setAttribute('cx', x2); c[1].setAttribute('cy', y2);
      const L = p.getTotalLength(); p.style.strokeDasharray = L; p.dataset.len = L; if (!anim) p.style.strokeDashoffset = 0;
    });
  }
  addEventListener('resize', lines); addEventListener('load', lines); document.fonts.ready.then(lines);
  const box = $('#tags'); let d = null, zi = 10;
  box.addEventListener('pointerdown', e => { const t = e.target.closest('.tg'); if (!t) return; e.preventDefault(); const r = t.getBoundingClientRect(), br = box.getBoundingClientRect();
    d = { t, ox: e.clientX - t.offsetLeft, oy: e.clientY - t.offsetTop, br }; t.setPointerCapture(e.pointerId); t.style.zIndex = ++zi; });
  box.addEventListener('pointermove', e => { if (!d) return; d.t.style.left = Math.max(-20, Math.min(d.br.width - 40, e.clientX - d.ox)) + 'px'; d.t.style.top = Math.max(-20, Math.min(d.br.height - 30, e.clientY - d.oy)) + 'px'; });
  const end = () => d = null; box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  if (!anim) { document.documentElement.classList.add('nogsap'); return; }
  G.set('.giant span', { '--p': '0%' });
  document.fonts.ready.then(() => {
    lines();
    G.to('#ktitle', { yPercent: -25, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.k-intro', start: 'top top', end: 'bottom top', scrub: true } });
    G.fromTo('.qimg .par', { yPercent: -9, scale: 1.12 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.qimg', start: 'top bottom', end: 'bottom top', scrub: true } });
    G.to('.giant span', { '--p': '100%', ease: 'none', stagger: .35, scrollTrigger: { trigger: '#collage', start: 'top 70%', end: 'bottom 60%', scrub: true } });
    $$('.cph').forEach(p => { const s = +p.dataset.s;
      G.fromTo(p, { y: s * 90 }, { y: -s * 90, ease: 'none', scrollTrigger: { trigger: '#collage', start: 'top bottom', end: 'bottom top', scrub: true } });
      G.from($('img', p), { scale: 1.3, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 92%', once: true } }); });
    $$('.anno').forEach(a => { const p = $('path', a);
      p.style.strokeDashoffset = p.dataset.len;
      ST.create({ trigger: a, start: 'top 75%', end: 'center 45%', scrub: true, onUpdate: st => p.style.strokeDashoffset = (+p.dataset.len) * (1 - st.progress) });
      G.from($('.bigimg img', a), { scale: 1.15, ease: 'none', scrollTrigger: { trigger: a, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    G.from('.tg', { y: -120, opacity: 0, rotation: 40, duration: 1.2, ease: 'bounce.out', stagger: .08, scrollTrigger: { trigger: '#tags', start: 'top 80%', once: true } });
    const tr = $('#hsTrack'), dist = () => Math.max(0, tr.scrollWidth - innerWidth);
    G.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#hs', start: 'center center', end: () => '+=' + dist(), pin: true, scrub: true, invalidateOnRefresh: true } });
    $$('.poem').forEach(p => G.from($$('.verse span,h3,.mono', p), { opacity: 0, y: 14, duration: .8, ease: 'power3.out', stagger: .12, scrollTrigger: { trigger: p, start: 'top 85%', once: true } }));
    G.from('.eyeb', { scale: .6, rotation: -90, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.eyeb', start: 'top 85%', once: true } });
    G.from('.fin .photo', { clipPath: 'inset(18% 18% 18% 18% round 6px)', ease: 'none', scrollTrigger: { trigger: '.fin .photo', start: 'top bottom', end: 'center center', scrub: true } });
    G.from('.years .mid', { width: 0, duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: '.years', start: 'top 85%', once: true } });
    G.from('.sig', { opacity: 0, x: -30, duration: 1.2, ease: 'expo.out', delay: .5, scrollTrigger: { trigger: '.years', start: 'top 85%', once: true } });
    ST.refresh();
  });
}

/* ---------- shared scroll reveals ---------- */
function reveals() {
  if (!anim) return;
  document.fonts.ready.then(() => {
    if (window.SplitText) $$('[data-split]').forEach(h => {
      const s = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'line' });
      const inView = h.getBoundingClientRect().top < innerHeight * .9;
      G.from(s.lines, { yPercent: 115, duration: 1.15, ease: 'expo.out', stagger: .08, delay: inView ? .6 : 0, scrollTrigger: inView ? undefined : { trigger: h, start: 'top 88%', once: true } });
    });
    $$('[data-fade]').forEach(p => G.from(p, { opacity: 0, y: 20, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 92%', once: true } }));
    if (window.ScrambleTextPlugin) $$('main .sc').forEach(el => ST.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => G.to(el, { duration: 1, scrambleText: { text: el.textContent, chars: SCR, speed: .6 } }) }));
    ST.batch('.card .ph, .prod .ph', { start: 'top 92%', once: true, onEnter: els => {
      G.fromTo(els, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', stagger: .09, clearProps: 'clipPath' });
      G.fromTo(els.map(e => $('img', e)), { scale: 1.35 }, { scale: 1, duration: 1.6, ease: 'expo.out', stagger: .09, clearProps: 'transform' });
    } });
    G.set('.card .ph, .prod .ph', { clipPath: 'inset(100% 0% 0% 0%)' });
    G.from('.ftitle', { yPercent: 40, opacity: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.ftitle', start: 'top bottom', end: 'bottom 70%', scrub: true } });
    ST.refresh();
  });
  addEventListener('load', () => ST.refresh());
}

if (C.page === 'home') home();
if (C.page === 'work') workPage();
if (C.page === 'conoce') conoce();
reveals();
boot();
})();
