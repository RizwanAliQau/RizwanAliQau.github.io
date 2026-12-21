// PAI-Lib: pseudo-anomaly insertion library (open source)
const SCENE = {
  eyebrow: 'Open-source Python library · PAI-Lib',
  title: 'PAI-Lib: pseudo-anomaly insertion',
  introText: 'A library that generates synthetic defects with pixel-accurate masks, so inspection models can train without real defective samples.',
  outroText: 'One API with source-free and source-based methods, returning an image and its mask on every call, ready for self-supervised training.',
  steps: [
    { label: 'Normal image', caption: 'Start from a defect-free image from the training set.' },
    { label: 'Source-free methods', caption: 'Source-free methods such as CutPaste, scar, simplex noise and random perturbation alter the normal image itself.' },
    { label: 'Source-based methods', caption: 'Source-based methods draw a mask, for example from Perlin noise or superpixels, and take texture from a source image.' },
    { label: 'Blend the defect', caption: 'The source texture is blended into the masked region to form a realistic synthetic defect.' },
    { label: 'Image + mask', caption: 'Every call returns the pseudo-anomalous image together with its pixel-level ground-truth mask.' },
    { label: 'Diverse defects', caption: 'Mixing methods gives defects that vary in shape, texture, size and colour.' },
    { label: 'Train the model', caption: 'The image and mask pairs train detection and segmentation networks with self-supervision.' },
    { label: 'Detect & segment', caption: 'At test time the model localises real defects, even though it never saw one during training.' },
  ],
};
SCENE.T = timeline(SCENE);

(function () {
  const L = { x: 30, y: 118, s: 196 };
  const A = { x: 584, y: 22, s: 176 };
  const M = { x: 584, y: 240, s: 176 };
  const SRC = { x: 336, y: 318, w: 132, h: 90 };
  const SFI = ['CutPaste', 'CutPaste scar', 'Simplex noise', 'Random perturbation', 'Hard-aug CutPaste'];
  const SBI = ['Perlin noise', 'Superpixel', 'Perlin + ROI', 'Rand-aug CutPaste', 'Fractal', 'Affine'];
  const MX = 404, MY = 222; // model centre

  const blob = (cx, cy, R, p, seed = 0) => {
    let d = '';
    for (let k = 0; k <= 48; k++) {
      const th = (k / 48) * Math.PI * 2;
      const r = R * p * (1 + 0.28 * Math.sin(3 * th + 1 + seed) + 0.16 * Math.sin(5 * th + 2 + seed * 2) + 0.08 * Math.sin(9 * th + seed));
      d += (k ? 'L' : 'M') + (cx + r * Math.cos(th)).toFixed(1) + ',' + (cy + r * Math.sin(th) * 0.8).toFixed(1);
    }
    return d + 'Z';
  };
  const crack = (cx, cy) => el('path', { d: blob(cx, cy, 20, 1, 2.2), fill: '#12181E', stroke: '#5A4632', 'stroke-width': 2 }) +
    el('path', { d: `M${cx - 16},${cy - 4}l-20,10l-8,14M${cx + 18},${cy + 8}l18,8l10,-6`, stroke: '#12181E', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
  const fabric = (T0) => el('rect', { x: T0.x, y: T0.y, width: T0.s, height: T0.s, fill: 'url(#weave)' });
  const dark = (T0) => el('rect', { x: T0.x, y: T0.y, width: T0.s, height: T0.s, fill: '#05080B' });

  function tile(T0, id, label, inner, hot, color = C.teal) {
    return el('rect', { x: T0.x, y: T0.y, width: T0.s, height: T0.s, rx: 10, fill: '#0E151C' }) +
      g(inner, { 'clip-path': `url(#clip-${id})` }) +
      el('rect', { x: T0.x, y: T0.y, width: T0.s, height: T0.s, rx: 10, fill: 'none', stroke: hot ? color : '#2A3846', 'stroke-width': hot ? 2.2 : 1.4 }) +
      text(T0.x + 2, T0.y + T0.s + 18, label, { size: 12, weight: 600, fill: hot ? color : C.muted });
  }
  const pill = (x, y, w, label, on, color) =>
    el('rect', { x, y, width: w, height: 26, rx: 13, fill: on ? (color === C.teal ? 'rgba(126,200,196,0.16)' : 'rgba(214,164,108,0.16)') : 'rgba(255,255,255,0.02)', stroke: on ? color : '#2A3846' }) +
    text(x + w / 2, y + 17, label, { size: 11.5, weight: 600, fill: on ? color : C.muted, anchor: 'middle' });

  SCENE.draw = function (t, T) {
    const P = (i, a = 0, b = 1) => T.P(t, i, a, b);
    const a = T.active(t);
    let s = '', over = '';
    const test = a >= 7, train = a === 6;

    // ---------- left tile: input ----------
    let left = fabric(L);
    let leftLabel = 'i_n · normal image';
    const bcL = { x: L.x + 96, y: L.y + 100 };
    if (train) { left += el('path', { d: blob(bcL.x, bcL.y, 40, 1), fill: 'url(#dtd)' }); leftLabel = 'training input i_a'; }
    if (test) { left += crack(L.x + 104, L.y + 86); leftLabel = 'test image · real defect'; }
    s += tile(L, 'L', leftLabel, left, a === 0 || a >= 6, test ? C.red : C.teal);
    s += check(L.x + L.s - 18, L.y + 18, P(0, 0.35, 0.7) * (a === 0 ? 1 : 0), C.green, 0.8);

    // ---------- method panel (steps -1..4) ----------
    const panelOn = 1 - P(5, 0, 0.15);
    if (panelOn > 0 && a <= 5) {
      let mp = text(262, 40, 'SOURCE-FREE  (SFI)', { size: 10.5, weight: 700, fill: a === 1 ? C.teal : C.faint, ls: 1.4 });
      const cyc = a === 1 ? 0 : -1;
      SFI.forEach((n, k) => mp += pill(262 + (k % 2) * 142, 52 + Math.floor(k / 2) * 34, 134, n, k === cyc, C.teal));
      mp += text(262, 176, 'SOURCE-BASED  (SBI)', { size: 10.5, weight: 700, fill: a >= 2 && a <= 4 ? C.copper : C.faint, ls: 1.4 });
      SBI.forEach((n, k) => mp += pill(262 + (k % 2) * 142, 188 + Math.floor(k / 2) * 34, 134, n, k === 0 && a >= 2 && a <= 4, C.copper));
      s += g(mp, { opacity: panelOn.toFixed(3) });
    }
    // source texture i_s (steps 2-3)
    const srcOn = P(2, 0.1, 0.3) * (1 - P(4, 0, 0.15));
    if (srcOn > 0) {
      s += g(el('rect', { x: SRC.x, y: SRC.y, width: SRC.w, height: SRC.h, rx: 8, fill: 'url(#dtd)', stroke: C.copper, 'stroke-width': 1.6 }) +
        text(SRC.x + SRC.w / 2, SRC.y + SRC.h + 18, 'i_s · source texture', { size: 11.5, weight: 600, fill: C.copper, anchor: 'middle' }), { opacity: srcOn.toFixed(3) });
    }
    // code card (step 4)
    const codeOn = P(4, 0.1, 0.3) * (1 - P(5, 0, 0.15));
    if (codeOn > 0) {
      let c = text(272, 336, 'pai_ins = pai.Anomaly_Insertion()', { size: 11.5, weight: 500, fill: '#B4C2CB' });
      c += text(272, 358, 'img_a, mask = pai_ins.perlin_noise_pattern(', { size: 11.5, weight: 500, fill: C.text });
      c += text(292, 378, 'img_n, anom_source_img=img_s)', { size: 11.5, weight: 500, fill: C.copper });
      s += card(258, 314, 292, 82, c, codeOn);
    }

    // ---------- output tiles ----------
    const sfiP = P(1, 0.25, 0.6);
    const sfiOn = a === 1 ? 1 : a === 2 ? 1 - P(2, 0, 0.2) : 0;
    const perl = a >= 2 && a <= 6 ? ease(P(2, 0.3, 0.75)) : 0;
    const fill = ease(P(3, 0.15, 0.75));
    const bc = { x: A.x + 88, y: A.y + 92 };
    let out = fabric(A), msk = dark(M);
    let outLabel = 'i_a · pseudo-anomalous image', mskLabel = 'm_a · ground-truth mask';
    const patchC = { x: A.x + 104, y: A.y + 66 };
    const patch = (fillUrl) => el('rect', { x: -28, y: -17, width: 56, height: 34, fill: fillUrl, stroke: fillUrl === '#FFFFFF' ? 'none' : C.teal, 'stroke-width': 1.5 });
    if (sfiOn > 0 && sfiP > 0) {
      const from = { x: L.x + 66, y: L.y + 146 };
      if (sfiP < 1) {
        const q = mixP(from, patchC, ease(sfiP));
        over += el('rect', { x: from.x - 28, y: from.y - 17, width: 56, height: 34, fill: 'none', stroke: C.teal, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
        over += g(patch('url(#weave2)'), { transform: `translate(${q.x.toFixed(1)},${q.y.toFixed(1)}) rotate(${(26 * ease(sfiP)).toFixed(1)})` });
      } else {
        out += g(patch('url(#weave2)'), { transform: `translate(${patchC.x},${patchC.y}) rotate(26)`, opacity: sfiOn.toFixed(3) });
        msk += g(patch('#FFFFFF'), { transform: `translate(${patchC.x},${patchC.y + M.y - A.y}) rotate(26)`, opacity: (sfiOn * lin(P(1, 0.6, 0.8), 0, 1)).toFixed(3) });
      }
    }
    if (perl > 0) {
      out += el('path', { d: blob(bc.x, bc.y, 40, perl), fill: 'url(#dtd)', 'fill-opacity': fill.toFixed(3), stroke: C.copper, 'stroke-width': 1.8, 'stroke-dasharray': '5 4', 'stroke-opacity': (1 - fill).toFixed(3) });
      msk += el('path', { d: blob(bc.x, bc.y + M.y - A.y, 40, perl), fill: '#FFFFFF' });
    }
    // texture travelling from source into the mask (step 3)
    over += packet({ x: SRC.x + SRC.w / 2, y: SRC.y + 10 }, { x: bc.x, y: bc.y }, P(3, 0.0, 0.35), C.copper);
    over += packet({ x: SRC.x + SRC.w / 2, y: SRC.y + 10 }, { x: bc.x - 14, y: bc.y + 12 }, P(3, 0.12, 0.47), C.copper);
    if (train) {
      out += el('ellipse', { cx: bc.x, cy: bc.y, rx: 66, ry: 54, fill: 'url(#heat)', opacity: P(6, 0.45, 0.85).toFixed(3) });
      outLabel = 'prediction on i_a'; mskLabel = 'target m_a';
    }
    if (test) {
      out = fabric(A) + crack(A.x + 98, A.y + 80) + el('ellipse', { cx: A.x + 98, cy: A.y + 80, rx: 62, ry: 52, fill: 'url(#heat)', opacity: P(7, 0.2, 0.5).toFixed(3) });
      msk = dark(M) + el('path', { d: blob(M.x + 98, M.y + 80, 22, ease(P(7, 0.35, 0.6)), 2.2), fill: '#FFFFFF' });
      outLabel = 'anomaly map'; mskLabel = 'predicted mask';
    }
    const outHot = (a >= 1 && a <= 4) || a >= 6;
    s += tile(A, 'A', outLabel, out, outHot, test ? C.red : C.teal);
    s += tile(M, 'M', mskLabel, msk, a === 4 || a >= 6, test ? C.red : C.teal);
    if (a === 4) s += brackets(A.x - 10, A.y - 10, A.s + 20, M.y + M.s + 34 - A.y, P(4, 0.2, 0.4), C.teal);
    s += badge(A.x + A.s / 2, A.y + A.s - 20, 'DEFECT FOUND', C.red, P(7, 0.55, 0.75), { size: 11, solid: true });

    // ---------- diversity card (step 5) ----------
    const divOn = a === 5 ? P(5, 0.05, 0.2) : a === 6 ? 1 - P(6, 0, 0.12) : 0;
    if (divOn > 0) {
      let c = text(400, 48, 'MANY DEFECT TYPES, ONE API', { size: 10.5, weight: 700, fill: C.faint, ls: 1.4, anchor: 'middle' });
      const kinds = ['CutPaste', 'Scar', 'Simplex noise', 'Perlin', 'Superpixel', 'Fractal'];
      kinds.forEach((k, i) => {
        const x = 276 + (i % 3) * 86, y = 64 + Math.floor(i / 3) * 118;
        const pp = a === 5 ? P(5, 0.15 + i * 0.08, 0.3 + i * 0.08) : 1;
        let th = el('rect', { x, y, width: 78, height: 78, rx: 6, fill: 'url(#weave)' });
        const cx = x + 39, cy = y + 39;
        if (i === 0) th += el('rect', { x: cx - 16, y: cy - 10, width: 30, height: 20, fill: 'url(#weave2)', stroke: C.teal, transform: `rotate(-20 ${cx} ${cy})` });
        if (i === 1) th += el('rect', { x: cx - 24, y: cy - 2, width: 48, height: 4, fill: '#C9705E', transform: `rotate(35 ${cx} ${cy})` });
        if (i === 2) for (let j = 0; j < 22; j++) th += el('circle', { cx: (cx + 18 * Math.sin(j * 2.4)).toFixed(1), cy: (cy + 14 * Math.cos(j * 1.7)).toFixed(1), r: 1.8 + (j % 3), fill: j % 2 ? '#E6E0D2' : '#1A1F24', opacity: 0.85 });
        if (i === 3) th += el('path', { d: blob(cx, cy, 20, 1, 0.7), fill: 'url(#dtd)' });
        if (i === 4) th += el('path', { d: `M${cx - 20},${cy - 6}l12,-14l16,4l10,14l-6,16l-18,4l-14,-10z`, fill: 'url(#dtd2)', stroke: '#8A5A2C' });
        if (i === 5) th += el('path', { d: `M${cx - 22},${cy + 18}l14,-14l-4,-12l14,-6l6,-10M${cx - 8},${cy + 4}l12,8l14,-4`, stroke: '#D08A55', 'stroke-width': 2.5, fill: 'none' });
        c += g(th + text(x + 39, y + 96, k, { size: 11, weight: 600, fill: C.muted, anchor: 'middle' }), { opacity: pp.toFixed(3) });
      });
      s += card(262, 22, 276, 296, c, divOn);
    }

    // ---------- model (steps 6-7) ----------
    const modelOn = a === 6 ? P(6, 0.1, 0.3) : a >= 7 ? 1 : 0;
    if (modelOn > 0) {
      let m = el('path', { d: `M${MX - 112},${MY - 64}L${MX - 18},${MY - 26}V${MY + 26}L${MX - 112},${MY + 64}Z`, fill: 'rgba(126,200,196,0.12)', stroke: C.teal, 'stroke-width': 1.8 });
      m += el('path', { d: `M${MX + 112},${MY - 64}L${MX + 18},${MY - 26}V${MY + 26}L${MX + 112},${MY + 64}Z`, fill: 'rgba(214,164,108,0.12)', stroke: C.copper, 'stroke-width': 1.8 });
      m += el('rect', { x: MX - 18, y: MY - 14, width: 36, height: 28, rx: 4, fill: '#16222C', stroke: '#3A4B5A' });
      m += text(MX - 70, MY + 4, 'encoder', { size: 11.5, weight: 600, fill: C.teal, anchor: 'middle' });
      m += text(MX + 70, MY + 4, 'decoder', { size: 11.5, weight: 600, fill: C.copper, anchor: 'middle' });
      m += text(MX, MY + 94, 'segmentation network', { size: 12.5, weight: 600, fill: '#B4C2CB', anchor: 'middle' });
      m += text(MX, MY + 114, train ? 'loss against m_a' : 'trained without real defects', { size: 11.5, fill: C.muted, anchor: 'middle' });
      for (let k = 0; k < 3; k++) {
        const ph = a === 6 ? P(6, 0.25 + k * 0.2, 0.55 + k * 0.2) : P(7, 0.0 + k * 0.08, 0.3 + k * 0.08);
        over += packet({ x: L.x + L.s + 4, y: L.y + L.s / 2 }, { x: MX - 112, y: MY }, ph, C.teal);
        over += packet({ x: MX + 112, y: MY }, { x: A.x - 4, y: A.y + A.s / 2 }, a === 6 ? P(6, 0.4 + k * 0.2, 0.7 + k * 0.2) : P(7, 0.12 + k * 0.08, 0.42 + k * 0.08), C.copper);
      }
      s += g(m, { opacity: modelOn.toFixed(3) });
      if (train) s += badge(MX, 380, 'NO REAL DEFECTS NEEDED', C.green, P(6, 0.55, 0.75), { size: 11 });
    }
    return s + over;
  };

  const clips = [['L', L], ['A', A], ['M', M]].map(([id, T0]) => `<clipPath id="clip-${id}"><rect x="${T0.x}" y="${T0.y}" width="${T0.s}" height="${T0.s}" rx="10"/></clipPath>`).join('');
  SCENE.defs = `${clips}
    <pattern id="weave" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#3A4652"/><rect width="7" height="7" fill="#46535F"/><rect x="7" y="7" width="7" height="7" fill="#46535F"/><path d="M0 3.5H7M7 10.5H14" stroke="#2F3A44" stroke-width="1"/></pattern>
    <pattern id="weave2" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="14" height="14" fill="#5E6B77"/><rect width="7" height="7" fill="#6E7C88"/><rect x="7" y="7" width="7" height="7" fill="#6E7C88"/></pattern>
    <pattern id="dtd" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><rect width="12" height="12" fill="#8A4F2A"/><path d="M0 3Q3 0 6 3T12 3M0 9Q3 6 6 9T12 9" stroke="#D08A55" stroke-width="2" fill="none"/><circle cx="9" cy="6" r="1.3" fill="#F0C08A"/></pattern>
    <pattern id="dtd2" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#6E4A2E"/><circle cx="3" cy="3" r="2" fill="#B87A45"/><circle cx="8" cy="7" r="1.5" fill="#E0A56A"/></pattern>
    <radialGradient id="heat"><stop offset="0" stop-color="#EE8270" stop-opacity="0.85"/><stop offset="0.55" stop-color="#E9C46A" stop-opacity="0.45"/><stop offset="1" stop-color="#E9C46A" stop-opacity="0"/></radialGradient>`;
})();
