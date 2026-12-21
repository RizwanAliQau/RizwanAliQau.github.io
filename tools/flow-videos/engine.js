// Deterministic SVG animation engine: frame(t) is a pure function of time.
const W = 1280, H = 720;
const PX = 40, PY = 118, PW = 800, PH = 450; // illustration panel

const C = {
  bg: '#0B1218', panel: '#111A23', panelLine: '#243140', grid: 'rgba(126,200,196,0.06)',
  text: '#E8EEF1', muted: '#8C9BA7', faint: '#56656F',
  teal: '#7EC8C4', tealDeep: '#0F5F6B', copper: '#D6A46C', red: '#EE8270', green: '#8FD6A8', amber: '#E9C46A',
  metal1: '#3E4A56', metal2: '#29333D', board: '#163A3B', boardLine: '#2E6E6B',
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, p) => a + (b - a) * p;
const mixP = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) });
const rot = (p, c, deg) => {
  const r = (deg * Math.PI) / 180, s = Math.sin(r), co = Math.cos(r);
  const dx = p.x - c.x, dy = p.y - c.y;
  return { x: c.x + dx * co - dy * s, y: c.y + dx * s + dy * co };
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attrs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ');
const el = (tag, o = {}, inner = '') => `<${tag} ${attrs(o)}>${inner}</${tag}>`;
const g = (inner, o = {}) => el('g', o, inner);

function text(x, y, s, o = {}) {
  return el(
    'text',
    {
      x, y,
      'font-family': o.serif ? 'SS4' : 'Inter',
      'font-size': o.size || 14,
      'font-weight': o.weight || 400,
      fill: o.fill || C.text,
      'text-anchor': o.anchor || 'start',
      'letter-spacing': o.ls,
      opacity: o.opacity,
    },
    esc(s),
  );
}

function wrap(s, maxChars) {
  const words = s.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars) { lines.push(cur.trim()); cur = w; }
    else cur += ' ' + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

// ---------- drawing helpers (panel coordinates) ----------
function polyLen(pts) {
  let L = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; L += Math.hypot(b.x - a.x, b.y - a.y); }
  return L;
}
function drawPoly(pts, p, o = {}) {
  if (p <= 0) return '';
  const L = polyLen(pts);
  const d = 'M' + pts.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join('L') + 'Z';
  return el('path', {
    d, fill: o.fill || 'none', 'fill-opacity': o.fillOpacity, stroke: o.stroke || C.teal, 'stroke-width': o.sw || 2,
    'stroke-dasharray': `${L}`, 'stroke-dashoffset': `${(L * (1 - clamp(p))).toFixed(1)}`, 'stroke-linejoin': 'round', opacity: o.opacity,
  });
}
function rectPts(x, y, w, h) { return [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }]; }
function obbPts(c, w, h, deg) { return rectPts(c.x - w / 2, c.y - h / 2, w, h).map((q) => rot(q, c, deg)); }
function box(x, y, w, h, p, color, label, o = {}) {
  if (p <= 0) return '';
  let s = drawPoly(rectPts(x, y, w, h), p, { stroke: color, sw: o.sw || 2, opacity: o.opacity });
  if (label && p > 0.6) {
    const a = lin(p, 0.6, 1) * (o.opacity ?? 1);
    const tw = label.length * 6.4 + 10;
    const ly = o.below ? y + h + 2 : y - 18;
    s += g(el('rect', { x, y: ly, width: tw, height: 16, rx: 3, fill: color }) + text(x + 5, ly + 12, label, { size: 10.5, weight: 600, fill: '#0B1218' }), { opacity: a.toFixed(3) });
  }
  return s;
}
function check(x, y, p, color = C.green, size = 1) {
  if (p <= 0) return '';
  const pts = [{ x: x - 6 * size, y }, { x: x - 1.5 * size, y: y + 5 * size }, { x: x + 7 * size, y: y - 5 * size }];
  const L = polyLen(pts.slice(0, 2)) + Math.hypot(8.5 * size, 10 * size);
  return el('circle', { cx: x, cy: y, r: 11 * size, fill: color, opacity: (0.18 * clamp(p * 2)).toFixed(3) }) +
    el('path', { d: `M${pts[0].x},${pts[0].y}L${pts[1].x},${pts[1].y}L${pts[2].x},${pts[2].y}`, fill: 'none', stroke: color, 'stroke-width': 2.6 * size, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': L, 'stroke-dashoffset': (L * (1 - easeOut(p))).toFixed(1) });
}
function cross(x, y, p, color = C.red, size = 1) {
  if (p <= 0) return '';
  const k = easeOut(p) * 6 * size;
  return el('circle', { cx: x, cy: y, r: 11 * size, fill: color, opacity: (0.2 * clamp(p * 2)).toFixed(3) }) +
    el('path', { d: `M${x - k},${y - k}L${x + k},${y + k}M${x + k},${y - k}L${x - k},${y + k}`, stroke: color, 'stroke-width': 2.6 * size, 'stroke-linecap': 'round' });
}
function badge(x, y, label, color, p, o = {}) {
  if (p <= 0) return '';
  const size = o.size || 13;
  const w = o.w || label.length * size * 0.66 + 22, h = size + 14;
  const sc = 0.85 + 0.15 * easeOut(p);
  return g(
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: o.solid ? color : 'rgba(11,18,24,0.85)', stroke: color, 'stroke-width': 1.5 }) +
      text(0, size * 0.36, label, { size, weight: 700, fill: o.solid ? '#0B1218' : color, anchor: 'middle', ls: 1 }),
    { transform: `translate(${x},${y}) scale(${sc.toFixed(3)})`, opacity: clamp(p * 1.5).toFixed(3) },
  );
}
function flash(p) {
  if (p <= 0 || p >= 1) return '';
  const a = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
  return el('rect', { x: 0, y: 0, width: PW, height: PH, fill: '#FFFFFF', opacity: (0.22 * a).toFixed(3) });
}
function brackets(x, y, w, h, p, color = C.teal) {
  if (p <= 0) return '';
  const k = 18;
  const d = [
    `M${x},${y + k}V${y}H${x + k}`, `M${x + w - k},${y}H${x + w}V${y + k}`,
    `M${x + w},${y + h - k}V${y + h}H${x + w - k}`, `M${x + k},${y + h}H${x}V${y + h - k}`,
  ].join('');
  return el('path', { d, fill: 'none', stroke: color, 'stroke-width': 2.5, opacity: clamp(p * 2).toFixed(3) });
}
function packet(a, b, p, color = C.copper) {
  if (p <= 0 || p >= 1) return '';
  const q = mixP(a, b, ease(p));
  return el('circle', { cx: q.x, cy: q.y, r: 9, fill: color, opacity: 0.25 }) + el('circle', { cx: q.x, cy: q.y, r: 4.5, fill: color });
}
function chip(x, y, w, label, o = {}) {
  return el('rect', { x, y, width: w, height: 30, rx: 8, fill: o.fill || 'rgba(126,200,196,0.06)', stroke: o.stroke || C.panelLine }) +
    text(x + w / 2, y + 19.5, label, { size: 12, weight: 600, fill: o.color || C.muted, anchor: 'middle' });
}
function card(x, y, w, h, inner, p = 1) {
  if (p <= 0) return '';
  return g(el('rect', { x, y, width: w, height: h, rx: 12, fill: 'rgba(13,21,28,0.94)', stroke: C.panelLine }) + inner, {
    opacity: clamp(p).toFixed(3), transform: `translate(0,${(8 * (1 - easeOut(clamp(p)))).toFixed(1)})`,
  });
}
function bar(x, y, w, label, fillP, color = C.green) {
  return text(x, y, label, { size: 12, fill: C.muted }) +
    el('rect', { x, y: y + 7, width: w, height: 6, rx: 3, fill: '#1E2A35' }) +
    el('rect', { x, y: y + 7, width: (w * clamp(fillP)).toFixed(1), height: 6, rx: 3, fill: color });
}
function camera(x, y, p = 1, o = {}) {
  const s = o.scale || 1;
  return g(
    el('rect', { x: -17, y: -12, width: 34, height: 24, rx: 5, fill: '#1C2833', stroke: o.active ? C.teal : '#3A4B5A', 'stroke-width': 1.6 }) +
      el('circle', { cx: 0, cy: 0, r: 7, fill: '#0B1218', stroke: o.active ? C.teal : '#5A6C7B', 'stroke-width': 1.6 }) +
      el('rect', { x: 8, y: -16, width: 7, height: 4, rx: 1, fill: '#3A4B5A' }) +
      (o.label ? text(0, o.labelBelow ? 30 : -20, o.label, { size: 11, weight: 600, fill: o.active ? C.teal : C.muted, anchor: 'middle' }) : ''),
    { transform: `translate(${x},${y}) scale(${s})`, opacity: p },
  );
}
function rays(x, y, p, color = '#FFFFFF') {
  if (p <= 0 || p >= 1) return '';
  const a = 1 - p, r1 = 20 + 10 * p, r2 = 30 + 18 * p;
  let d = '';
  for (let i = 0; i < 8; i++) { const an = (i * Math.PI) / 4; d += `M${x + r1 * Math.cos(an)},${y + r1 * Math.sin(an)}L${x + r2 * Math.cos(an)},${y + r2 * Math.sin(an)}`; }
  return el('path', { d, stroke: color, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: a.toFixed(3) });
}

// Two-link robot arm (top-down / front schematic)
function arm(B, E, L1, L2, flip = -1, o = {}) {
  let dx = E.x - B.x, dy = E.y - B.y, d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(L1 - L2) + 1, L1 + L2 - 1);
  const a = Math.atan2(dy, dx);
  const cb = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const th = a + flip * Math.acos(cb);
  const J = { x: B.x + L1 * Math.cos(th), y: B.y + L1 * Math.sin(th) };
  const T = { x: B.x + d * Math.cos(a), y: B.y + d * Math.sin(a) };
  const link = (p, q, w) =>
    el('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: '#0B1218', 'stroke-width': w + 6, 'stroke-linecap': 'round' }) +
    el('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: '#2C3B49', 'stroke-width': w, 'stroke-linecap': 'round' }) +
    el('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: '#3E5163', 'stroke-width': w * 0.35, 'stroke-linecap': 'round' });
  const ang = (Math.atan2(T.y - J.y, T.x - J.x) * 180) / Math.PI;
  return (
    el('circle', { cx: B.x, cy: B.y, r: 34, fill: '#1B2631', stroke: '#33475A', 'stroke-width': 2 }) +
    link(B, J, o.w1 || 26) + link(J, T, o.w2 || 18) +
    el('circle', { cx: J.x, cy: J.y, r: 13, fill: '#22303D', stroke: C.teal, 'stroke-width': 2 }) +
    el('circle', { cx: B.x, cy: B.y, r: 14, fill: '#22303D', stroke: C.teal, 'stroke-width': 2 }) +
    g(
      el('rect', { x: -14, y: -12, width: 28, height: 24, rx: 5, fill: '#1C2833', stroke: C.teal, 'stroke-width': 1.8 }) +
        el('circle', { cx: 4, cy: 0, r: 5.5, fill: '#0B1218', stroke: C.teal, 'stroke-width': 1.5 }),
      { transform: `translate(${T.x.toFixed(1)},${T.y.toFixed(1)}) rotate(${ang.toFixed(1)})` },
    )
  );
}

// ---------- timeline and frame ----------
function timeline(scene) {
  const intro = scene.intro ?? 2.6, dur = scene.stepDur ?? 3.2, outro = scene.outro ?? 3.4;
  const n = scene.steps.length;
  const start = (i) => intro + i * dur;
  return {
    intro, dur, outro, n, start, total: intro + n * dur + outro,
    P: (t, i, a = 0, b = 1) => lin(t, start(i) + a * dur, start(i) + b * dur),
    active: (t) => (t < intro ? -1 : Math.min(n, Math.floor((t - intro) / dur))),
  };
}

function frame(scene, t) {
  const T = scene.T;
  const a = T.active(t);
  let s = '';
  s += `<defs>
    <radialGradient id="glow" cx="85%" cy="0%" r="70%"><stop offset="0" stop-color="#7EC8C4" stop-opacity="0.10"/><stop offset="1" stop-color="#7EC8C4" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="${C.grid}" stroke-width="1"/></pattern>
    <clipPath id="pc"><rect x="0" y="0" width="${PW}" height="${PH}" rx="18"/></clipPath>
    ${scene.defs || ''}
  </defs>`;
  s += el('rect', { width: W, height: H, fill: C.bg }) + el('rect', { width: W, height: H, fill: 'url(#glow)' });

  // Header
  s += text(PX, 54, scene.eyebrow.toUpperCase(), { size: 12, weight: 600, fill: C.teal, ls: 2.4 });
  s += text(PX, 94, scene.title, { serif: true, size: 34, weight: 600 });
  s += text(W - 40, 54, 'FLOW OVERVIEW', { size: 11, weight: 600, fill: C.faint, ls: 2.2, anchor: 'end' });

  // Panel
  const fadeIn = 1;
  s += el('rect', { x: PX, y: PY, width: PW, height: PH, rx: 18, fill: C.panel, stroke: C.panelLine });
  s += g(el('rect', { width: PW, height: PH, fill: 'url(#grid)' }) + g(scene.draw(t, T), { opacity: fadeIn.toFixed(3) }), {
    transform: `translate(${PX},${PY})`, 'clip-path': 'url(#pc)',
  });

  // Step list
  const lx = 880, ly0 = PY + 4;
  s += text(lx, ly0 + 8, 'PIPELINE', { size: 11, weight: 600, fill: C.faint, ls: 2.2 });
  T.n && scene.steps.forEach((st, i) => {
    const y = ly0 + 34 + i * 51;
    const done = a > i, act = a === i;
    if (act) {
      const p = T.P(t, i);
      s += el('rect', { x: lx - 12, y: y - 20, width: 372, height: 42, rx: 10, fill: 'rgba(126,200,196,0.08)', stroke: 'rgba(126,200,196,0.25)' });
      s += el('rect', { x: lx - 12, y: y + 20, width: (372 * p).toFixed(1), height: 2, fill: C.teal, opacity: 0.6 });
    }
    s += el('circle', { cx: lx + 6, cy: y, r: 13, fill: act ? C.teal : 'none', stroke: act || done ? C.teal : '#2F3E4C', 'stroke-width': 1.6 });
    if (done) s += el('path', { d: `M${lx},${y}l4,4l8,-8`, fill: 'none', stroke: C.teal, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    else s += text(lx + 6, y + 4.5, String(i + 1), { size: 12, weight: 700, fill: act ? '#0B1218' : C.faint, anchor: 'middle' });
    s += text(lx + 32, y + 5, st.label, { size: 15, weight: act ? 600 : 500, fill: act ? C.text : done ? '#B4C2CB' : C.faint });
  });

  // Caption
  let eyebrow, cap, cp;
  if (a < 0) { eyebrow = 'OVERVIEW'; cap = scene.introText; cp = lin(t, 0.2, 0.9); }
  else if (a >= T.n) { eyebrow = 'SUMMARY'; cap = scene.outroText; cp = lin(t, T.start(T.n), T.start(T.n) + 0.6); }
  else { eyebrow = `STEP ${a + 1} OF ${T.n}`; cap = scene.steps[a].caption; cp = T.P(t, a, 0, 0.18); }
  const lines = wrap(cap, 78);
  const capG = text(PX, 612, eyebrow, { size: 11, weight: 600, fill: C.copper, ls: 2.2 }) +
    lines.map((ln, k) => text(PX, 642 + k * 27, ln, { size: 19, weight: 500, fill: C.text })).join('');
  s += g(capG, { opacity: easeOut(cp).toFixed(3), transform: `translate(0,${(6 * (1 - easeOut(cp))).toFixed(1)})` });

  // Footer + progress
  s += text(W - 40, 662, 'Rizwan Ali Shah, Ph.D.', { size: 13, weight: 600, fill: '#B4C2CB', anchor: 'end' });
  s += text(W - 40, 682, 'rizwanaliqau.github.io', { size: 12, fill: C.faint, anchor: 'end' });
  s += el('rect', { x: PX, y: 702, width: W - 2 * PX, height: 3, rx: 1.5, fill: '#1A2530' });
  s += el('rect', { x: PX, y: 702, width: ((W - 2 * PX) * clamp(t / T.total)).toFixed(1), height: 3, rx: 1.5, fill: C.teal });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`;
}
