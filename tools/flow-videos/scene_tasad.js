// TASAD: two-stage coarse-to-fine anomaly segmentation and detection (open source)
const SCENE = {
  eyebrow: 'Open-source PyTorch code · TASAD',
  title: 'TASAD: two-stage coarse-to-fine segmentation',
  introText: 'A coarse network finds where an anomaly might be, then a fine network re-examines only those regions to produce a sharp mask and an image score.',
  outroText: 'Coarse search, superpixel-guided cropping and fine refinement give accurate masks and image-level anomaly scores from defect-free training data.',
  steps: [
    { label: 'Normal training image', caption: 'Training uses only defect-free images, such as the normal images in MVTec AD.' },
    { label: 'Synthetic anomaly', caption: 'A superpixel-shaped patch with texture from a source image is inserted, which gives a training image and its ground-truth mask.' },
    { label: 'CAS: coarse mask', caption: 'The coarse anomaly segmentation network (CAS), an encoder-decoder, predicts a rough anomaly mask for the whole image.' },
    { label: 'Threshold + median', caption: 'The coarse mask is thresholded and median-filtered, which removes isolated false responses.' },
    { label: 'SLIC superpixels', caption: 'SLIC superpixels of the original image are computed, and those overlapping the thresholded region are kept.' },
    { label: 'Crop candidates', caption: 'Only the selected superpixel regions of the image are passed on to the second stage.' },
    { label: 'FAS: fine mask', caption: 'The fine anomaly segmentation network (FAS) studies the candidate regions and outputs a sharp, detailed mask.' },
    { label: 'Fuse + score', caption: 'Coarse and fine masks are added. The image score is the maximum of the map after 21 × 21 average pooling.' },
  ],
};
SCENE.T = timeline(SCENE);

(function () {
  const S = 128;
  const T1 = { x: 24, y: 40 }, T2 = { x: 344, y: 40 }, T3 = { x: 500, y: 40 }, T4 = { x: 656, y: 40 };
  const B1 = { x: 24, y: 252 }, B2 = { x: 344, y: 252 }, B3 = { x: 500, y: 252 }, B4 = { x: 656, y: 252 };
  const NET1 = { x: 248, y: 104 }, NET2 = { x: 248, y: 316 };
  const DC = { x: 78, y: 58 }; // defect centre (tile coords)
  const DEF = [[60, 46], [71, 37], [84, 41], [97, 49], [93, 59], [99, 70], [85, 78], [72, 72], [61, 75], [57, 60]].map(([x, y]) => ({ x, y }));
  const off = (pts, T0) => pts.map((p) => ({ x: T0.x + p.x, y: T0.y + p.y }));
  const pathOf = (pts) => 'M' + pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L') + 'Z';

  // superpixel grid: jittered 5x5 quads with shared corners
  const N = 5, cs = S / N;
  const hash = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  const V = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const edgeX = i === 0 || i === N, edgeY = j === 0 || j === N;
    V.push({ x: i * cs + (edgeX ? 0 : (hash(i, j, 1) - 0.5) * 12), y: j * cs + (edgeY ? 0 : (hash(i, j, 2) - 0.5) * 12) });
  }
  const vtx = (i, j) => V[j * (N + 1) + i];
  const CELLS = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const pts = [vtx(i, j), vtx(i + 1, j), vtx(i + 1, j + 1), vtx(i, j + 1)];
    const c = { x: pts.reduce((a, p) => a + p.x, 0) / 4, y: pts.reduce((a, p) => a + p.y, 0) / 4 };
    CELLS.push({ pts, c, sel: Math.hypot(c.x - DC.x, (c.y - DC.y) * 1.1) < 30 });
  }
  const SEL = CELLS.filter((c) => c.sel);

  const img = (T0) => el('rect', { x: T0.x, y: T0.y, width: S, height: S, fill: 'url(#carpet)' });
  const dark = (T0) => el('rect', { x: T0.x, y: T0.y, width: S, height: S, fill: '#05080B' });
  const defect = (T0, o = 1) => el('path', { d: pathOf(off(DEF, T0)), fill: 'url(#dtd)', opacity: o });
  function tile(T0, id, label, inner, hot, color = C.teal) {
    return el('rect', { x: T0.x, y: T0.y, width: S, height: S, rx: 8, fill: '#0E151C' }) +
      g(inner, { 'clip-path': `url(#clip-${id})` }) +
      el('rect', { x: T0.x, y: T0.y, width: S, height: S, rx: 8, fill: 'none', stroke: hot ? color : '#2A3846', 'stroke-width': hot ? 2.2 : 1.4 }) +
      text(T0.x + S / 2, T0.y + S + 18, label, { size: 11.5, weight: 600, fill: hot ? color : C.muted, anchor: 'middle' });
  }
  function net(c, label, color, hot, p) {
    const w = 72, h = 54, n = 18;
    const fillA = color === C.teal ? 'rgba(126,200,196,' : 'rgba(214,164,108,';
    let s = el('path', { d: `M${c.x - w},${c.y - h}L${c.x - n},${c.y - 20}V${c.y + 20}L${c.x - w},${c.y + h}Z`, fill: fillA + (hot ? 0.2 : 0.08) + ')', stroke: color, 'stroke-width': hot ? 2 : 1.4, 'stroke-opacity': hot ? 1 : 0.6 });
    s += el('path', { d: `M${c.x + w},${c.y - h}L${c.x + n},${c.y - 20}V${c.y + 20}L${c.x + w},${c.y + h}Z`, fill: fillA + (hot ? 0.2 : 0.08) + ')', stroke: color, 'stroke-width': hot ? 2 : 1.4, 'stroke-opacity': hot ? 1 : 0.6 });
    s += el('rect', { x: c.x - n, y: c.y - 11, width: 2 * n, height: 22, rx: 4, fill: '#16222C', stroke: '#3A4B5A' });
    s += text(c.x, c.y + 5, label, { size: 12, weight: 700, fill: hot ? color : C.muted, anchor: 'middle', ls: 1 });
    s += text(c.x, c.y + h + 22, 'encoder-decoder', { size: 11, fill: C.faint, anchor: 'middle' });
    return g(s, { opacity: p });
  }
  const arrow = (x1, y1, x2, y2, hot, color = C.teal) =>
    el('path', { d: `M${x1},${y1}L${x2 - 6},${y2}`, stroke: hot ? color : '#3A4B5A', 'stroke-width': 1.8 }) +
    el('path', { d: `M${x2 - 8},${y2 - 5}L${x2},${y2}L${x2 - 8},${y2 + 5}Z`, fill: hot ? color : '#3A4B5A' });

  SCENE.draw = function (t, T) {
    const P = (i, a = 0, b = 1) => T.P(t, i, a, b);
    const a = T.active(t);
    const done = (i) => (a > i ? 1 : a === i ? 1 : 0);
    let s = '', over = '';

    // stage bands
    s += el('rect', { x: 10, y: 10, width: 780, height: 200, rx: 14, fill: 'rgba(126,200,196,0.035)', stroke: 'rgba(126,200,196,0.14)' });
    s += el('rect', { x: 10, y: 222, width: 780, height: 200, rx: 14, fill: 'rgba(214,164,108,0.035)', stroke: 'rgba(214,164,108,0.16)' });
    s += text(776, 30, 'STAGE 1 · COARSE (CAS)', { size: 10.5, weight: 700, fill: a >= 2 && a <= 4 ? C.teal : C.faint, ls: 1.6, anchor: 'end' });
    s += text(776, 242, 'STAGE 2 · FINE (FAS)', { size: 10.5, weight: 700, fill: a >= 5 ? C.copper : C.faint, ls: 1.6, anchor: 'end' });

    // arrows
    s += arrow(T1.x + S, NET1.y, NET1.x - 72, NET1.y, a === 2);
    s += arrow(NET1.x + 72, NET1.y, T2.x, NET1.y, a === 2);
    s += arrow(T2.x + S, NET1.y, T3.x, NET1.y, a === 3);
    s += arrow(T3.x + S, NET1.y, T4.x, NET1.y, a === 4);
    s += arrow(B1.x + S, NET2.y, NET2.x - 72, NET2.y, a === 6, C.copper);
    s += arrow(NET2.x + 72, NET2.y, B2.x, NET2.y, a === 6, C.copper);
    s += arrow(B2.x + S, NET2.y, B3.x, NET2.y, a === 7, C.copper);
    s += arrow(B3.x + S, NET2.y, B4.x, NET2.y, a === 7, C.copper);
    // connector stage 1 -> stage 2
    const conn = [{ x: T4.x + S / 2, y: T4.y + S + 26 }, { x: T4.x + S / 2, y: 216 }, { x: B1.x + S / 2, y: 216 }, { x: B1.x + S / 2, y: B1.y - 2 }];
    const connD = 'M' + conn.map((p) => `${p.x},${p.y}`).join('L');
    const connL = (216 - (T4.y + S + 26)) + (T4.x - B1.x) + (B1.y - 2 - 216);
    const cp = a >= 5 ? ease(P(5, 0, 0.45)) : 0;
    s += el('path', { d: connD, fill: 'none', stroke: '#33475A', 'stroke-width': 1.6, 'stroke-dasharray': '4 4' });
    if (cp > 0) s += el('path', { d: connD, fill: 'none', stroke: C.copper, 'stroke-width': 2, 'stroke-dasharray': connL, 'stroke-dashoffset': (connL * (1 - cp)).toFixed(1) });

    // T1: training image
    const anomP = a >= 1 ? ease(P(1, 0.15, 0.55)) : 0;
    let t1 = img(T1);
    if (anomP > 0) t1 += defect(T1, anomP.toFixed(3)) + drawPoly(off(DEF, T1), a === 1 ? P(1, 0, 0.3) : 0, { stroke: C.copper, sw: 1.6, opacity: (1 - anomP).toFixed(3) });
    const inset = a >= 1 ? P(1, 0.55, 0.8) : 0;
    if (inset > 0) {
      const ix = T1.x + S - 44, iy = T1.y + S - 44;
      t1 += g(el('rect', { x: ix, y: iy, width: 40, height: 40, rx: 4, fill: '#05080B', stroke: C.copper, 'stroke-width': 1.2 }) +
        el('path', { d: pathOf(DEF.map((p) => ({ x: ix + p.x * 40 / S, y: iy + p.y * 40 / S }))), fill: '#FFFFFF' }), { opacity: inset.toFixed(3) });
    }
    s += tile(T1, 'T1', a >= 1 ? 'image + synthetic anomaly' : 'normal image', t1, a <= 1 && a >= 0, a === 1 ? C.copper : C.teal);
    s += check(T1.x + 18, T1.y + 18, a === 0 ? P(0, 0.35, 0.7) : 0, C.green, 0.8);

    // CAS
    s += net(NET1, 'CAS', C.teal, a === 2, 1);
    for (let k = 0; k < 3; k++) {
      over += packet({ x: T1.x + S, y: NET1.y }, { x: NET1.x - 72, y: NET1.y }, P(2, 0.05 + k * 0.12, 0.3 + k * 0.12), C.teal);
      over += packet({ x: NET1.x + 72, y: NET1.y }, { x: T2.x, y: NET1.y }, P(2, 0.3 + k * 0.12, 0.55 + k * 0.12), C.teal);
    }

    // T2: coarse mask
    const coarse = a >= 2 ? P(2, 0.45, 0.85) : 0;
    let t2 = dark(T2);
    if (coarse > 0) t2 += g(el('ellipse', { cx: T2.x + DC.x, cy: T2.y + DC.y, rx: 40, ry: 36, fill: 'url(#soft)' }) + el('ellipse', { cx: T2.x + 30, cy: T2.y + 102, rx: 13, ry: 11, fill: 'url(#soft)', opacity: 0.7 }), { opacity: coarse.toFixed(3) });
    s += tile(T2, 'T2', 'coarse mask', t2, a === 2 || a === 7);

    // T3: threshold + median
    const th = a >= 3 ? P(3, 0.05, 0.4) : 0;
    const med = a >= 3 ? P(3, 0.5, 0.8) : 0;
    let t3 = dark(T3);
    if (th > 0) {
      t3 += g(el('ellipse', { cx: T3.x + DC.x, cy: T3.y + DC.y, rx: 28, ry: 25, fill: '#FFFFFF' }) +
        el('circle', { cx: T3.x + 30, cy: T3.y + 102, r: 6, fill: '#FFFFFF', opacity: (1 - med).toFixed(3) }) +
        el('circle', { cx: T3.x + 104, cy: T3.y + 24, r: 3, fill: '#FFFFFF', opacity: (1 - med).toFixed(3) }), { opacity: th.toFixed(3) });
      if (a === 3) t3 += g(el('circle', { cx: T3.x + 30, cy: T3.y + 102, r: 13, fill: 'none', stroke: C.red, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }), { opacity: (lin(P(3, 0.35, 0.5), 0, 1) * (1 - lin(P(3, 0.8, 0.95), 0, 1))).toFixed(3) });
    }
    s += tile(T3, 'T3', 'threshold + median', t3, a === 3);
    if (a === 3) {
      s += badge(T3.x + S / 2, T3.y + 16, 'mask > τ', C.teal, P(3, 0.05, 0.25) * (1 - P(3, 0.45, 0.55)), { size: 10.5 });
      s += badge(T3.x + S / 2, T3.y + 16, 'median filter', C.teal, P(3, 0.5, 0.65), { size: 10.5 });
    }

    // T4: SLIC superpixels
    const grid = a >= 4 ? P(4, 0.05, 0.35) : 0;
    let t4 = img(T4) + (anomP > 0 ? defect(T4) : '');
    if (grid > 0) {
      t4 += g(CELLS.map((c) => el('path', { d: pathOf(off(c.pts, T4)), fill: 'none', stroke: '#E9C46A', 'stroke-width': 0.9, 'stroke-opacity': 0.55 })).join(''), { opacity: grid.toFixed(3) });
      SEL.forEach((c, k) => {
        const sp = a === 4 ? P(4, 0.4 + k * 0.08, 0.55 + k * 0.08) : 1;
        if (sp > 0) t4 += el('path', { d: pathOf(off(c.pts, T4)), fill: 'rgba(126,200,196,0.28)', stroke: C.teal, 'stroke-width': 1.8, opacity: sp.toFixed(3) });
      });
    }
    s += tile(T4, 'T4', 'SLIC superpixels', t4, a === 4);

    // B1: cropped candidates
    const crop = a >= 5 ? P(5, 0.4, 0.75) : 0;
    let b1 = dark(B1);
    if (crop > 0) b1 += g(img(B1) + defect(B1), { 'clip-path': 'url(#cropsel)', opacity: crop.toFixed(3) }) +
      g(SEL.map((c) => el('path', { d: pathOf(off(c.pts, B1)), fill: 'none', stroke: C.copper, 'stroke-width': 1, 'stroke-opacity': 0.6 })).join(''), { opacity: crop.toFixed(3) });
    s += tile(B1, 'B1', 'cropped candidates', b1, a === 5 || a === 6, C.copper);

    // FAS
    s += net(NET2, 'FAS', C.copper, a === 6, 1);
    for (let k = 0; k < 3; k++) {
      over += packet({ x: B1.x + S, y: NET2.y }, { x: NET2.x - 72, y: NET2.y }, P(6, 0.05 + k * 0.12, 0.3 + k * 0.12), C.copper);
      over += packet({ x: NET2.x + 72, y: NET2.y }, { x: B2.x, y: NET2.y }, P(6, 0.3 + k * 0.12, 0.55 + k * 0.12), C.copper);
    }
    over += packet({ x: T4.x + S / 2, y: T4.y + S + 26 }, { x: T4.x + S / 2, y: 216 }, P(5, 0.0, 0.12), C.copper);

    // B2: fine mask
    const fine = a >= 6 ? P(6, 0.45, 0.85) : 0;
    let b2 = dark(B2);
    if (fine > 0) b2 += el('path', { d: pathOf(off(DEF, B2)), fill: '#FFFFFF', opacity: fine.toFixed(3) });
    s += tile(B2, 'B2', 'fine mask', b2, a === 6 || a === 7, C.copper);

    // B3: fused map
    const fuse = a >= 7 ? P(7, 0.15, 0.5) : 0;
    let b3 = img(B3) + (fuse > 0 ? defect(B3) : '');
    if (fuse > 0) b3 += g(el('ellipse', { cx: B3.x + DC.x, cy: B3.y + DC.y, rx: 44, ry: 40, fill: 'url(#heat)' }) + el('path', { d: pathOf(off(DEF, B3)), fill: 'none', stroke: C.red, 'stroke-width': 2 }), { opacity: fuse.toFixed(3) });
    s += tile(B3, 'B3', 'coarse + fine', b3, a === 7, C.red);
    // coarse mask travels down to the fusion
    if (a === 7) over += packet({ x: T2.x + S / 2, y: T2.y + S + 24 }, { x: B3.x + 20, y: B3.y }, P(7, 0.0, 0.25), C.teal);

    // B4: score
    const sc = a >= 7 ? P(7, 0.45, 0.85) : 0;
    let b4 = el('rect', { x: B4.x, y: B4.y, width: S, height: S, fill: '#0D151C' });
    b4 += text(B4.x + 12, B4.y + 24, 'IMAGE SCORE', { size: 10, weight: 700, fill: C.faint, ls: 1.4 });
    b4 += text(B4.x + 12, B4.y + 44, 'max of map after', { size: 10.5, fill: C.muted });
    b4 += text(B4.x + 12, B4.y + 59, '21 × 21 avg-pool', { size: 10.5, fill: C.muted });
    b4 += el('rect', { x: B4.x + 12, y: B4.y + 74, width: S - 24, height: 8, rx: 4, fill: '#1E2A35' });
    b4 += el('rect', { x: B4.x + 12, y: B4.y + 74, width: ((S - 24) * 0.9 * easeOut(sc)).toFixed(1), height: 8, rx: 4, fill: sc > 0.6 ? C.red : C.amber });
    b4 += el('rect', { x: B4.x + 12 + (S - 24) * 0.5 - 1, y: B4.y + 70, width: 2, height: 16, fill: '#B4C2CB' });
    s += tile(B4, 'B4', 'anomaly score', b4, a === 7, C.red);
    s += badge(B4.x + S / 2, B4.y + 106, 'ANOMALOUS', C.red, a >= 7 ? P(7, 0.75, 0.9) : 0, { size: 11, solid: true });

    return s + over;
  };

  const clips = [['T1', T1], ['T2', T2], ['T3', T3], ['T4', T4], ['B1', B1], ['B2', B2], ['B3', B3], ['B4', B4]]
    .map(([id, T0]) => `<clipPath id="clip-${id}"><rect x="${T0.x}" y="${T0.y}" width="${S}" height="${S}" rx="8"/></clipPath>`).join('');
  const cropsel = `<clipPath id="cropsel">${SEL.map((c) => `<path d="${pathOf(off(c.pts, B1))}"/>`).join('')}</clipPath>`;
  SCENE.defs = `${clips}${cropsel}
    <pattern id="carpet" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#34404C"/><circle cx="3" cy="3" r="2.2" fill="#43515E"/><circle cx="9" cy="9" r="2.2" fill="#43515E"/><circle cx="9" cy="3" r="1.2" fill="#2C3741"/><circle cx="3" cy="9" r="1.2" fill="#2C3741"/></pattern>
    <pattern id="dtd" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><rect width="12" height="12" fill="#8A4F2A"/><path d="M0 3Q3 0 6 3T12 3M0 9Q3 6 6 9T12 9" stroke="#D08A55" stroke-width="2" fill="none"/><circle cx="9" cy="6" r="1.3" fill="#F0C08A"/></pattern>
    <radialGradient id="soft"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    <radialGradient id="heat"><stop offset="0" stop-color="#EE8270" stop-opacity="0.8"/><stop offset="0.55" stop-color="#E9C46A" stop-opacity="0.4"/><stop offset="1" stop-color="#E9C46A" stop-opacity="0"/></radialGradient>`;
})();
