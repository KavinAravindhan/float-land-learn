/* Float, Land, Learn: figures and animations. Data: assets/data.js (window.FLL). No libraries. */
{
'use strict';
const D = window.FLL;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const C = {
  ink: '#1B2837', muted: '#56606B', grid: '#ECE6DB', axis: '#B8B2A7', edith: '#2E6DA4', held: '#7FA7CC',
  base: '#8E877B', teal: '#2F9C84', band: '#C0D7DB', occ: '#F5F0E7', wall: '#1B2837', door: '#D9D3C7',
  slab: '#B7B0A3', dis: '#C2492F', en: '#C98A1E', co: '#6A58B0'
};
const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
const r1 = v => Math.round(v * 10) / 10;
const hhmm = m => { const h = Math.floor(m / 60) % 25, mm = Math.round(m % 60); return String(h).padStart(2, '0') + ':' + String(mm === 60 ? 0 : mm).padStart(2, '0'); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const RAMP = [[288.5, '#2E6DA4'], [290, '#5B8CC0'], [291.5, '#8FB4D8'], [293, '#C9DAEA'], [294, '#ECE8E0'], [295, '#EEDDBF'], [296, '#E2BF86'], [297, '#C47F2E'], [297.5, '#AE5F22']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const RAMP_RGB = RAMP.map(([t, c]) => [t, rgb(c)]);
function tcol(T) {
  if (T <= RAMP_RGB[0][0]) return RAMP[0][1];
  for (let i = 1; i < RAMP_RGB.length; i++) {
    if (T <= RAMP_RGB[i][0]) {
      const [t0, a] = RAMP_RGB[i - 1], [t1, b] = RAMP_RGB[i], u = (T - t0) / (t1 - t0);
      return '#' + a.map((x, k) => Math.round(x + (b[k] - x) * u).toString(16).padStart(2, '0')).join('');
    }
  }
  return RAMP[RAMP.length - 1][1];
}

function fig(el, draw) {
  const svg = el.querySelector('svg');
  let last = '';
  const run = () => {
    const W = Math.round(el.clientWidth), H = Math.round(el.clientHeight);
    if (!W || !H) return;
    const key = W + 'x' + H;
    if (key === last) return;
    last = key;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    draw(svg, W, H);
  };
  const ro = new ResizeObserver(run);
  ro.observe(el);
  run();
  return { redraw() { last = ''; run(); } };
}
function onView(el, cb, threshold = 0.35) {
  if (!('IntersectionObserver' in window)) { cb(); return; }
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting && (e.intersectionRatio >= threshold - 0.01 || e.intersectionRect.height >= innerHeight * 0.6)) { io.disconnect(); cb(); }
  }, { threshold: [0, threshold] });
  io.observe(el);
}
function tween(ms, step, done) {
  if (RM) { step(1); if (done) done(); return; }
  const t0 = performance.now();
  const ease = u => 1 - Math.pow(1 - u, 3);
  const tick = now => { const u = Math.min(1, (now - t0) / ms); step(ease(u)); if (u < 1) requestAnimationFrame(tick); else if (done) done(); };
  requestAnimationFrame(tick);
}
const pathOf = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
function loopsD(loops, T) { return loops.map(lp => pathOf(lp.map(([x, y]) => T(x, y))) + 'Z').join(''); }
function person(cx, cy, k) {
  return `<circle cx="${(cx).toFixed(1)}" cy="${(cy - 3.2 * k).toFixed(1)}" r="${(2.5 * k).toFixed(1)}"/>` +
    `<path d="M${(cx - 4.2 * k).toFixed(1)} ${(cy + 5.4 * k).toFixed(1)}C${(cx - 4.2 * k).toFixed(1)} ${(cy - 1.2 * k).toFixed(1)} ${(cx + 4.2 * k).toFixed(1)} ${(cy - 1.2 * k).toFixed(1)} ${(cx + 4.2 * k).toFixed(1)} ${(cy + 5.4 * k).toFixed(1)}Z"/>`;
}

const DAY = D.day;
const NS = DAY.steps;
const dec = rows => rows.map(r => r.map(q => 285 + q * 0.05));
const TE = dec(DAY.edith.T), TB = dec(DAY.base.T), OCC = DAY.occ;
const NR = TE.length;
const PEOPLE = Array.from({ length: NS }, (_, j) => OCC.reduce((s, r) => s + r[j], 0));
const inBand = T => T >= 293.95 && T <= 297.05;
function cum(cost) {
  return cost.map(part => { const c = [0]; for (let j = 0; j < NS - 1; j++) c.push(c[j] + part[j]); return c; });
}
const CUM = { e: cum(DAY.edith.cost), b: cum(DAY.base.cost) };
const total = (w, j) => CUM[w][0][j] + CUM[w][1][j] + CUM[w][2][j];
const DAY_E = total('e', NS - 1), DAY_B = total('b', NS - 1);
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const MED_E = Array.from({ length: NS }, (_, j) => median(TE.map(r => r[j])));
const MED_B = Array.from({ length: NS }, (_, j) => median(TB.map(r => r[j])));
const SORE_B = Array.from({ length: NS }, (_, j) => OCC.reduce((s, r, i) => s + (r[j] > 0 && !inBand(TB[i][j]) ? r[j] : 0), 0));
const SORE_E = Array.from({ length: NS }, (_, j) => OCC.reduce((s, r, i) => s + (r[j] > 0 && !inBand(TE[i][j]) ? r[j] : 0), 0));
const floating = (i, j) => j >= 156 && j < 228 && OCC[i][j] === 0 && TE[i][j] < 293.95;

function hero() {
  const svg = $('#isoSvg');
  const F = D.floors, W0 = F[0].w, H0 = F[0].h;
  const th = 28 * Math.PI / 180, ct = Math.cos(th), st = Math.sin(th), k = 0.56, dz = 118;
  const P = (x, y, f) => [x * ct - y * st, (x * st + y * ct) * k - f * dz];
  let xs = [], ys = [];
  for (let f = 0; f < 3; f++) for (const [x, y] of [[0, 0], [W0, 0], [W0, H0], [0, H0]]) { const p = P(x, y, f); xs.push(p[0]); ys.push(p[1]); }
  const minx = Math.min(...xs) - 54, maxx = Math.max(...xs) + 10, miny = Math.min(...ys) - 18, maxy = Math.max(...ys) + 16;
  svg.setAttribute('viewBox', `${minx.toFixed(0)} ${miny.toFixed(0)} ${(maxx - minx).toFixed(0)} ${(maxy - miny).toFixed(0)}`);
  let h = '';
  const roomEls = [], dots = [];
  for (let f = 0; f < 3; f++) {
    const fl = F[f], T = (x, y) => P(x, y, f), Ts = (x, y) => { const p = P(x, y, f); return [p[0], p[1] + 7]; };
    h += `<g><path d="${loopsD(fl.walls, Ts)}" fill="${C.slab}" fill-rule="evenodd"/>`;
    h += `<path d="${loopsD(fl.walls, T)}" fill="${C.wall}" fill-rule="evenodd"/>`;
    h += `<path d="${loopsD(fl.doors, T)}" fill="${C.door}" fill-rule="evenodd"/>`;
    for (const id of Object.keys(fl.rooms)) h += `<path data-r="${id}" d="${loopsD(fl.rooms[id], T)}" fill="#ECE8E0" fill-rule="evenodd"/>`;
    h += '<g fill="#1B2837">';
    for (const id of Object.keys(fl.anchors)) {
      const [ax, ay] = fl.anchors[id];
      for (let n = 0; n < 2; n++) { const p = P(ax + (n ? 6 : -6), ay, f); h += `<circle data-p="${id}" data-n="${n}" cx="${p[0].toFixed(1)}" cy="${(p[1] - 2).toFixed(1)}" r="3.1" stroke="#FFFFFF" stroke-width="1.2" opacity="0"/>`; }
    }
    h += '</g>';
    const lp = P(0, H0, f);
    h += `<text x="${(lp[0] - 12).toFixed(1)}" y="${(lp[1] - 16).toFixed(1)}" text-anchor="end" font-size="13" font-weight="600" fill="${C.muted}">Floor ${f + 1}</text></g>`;
  }
  svg.innerHTML = h;
  for (const el of svg.querySelectorAll('[data-r]')) roomEls[+el.dataset.r] = el;
  for (const el of svg.querySelectorAll('[data-p]')) { (dots[+el.dataset.p] = dots[+el.dataset.p] || [])[+el.dataset.n] = el; }
  const clock = $('#tClock'), oat = $('#tOat'), ppl = $('#tPeople'), pow = $('#tPower'), band = $('#tBand'), story = $('#tStory'), now = $('#tDayNow');
  const stories = [
    [340, 'Night: nobody is in, so comfort is free and the rooms drift down.'],
    [360, '05:40: the warm-up starts, just in time to bring each room to the band edge by 06:00.'],
    [780, 'People arrive between 06:00 and 13:00. Each room with people stays on the low edge of the band.'],
    [1140, 'From 13:00 people leave. Rooms found empty may drift down again.'],
    [1441, 'Everyone has left by 19:00. The building drifts until morning.']
  ];
  let lastJ = -1;
  const show = t => {
    const j = clamp(Math.floor(t / 5), 0, NS - 1);
    now.style.left = (t / 14.4) + '%';
    if (j === lastJ) return;
    lastJ = j;
    clock.textContent = hhmm(j * 5);
    oat.textContent = f1(DAY.oat[j]) + ' °C';
    ppl.textContent = PEOPLE[j];
    pow.textContent = Math.round(DAY.edith.kw[j]) + ' kW';
    let nb = 0;
    for (let i = 0; i < NR; i++) {
      roomEls[i].setAttribute('fill', tcol(TE[i][j]));
      if (inBand(TE[i][j])) nb++;
      const n = OCC[i][j], d = dots[i];
      d[0].setAttribute('opacity', n >= 1 ? 1 : 0);
      d[1].setAttribute('opacity', n >= 2 ? 1 : 0);
      d[0].setAttribute('transform', n === 1 ? 'translate(5.3 2.8)' : '');
    }
    band.textContent = nb + ' of ' + NR;
    story.textContent = stories.find(s => j * 5 < s[0])[1];
  };
  let t = 270, playing = !RM, visible = true, prev = 0;
  const btn = $('#isoPlay');
  const setBtn = () => { btn.textContent = playing ? 'Pause' : 'Play'; btn.setAttribute('aria-pressed', String(playing)); };
  const loop = ts => {
    if (!playing || !visible) { prev = 0; return; }
    if (prev) t = (t + (ts - prev) / 1000 * 60) % 1440;
    prev = ts;
    show(t);
    requestAnimationFrame(loop);
  };
  btn.addEventListener('click', () => { playing = !playing; setBtn(); if (playing) requestAnimationFrame(loop); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && playing) requestAnimationFrame(loop); }).observe(svg);
  }
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible && playing) requestAnimationFrame(loop); });
  if (RM) t = 600;
  show(t); setBtn();
  if (playing) requestAnimationFrame(loop);
}

function counters() {
  const els = $$('[data-count]');
  onView($('#stats'), () => {
    for (const el of els) { const v = +el.dataset.count; tween(1100, u => { el.textContent = Math.round(v * u); }); }
  }, 0.4);
}

function tryRoom() {
  const inp = $('#tryT'), room = $('#tryRoom'), tl = $('#tryTemp'), ppl = $('#tryPeople'), out = $('#tryOut');
  let n = 1;
  const pen = T => { const d = T < 294 ? 294 - T : T > 297 ? T - 297 : 0; return d <= 5 ? d / 5 : 1 + ((d - 5) / 5) ** 2; };
  const X0 = 286, X1 = 305, Y1 = 1.7;
  const f = fig($('#tryFig'), (svg, W, H) => {
    const L = 34, R = 8, T0 = 8, B = 24;
    const x = v => L + (W - L - R) * (v - X0) / (X1 - X0), y = v => H - B - (H - B - T0) * v / Y1;
    let s = `<rect x="${x(294)}" y="${T0}" width="${x(297) - x(294)}" height="${H - B - T0}" fill="${C.band}" opacity=".55"/>`;
    s += `<text x="${(x(294) + x(297)) / 2}" y="${T0 + 13}" text-anchor="middle" font-size="11" font-weight="700" fill="${C.ink}">band</text>`;
    s += `<text x="${L + 4}" y="${T0 + 13}" font-size="11" fill="${C.muted}">per person</text>`;
    for (const v of [0, 0.5, 1, 1.5]) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${C.grid}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${v}</text>`;
    for (const v of [286, 290, 294, 297, 301, 305]) s += `<text x="${x(v)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${C.muted}">${v}${v === 305 ? ' K' : ''}</text>`;
    const pts = []; for (let v = X0; v <= X1 + 1e-9; v += 0.1) pts.push([x(v), y(pen(v))]);
    s += `<path id="tryCurve" d="${pathOf(pts)}" fill="none" stroke="${C.ink}" stroke-width="2"/>`;
    s += `<line id="tryV" y1="${T0}" y2="${H - B}" stroke="${C.ink}" stroke-dasharray="3 4" opacity=".5"/><circle id="tryDot" r="6" stroke="#FFFFFF" stroke-width="2"/>`;
    svg.innerHTML = s;
    svg._x = x; svg._y = y;
    upd();
  });
  function upd() {
    const T = +inp.value, p = pen(T), svg = $('#tryFig svg');
    room.style.background = tcol(T);
    tl.innerHTML = `<b>${f1(T)} K</b><span class="room-c">${f1(T - 273.15)} °C</span>`;
    ppl.innerHTML = '<i></i>'.repeat(n);
    if (svg._x) {
      $('#tryV', svg).setAttribute('x1', svg._x(T)); $('#tryV', svg).setAttribute('x2', svg._x(T));
      const dot = $('#tryDot', svg);
      dot.setAttribute('cx', svg._x(T)); dot.setAttribute('cy', svg._y(n ? p : 0));
      dot.setAttribute('fill', n && p > 0 ? C.dis : C.edith);
      $('#tryCurve', svg).setAttribute('opacity', n ? 1 : 0.25);
    }
    const d = T < 294 ? 294 - T : T - 297, side = T < 294 ? 'below' : 'above';
    if (!n) out.textContent = 'Discomfort: 0. Nobody is in the room, so nobody feels it.';
    else if (p === 0) out.textContent = 'Discomfort: 0. The room is inside the band.';
    else out.textContent = `Discomfort: ${(n * p).toFixed(2)}${n > 1 ? ` (2 people × ${p.toFixed(2)})` : ''}. The room is ${f1(d)} K ${side} the band.`;
  }
  inp.addEventListener('input', upd);
  for (const b of $$('#tryN button')) b.addEventListener('click', () => {
    n = +b.dataset.n; for (const o of $$('#tryN button')) o.setAttribute('aria-pressed', String(o === b)); upd();
  });
  upd();
  return f;
}

function concept() {
  const N = 24 * 12;
  const tt = Array.from({ length: N + 1 }, (_, i) => i / 12);
  const tinf = 288.5, tau = 5.6, lo = 294.15, sp = 295.5;
  const drift = (Ta, dt) => tinf + (Ta - tinf) * Math.exp(-dt / tau);
  const smooth = (a, b, ta, tb, x) => { const u = clamp((x - ta) / (tb - ta), 0, 1); return a + (b - a) * (3 * u * u - 2 * u * u * u); };
  const pid = tt.map(t => t < 4 ? drift(sp, t + 5) : t < 5 ? smooth(drift(sp, 9), sp, 4, 5, t) : t < 19 ? sp : drift(sp, t - 19));
  const ed = tt.map(t => t < 4.75 ? drift(lo, t + 5) : t < 6 ? smooth(drift(lo, 9.75), lo, 4.75, 6, t) : t < 19 ? lo + 0.06 * Math.sin(2 * Math.PI * t / 0.6) : drift(lo, t - 19));
  const te = tt.filter(t => t >= 15), empty = te.map(t => drift(lo, t - 15));
  const marks = [[1, 2.2, drift(lo, 7.2) + 0.55], [2, 5.45, 293.55], [3, 11.6, lo], [1, 17.4, drift(lo, 2.4) - 0.75]];
  const story = $('#cStory'), cards = $$('.step-card');
  const phases = [
    [4, 1, 'Float. At night nobody is in, so comfort is free. Both controllers let the room drift down.'],
    [6, 2, 'Land. The typical controller starts to heat at 04:00, toward the middle of the band. Our controller waits. It starts the warm-up just in time to land the room on the low edge of the band at 06:00.'],
    [15, 3, 'Learn. During the day the room stays on the edge plus a small learned margin. Holding the edge needs less power than holding the middle.'],
    [19, 1, 'Float again. At 15:00 the controller finds that this room is empty for the rest of the day. The room may drift down to 290 K.'],
    [24.01, 1, 'Everyone has left by 19:00. Comfort is free again until the morning.']
  ];
  const SUMMARY = 'In short: let the room float while comfort is free. Land it on the nearer edge just in time. Learn each room as you go.';
  let tNow = 24, geo = null;
  const f = fig($('#cFig'), (svg, W, H) => {
    const sm = W < 560;
    const L = sm ? 40 : 54, R = 12, T0 = 30, B = 26;
    const X = h => L + (W - L - R) * h / 24, Y = T => H - B - (H - B - T0) * (T - 288) / 12;
    let s = `<defs><clipPath id="cClip"><rect id="cClipR" x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>`;
    s += `<rect x="${X(6)}" y="${T0}" width="${X(19) - X(6)}" height="${H - B - T0}" fill="${C.occ}"/>`;
    s += `<rect x="${X(6)}" y="${Y(297)}" width="${X(19) - X(6)}" height="${Y(294) - Y(297)}" fill="${C.band}" opacity=".75"/>`;
    s += `<rect x="${X(6)}" y="${Y(294.3)}" width="${X(19) - X(6)}" height="${Y(294) - Y(294.3)}" fill="${C.edith}" opacity=".3"/>`;
    for (const T of [288, 291, 294, 297, 300]) s += `<line x1="${L}" x2="${W - R}" y1="${Y(T)}" y2="${Y(T)}" stroke="${C.grid}"/><text x="${L - 8}" y="${Y(T) + 4}" text-anchor="end" font-size="12" fill="${C.muted}">${T} K</text>`;
    for (let h = 0; h <= 24; h += sm ? 6 : 3) s += `<text x="${X(h)}" y="${H - 6}" text-anchor="middle" font-size="12" fill="${C.muted}">${String(h).padStart(2, '0')}:00</text>`;
    s += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="${C.axis}"/>`;
    s += `<text x="${X(12.5)}" y="${T0 - 10}" text-anchor="middle" font-size="12.5" fill="${C.ink}">${sm ? 'occupied hours: band 294–297 K' : 'occupied hours: comfort band 294–297 K (21–24 °C)'}</text>`;
    s += sm ? `<text x="${X(0.3)}" y="${Y(299.2)}" font-size="11.5" fill="${C.muted}">night: free</text>` : `<text x="${X(0.2)}" y="${T0 - 10}" font-size="12.5" fill="${C.muted}">night: comfort is free</text>`;
    s += `<g clip-path="url(#cClip)">`;
    s += `<path d="${pathOf(tt.map((t, i) => [X(t), Y(pid[i])]))}" fill="none" stroke="${C.base}" stroke-width="2.6" stroke-dasharray="8 6"/>`;
    s += `<path d="${pathOf(tt.map((t, i) => [X(t), Y(ed[i])]))}" fill="none" stroke="${C.edith}" stroke-width="3.2"/>`;
    s += `<path d="${pathOf(te.map((t, i) => [X(t), Y(empty[i])]))}" fill="none" stroke="${C.teal}" stroke-width="3.4" stroke-dasharray="1.5 6" stroke-linecap="round"/>`;
    s += `<line x1="${X(15)}" x2="${X(19)}" y1="${Y(290)}" y2="${Y(290)}" stroke="${C.teal}" stroke-width="1.5" stroke-dasharray="4 5"/>`;
    s += `</g>`;
    marks.forEach(([n, h, T], i) => {
      s += `<g class="cm" data-h="${h}" opacity="0"><circle cx="${X(h)}" cy="${Y(T)}" r="${sm ? 11 : 13}" fill="${C.ink}"/><text x="${X(h)}" y="${Y(T) + 5}" text-anchor="middle" font-size="${sm ? 13 : 15}" font-weight="700" fill="#F7F2E9">${n}</text></g>`;
      if (i === 2 && !sm) s += `<text class="cm" data-h="${h}" opacity="0" x="${X(h) - 20}" y="${Y(lo) + 24}" text-anchor="end" font-size="12" fill="${C.muted}">edge + learned margin</text>`;
    });
    s += `<circle id="cDotB" r="5" fill="${C.base}" stroke="#FFFFFF" stroke-width="2"/><circle id="cDotE" r="6" fill="${C.edith}" stroke="#FFFFFF" stroke-width="2"/>`;
    svg.innerHTML = s;
    geo = { X, Y, W, svg };
    setT(tNow);
  });
  function setT(t) {
    tNow = t;
    if (!geo) return;
    const { X, Y, W, svg } = geo, i = clamp(Math.round(t * 12), 0, N);
    $('#cClipR', svg).setAttribute('width', t >= 24 ? W : X(t));
    const dE = $('#cDotE', svg), dB = $('#cDotB', svg);
    const showDots = t > 0 && t < 24;
    const Te = t >= 15 && t < 19 ? empty[Math.round((t - 15) * 12)] : ed[i];
    dE.setAttribute('cx', X(t)); dE.setAttribute('cy', Y(Te)); dB.setAttribute('cx', X(t)); dB.setAttribute('cy', Y(pid[i]));
    dE.setAttribute('opacity', showDots ? 1 : 0); dB.setAttribute('opacity', showDots ? 1 : 0);
    if (t >= 15 && t < 19) dE.setAttribute('fill', C.teal); else dE.setAttribute('fill', C.edith);
    for (const m of svg.querySelectorAll('.cm')) m.setAttribute('opacity', t >= +m.dataset.h || t >= 24 ? 1 : 0);
  }
  let playing = false;
  function play() {
    if (playing) return;
    playing = true;
    const btn = $('#cPlay'); btn.textContent = 'Playing…';
    if (RM) { setT(24); story.textContent = SUMMARY; playing = false; btn.textContent = 'Play the day'; return; }
    const t0 = performance.now(), dur = 15000;
    const tick = now => {
      const t = Math.min(24, (now - t0) / dur * 24);
      setT(t); phase(t);
      if (t < 24) requestAnimationFrame(tick); else { playing = false; btn.textContent = 'Play again'; story.dataset.p = 'end'; story.textContent = SUMMARY; }
    };
    requestAnimationFrame(tick);
  }
  function phase(t) {
    const p = phases.find(q => t < q[0]) || phases[phases.length - 1];
    if (story.dataset.p !== String(p[0])) { story.dataset.p = String(p[0]); story.textContent = p[2]; }
    for (const c of cards) c.classList.toggle('on', +c.dataset.step === p[1] && t < 24);
  }
  $('#cPlay').addEventListener('click', play);
  setT(24);
  onView($('#cFig'), () => { setT(0); play(); }, 0.5);
  return f;
}

function demo() {
  const planE = $('#planE .plan-svg svg'), planB = $('#planB .plan-svg svg');
  const clock = $('#dClock'), oat = $('#dOat'), ppl = $('#dPeople'), story = $('#dStory');
  const powE = $('#dPowE'), powB = $('#dPowB'), costE = $('#dCostE'), costB = $('#dCostB');
  let floor = 1, t = 270, playing = false, speed = 1, els = null, prev = 0, lastJ = -1;
  const PK = 1.2;
  function build(sv, who) {
    const fl = D.floors[floor];
    sv.setAttribute('viewBox', `-2 -2 ${fl.w + 4} ${fl.h + 4}`);
    const T = (x, y) => [x, y];
    let s = `<path d="${loopsD(fl.walls, T)}" fill="${C.wall}" fill-rule="evenodd"/><path d="${loopsD(fl.doors, T)}" fill="${C.door}" fill-rule="evenodd"/>`;
    const ids = Object.keys(fl.rooms);
    for (const id of ids) s += `<path data-r="${id}" d="${loopsD(fl.rooms[id], T)}" fill="#ECE8E0" fill-rule="evenodd"/>`;
    for (const id of ids) s += `<path data-o="${id}" d="${loopsD(fl.rooms[id], T)}" fill="none" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="round" opacity="0"/>`;
    s += '<g fill="#1B2837">';
    for (const id of ids) {
      const [ax, ay] = fl.anchors[id];
      s += `<g data-q="${id}" data-n="1" opacity="0">${person(ax, ay, PK)}</g>`;
      s += `<g data-q="${id}" data-n="2" opacity="0">${person(ax - 7.2, ay, PK)}${person(ax + 7.2, ay, PK)}</g>`;
    }
    s += '</g>';
    sv.innerHTML = s;
    const o = { rooms: {}, outs: {}, p1: {}, p2: {}, who };
    for (const el of sv.querySelectorAll('[data-r]')) o.rooms[el.dataset.r] = el;
    for (const el of sv.querySelectorAll('[data-o]')) o.outs[el.dataset.o] = el;
    for (const el of sv.querySelectorAll('[data-q]')) o[el.dataset.n === '1' ? 'p1' : 'p2'][el.dataset.q] = el;
    return o;
  }
  function rebuild() { els = [build(planE, 'e'), build(planB, 'b')]; lastJ = -1; show(t); }
  const stories = [
    [340, 'Night. Nobody is in the building, so comfort is free. Both controllers let the rooms cool down, and power is almost zero.'],
    [360, '05:40. Our controller starts the warm-up, just early enough to put each room on the low edge of the band by about 06:00. It uses at most 256 kW. The baseline waits.'],
    [395, '06:00. People start to arrive. Most of our rooms are already on the 294 K edge, and the last ones land by 06:10, before anyone sits in them. The baseline starts only now, at 1,225 kW, and its rooms are still cold. Red outlines: people who feel it.'],
    [780, 'Morning. Our controller holds each occupied room on the edge with just enough heat. The baseline swings: some rooms get too warm, and others stay too cold.'],
    [1140, 'From 13:00, people leave. Our controller matches each drop in the head count to a room. A room that it finds empty may drift down (teal outline).'],
    [1440, '19:00. Everyone has left. Both controllers let the building drift until the morning.'],
    [1441, `The whole day: our controller cost ${DAY_E.toFixed(2)} and the baseline ${DAY_B.toFixed(2)}, which is ${Math.round(100 * (1 - DAY_E / DAY_B))}% less. The baseline paid ${Math.round(100 * CUM.b[0][NS - 1] / DAY_B)}% of its cost for discomfort, because its rooms were cold when people came in. Ours paid nothing for discomfort.`]
  ];
  function costHTML(w, j) {
    const c = CUM[w], tot = total(w, j), sc = 100 / DAY_B;
    const sore = (w === 'e' ? SORE_E : SORE_B)[j];
    return `<div class="cost-top"><span>Cost so far today</span><b>${tot.toFixed(2)}</b></div>` +
      `<div class="cost-track"><i style="width:${(c[0][j] * sc).toFixed(2)}%;background:${C.dis}"></i><i style="width:${(c[1][j] * sc).toFixed(2)}%;background:${C.en}"></i><i style="width:${(c[2][j] * sc).toFixed(2)}%;background:${C.co}"></i></div>` +
      `<div class="cost-parts"><span class="cp-dis">discomfort ${c[0][j].toFixed(2)}</span><span class="cp-en">energy ${c[1][j].toFixed(2)}</span><span class="cp-co">carbon ${c[2][j].toFixed(2)}</span><span class="cp-now">in the building now: ${sore} ${sore === 1 ? 'person feels' : 'people feel'} discomfort</span></div>`;
  }
  function show(tm) {
    const j = clamp(Math.floor(tm / 5), 0, NS - 1);
    if (tl) tl.cursor(tm);
    if (j === lastJ) return;
    lastJ = j;
    clock.textContent = hhmm(j * 5);
    oat.textContent = f1(DAY.oat[j]) + ' °C';
    ppl.textContent = PEOPLE[j];
    for (const o of els) {
      const TT = o.who === 'e' ? TE : TB;
      for (const id in o.rooms) {
        const i = +id, T = TT[i][j], n = OCC[i][j];
        o.rooms[id].setAttribute('fill', tcol(T));
        const sore = n > 0 && !inBand(T), fl = o.who === 'e' && floating(i, j);
        const out = o.outs[id];
        out.setAttribute('opacity', sore || fl ? 1 : 0);
        out.setAttribute('stroke', sore ? C.dis : C.teal);
        o.p1[id].setAttribute('opacity', n === 1 ? 1 : 0);
        o.p2[id].setAttribute('opacity', n >= 2 ? 1 : 0);
      }
    }
    powE.innerHTML = `<b>${Math.round(DAY.edith.kw[j]).toLocaleString('en-US')}</b> kW now`;
    powB.innerHTML = `<b>${Math.round(DAY.base.kw[j]).toLocaleString('en-US')}</b> kW now`;
    costE.innerHTML = costHTML('e', j);
    costB.innerHTML = costHTML('b', j);
    const s = tm >= 1440 ? stories[stories.length - 1] : stories.find(q => j * 5 < q[0]);
    if (story.dataset.k !== String(s[0])) { story.dataset.k = String(s[0]); story.textContent = s[1]; }
  }
  const playBtn = $('#dPlay'), icon = $('#dPlayIcon');
  const setBtn = () => { icon.setAttribute('d', playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'); playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play'); };
  const rate = tm => (tm >= 330 && tm < 400 ? 0.3 : 1) * speed * 37.5;
  function loop(ts) {
    if (!playing) { prev = 0; return; }
    if (prev) t = Math.min(1440, t + (ts - prev) / 1000 * rate(t));
    prev = ts;
    show(t);
    if (t >= 1440) { playing = false; setBtn(); return; }
    requestAnimationFrame(loop);
  }
  function play() { if (t >= 1440) t = 0; playing = true; setBtn(); requestAnimationFrame(loop); }
  function pause() { playing = false; setBtn(); }
  playBtn.addEventListener('click', () => (playing ? pause() : play()));
  for (const b of $$('#dFloor button')) b.addEventListener('click', () => {
    floor = +b.dataset.f; for (const o of $$('#dFloor button')) o.setAttribute('aria-pressed', String(o === b)); rebuild();
  });
  for (const b of $$('#dSpeed button')) b.addEventListener('click', () => {
    speed = +b.dataset.s; for (const o of $$('#dSpeed button')) o.setAttribute('aria-pressed', String(o === b));
  });

  let geo = null;
  const tl = {
    cursor(tm) {
      if (!geo) return;
      const x = geo.X(tm / 60);
      geo.cur.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
      geo.lab.textContent = hhmm(Math.min(1440, Math.floor(tm / 5) * 5));
      geo.lab.setAttribute('text-anchor', x > geo.W - 60 ? 'end' : x < 60 ? 'start' : 'middle');
    }
  };
  const timeEl = $('#dTime');
  fig(timeEl, (svg, W, H) => {
    const sm = W < 560;
    const L = sm ? 40 : 58, R = 14, top = 40, gap = 26;
    const hT = (H - top - 26 - 2 * gap) * 0.42, hP = (H - top - 26 - 2 * gap) * 0.34, hN = (H - top - 26 - 2 * gap) * 0.24;
    const yT0 = top, yP0 = yT0 + hT + gap, yN0 = yP0 + hP + gap, yAx = yN0 + hN;
    const X = h => L + (W - L - R) * h / 24;
    const YT = T => yT0 + hT - hT * (clamp(T, 290.5, 297.5) - 290.5) / 7;
    const PMAX = 1300, YP = p => yP0 + hP - hP * Math.min(p, PMAX) / PMAX;
    const YN = n => yN0 + hN - hN * n / 80;
    const xs = j => X(j / 12);
    let s = '';
    s += `<rect x="${X(6)}" y="${YT(297)}" width="${X(19) - X(6)}" height="${YT(294) - YT(297)}" fill="${C.band}" opacity=".6"/>`;
    for (const T of [291, 294, 297]) s += `<line x1="${L}" x2="${W - R}" y1="${YT(T)}" y2="${YT(T)}" stroke="${C.grid}"/><text x="${L - 7}" y="${YT(T) + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${T}${T === 297 ? ' K' : ''}</text>`;
    s += `<path d="${pathOf(MED_B.map((v, j) => [xs(j), YT(v)]))}" fill="none" stroke="${C.base}" stroke-width="2"/>`;
    s += `<path d="${pathOf(MED_E.map((v, j) => [xs(j), YT(v)]))}" fill="none" stroke="${C.edith}" stroke-width="2.6"/>`;
    for (const p of [0, 500, 1000]) s += `<line x1="${L}" x2="${W - R}" y1="${YP(p)}" y2="${YP(p)}" stroke="${C.grid}"/><text x="${L - 7}" y="${YP(p) + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${p.toLocaleString('en-US')}</text>`;
    s += `<path d="${pathOf(DAY.base.kw.map((v, j) => [xs(j), YP(v)]))}" fill="none" stroke="${C.base}" stroke-width="1.6"/>`;
    s += `<path d="${pathOf(DAY.edith.kw.map((v, j) => [xs(j), YP(v)]))}L${xs(NS - 1)} ${YP(0)}L${xs(0)} ${YP(0)}Z" fill="${C.edith}" opacity=".18"/>`;
    s += `<path d="${pathOf(DAY.edith.kw.map((v, j) => [xs(j), YP(v)]))}" fill="none" stroke="${C.edith}" stroke-width="2.2"/>`;
    s += `<text x="${X(6.15)}" y="${YP(1225) + 4}" font-size="11.5" fill="${C.muted}">baseline 1,225 kW</text>`;
    for (const n of [0, 40, 80]) s += `<line x1="${L}" x2="${W - R}" y1="${YN(n)}" y2="${YN(n)}" stroke="${C.grid}"/><text x="${L - 7}" y="${YN(n) + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${n}</text>`;
    s += `<path d="${pathOf(PEOPLE.map((v, j) => [xs(j), YN(v)]))}L${xs(NS - 1)} ${YN(0)}L${xs(0)} ${YN(0)}Z" fill="#CBD5DF"/>`;
    s += `<path d="${pathOf(SORE_B.map((v, j) => [xs(j), YN(v)]))}L${xs(NS - 1)} ${YN(0)}L${xs(0)} ${YN(0)}Z" fill="${C.dis}" opacity=".85"/>`;
    s += `<line x1="${L}" x2="${W - R}" y1="${yAx}" y2="${yAx}" stroke="${C.axis}"/>`;
    for (let h = 0; h <= 24; h += sm ? 6 : 3) s += `<text x="${X(h)}" y="${yAx + 17}" text-anchor="middle" font-size="11" fill="${C.muted}">${String(h).padStart(2, '0')}:00</text>`;
    s += `<g font-size="11.5" font-weight="600"><text x="${W - R}" y="${YT(MED_E[NS - 1]) - 7}" text-anchor="end" fill="${C.edith}">ours</text><text x="${W - R}" y="${YT(MED_B[NS - 1]) + 15}" text-anchor="end" fill="${C.base}">baseline</text></g>`;
    s += `<g id="tlCur"><line y1="18" y2="${yAx}" stroke="${C.ink}" stroke-width="1.5"/><circle cy="18" r="5" fill="${C.ink}"/><text id="tlLab" y="10" font-size="12" font-weight="700" fill="${C.ink}">04:30</text></g>`;
    s += `<g font-size="12" font-weight="600" fill="${C.ink}" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round" paint-order="stroke">`;
    s += `<text x="${L}" y="${yT0 - 8}">Median room temperature</text><text x="${L}" y="${yP0 - 8}">Heating and cooling power, kW</text>`;
    s += `<text x="${L}" y="${yN0 - 8}">People in the building<tspan font-weight="400" fill="${C.dis}">${sm ? '  ·  red: outside the band' : '  ·  red: people in rooms outside the band (baseline)'}</tspan></text></g>`;
    s += `<rect x="${L}" y="0" width="${W - L - R}" height="${H}" fill="transparent"/>`;
    svg.innerHTML = s;
    geo = { X, W, cur: $('#tlCur', svg), lab: $('#tlLab', svg), L, R };
    tl.cursor(t);
  });
  const toT = ev => {
    const r = timeEl.getBoundingClientRect();
    if (!geo) return t;
    const h = (ev.clientX - r.left - geo.L) / (r.width - geo.L - geo.R) * 24;
    return clamp(Math.round(h * 12) * 5, 0, 1440);
  };
  let drag = false;
  timeEl.addEventListener('pointerdown', ev => { drag = true; pause(); timeEl.setPointerCapture(ev.pointerId); t = toT(ev); show(t); });
  timeEl.addEventListener('pointermove', ev => { if (drag) { t = toT(ev); show(t); } });
  timeEl.addEventListener('pointerup', () => { drag = false; });
  timeEl.addEventListener('pointercancel', () => { drag = false; });
  timeEl.tabIndex = 0;
  timeEl.addEventListener('keydown', ev => {
    const step = ev.shiftKey ? 60 : 5;
    if (ev.key === 'ArrowRight') { pause(); t = Math.min(1440, t + step); show(t); ev.preventDefault(); }
    if (ev.key === 'ArrowLeft') { pause(); t = Math.max(0, t - step); show(t); ev.preventDefault(); }
  });
  rebuild();
  if (RM) { t = 375; lastJ = -1; show(t); }
  else onView($('.demo-plans'), () => { if (!playing && t === 270) play(); }, matchMedia('(max-width: 760px)').matches ? 0.25 : 0.45);
}

function loopCycle() {
  const li = $$('#loop > li');
  let i = 0, timer = null;
  const step = () => { li.forEach((el, k) => el.classList.toggle('on', k === i)); i = (i + 1) % li.length; };
  if (RM) return;
  onView($('#loop'), () => { step(); timer = setInterval(step, 2600); }, 0.5);
}

function errChart() {
  const H_ = [5, 15, 30, 60], prior = [0.012, 0.038, 0.071, 0.140], learned = [0.004, 0.012, 0.023, 0.047];
  let u = RM ? 1 : 0;
  const f = fig($('#errFig'), (svg, W, H) => {
    const L = 36, R = 6, T0 = 22, B = 22, gw = (W - L - R) / 4, bw = Math.min(22, gw * 0.27), y = v => H - B - (H - B - T0) * v / 0.16;
    let s = '';
    for (const v of [0, 0.05, 0.1, 0.15]) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${C.grid}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10.5" fill="${C.muted}">${v.toFixed(2)}</text>`;
    s += `<text x="${L - 30}" y="10" font-size="10.5" fill="${C.muted}">error, K</text>`;
    s += `<g font-size="10.5" font-weight="600"><rect x="${W - 150}" y="2" width="9" height="9" rx="2" fill="#CFC8BB"/><text x="${W - 137}" y="10.5" fill="${C.muted}">start</text><rect x="${W - 90}" y="2" width="9" height="9" rx="2" fill="${C.edith}"/><text x="${W - 77}" y="10.5" fill="${C.muted}">learned</text></g>`;
    H_.forEach((m, i) => {
      const cx = L + gw * (i + 0.5);
      const hp = (y(0) - y(prior[i])) * u, hl = (y(0) - y(learned[i])) * u;
      s += `<rect x="${cx - bw - 3}" y="${y(0) - hp}" width="${bw}" height="${hp}" rx="2" fill="#CFC8BB"/><rect x="${cx + 3}" y="${y(0) - hl}" width="${bw}" height="${hl}" rx="2" fill="${C.edith}"/>`;
      if (u > 0.98) s += `<text x="${cx + 3 + bw / 2}" y="${y(learned[i]) - 4}" text-anchor="middle" font-size="10" font-weight="700" fill="${C.edith}">${learned[i].toFixed(3).replace(/^0/, '')}</text><text x="${cx - 3 - bw / 2}" y="${y(prior[i]) - 4}" text-anchor="middle" font-size="10" fill="${C.muted}">${prior[i].toFixed(3).replace(/^0/, '')}</text>`;
      s += `<text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${C.muted}">${m} min</text>`;
    });
    svg.innerHTML = s;
  });
  if (!RM) onView($('#errFig'), () => tween(1100, v => { u = v; f.redraw(); }), 0.5);
}
function marginChart() {
  let seed = 11;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const gauss = () => { const a = rnd() || 1e-9, b = rnd(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); };
  const PER = 16, N = 10 * PER, alpha = 0.08, gamma = 0.05, m = [0.6], miss = [];
  for (let k = 0; k < N; k++) {
    const isMiss = 0.08 * gauss() - 0.01 < -m[k];
    if (isMiss) miss.push(k);
    m.push(clamp(m[k] + gamma * ((isMiss ? 1 : 0) - alpha), 0.05, 1));
  }
  let u = RM ? 1 : 0;
  const f = fig($('#marFig'), (svg, W, H) => {
    const L = 36, R = 8, T0 = 26, B = 24, x = k => L + (W - L - R) * k / N, y = v => H - B - 12 - (H - B - 12 - T0) * v / 0.65;
    const n = Math.round(N * u);
    let s = `<text x="${L - 30}" y="11" font-size="10.5" fill="${C.muted}">margin, K</text><text x="${W - R}" y="11" text-anchor="end" font-size="10.5" fill="${C.dis}">red ticks: misses (room left the band)</text>`;
    for (const v of [0, 0.2, 0.4, 0.6]) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${C.grid}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10.5" fill="${C.muted}">${v.toFixed(1)}</text>`;
    for (const d of [0, 5, 10]) s += `<text x="${x(d * PER)}" y="${H - 5}" text-anchor="middle" font-size="11" fill="${C.muted}">day ${d}</text>`;
    if (n > 1) s += `<path d="${pathOf(m.slice(0, n + 1).map((v, k) => [x(k), y(v)]))}" fill="none" stroke="${C.edith}" stroke-width="2.4" stroke-linejoin="round"/>`;
    for (const k of miss) if (k <= n) s += `<line x1="${x(k)}" x2="${x(k)}" y1="${H - B - 9}" y2="${H - B}" stroke="${C.dis}" stroke-width="1.8"/>`;
    svg.innerHTML = s;
  });
  if (!RM) onView($('#marFig'), () => tween(4200, v => { u = v; f.redraw(); }), 0.5);
}
function occChart() {
  let p = RM ? 1 : 0;
  const pre = [0.004, -0.003, 0.005, -0.002, 0.003, -0.004, 0.002, -0.001, 0.004, -0.003];
  const f = fig($('#occFig'), (svg, W, H) => {
    const L = 34, lw = Math.round(W * 0.6), gx = lw + 12, n = 40, ev = 0.55;
    const aT = 22, aB = Math.round(H * 0.38), bT = aB + 34, bB = H - 10;
    const x = q => L + (lw - L) * q;
    const yC = v => aT + (aB - aT) * (12.4 - v) / 1.8, yE = v => bT + (bB - bT) * (0.015 - v) / 0.06;
    let s = `<text x="${L}" y="12" font-size="11" font-weight="600" fill="${C.ink}">Head count</text>`;
    s += `<text x="${L - 6}" y="${yC(12) + 4}" text-anchor="end" font-size="10.5" fill="${C.muted}">12</text><text x="${L - 6}" y="${yC(11) + 4}" text-anchor="end" font-size="10.5" fill="${C.muted}">11</text>`;
    const cnt = [];
    for (let i = 0; i <= n; i++) { const q = i / n; if (q <= p) { const v = q < ev ? 12 : 11; if (cnt.length && cnt[cnt.length - 1][2] !== v) cnt.push([x(q), yC(cnt[cnt.length - 1][2]), v]); cnt.push([x(q), yC(v), v]); } }
    if (cnt.length > 1) s += `<path d="${pathOf(cnt)}" fill="none" stroke="${C.ink}" stroke-width="2.2"/>`;
    s += `<text x="${L}" y="${bT - 12}" font-size="11" font-weight="600" fill="${C.ink}">Prediction error, K</text>`;
    s += `<line x1="${L}" x2="${lw}" y1="${yE(0)}" y2="${yE(0)}" stroke="${C.grid}"/><text x="${L - 6}" y="${yE(0) + 4}" text-anchor="end" font-size="10.5" fill="${C.muted}">0</text><text x="${L - 6}" y="${yE(-0.03) + 4}" text-anchor="end" font-size="10.5" fill="${C.muted}">−.03</text>`;
    const err = [];
    for (let i = 0; i <= n; i++) { const q = i / n; if (q <= p) err.push([x(q), yE((q < ev ? 0 : -0.03) + pre[i % pre.length])]); }
    if (err.length > 1) s += `<path d="${pathOf(err)}" fill="none" stroke="${C.edith}" stroke-width="2"/>`;
    if (p >= ev) s += `<line x1="${x(ev)}" x2="${x(ev)}" y1="${aT - 4}" y2="${bB}" stroke="${C.teal}" stroke-dasharray="3 4"/>`;
    const found = p > 0.72, rw = W - gx - 4, rh = Math.min(rw * 0.85, H - 70), ry = 24;
    s += `<rect x="${gx}" y="${ry}" width="${rw}" height="${rh}" rx="4" fill="${found ? '#C9DAEA' : '#ECE8E0'}" stroke="${found ? C.teal : C.wall}" stroke-width="${found ? 4 : 3}"/>`;
    if (!found) s += `<g fill="${C.ink}">${person(gx + rw / 2, ry + rh / 2, 1.5)}</g>`;
    s += `<text x="${gx + rw / 2}" y="${ry + rh + 17}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${found ? C.teal : C.muted}">${found ? 'found empty' : 'one room'}</text>`;
    if (found) s += `<text x="${gx + rw / 2}" y="${ry + rh + 32}" text-anchor="middle" font-size="10" fill="${C.muted}">may drift to 290 K</text>`;
    svg.innerHTML = s;
  });
  if (RM) return;
  onView($('#occFig'), () => {
    const run = () => tween(5200, v => { p = v; f.redraw(); }, () => setTimeout(() => { p = 0; f.redraw(); setTimeout(run, 500); }, 2600));
    run();
  }, 0.5);
}
function bars() {
  const G = [
    ['Training: 6 buildings · 30 scenarios', [['PID + water reset', 55.0], ['Fixed setpoint', 65.5], ['PID', 67.8], ['EDITH (ours)', 6.60, '88% less than best']]],
    ['Held-out: 4 new, larger buildings · 8 scenarios', [['PID + water reset', 61.2], ['Fixed setpoint', 51.8], ['PID', 56.9], ['EDITH (ours)', 9.75, '81% less than best']]]
  ];
  const vmax = 72, box = $('#bars');
  box.innerHTML = G.map(([g, rows]) => `<p class="bar-g">${esc(g)}</p>` + rows.map(([n, v, d]) =>
    `<div class="bar${d ? ' ours' : ''}"><span class="bar-l">${esc(n)}</span><span class="bar-t"><span class="bar-f" data-w="${(78 * v / vmax).toFixed(2)}"></span><span class="bar-v" data-w="${(78 * v / vmax).toFixed(2)}">${v < 10 ? v.toFixed(2) : v.toFixed(1)}${d ? `<span class="bar-d">${d}</span>` : ''}</span></span></div>`).join('')).join('');
  grow(box);
}
function grow(box) {
  const go = () => { for (const el of box.querySelectorAll('[data-w]')) { if (el.classList.contains('bar-f')) el.style.width = el.dataset.w + '%'; else el.style.left = el.dataset.w + '%'; } };
  if (RM) go(); else onView(box, () => requestAnimationFrame(go), 0.4);
}
function ablation() {
  const rows = [['No prediction: a PI controller per room (Land)', 98.9], ['Track a target, not the band edge (Float)', 14.3], ['No empty-room detection (Learn)', 2.7],
    ['Fixed margins, not learned ones (Learn)', 1.3], ['No cooling with night air before hot days', 0.6], ['No quick catch-up after a late start (Land)', 0.5]];
  const vmax = 17, box = $('#abl');
  box.innerHTML = rows.map(([n, v]) => {
    const w = Math.min(78, 78 * v / vmax);
    return `<div class="bar"><span class="bar-l">${esc(n)}</span><span class="bar-t"><span class="bar-f" data-w="${w.toFixed(2)}">${v > vmax ? '<span class="brk" style="right:22%"></span>' : ''}</span><span class="bar-v" data-w="${w.toFixed(2)}">+${v.toFixed(1)}%</span></span></div>`;
  }).join('');
  grow(box);
}
function scatter() {
  const S = D.scen.map(r => ({ ...r, best: Math.min(...r.base) }));
  const card = $('#scatFig').closest('.card'), tip = $('#scatTip');
  fig($('#scatFig'), (svg, W, H) => {
    const sm = W < 420;
    const L = sm ? 38 : 46, T0 = 8, B = 40, lo = Math.log10(0.8), hi = Math.log10(260);
    const side = Math.min(W - L - 10, H - T0 - B), x0 = L + Math.max(0, (W - L - 10 - side) / 2);
    const X = v => x0 + side * (Math.log10(v) - lo) / (hi - lo), Y = v => T0 + side - side * (Math.log10(v) - lo) / (hi - lo);
    let s = '';
    for (const v of [1, 3, 10, 30, 100]) {
      s += `<line x1="${X(v)}" x2="${X(v)}" y1="${T0}" y2="${T0 + side}" stroke="${C.grid}"/><line x1="${x0}" x2="${x0 + side}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.grid}"/>`;
      s += `<text x="${X(v)}" y="${T0 + side + 15}" text-anchor="middle" font-size="11" fill="${C.muted}">${v}</text><text x="${x0 - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${v}</text>`;
    }
    s += `<text x="${x0 + side / 2}" y="${T0 + side + 32}" text-anchor="middle" font-size="11.5" fill="${C.muted}">best baseline's score × 10³ (log scale)</text>`;
    s += `<text transform="translate(${x0 - (sm ? 28 : 34)} ${T0 + side / 2}) rotate(-90)" text-anchor="middle" font-size="11.5" fill="${C.muted}">our score × 10³ (log scale)</text>`;
    s += `<line x1="${X(0.8)}" y1="${Y(0.8)}" x2="${X(260)}" y2="${Y(260)}" stroke="${C.base}" stroke-width="1.8"/>`;
    s += `<text transform="translate(${X(60)} ${Y(60) - 7}) rotate(-45)" text-anchor="middle" font-size="11" font-weight="600" fill="${C.base}">same cost</text>`;
    s += `<text transform="translate(${X(4)} ${Y(4) + 15}) rotate(-45)" text-anchor="middle" font-size="11" font-weight="600" fill="${C.edith}">ours costs less</text>`;
    S.forEach((r, i) => {
      const cx = X(r.best), cy = Y(r.edith);
      s += r.set === 'train' ? `<circle data-i="${i}" cx="${cx}" cy="${cy}" r="5.5" fill="${C.edith}" stroke="#FFFFFF" stroke-width="1.5"/>` : `<circle data-i="${i}" cx="${cx}" cy="${cy}" r="5.5" fill="#FFFFFF" stroke="${C.edith}" stroke-width="2.4"/>`;
    });
    const lx = x0 + 10, ly = T0 + 10;
    s += `<rect x="${lx - 6}" y="${ly - 6}" width="170" height="44" rx="6" fill="#FFFFFF" opacity=".92"/>`;
    s += `<g font-size="12" fill="${C.ink}"><circle cx="${lx + 6}" cy="${ly + 6}" r="5.5" fill="${C.edith}"/><text x="${lx + 18}" y="${ly + 10}">training scenario (30)</text><circle cx="${lx + 6}" cy="${ly + 26}" r="5.5" fill="#FFFFFF" stroke="${C.edith}" stroke-width="2.4"/><text x="${lx + 18}" y="${ly + 30}">held-out scenario (8)</text></g>`;
    svg.innerHTML = s;
  });
  const showTip = el => {
    const r = S[+el.dataset.i], cr = card.getBoundingClientRect(), er = el.getBoundingClientRect();
    tip.innerHTML = `<b>${esc(r.name)}</b><span>ours ${r.edith.toFixed(2)} · best baseline ${r.best.toFixed(1)}</span><span>${Math.round(100 * (1 - r.edith / r.best))}% less</span>`;
    tip.hidden = false;
    const x = er.left - cr.left + 14, y = er.top - cr.top - 8;
    tip.style.left = Math.min(x, cr.width - tip.offsetWidth - 8) + 'px';
    tip.style.top = Math.max(8, y - tip.offsetHeight) + 'px';
  };
  const svgEl = $('#scatFig svg');
  svgEl.addEventListener('pointerover', ev => { const el = ev.target.closest('[data-i]'); if (el) { el.setAttribute('r', 8); showTip(el); } });
  svgEl.addEventListener('pointerout', ev => { const el = ev.target.closest('[data-i]'); if (el) { el.setAttribute('r', 5.5); tip.hidden = true; } });
}
function slope() {
  const rows = [[8.9, 23.7, '+165%', C.base, '7 5'], [10.6, 15.9, '+50%', C.base, ''], [6.6, 9.75, '+48%', C.edith, '']];
  let u = RM ? 1 : 0;
  const f = fig($('#slopeFig'), (svg, W, H) => {
    const xa = 64, xb = W - 118, T0 = 14, B = 30, y = v => T0 + (H - T0 - B) * (1 - v / 25);
    let s = `<line x1="${xa}" x2="${xa}" y1="${T0}" y2="${H - B}" stroke="${C.grid}" stroke-width="2"/><line x1="${xb}" x2="${xb}" y1="${T0}" y2="${H - B}" stroke="${C.grid}" stroke-width="2"/>`;
    s += `<text x="${xa}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="600" fill="${C.ink}">Training</text><text x="${xb}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="600" fill="${C.ink}">New buildings</text>`;
    rows.forEach(([a, b, d, col, dash], i) => {
      const xe = xa + (xb - xa) * u, ye = y(a + (b - a) * u);
      s += `<line x1="${xa}" y1="${y(a)}" x2="${xe}" y2="${ye}" stroke="${col}" stroke-width="${i === 2 ? 3.4 : 2.4}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
      s += `<circle cx="${xa}" cy="${y(a)}" r="4.5" fill="${col}"/><text x="${xa - 10}" y="${y(a) + 4}" text-anchor="end" font-size="12" font-weight="${i === 2 ? 700 : 400}" fill="${i === 2 ? C.edith : C.ink}">${a}</text>`;
      if (u > 0.98) s += `<circle cx="${xb}" cy="${y(b)}" r="4.5" fill="${col}"/><text x="${xb + 10}" y="${y(b) + 4}" font-size="12" font-weight="700" fill="${i === 2 ? C.edith : C.ink}">${b} (${d})</text>`;
    });
    svg.innerHTML = s;
  });
  if (!RM) onView($('#slopeFig'), () => tween(1300, v => { u = v; f.redraw(); }), 0.5);
}
function ladder() {
  const NAMES = ['A rule-based start', 'Rule tuning', 'Rule tuning', 'Pump pressure for the reheat coils', 'Just-in-time warm-up start', 'Heat with the least air',
    'Room rules scaled by floor area; summer boiler rule', 'A learned heat model per room', 'Warm-up start from the model', 'Warm-up start from the model, with a safety check', 'Rules for very cold weather',
    'Land on the band edge', 'Learned margins per room', 'Find empty rooms', 'Warm-up goal', 'More fan pressure for rooms that need more air', 'Warm-up goal, finer',
    'Faster warm-up in cold weather', 'Warm-up timing in very cold weather', 'AHU air temperature at day end and in mild weather', 'More warm-up rules', 'Morning cool-down timing on hot days',
    'Deeper drift for empty rooms', 'Heating margins', 'Margins and hot-day drift', 'Drift and margins together', 'Quick catch-up after a late start',
    'Empty-room detection: all rooms checked together', 'Empty-room detection, refined', 'Empty-room detection, morning fix', 'Cooling with night air before hot days', 'Extra pump pressure for the reheat coils',
    'Night-air limits; AHU air temperature ignores empty rooms', 'Pump pressure, final setting'];
  const CLS = { rules: 'Rules and tuning', core: 'Model and control core', occ: 'Empty rooms', heat: 'Heating and warm-up', hot: 'Hot weather' };
  const V = D.ladder, n = V.length;
  const card = $('#ladFig').closest('.card'), tip = $('#ladTip');
  let u = RM ? 1 : 0, geo = null;
  const f = fig($('#ladFig'), (svg, W, H) => {
    const sm = W < 560;
    const L = sm ? 34 : 46, R = sm ? 10 : 50, T0 = 16, B = 36, lo = 5.6, hi = 13.9;
    const X = i => L + (W - L - R) * i / (n - 1), Y = v => T0 + (H - T0 - B) * (1 - (v * 1000 - lo) / (hi - lo));
    let s = '';
    for (const v of [6, 8, 10, 12]) s += `<line x1="${L}" x2="${W - R}" y1="${Y(v / 1000)}" y2="${Y(v / 1000)}" stroke="${C.grid}"/><text x="${L - 6}" y="${Y(v / 1000) + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${v}</text>`;
    s += `<text x="${L}" y="${T0 - 4}" font-size="11" fill="${C.muted}">score × 10³ (lower is better)</text>`;
    for (const i of [0, 4, 9, 14, 19, 24, 29, 33]) s += `<text x="${X(i)}" y="${H - B + 17}" text-anchor="middle" font-size="11" fill="${C.muted}">${i + 1}</text>`;
    s += `<text x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle" font-size="11.5" fill="${C.muted}">iteration, in order</text>`;
    s += `<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="${C.axis}"/>`;
    s += `<defs><clipPath id="ladClip"><rect x="0" y="0" width="${L + (W - L - R) * u + 6}" height="${H}"/></clipPath></defs><g clip-path="url(#ladClip)">`;
    for (const [key, col, sw] of [['train', C.edith, 2.6], ['held', C.held, 2.4], ['lb', C.ink, 2.6]]) {
      const pts = V.map((v, i) => [i, v[key]]).filter(p => p[1] != null).map(([i, v]) => [X(i), Y(v)]);
      s += `<path d="${pathOf(pts)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round"/>`;
      for (const p of pts) s += `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${col}"/>`;
    }
    s += '</g>';
    if (u > 0.98 && !sm) {
      [[7, 'learned room model'], [11, 'land on the band edge'], [13, 'find empty rooms']].forEach(([i, lab], k) => {
        const x = X(i), yb = Y(V[i].train) + 9, yl = yb + 15 + k * 15;
        s += `<line x1="${x}" x2="${x}" y1="${yb}" y2="${yl - 10}" stroke="${C.axis}"/><text x="${x + 4}" y="${yl}" font-size="11.5" fill="${C.ink}">${lab}</text>`;
      });
      const e = V[n - 1], xe = X(n - 1) + 8;
      s += `<g font-size="11.5" font-weight="700"><text x="${xe}" y="${Y(e.held) - 3}" fill="${C.held}">${(e.held * 1000).toFixed(2)}</text><text x="${xe}" y="${Y(e.lb) + 12}" fill="${C.ink}">${(e.lb * 1000).toFixed(2)}</text><text x="${xe}" y="${Y(e.train) + 4}" fill="${C.edith}">${(e.train * 1000).toFixed(2)}</text></g>`;
    }
    s += `<g id="ladHov" opacity="0"><line id="ladLine" y1="${T0}" y2="${H - B}" stroke="${C.ink}" stroke-dasharray="3 4" opacity=".5"/></g>`;
    s += `<rect id="ladHit" x="${L - 8}" y="0" width="${W - L - R + 16}" height="${H - B}" fill="transparent"/>`;
    svg.innerHTML = s;
    geo = { X, Y, L, R, W, H, svg };
  });
  if (!RM) onView($('#ladFig'), () => tween(2400, v => { u = v; f.redraw(); }), 0.4);
  const fe = $('#ladFig');
  const move = ev => {
    if (!geo) return;
    const r = fe.getBoundingClientRect(), x = ev.clientX - r.left;
    const i = clamp(Math.round((x - geo.L) / (geo.W - geo.L - geo.R) * (n - 1)), 0, n - 1), v = V[i];
    const hov = $('#ladHov', geo.svg); hov.setAttribute('opacity', 1);
    const ln = $('#ladLine', geo.svg); ln.setAttribute('x1', geo.X(i)); ln.setAttribute('x2', geo.X(i));
    const f3 = w => w == null ? '–' : (w * 1000).toFixed(2);
    tip.innerHTML = `<b>Iteration ${i + 1}: ${esc(NAMES[i])}</b><span>${esc(CLS[v.cls])}</span><span>leaderboard ${f3(v.lb)} · held-out ${f3(v.held)} · training ${f3(v.train)}</span>`;
    tip.hidden = false;
    const cr = card.getBoundingClientRect(), px = r.left - cr.left + geo.X(i), py = r.top - cr.top + 12;
    tip.style.left = clamp(px + 14, 8, cr.width - tip.offsetWidth - 8) + 'px';
    tip.style.top = py + 'px';
  };
  fe.addEventListener('pointermove', move);
  fe.addEventListener('pointerdown', move);
  fe.addEventListener('pointerleave', () => { tip.hidden = true; if (geo) $('#ladHov', geo.svg).setAttribute('opacity', 0); });
}

function chrome() {
  const nav = $('#nav');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => nav.classList.toggle('show', !es[0].isIntersecting), { rootMargin: '-60px 0px 0px 0px' }).observe($('.hero-head .actions'));
    const links = $$('.nav-links a'), map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { for (const a of links) a.classList.remove('on'); const a = map.get(e.target.id); if (a) a.classList.add('on'); }
    }, { rootMargin: '-45% 0px -50% 0px' });
    for (const id of map.keys()) { const el = document.getElementById(id); if (el) io.observe(el); }
  }
  const cb = $('#codeBtn'), pop = $('#codePop');
  cb.addEventListener('click', ev => { ev.stopPropagation(); pop.hidden = !pop.hidden; cb.setAttribute('aria-expanded', String(!pop.hidden)); });
  document.addEventListener('click', () => { pop.hidden = true; cb.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { pop.hidden = true; cb.setAttribute('aria-expanded', 'false'); } });
  const copy = $('#bibCopy');
  copy.addEventListener('click', async () => {
    const txt = $('#bibText').textContent;
    try { await navigator.clipboard.writeText(txt); copy.textContent = 'Copied'; }
    catch (e) { const r = document.createRange(); r.selectNodeContents($('#bibText')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = 'Selected: press Ctrl+C or ⌘C'; }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2600);
  });
}

const parts = [chrome, hero, counters, tryRoom, concept, demo, loopCycle, errChart, marginChart, occChart, bars, ablation, scatter, slope, ladder];
for (const p of parts) { try { p(); } catch (e) { console.error(p.name, e); } }
}
