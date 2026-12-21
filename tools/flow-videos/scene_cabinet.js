// Monitor and cabinet assembly inspection (MSIS Robotics)
const SCENE = {
  eyebrow: 'MSIS Robotics · Monitor and cabinet assembly',
  title: 'Assembly inspection',
  introText: 'Detection and localisation of screw, connector and component deformation on flat monitors and cabinets.',
  outroText: 'Cabinets use a camera on a robot arm; flat monitors use fixed cameras over the conveyor. Both run the same pipeline.',
  steps: [
    { label: 'Teach poses', caption: 'For each new product, the robot is taught a sequence of camera poses.' },
    { label: 'Label components', caption: 'Component regions and parts such as screws and connectors are labelled on reference images.' },
    { label: 'Train detector', caption: 'The frozen dataset trains a YOLO detector in the background before the product is released.' },
    { label: 'Move & capture', caption: 'In production, the robot replays the taught poses and captures an image at each one.' },
    { label: 'Image quality', caption: 'Each image passes a quality check first; failures can be re-captured, skipped or stopped.' },
    { label: 'Alignment check', caption: "Alignment shots measure the product's offset so the inspection regions line up." },
    { label: 'Inspect components', caption: 'Inspection shots detect each registered component and flag missing or deformed parts.' },
    { label: 'Verdict', caption: 'The cycle ends with a PASS, FAIL or REVIEW verdict and a traceable record.' },
  ],
};
SCENE.T = timeline(SCENE);

(function () {
  const B = { x: 790, y: 380 }, L1 = 240, L2 = 160;
  const HOME = { x: 640, y: 300 };
  const POSES = [{ x: 548, y: 140 }, { x: 548, y: 230 }, { x: 548, y: 318 }];
  const REG = [
    { x: 280, y: 100, w: 140, h: 70 },
    { x: 300, y: 212, w: 100, h: 38 },
    { x: 285, y: 290, w: 130, h: 62 },
  ];
  const screws = [{ x: 292, y: 112 }, { x: 408, y: 112 }, { x: 292, y: 158 }, { x: 408, y: 158 }, { x: 300, y: 336 }, { x: 400, y: 336 }];
  const conn = REG[1];

  function cabinet(off = { x: 0, y: 0 }) {
    let s = '';
    s += el('rect', { x: 230, y: 46, width: 240, height: 364, rx: 10, fill: '#18232D', stroke: '#33465A', 'stroke-width': 2 });
    s += el('rect', { x: 252, y: 76, width: 196, height: 306, rx: 6, fill: '#131C25', stroke: '#26354A' });
    s += text(244, 66, 'CABINET', { size: 10, weight: 600, fill: C.faint, ls: 1.6 });
    // module
    s += el('rect', { x: REG[0].x, y: REG[0].y, width: REG[0].w, height: REG[0].h, rx: 5, fill: C.board, stroke: C.boardLine, 'stroke-width': 1.6 });
    s += el('rect', { x: 318, y: 116, width: 40, height: 36, rx: 3, fill: '#0F2526', stroke: '#2E6E6B' });
    s += el('rect', { x: 368, y: 124, width: 24, height: 20, rx: 2, fill: '#0F2526', stroke: '#2E6E6B' });
    // connector with cable
    s += el('path', { d: 'M325,250c0,30 -40,30 -40,60M375,250c0,30 40,30 40,60', fill: 'none', stroke: '#3B4B5B', 'stroke-width': 4 });
    s += el('rect', { x: conn.x, y: conn.y, width: conn.w, height: conn.h, rx: 4, fill: '#222E3A', stroke: '#4B5E70', 'stroke-width': 1.6 });
    for (let k = 0; k < 8; k++) s += el('rect', { x: 308 + k * 11, y: 222, width: 6, height: 16, rx: 1, fill: k === 5 ? '#6B5A3A' : '#8A97A3' });
    // bracket
    s += el('rect', { x: REG[2].x, y: REG[2].y, width: REG[2].w, height: REG[2].h, rx: 5, fill: '#263240', stroke: '#3E4F60', 'stroke-width': 1.6 });
    screws.forEach((p) => {
      s += el('circle', { cx: p.x, cy: p.y, r: 6.5, fill: '#B48A5A', stroke: '#6E5232', 'stroke-width': 1.5 });
      s += el('path', { d: `M${p.x - 3},${p.y}H${p.x + 3}M${p.x},${p.y - 3}V${p.y + 3}`, stroke: '#5E4122', 'stroke-width': 1.5 });
    });
    return g(s, { transform: `translate(${off.x},${off.y})` });
  }

  function armPos(t, T) {
    const P = (i, a, b) => T.P(t, i, a, b);
    let E = HOME;
    // teach
    E = mixP(E, POSES[0], ease(P(0, 0.05, 0.25)));
    E = mixP(E, POSES[1], ease(P(0, 0.35, 0.55)));
    E = mixP(E, POSES[2], ease(P(0, 0.65, 0.85)));
    E = mixP(E, HOME, ease(P(1, 0, 0.3)));
    // production replay
    E = mixP(E, POSES[0], ease(P(3, 0, 0.18)));
    E = mixP(E, POSES[1], ease(P(3, 0.33, 0.5)));
    E = mixP(E, POSES[2], ease(P(3, 0.66, 0.83)));
    E = mixP(E, HOME, ease(P(7, 0, 0.3)));
    return E;
  }

  function cone(cam, r, p) {
    if (p <= 0) return '';
    const pts = `${cam.x},${cam.y} ${r.x + r.w + 6},${r.y - 6} ${r.x + r.w + 6},${r.y + r.h + 6}`;
    return el('polygon', { points: pts, fill: C.teal, opacity: (0.12 * p).toFixed(3) }) +
      el('rect', { x: r.x - 6, y: r.y - 6, width: r.w + 12, height: r.h + 12, rx: 4, fill: 'none', stroke: C.teal, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', opacity: (0.8 * p).toFixed(3) });
  }

  SCENE.draw = function (t, T) {
    const P = (i, a = 0, b = 1) => T.P(t, i, a, b);
    let s = '';

    // Alignment ghost
    const al = P(5, 0.05, 0.75);
    const ghostOn = P(5, 0, 0.1) * (1 - P(5, 0.85, 1));
    if (ghostOn > 0) {
      const k = 1 - ease(al);
      s += g(el('rect', { x: 230 + 18 * k, y: 46 - 14 * k, width: 240, height: 364, rx: 10, fill: 'none', stroke: C.copper, 'stroke-width': 2, 'stroke-dasharray': '6 5' }), { opacity: ghostOn.toFixed(3) });
    }
    s += cabinet();

    // Teach markers
    POSES.forEach((p, k) => {
      const mp = P(0, 0.25 + k * 0.3, 0.32 + k * 0.3) * (1 - P(3, 0, 0.1));
      if (mp > 0) {
        s += g(el('path', { d: `M${p.x},${p.y - 11}l11,11l-11,11l-11,-11z`, fill: C.copper }) + text(p.x + 18, p.y + 4, `P${k + 1}`, { size: 12, weight: 700, fill: C.copper }), { opacity: mp.toFixed(3) });
        if (k > 0) s += el('line', { x1: POSES[k - 1].x, y1: POSES[k - 1].y, x2: p.x, y2: p.y, stroke: C.copper, 'stroke-width': 1.5, 'stroke-dasharray': '4 5', opacity: (0.7 * mp).toFixed(3) });
      }
    });

    // Label components
    const lab = (a) => P(1, a, a + 0.25) * (1 - P(2, 0.85, 1));
    s += box(REG[0].x - 8, REG[0].y - 8, REG[0].w + 16, REG[0].h + 16, lab(0.15), C.teal, 'component ROI');
    screws.slice(0, 4).forEach((p, k) => { s += box(p.x - 10, p.y - 10, 20, 20, lab(0.3 + k * 0.05), C.copper, null); });
    s += box(conn.x - 6, conn.y - 6, conn.w + 12, conn.h + 12, lab(0.5), C.teal, 'connector', { below: true });
    screws.slice(4).forEach((p, k) => { s += box(p.x - 10, p.y - 10, 20, 20, lab(0.6 + k * 0.05), C.copper, k === 0 ? 'screw' : null, { below: true }); });

    // Train card
    const tr = P(2, 0.05, 0.15) * (1 - P(2, 0.92, 1));
    if (tr > 0) {
      let c = text(34, 104, 'BACKGROUND TRAINING', { size: 10, weight: 700, fill: C.faint, ls: 1.5 });
      c += text(34, 128, 'YOLO detector', { size: 15, weight: 600, fill: C.text });
      c += bar(34, 152, 160, 'frozen dataset → weights', ease(P(2, 0.15, 0.7)), C.teal);
      c += g(el('rect', { x: 34, y: 186, width: 160, height: 26, rx: 13, fill: 'rgba(143,214,168,0.12)', stroke: C.green }) + text(114, 203, 'Available for production', { size: 11, weight: 700, fill: C.green, anchor: 'middle' }), { opacity: P(2, 0.72, 0.85).toFixed(3) });
      s += card(18, 84, 194, 144, c, tr);
    }

    // Capture: cones + flashes
    POSES.forEach((p, k) => {
      const at = 0.18 + k * 0.33;
      const cp = P(3, at, at + 0.06) * (1 - P(3, at + 0.15, at + 0.22));
      s += cone(p, REG[k], cp);
      s += rays(p.x, p.y, P(3, at, at + 0.12), '#FFFFFF');
    });

    // IQV card
    const iq = P(4, 0.05, 0.15) * (1 - P(4, 0.92, 1));
    if (iq > 0) {
      let c = text(34, 104, 'IMAGE QUALITY (IQV)', { size: 10, weight: 700, fill: C.faint, ls: 1.5 });
      c += bar(34, 128, 160, 'Exposure', ease(P(4, 0.15, 0.45)) * 0.74);
      c += bar(34, 160, 160, 'Focus', ease(P(4, 0.25, 0.55)) * 0.82);
      c += bar(34, 192, 160, 'Brightness', ease(P(4, 0.35, 0.65)) * 0.68);
      c += g(text(34, 230, 'PASS', { size: 13, weight: 700, fill: C.green }) + text(76, 230, 'fail → re-inspect · skip · exit', { size: 10, fill: C.muted }), { opacity: P(4, 0.65, 0.8).toFixed(3) });
      s += card(18, 84, 194, 164, c, iq);
    }
    s += cone(POSES[2], REG[2], P(4, 0.05, 0.15) * (1 - P(4, 0.85, 1)));

    // Alignment arrows + badge
    if (ghostOn > 0) {
      const k = 1 - ease(al);
      if (k > 0.05) s += el('path', { d: `M${470 + 18 * k + 8},${46 - 14 * k}L478,52`, stroke: C.copper, 'stroke-width': 2, 'marker-end': 'url(#arr)', opacity: ghostOn.toFixed(3) });
      s += badge(350, 30, al >= 1 ? 'ALIGNED · OFFSET CORRECTED' : 'MEASURING OFFSET  Δx, Δy', al >= 1 ? C.green : C.copper, ghostOn, { size: 11 });
    }

    // Inspect components
    screws.forEach((p, k) => { s += check(p.x + 14, p.y - 12, P(6, 0.1 + k * 0.07, 0.25 + k * 0.07), C.green, 0.65); });
    const dp = P(6, 0.55, 0.8);
    if (dp > 0) {
      s += box(conn.x - 8, conn.y - 8, conn.w + 16, conn.h + 16, dp * (1 - P(7, 0.85, 1)), C.red, 'deformed pin');
      s += cross(conn.x + conn.w + 22, conn.y + conn.h / 2, P(6, 0.7, 0.9) * (1 - P(7, 0.85, 1)), C.red, 0.8);
    }

    // Verdict card
    const vd = P(7, 0.05, 0.2);
    if (vd > 0) {
      let c = text(34, 104, 'COMPONENT RAIL', { size: 10, weight: 700, fill: C.faint, ls: 1.5 });
      c += text(34, 132, 'screw × 6', { size: 13, weight: 600, fill: C.text }) + check(186, 127, P(7, 0.15, 0.3), C.green, 0.6);
      c += text(34, 160, 'connector × 1', { size: 13, weight: 600, fill: C.text }) + cross(186, 155, P(7, 0.25, 0.4), C.red, 0.6);
      const chips = [['PASS', C.green], ['FAIL', C.red], ['REVIEW', C.amber]];
      chips.forEach(([n, col], k) => {
        const act = n === 'FAIL', x = 34 + k * 56;
        const cp = P(7, 0.4 + k * 0.05, 0.55 + k * 0.05);
        c += g(el('rect', { x, y: 180, width: 50, height: 24, rx: 12, fill: act ? col : 'transparent', stroke: act ? col : '#2F3E4C' }) + text(x + 25, 196, n, { size: 10, weight: 700, fill: act ? '#0B1218' : C.faint, anchor: 'middle' }), { opacity: cp.toFixed(3) });
      });
      c += g(text(34, 230, '✓ cycle record saved', { size: 11, weight: 600, fill: C.muted }), { opacity: P(7, 0.65, 0.8).toFixed(3) });
      s += card(18, 84, 194, 164, c, vd);
    }

    s += arm(B, armPos(t, T), L1, L2, 1, { w1: 24, w2: 16 });
    return s;
  };

  SCENE.defs = `<marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0L8,4L0,8z" fill="#D6A46C"/></marker>`;
})();
