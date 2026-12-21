// Cylinder-block anomaly detection (MSIS Robotics)
const SCENE = {
  eyebrow: 'MSIS Robotics · Automotive cylinder blocks',
  title: 'Cylinder-block anomaly detection',
  introText: 'Detection and localisation of dents, bubbles and chips on automotive cylinder blocks.',
  outroText: 'The same seven-step pipeline runs for every surface, from the image quality check to the defect size.',
  steps: [
    { label: 'Capture 5 surfaces', caption: 'Five cameras photograph the top, bottom, front, left and right surfaces of each block.' },
    { label: 'Image quality check', caption: 'Each capture is checked for exposure, blur and clipping, and bad frames are rejected early.' },
    { label: 'ROI mask', caption: 'A segmentation step keeps the machined surface and masks out fixtures and bores.' },
    { label: 'Normalise & tile', caption: 'Lighting is normalised and the surface is tiled into patches so small defects stay visible.' },
    { label: 'Detect defects', caption: 'Full-image and patch-level YOLO detectors, plus a FastSAM and classifier branch, flag candidate defects.' },
    { label: 'Post-process', caption: 'Rules merge duplicate boxes and drop detections that fall off the surface or are too small.' },
    { label: 'OK / NG decision', caption: 'Each surface receives an OK or NG verdict for the operator.' },
    { label: 'Defect size', caption: 'Every defect is measured in pixels and millimetres for the operator screen.' },
  ],
};
SCENE.T = timeline(SCENE);

(function () {
  const BX = 170, BY = 104, BW = 460, BH = 250;
  const bores = [255, 355, 455, 555].map((x) => ({ x, y: 229 }));
  const R = 44;
  const cams = [
    { x: 400, y: 46, label: 'Top' },
    { x: 400, y: 412, label: 'Front', below: true },
    { x: 66, y: 229, label: 'Left' },
    { x: 734, y: 229, label: 'Right' },
    { x: 66, y: 412, label: 'Bottom', below: true },
  ];
  const defects = [
    { type: 'dent', x: 305, y: 140, w: 34, h: 18 },
    { type: 'bubble', x: 505, y: 309, w: 22, h: 22 },
    { type: 'chip', x: 612, y: 175, w: 26, h: 28 },
  ];
  const fp = { x: 648, y: 248, w: 28, h: 26 }; // false positive on the fixture

  function block(dim = 0) {
    let s = '';
    // fixtures
    s += el('rect', { x: BX - 46, y: 150, width: 42, height: 158, rx: 6, fill: '#1E252C', stroke: '#2F3A44' });
    s += el('rect', { x: BX + BW + 4, y: 150, width: 42, height: 158, rx: 6, fill: '#1E252C', stroke: '#2F3A44' });
    for (let k = 0; k < 5; k++) {
      s += el('line', { x1: BX - 40, y1: 165 + k * 30, x2: BX - 10, y2: 165 + k * 30, stroke: '#2B343D', 'stroke-width': 3 });
      s += el('line', { x1: BX + BW + 10, y1: 165 + k * 30, x2: BX + BW + 40, y2: 165 + k * 30, stroke: '#2B343D', 'stroke-width': 3 });
    }
    // block surface
    s += el('rect', { x: BX, y: BY, width: BW, height: BH, rx: 16, fill: 'url(#metal)', stroke: '#56636F', 'stroke-width': 2 });
    for (let k = 0; k < 6; k++) s += el('rect', { x: 200 + k * 70, y: 116, width: 34, height: 8, rx: 4, fill: '#232C35' });
    for (let k = 0; k < 6; k++) s += el('rect', { x: 200 + k * 70, y: 334, width: 34, height: 8, rx: 4, fill: '#232C35' });
    [205, 305, 405, 505, 605].forEach((x) => {
      s += el('circle', { cx: x, cy: 168, r: 6, fill: '#1A222A', stroke: '#5F6C78' });
      s += el('circle', { cx: x, cy: 290, r: 6, fill: '#1A222A', stroke: '#5F6C78' });
    });
    bores.forEach((b) => {
      s += el('circle', { cx: b.x, cy: b.y, r: R, fill: '#141B22', stroke: '#6A7783', 'stroke-width': 3 });
      s += el('circle', { cx: b.x, cy: b.y, r: R - 9, fill: 'none', stroke: '#26303A', 'stroke-width': 2 });
    });
    return s;
  }

  function defectShape(d, p) {
    if (p <= 0) return '';
    let s = '';
    if (d.type === 'dent') s = el('path', { d: `M${d.x - 14},${d.y + 2}q8,-9 16,-6t13,4q-6,6 -15,6t-14,-4z`, fill: '#1A2028', stroke: '#0E1318', 'stroke-width': 1.2 });
    if (d.type === 'bubble') s = el('circle', { cx: d.x, cy: d.y, r: 6, fill: '#11171D', stroke: '#7C8994', 'stroke-width': 1.5 });
    if (d.type === 'chip') s = el('path', { d: `M${d.x - 8},${d.y - 12}l14,4l4,10l-6,11l-12,-3l-3,-12z`, fill: '#151B21', stroke: '#0E1318' });
    return g(s, { opacity: p.toFixed(3) });
  }

  SCENE.draw = function (t, T) {
    const P = (i, a = 0, b = 1) => T.P(t, i, a, b);
    let s = block();
    defects.forEach((d) => { s += defectShape(d, 1); });

    // 1. Cameras
    cams.forEach((c, k) => {
      const shot = P(0, 0.1 + k * 0.15, 0.3 + k * 0.15);
      const on = P(0, 0.1 + k * 0.15, 0.15 + k * 0.15) > 0 && t < T.start(1) + 0.4;
      s += camera(c.x, c.y, 1, { label: c.label, labelBelow: c.below, active: on, });
      s += rays(c.x, c.y, shot, C.teal);
    });
    s += text(66, 446, '(underside)', { size: 9.5, fill: C.faint, anchor: 'middle' });

    // 2. IQC card
    const iq = P(1, 0.05, 0.2) * (1 - P(1, 0.88, 1));
    if (iq > 0) {
      let c = text(262, 168, 'IMAGE QUALITY CHECK', { size: 10.5, weight: 700, fill: C.faint, ls: 1.6 });
      c += bar(262, 196, 270, 'Exposure', ease(P(1, 0.15, 0.45)) * 0.72);
      c += bar(262, 230, 270, 'Blur (sharpness)', ease(P(1, 0.25, 0.55)) * 0.8);
      c += bar(262, 264, 270, 'Clipping', ease(P(1, 0.35, 0.65)) * 0.9);
      c += check(512, 166, P(1, 0.65, 0.85), C.green, 0.8);
      c += g(text(262, 302, 'PASS · frame accepted', { size: 12, weight: 600, fill: C.green }), { opacity: P(1, 0.7, 0.85).toFixed(3) });
      s += card(244, 146, 312, 172, c, iq);
    }

    // 3. ROI mask
    const roi = ease(P(2, 0.1, 0.5));
    if (roi > 0) {
      const holes = bores.map((b) => `M${b.x - R},${b.y}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0z`).join('');
      s += el('path', {
        d: `M${BX + 16},${BY}h${BW - 32}a16,16 0 0 1 16,16v${BH - 32}a16,16 0 0 1 -16,16h${-(BW - 32)}a16,16 0 0 1 -16,-16v${-(BH - 32)}a16,16 0 0 1 16,-16z${holes}`,
        fill: C.teal, 'fill-opacity': (0.2 * roi).toFixed(3), 'fill-rule': 'evenodd', stroke: C.teal, 'stroke-width': 2, opacity: roi.toFixed(3),
      });
      const ex = roi * (1 - P(4, 0, 0.2));
      s += g(
        el('rect', { x: BX - 46, y: 150, width: 42, height: 158, rx: 6, fill: 'url(#hatch)' }) +
          el('rect', { x: BX + BW + 4, y: 150, width: 42, height: 158, rx: 6, fill: 'url(#hatch)' }) +
          bores.map((b) => el('circle', { cx: b.x, cy: b.y, r: R - 2, fill: 'url(#hatch)' })).join(''),
        { opacity: ex.toFixed(3) },
      );
      const lab = P(2, 0.45, 0.65) * (1 - P(3, 0.8, 1));
      s += g(badge(400, 84, 'SURFACE KEPT  ·  BORES + FIXTURES MASKED', C.teal, 1, { size: 11 }), { opacity: lab.toFixed(3) });
    }

    // 4. Normalise & tile
    const tile = P(3, 0.15, 0.7);
    if (tile > 0) {
      let gl = '';
      const cols = 8, rows = 4;
      for (let i = 1; i < cols; i++) { const pp = clamp(tile * cols - i + 1); if (pp > 0) gl += el('line', { x1: BX + (BW / cols) * i, y1: BY, x2: BX + (BW / cols) * i, y2: BY + BH * pp, stroke: C.copper, 'stroke-width': 1.2, opacity: 0.55 }); }
      for (let j = 1; j < rows; j++) { const pp = clamp(tile * rows - j + 1); if (pp > 0) gl += el('line', { x1: BX, y1: BY + (BH / rows) * j, x2: BX + BW * pp, y2: BY + (BH / rows) * j, stroke: C.copper, 'stroke-width': 1.2, opacity: 0.55 }); }
      const fade = 1 - P(5, 0.2, 0.5);
      s += g(gl, { opacity: fade.toFixed(3) });
      const hp = P(3, 0.05, 0.4) * (1 - P(3, 0.6, 1));
      s += el('rect', { x: BX, y: BY, width: BW, height: BH, rx: 16, fill: '#FFFFFF', opacity: (0.06 * hp).toFixed(3) });
    }

    // 5. Detect: full-image (teal) and patch (copper) boxes
    const d5 = (k, a) => P(4, a, a + 0.2);
    const merge = ease(P(5, 0.15, 0.5));
    const dropFP = P(5, 0.4, 0.7);
    // dent: two overlapping boxes, merged later
    const dent = defects[0], bub = defects[1], chp = defects[2];
    const pad = 8;
    const fullBox = (d, a, col, dx = 0, dy = 0) => {
      const p = d5(0, a);
      return box(d.x - d.w / 2 - pad + dx, d.y - d.h / 2 - pad + dy, d.w + 2 * pad, d.h + 2 * pad, p, col, null, { opacity: (1 - merge).toFixed(3) });
    };
    s += fullBox(dent, 0.1, C.teal);
    s += fullBox(dent, 0.3, C.copper, 6, 4);
    s += fullBox(bub, 0.2, C.teal);
    s += fullBox(chp, 0.4, C.copper);
    const fpP = d5(0, 0.5) * (1 - dropFP);
    if (fpP > 0) s += box(fp.x - fp.w / 2, fp.y - fp.h / 2, fp.w, fp.h, fpP, C.teal, null);
    if (dropFP > 0 && dropFP < 1) s += cross(fp.x, fp.y, Math.min(1, dropFP * 2), C.red, 0.9);
    if (P(5, 0.4) > 0 && P(6) < 0.2) s += g(text(fp.x + 22, fp.y + 44, 'off-surface', { size: 11, weight: 600, fill: C.red, anchor: 'middle' }), { opacity: (P(5, 0.45, 0.6) * (1 - P(5, 0.9, 1))).toFixed(3) });
    if (P(4, 0.2) > 0) {
      const lg = P(4, 0.2, 0.4) * (1 - P(5, 0.6, 0.8));
      s += g(
        el('rect', { x: 186, y: 380, width: 10, height: 10, rx: 2, fill: 'none', stroke: C.teal, 'stroke-width': 2 }) + text(202, 389, 'full-image detector', { size: 11.5, fill: C.muted }) +
          el('rect', { x: 330, y: 380, width: 10, height: 10, rx: 2, fill: 'none', stroke: C.copper, 'stroke-width': 2 }) + text(346, 389, 'patch detector', { size: 11.5, fill: C.muted }),
        { opacity: lg.toFixed(3) },
      );
    }
    // merged final boxes
    defects.forEach((d) => {
      const p = merge;
      if (p > 0) s += box(d.x - d.w / 2 - pad, d.y - d.h / 2 - pad, d.w + 2 * pad, d.h + 2 * pad, 1, C.red, d.type, { opacity: p.toFixed(3) });
    });

    // 7. Decision
    const dec = P(6, 0.1, 0.35);
    if (dec > 0) {
      s += badge(400, 84, 'TOP SURFACE · NG', C.red, dec, { size: 13, solid: true });
      const chips = [['Top', 'NG'], ['Bottom', 'OK'], ['Front', 'OK'], ['Left', 'OK'], ['Right', 'OK']];
      chips.forEach(([n, v], k) => {
        const cp = P(6, 0.35 + k * 0.08, 0.5 + k * 0.08) * (1 - P(7, 0, 0.15));
        const x = 168 + k * 96, ng = v === 'NG';
        if (cp > 0) s += g(el('rect', { x, y: 374, width: 84, height: 28, rx: 14, fill: ng ? 'rgba(238,130,112,0.15)' : 'rgba(143,214,168,0.1)', stroke: ng ? C.red : C.green }) + text(x + 42, 392, `${n} ${v}`, { size: 11.5, weight: 700, fill: ng ? C.red : C.green, anchor: 'middle' }), { opacity: cp.toFixed(3) });
      });
    }

    // 8. Size callouts
    const tagSide = { dent: 1, bubble: 1, chip: -1 };
    defects.forEach((d, k) => {
      const sp = P(7, 0.12 + k * 0.16, 0.4 + k * 0.16);
      if (sp <= 0) return;
      const x0 = d.x - d.w / 2 - pad, x1 = d.x + d.w / 2 + pad, y0 = d.y - d.h / 2 - pad, y1 = d.y + d.h / 2 + pad;
      const wP = ease(lin(sp, 0, 0.5)), hP = ease(lin(sp, 0.25, 0.75));
      let c = el('path', {
        d: `M${x0},${y1 + 6}h${(x1 - x0) * wP}` + (tagSide[d.type] > 0 ? `M${x1 + 6},${y1}v${-(y1 - y0) * hP}` : `M${x0 - 6},${y1}v${-(y1 - y0) * hP}`),
        stroke: C.amber, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round',
      });
      const tw = 82, side = tagSide[d.type];
      const tx = side > 0 ? x1 + 14 : x0 - 14 - tw, ty = d.y - 10;
      c += g(
        el('rect', { x: tx, y: ty, width: tw, height: 20, rx: 10, fill: 'rgba(11,18,24,0.88)', stroke: C.amber, 'stroke-width': 1.4 }) +
          text(tx + tw / 2, ty + 14, 'w × h · mm', { size: 11, weight: 700, fill: C.amber, anchor: 'middle' }),
        { opacity: lin(sp, 0.55, 1).toFixed(3) },
      );
      s += c;
    });
    return s;
  };

  SCENE.defs = `
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A5662"/><stop offset="0.55" stop-color="#36414C"/><stop offset="1" stop-color="#2B343E"/></linearGradient>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="rgba(11,18,24,0.55)"/><line x1="0" y1="0" x2="0" y2="8" stroke="#6B7884" stroke-width="2"/></pattern>`;
})();
