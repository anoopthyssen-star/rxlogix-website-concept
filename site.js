(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = document.documentElement.dataset.root, L = document.documentElement.lang, ja = L === 'ja';
const T = (en, j) => ja ? j : en;
const store = { get(k, s = localStorage) { try { return JSON.parse(s.getItem(k)) } catch { return null } }, set(k, v, s = localStorage) { try { s.setItem(k, JSON.stringify(v)); return true } catch { return false } } };
// Analytics: event names only, never field values, and only after consent.
const track = n => { if (store.get('rx-consent')?.analytics) (window.rxEvents ||= []).push({ event: n, page: location.pathname }) };
const params = new URLSearchParams(location.search);
const setParams = o => { const p = new URLSearchParams(location.search); for (const k in o) o[k] ? p.set(k, o[k]) : p.delete(k); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '')) };

// Menus
const box = $('.navbox'), burger = $('.burger'), btns = $$('.nav>li>button');
const shut = f => { btns.forEach(b => { if (b.getAttribute('aria-expanded') === 'true') { b.setAttribute('aria-expanded', false); $('#' + b.getAttribute('aria-controls')).hidden = true; if (f) b.focus() } }) };
btns.forEach(b => b.onclick = () => { const o = b.getAttribute('aria-expanded') === 'true'; shut(); if (!o) { b.setAttribute('aria-expanded', true); $('#' + b.getAttribute('aria-controls')).hidden = false } });
const mob = o => { box.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); document.body.classList.toggle('lock', o) };
burger.onclick = () => mob(!box.classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape') { if (box.classList.contains('open')) { mob(false); burger.focus() } else shut(true) } });
addEventListener('click', e => { if (!e.target.closest('.nav')) shut() });
addEventListener('focusin', e => { if (!e.target.closest('.nav') && innerWidth > 1120) shut() });
matchMedia('(min-width:1121px)').addEventListener('change', e => e.matches && mob(false));

// Demo links carry product or domain and the source page
$$('a[data-demo]').forEach(a => { const u = new URL(a.href); if (a.dataset.demo) u.searchParams.set(a.dataset.kind || 'product', a.dataset.demo); u.searchParams.set('from', document.body.dataset.path); for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) if (params.get(k)) u.searchParams.set(k, params.get(k)); a.href = u });
if (document.body.dataset.module) track('product_view');

// Dialog helper: focus returns to the opener
const open = (d, by) => { d.showModal(); d.addEventListener('close', () => by?.focus(), { once: true }) };
$$('dialog [data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
$$('[data-bio]').forEach(b => b.onclick = () => open($('#' + b.dataset.bio), b));

// Living dots: each shape is a small drawing, sampled into the same set of dots so one picture becomes the next.
const SH = JSON.parse($('#shapes').textContent), N = 900, still = matchMedia('(prefers-reduced-motion:reduce)').matches, cache = {};
let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const seeds = Array.from({ length: N }, () => [rnd(), rnd(), rnd()]);
const shape = k => cache[k] ||= new Promise((ok, no) => { const im = new Image(); im.onerror = no; im.onload = () => {
  const c = document.createElement('canvas'); c.width = c.height = 480; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 480, 480); const px = g.getImageData(0, 0, 480, 480).data;
  const grid = st => { const o = []; let row = 0; for (let y = st / 2; y < 480; y += st * .866, row++) for (let x = row % 2 ? st : st / 2; x < 480; x += st) { const i = ((y | 0) * 480 + (x | 0)) * 4; if (px[i + 3] > 140 && px[i] + px[i + 1] + px[i + 2] < 740) o.push([x / 480 - .5, y / 480 - .5, px[i], px[i + 1], px[i + 2]]) } return o };
  let lo = 4, hi = 40; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; grid(m).length > N ? lo = m : hi = m } const pts = grid(hi), n = pts.length, r = hi / 480 * .4;
  const all = Array.from({ length: N }, (_, i) => pts[i % n]); ok(all.map((p, i) => [p, p[0] + seeds[i][0] * .5]).sort((a, b) => a[1] - b[1]).map(([p]) => [...p, r])) }; im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240">${SH[k]}</svg>`) });
const cloud = seeds.map(([a, b]) => { const t = a * 6.283, d = .34 + b * .3; return [Math.cos(t) * d, Math.sin(t) * d, 179, 193, 200, .0055] });
const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
// Paint shape A turning into B at progress k. size is the drawing's width in CSS pixels.
const paint = (cv, A, B, k, size, cx, cy, time = 0, ptr) => { const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(devicePixelRatio || 1, 2); if (!w) return; if (cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q) } const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h);
  for (let i = 0; i < N; i++) { const a = A[i], b = B[i], s = seeds[i], e = io(Math.min(1, Math.max(0, k * 1.5 - s[1] * .5))), arc = Math.sin(e * Math.PI) * .13, m = (u, v) => u + (v - u) * e;
    let x = cx + (m(a[0], b[0]) + arc * (s[0] - .5)) * size + Math.sin(time / 900 + s[0] * 6.3) * 1.1, y = cy + (m(a[1], b[1]) + arc * (s[2] - .5) * 1.6) * size + Math.cos(time / 1100 + s[2] * 6.3) * 1.1;
    if (ptr) { const dx = x - ptr[0], dy = y - ptr[1], d = Math.hypot(dx, dy); if (d < 70 && d > 0) { const f = (70 - d) / 70 * 20; x += dx / d * f; y += dy / d * f } }
    g.fillStyle = `rgb(${m(a[2], b[2]) | 0},${m(a[3], b[3]) | 0},${m(a[4], b[4]) | 0})`; g.beginPath(); g.arc(x, y, m(a[5], b[5]) * size, 0, 6.284); g.fill() } };
const stg = $('[data-stage]'); if (stg) (async () => { const cv = $('canvas', stg), bs = $$('.steps [data-to]'), hold = $('.hold'), lb = $$('.lb', stg), S = await Promise.all(bs.map(b => shape(b.dataset.to))), HOLD = 5200, MOVE = 1500;
  let at = 0, from = S[0], t0 = performance.now(), paused = still, seen = true, ptr = null, run = false, el = 0;
  const frame = n => { const k = still ? 1 : Math.min(1, el / MOVE); paint(cv, from, S[at], k, stg.clientWidth, cv.clientWidth / 2, cv.clientHeight / 2, still || paused ? 0 : n, ptr); lb.forEach((l, i) => l.classList.toggle('on', i === at && k > .72)); bs[at].style.setProperty('--p', paused ? '100%' : Math.min(100, el / HOLD * 100) + '%') };
  const go = i => { from = S[at]; at = i; el = 0; bs.forEach((b, j) => b.setAttribute('aria-pressed', j === i)) };
  const loop = n => { if (!seen || document.hidden) { run = false; return } const dt = Math.min(60, n - t0); t0 = n; if (!paused || el < MOVE) el += dt; if (!paused && el > HOLD) go((at + 1) % S.length); frame(n); requestAnimationFrame(loop) };
  const wake = () => { if (!run && !still) { run = true; t0 = performance.now(); requestAnimationFrame(loop) } };
  const pause = v => { paused = v; hold.setAttribute('aria-pressed', v); hold.setAttribute('aria-label', v ? T('Play animation', 'アニメーションを再生') : T('Pause animation', 'アニメーションを一時停止')) };
  bs.forEach((b, i) => b.onclick = () => { go(i); if (still) frame(0); else pause(true) }); hold.onclick = () => pause(!paused); if (still) hold.hidden = true;
  stg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = cv.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top] } }); stg.addEventListener('pointerleave', () => ptr = null);
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) wake() }).observe(stg); document.addEventListener('visibilitychange', wake); addEventListener('resize', () => frame(0));
  el = MOVE; frame(0); wake() })();
$$('canvas[data-shape]').forEach(async cv => { const S = await shape(cv.dataset.shape), d = (k, n) => paint(cv, cloud, S, k, cv.clientWidth * .92, cv.clientWidth / 2, cv.clientHeight / 2, n); d(1, 0); addEventListener('resize', () => d(1, 0)); if (still || !cv.clientWidth) return; const t = performance.now(), f = n => { const k = Math.min(1, (n - t) / 1500); d(k, n); if (k < 1) requestAnimationFrame(f); else d(1, 0) }; requestAnimationFrame(f) });

// Film: captioned storyboard drawn in the page. No audio, nothing loads until opened.
const O = '#f8820a', I = '#21343f';
const card = (x, y, w, h, t, s, st = '#d9e0e4') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="${st}" stroke-width="3"/><text x="${x + 26}" y="${y + 50}" font-size="30" font-weight="800" fill="${I}">${t}</text><text x="${x + 26}" y="${y + 90}" font-size="22" fill="#455660">${s}</text>`;
const th = (d, p) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - p}"/>`;
const e = p => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
const dots = (n, on, p) => Array.from({ length: n }, (_, i) => `<circle cx="${330 + (i % 9) * 78}" cy="${230 + Math.floor(i / 9) * 90}" r="${26 * e(p * 2.4 - i * .06)}" fill="${on(i) ? O : '#b9c6cd'}"/>`).join('');
const films = {
  brand: [
    [5, T('Every day, people take a medicine and trust it.', '毎日、多くの人が薬を信頼して使っています。'), 'pill'],
    [6, T('One day, a pharmacist reports a rash.', 'ある日、薬剤師が発疹を報告します。'), 'person'],
    [6, T('That case joins the others, and every total traces back to it.', 'その症例は集計に加わり、数値から元の症例をたどれます。'), 'bars'],
    [7, T('A pattern appears. Fourteen of eighteen began within five days.', '傾向が見えます。18例中14例が5日以内に発症しました。'), 'cluster'],
    [6, T('AI points to it. A person decides.', 'AIが示し、人が判断します。'), 'shield'],
    [7, T('You discover medicines. We power drug safety.', '新薬を生み出すのは皆さま。安全を支えるのは私たち。'), 'pill', 1],
  ],
  signal: [
    [6, 'An alert appears: rash with Examplin, a fictional medicine.', p => `<g opacity="${e(p * 3)}">${card(390, 250, 500, 150, 'New alert', 'Rash with Examplin, 18 cases', '#b3261e')}</g>`],
    [7, 'First, open the supporting cases behind the alert.', p => dots(18, () => true, p)],
    [7, 'Fourteen of the eighteen began within five days.', p => dots(18, i => i < 14 || p < .4, 1)],
    [7, 'The safety scientist assesses the evidence and asks about dose.', p => `<g opacity="${e(p * 3)}">${card(350, 240, 580, 170, 'Assessment', 'Is onset linked to dose?')}</g>`],
    [7, 'The committee records its decision, with the reason beside it.', p => `<g opacity="${e(p * 3)}">${card(350, 240, 580, 170, 'Decision recorded', 'Monitor and review the label', O)}</g>`],
  ],
};
$$('[data-film]').forEach(b => b.onclick = async () => {
  const key = b.dataset.film, S = films[key], d = $('#film'), fc = $('.film canvas', d), shp = await Promise.all(S.map(x => typeof x[2] === 'string' ? shape(x[2]) : null)), total = S.reduce((a, s) => a + s[0], 0);
  const stage = $('.film svg', d), cap = $('.cap', d), pb = $('[data-play]', d), cb = $('[data-cc]', d), rg = $('input[type=range]', d);
  $('h2', d).textContent = b.dataset.title; $('.tr', d).innerHTML = S.map(s => `<p>${s[1]}</p>`).join('');
  let t = 0, run = false, last = 0, done = false, cc = true;
  const draw = () => { let a = 0, i = 0; while (i < S.length - 1 && t >= a + S[i][0]) a += S[i++][0]; const pr = (t - a) / S[i][0], sh = typeof S[i][2] === 'string'; fc.hidden = !sh; if (sh) { const w = fc.clientWidth, z = w * .43 * (1 + pr * .06); stage.innerHTML = S[i][3] ? `<g opacity="${e(pr * 3 - .6)}"><text x="560" y="290" font-size="58" font-weight="800" fill="${I}">You discover medicines.</text><text x="560" y="370" font-size="58" font-weight="800" fill="#b85000">We power drug safety.</text></g>` : ''; const sq = [cloud, ...shp], x = S[i][3] ? .5 - .27 * io(Math.min(1, pr * 3)) : .5; paint(fc, sq[i], sq[i + 1], Math.min(1, pr * S[i][0] / 2), S[i][3] ? z * .8 : z, w * x, fc.clientHeight * .44, t * 1000) } else stage.innerHTML = S[i][2](pr); cap.textContent = S[i][1]; cap.hidden = !cc; rg.value = t / total * 100; rg.setAttribute('aria-valuetext', `${Math.round(t)} / ${total} s`) };
  const lab = () => pb.textContent = run ? T('Pause', '一時停止') : t >= total ? T('Play again', 'もう一度再生') : T('Play', '再生');
  const tick = n => { if (!run) return; t += (n - last) / 1000; last = n; if (t >= total) { t = total; run = false; if (!done) { done = true; track('film_complete') } } draw(); lab(); requestAnimationFrame(tick) };
  const play = () => { if (t >= total) t = 0; run = true; last = performance.now(); lab(); requestAnimationFrame(tick) };
  pb.onclick = () => { run ? (run = false, lab()) : play() };
  cb.onclick = () => { cc = !cc; cb.setAttribute('aria-pressed', cc); draw() }; cb.setAttribute('aria-pressed', true);
  rg.oninput = () => { t = rg.value / 100 * total; draw(); lab() };
  open(d, b); d.addEventListener('close', () => run = false, { once: true }); track('film_start'); draw(); play();
});

// AI example: suggestion stays visible after the reviewer acts
$$('[data-ai]').forEach(x => { const out = $('.out', x); $$('button[data-act]', x).forEach(b => b.onclick = () => { const ed = b.dataset.act === 'edit'; out.innerHTML = `<span class="tag done">${T('Recorded', '記録済み')}</span><dl class="kv" style="margin-top:12px"><div><dt>${T('Final code', '最終コード')}</dt><dd>${ed ? T('Rash, itchy, both arms', '発疹、かゆみ、両腕') : T('Rash, itchy', '発疹、かゆみ')}</dd></div><div><dt>${T('Decided by', '決定者')}</dt><dd>${T('Case processor', '症例担当者')}</dd></div><div><dt>${T('Action', '操作')}</dt><dd>${ed ? T('Edited. Original suggestion kept.', '編集済み。元の提案も保存。') : T('Accepted as suggested.', '提案どおり承認。')}</dd></div></dl>` }) });

// Tabs
$$('[role=tablist]').forEach(l => { const ts = $$('[role=tab]', l); const sel = (t, f) => { ts.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on }); if (f) t.focus() }; ts.forEach((t, i) => { t.onclick = () => sel(t); t.onkeydown = k => { const d = { ArrowRight: 1, ArrowLeft: -1 }[k.key]; if (d) sel(ts[(i + d + ts.length) % ts.length], true) } }) });

// Filtered lists. State lives in the URL so reload and Back restore it.
$$('[data-list]').forEach(box => {
  const its = $$('[data-item]', box), empty = $('.empty', box), cnt = $('[data-count]', box), ctr = $$('[data-f]', box), st = {};
  ctr.forEach(c => st[c.dataset.f] ??= params.get(c.dataset.f) || '');
  const paint = push => {
    let n = 0; its.forEach(i => { const ok = Object.entries(st).every(([k, v]) => !v || (i.dataset[k] || '').split(' ').includes(v)); i.hidden = !ok; n += ok });
    ctr.forEach(c => c.tagName === 'SELECT' ? c.value = st[c.dataset.f] : c.setAttribute('aria-pressed', st[c.dataset.f] === c.dataset.v));
    if (empty) empty.hidden = n > 0; if (cnt) cnt.textContent = n + ' ' + (n === 1 ? T('result', '件') : T('results', '件')); if (push) setParams(st) };
  ctr.forEach(c => c.addEventListener(c.tagName === 'SELECT' ? 'change' : 'click', () => { st[c.dataset.f] = c.tagName === 'SELECT' ? c.value : c.dataset.v; paint(true) }));
  $$('[data-reset]', box).forEach(b => b.onclick = () => { for (const k in st) st[k] = ''; paint(true) });
  paint();
});
const sk = 'rx-scroll:' + location.pathname + location.search;
if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') { const y = store.get(sk, sessionStorage); if (y) requestAnimationFrame(() => scrollTo(0, y)) }
addEventListener('pagehide', () => store.set('rx-scroll:' + location.pathname + location.search, scrollY, sessionStorage));

// Times: upcoming items close by themselves
const now = Date.now();
$$('[data-end]').forEach(x => { const past = Date.parse(x.dataset.end) < now; $$('[data-when=up]', x).forEach(y => y.hidden = past); $$('[data-when=past]', x).forEach(y => y.hidden = !past); if (x.dataset.sort) { const to = $(past ? '#past' : '#up'); if (to) to.append(x) } });
const up = $('#up'); if (up) [...up.children].sort((a, b) => Date.parse(a.dataset.end) - Date.parse(b.dataset.end)).forEach(x => up.append(x));
$$('[data-homeend]').forEach(x => { if (Date.parse(x.dataset.homeend) < now) x.remove() });

// Podcast preview: browser speech, one paragraph at a time, transcript always readable
const pod = $('[data-pod]'); if (pod) { const ps = $$('.tr p', pod), b = $('[data-play]', pod), r = $('input', pod), s = window.speechSynthesis; let i = 0, on = false, tok = 0;
  const say = () => { const k = ++tok; s.cancel(); ps.forEach((p, n) => p.style.fontWeight = n === i ? 700 : ''); r.value = i; const u = new SpeechSynthesisUtterance(ps[i].textContent); u.lang = 'en-US'; u.onend = () => { if (k !== tok || !on) return; if (++i < ps.length) say(); else { i = 0; on = false; b.textContent = 'Play' } }; s.speak(u) };
  if (!s) { b.hidden = r.hidden = true; $('.fail', pod).hidden = false } else { b.onclick = () => { on = !on; b.textContent = on ? 'Pause' : 'Play'; if (on) say(); else { tok++; s.cancel() } }; r.oninput = () => { i = +r.value; if (on) say() }; addEventListener('pagehide', () => s.cancel()) } }

// Calculator and ROI
const money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const calc = $('#calc'); if (calc) { const go = () => { let bad = false; const v = {}; $$('input', calc).forEach(i => { const n = Number(i.value || 0), b = n < 0 || Number.isNaN(n); i.setAttribute('aria-invalid', b); $('#' + i.id + '-e').textContent = b ? 'Enter zero or more.' : ''; bad ||= b; v[i.id] = n }); const y = +$('select', calc).value, o = $('#calc-out'); if (bad) { o.textContent = 'Correct the marked amounts to see a result.'; return } const b = v.b1 + v.b2 * y, s = v.s1 + v.s2 * y, d = b - s; o.innerHTML = `<div class="tw"><table><thead><tr><th>Cost</th><th>Build</th><th>Subscribe</th></tr></thead><tbody>${Array.from({ length: y }, (_, k) => `<tr><td>Year ${k + 1}</td><td class="n">${money(v.b2 + (k ? 0 : v.b1))}</td><td class="n">${money(v.s2 + (k ? 0 : v.s1))}</td></tr>`).join('')}<tr><th>${y}-year total</th><th class="n">${money(b)}</th><th class="n">${money(s)}</th></tr></tbody></table></div><p style="margin-top:14px"><strong>${d === 0 ? 'No difference between the options.' : (d > 0 ? 'Subscribing' : 'Building') + ' costs ' + money(Math.abs(d)) + ' less over ' + y + ' years.'}</strong></p>` }; calc.addEventListener('input', go); go() }
const roi = $('#roi'); if (roi) { const go = () => { const b = +$('#rb').value, c = +$('#rc').value; $('#roi-out').textContent = c > 0 && b >= 0 ? Math.round((b - c) / c * 100) + '%' : 'Unavailable' }; roi.addEventListener('input', go); go() }

// Agents
const ag = $('#agents'); if (ag) $$('[data-agent]', ag).forEach(b => b.onclick = () => { $$('[data-agent]', ag).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.agd', ag).forEach(x => x.hidden = x.id !== 'ag-' + b.dataset.agent) });

// Search with abbreviations, everyday words and spelling help
const lev = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c } return p[b.length] };
const sf = $('#search'); if (sf) { const q = $('input', sf), out = $('#results'); const esc = s => s.replace(/[<>&"]/g, c => `&#${c.charCodeAt(0)};`);
  const go = async () => { const ix = await (await fetch(R + 'search.json')).json(), t = q.value.trim().toLowerCase(); if (!t) { out.innerHTML = ''; return }
    const ws = t.split(/\s+/), sc = ix.map(x => { const n = x.t.toLowerCase(), a = x.a || []; let s = 0; if (n === t || a.includes(t)) s += 100; else if (n.includes(t)) s += 50; if (a.some(k => k.includes(t) || (t.length > 4 && t.includes(k) && k.length > 3))) s += 40; const hay = (n + ' ' + x.d + ' ' + a.join(' ')).toLowerCase(); const m = ws.filter(w => w.length > 2 && hay.includes(w)).length; if (m === ws.length) s += 20; return { ...x, s } }).filter(x => x.s).sort((a, b) => b.s - a.s).slice(0, 12);
    let sug = ''; if (!sc.some(x => x.s >= 40)) { const c = ix.map(x => [x, lev(t, x.t.toLowerCase())]).sort((a, b) => a[1] - b[1])[0]; if (c && c[1] <= Math.max(2, t.length * .3)) sug = `<p class="lead">Did you mean <a href="${R + c[0].u}">${c[0].t}</a>?</p>` }
    out.innerHTML = sug + (sc.length ? `<ul class="list">${sc.map(x => `<li><span>${x.k}</span><div><h3><a href="${R + x.u}">${x.t}</a></h3><p>${x.d}</p></div></li>`).join('')}</ul>` : sug ? '' : `<div class="empty"><p>No results for “${esc(q.value)}”. Try one of these.</p><div class="row"><a class="btn sm" href="${R}platform/">Platform</a><a class="btn sm" href="${R}solutions/">Solutions</a><a class="btn sm" href="${R}interact/">Interact</a><a class="btn sm" href="${R}contact/">Contact</a></div></div>`) };
  q.value = params.get('q') || ''; sf.onsubmit = v => { v.preventDefault(); setParams({ q: q.value }); go() }; if (q.value) go() }

// Demo form
const df = $('#demo'); if (df) {
  const F = n => df.elements[n], key = store.get('rx-key', sessionStorage) || crypto.randomUUID?.() || String(Date.now()); store.set('rx-key', key, sessionStorage);
  if (params.get('product')) F('product').value = params.get('product'); if (params.get('domain')) F('domain').value = params.get('domain');
  const msg = { name: T('Enter your name.', 'お名前を入力してください。'), email: T('Enter a work email, such as name@company.com.', '会社のメールアドレスを入力してください。'), organization: T('Enter your organization.', '会社名を入力してください。'), country: T('Choose a country.', '国を選択してください。'), product: T('Choose a product.', '製品を選択してください。') };
  const bad = n => { const v = F(n).value.trim(); return !v || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) };
  const mark = n => { const b = bad(n); F(n).setAttribute('aria-invalid', b); $('#e-' + n).textContent = b ? msg[n] : ''; return b };
  Object.keys(msg).forEach(n => F(n).addEventListener('change', () => F(n).getAttribute('aria-invalid') === 'true' && mark(n)));
  df.addEventListener('focusin', () => track('demo_start'), { once: true }); let busy = false;
  df.onsubmit = async ev => { ev.preventDefault(); if (busy) return; const errs = Object.keys(msg).filter(mark); if (errs.length) return F(errs[0]).focus();
    busy = true; const st = $('#status'), bt = $('button[type=submit]', df); bt.disabled = true; st.textContent = T('Sending…', '送信中…');
    const rec = { key, ...Object.fromEntries(new FormData(df)), consent: F('consent').checked, consentAt: new Date().toISOString(), source: params.get('from') || '/', lang: L, utm_source: params.get('utm_source') || '', utm_medium: params.get('utm_medium') || '', utm_campaign: params.get('utm_campaign') || '' };
    try { let ref; if (params.get('simulate') === 'failure') throw 0; const ep = df.dataset.endpoint;
      if (ep) { const r = await fetch(ep, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rec) }); if (!r.ok) throw 0; ref = (await r.json()).reference }
      else { const all = store.get('rx-preview-requests') || {}; ref = all[key]?.ref || 'RX-' + key.replace(/\W/g, '').slice(0, 8).toUpperCase(); all[key] = { ref, product: rec.product }; if (!store.set('rx-preview-requests', all)) throw 0 }
      store.set('rx-receipt', { ref, product: F('product').selectedOptions[0].text, from: rec.source }, sessionStorage); sessionStorage.removeItem('rx-key'); track('demo_submit'); location.replace(R + (ja ? 'ja/' : '') + 'confirmation/')
    } catch { st.innerHTML = `<span class="err">${T('Your request was not saved. Your details are still here.', '保存できませんでした。入力内容は残っています。')}</span>`; bt.textContent = T('Retry', '再試行'); bt.disabled = false; busy = false } } }
const rc = $('#receipt'); if (rc) { const r = store.get('rx-receipt', sessionStorage); if (r) { $('.big', rc).textContent = r.ref; $('[data-p]', rc).textContent = r.product; $('[data-back]').href = R + r.from.replace(/^\//, '') } else { rc.hidden = true; $('#noreceipt').hidden = false } }

// Partner form and preferences
const pf = $('#partner'); if (pf) pf.onsubmit = v => { v.preventDefault(); const b = $$('input,select', pf).filter(i => { const x = !i.value.trim() || (i.type === 'email' && !i.validity.valid); i.setAttribute('aria-invalid', x); return x }); $('#pstatus').innerHTML = b.length ? '<span class="err">Complete the marked fields.</span>' : `<strong>${pf.dataset.done || 'Thank you. On the live site this goes to the partner team, not to sales.'}</strong> This is a preview, so nothing was sent.`; b[0]?.focus() };
const pd = $('#prefs'); $$('[data-prefs]').forEach(b => b.onclick = () => { $('#pc').checked = !!store.get('rx-consent')?.analytics; open(pd, b) });
const save = v => { store.set('rx-consent', { analytics: v, at: new Date().toISOString() }); if (!v) window.rxEvents = []; pd.close(); $$('[data-pstate]').forEach(x => x.textContent = v ? 'Optional analytics are on.' : 'Optional analytics are off.') };
$('#pall').onclick = () => save(true); $('#pno').onclick = () => save(false); $('#psave').onclick = () => save($('#pc').checked);
$$('[data-pstate]').forEach(x => x.textContent = store.get('rx-consent')?.analytics ? 'Optional analytics are on.' : 'Optional analytics are off.');
})();
