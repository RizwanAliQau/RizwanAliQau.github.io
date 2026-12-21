// Robotic screw fastening for label and mobile printers (MSIS Robotics)
const SCENE = {
  eyebrow: 'MSIS Robotics · Label and mobile printers',
  title: 'Robotic screw fastening',
  introText: 'A vision pipeline that locates screw-hole centres so a robot arm can fasten screws automatically.',
  outroText: 'Request, capture, detect, refine, convert, fasten and verify: one closed loop between the vision system and the robot.',
  steps: [
    { label: 'Request', caption: 'The robot controller asks the vision system for a new measurement over MQTT.' },
    { label: 'Capture RGB-D', caption: 'A camera on the arm captures colour and depth images of the printer from a wide view.' },
    { label: 'Locate board', caption: 'A YOLO oriented-box detector finds the circuit board, and its edges are refined.' },
    { label: 'Detect holes', caption: 'From a close-up view, a second detector finds every screw hole on the board.' },
    { label: 'Refine centres', caption: 'Each hole centre is refined with a circle fit, and holes are sorted into fastening order.' },
    { label: 'Robot coordinates', caption: 'Depth and hand-eye calibration turn each hole centre from pixels into robot coordinates.' },
    { label: 'Fasten screws', caption: 'The robot drives a screw into each hole, following the sorted order.' },
    { label: 'Verify', caption: 'A final image confirms that every hole holds a screw, and the result goes back to the robot.' },
  ],
};
SCENE.T = timeline(SCENE);

(function () {
  const BC = { x: 270, y: 238 }, ANG = -7, BW = 262, BH = 160;
  const holes = [{ x: -106, y: -56 }, { x: 106, y: -56 }, { x: 106, y: 56 }, { x: -106, y: 56 }].map((p) => rot({ x: BC.x + p.x, y: BC.y + p.y }, BC, ANG));
  const B = { x: 520, y: 490 }, L1 = 260, L2 = 260;
  const E0 = { x: 560, y: 262 }, Ew = { x: 520, y: 110 }, Ec = { x: 470, y: 150 };
  const ROBOT = { x: 150, y: 32 }, VISION = { x: 400, y: 32 };
  const MAG = { x: 690, y: 150, r: 62 };

  function armPos(t, T) {
    const P = (i, a, b) => T.P(t, i, a, b);
    let E = E0;
    E = mixP(E, Ew, ease(P(1, 0, 0.35)));
    E = mixP(E, Ec, ease(P(3, 0, 0.35)));
    // fasten: visit holes 1..4
    if (t >= T.start(6)) {
      let cur = Ec;
      for (let k = 0; k < 4; k++) {
        const a = k * 0.24, mv = ease(P(6, a, a + 0.13));
        cur = mixP(cur, holes[k], mv);
      }
      E = cur;
      E = mixP(E, Ec, ease(P(7, 0, 0.3)));
    }
    return E;
  }

  function board(o = {}) {
    let s = '';
    s += el('rect', { x: 64, y: 64, width: 412, height: 336, rx: 20, fill: '#18232D', stroke: '#2E3D4B', 'stroke-width': 2 });
    s += text(84, 90, 'PRINTER CHASSIS', { size: 10, weight: 600, fill: C.faint, ls: 1.6 });
    let b = el('rect', { x: BC.x - BW / 2, y: BC.y - BH / 2, width: BW, height: BH, rx: 8, fill: C.board, stroke: C.boardLine, 'stroke-width': 2 });
    b += el('path', { d: `M${BC.x - 90},${BC.y - 30}h60v40h50M${BC.x - 40},${BC.y + 50}v-25h90M${BC.x + 20},${BC.y - 55}v30h55`, fill: 'none', stroke: '#2B6763', 'stroke-width': 2 });
    b += el('rect', { x: BC.x - 70, y: BC.y - 26, width: 64, height: 44, rx: 4, fill: '#0F2526', stroke: '#2E6E6B' });
    b += el('rect', { x: BC.x + 26, y: BC.y - 8, width: 46, height: 46, rx: 4, fill: '#0F2526', stroke: '#2E6E6B' });
    b += el('rect', { x: BC.x - 20, y: BC.y + 36, width: 34, height: 14, rx: 2, fill: '#0F2526', stroke: '#2E6E6B' });
    s += g(b, { transform: `rotate(${ANG} ${BC.x} ${BC.y})` });
    holes.forEach((h) => {
      s += el('circle', { cx: h.x, cy: h.y, r: 10, fill: '#0B1218', stroke: '#6E8794', 'stroke-width': 2 });
      s += el('circle', { cx: h.x, cy: h.y, r: 4, fill: 'none', stroke: '#3F515F', 'stroke-width': 1.5 });
    });
    return s;
  }

  function screwHead(h, p) {
    if (p <= 0) return '';
    const sc = 0.6 + 0.4 * easeOut(p);
    return g(
      el('circle', { cx: 0, cy: 0, r: 11, fill: C.copper, stroke: '#8A6337', 'stroke-width': 2 }) +
        el('path', { d: 'M-5,0H5M0,-5V5', stroke: '#5E4122', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
      { transform: `translate(${h.x},${h.y}) scale(${sc.toFixed(3)}) rotate(${(p * 200).toFixed(0)})`, opacity: clamp(p * 2).toFixed(3) },
    );
  }

  SCENE.draw = function (t, T) {
    const P = (i, a = 0, b = 1) => T.P(t, i, a, b);
    let s = board();

    // Robot <-> vision link
    const linkOn = 1;
    s += g(
      chip(ROBOT.x - 70, ROBOT.y - 15, 120, 'Robot controller', { color: '#B4C2CB' }) +
        chip(VISION.x - 50, VISION.y - 15, 110, 'Vision system', { color: '#B4C2CB' }) +
        el('line', { x1: ROBOT.x + 50, y1: ROBOT.y, x2: VISION.x - 50, y2: VISION.y, stroke: '#2F3E4C', 'stroke-width': 2, 'stroke-dasharray': '4 5' }) +
        text((ROBOT.x + VISION.x) / 2, ROBOT.y - 9, 'MQTT', { size: 9.5, weight: 600, fill: C.faint, anchor: 'middle', ls: 1.2 }),
      { opacity: linkOn },
    );
    s += packet({ x: ROBOT.x + 50, y: ROBOT.y }, { x: VISION.x - 50, y: VISION.y }, P(0, 0.15, 0.75));
    s += packet({ x: VISION.x - 50, y: VISION.y }, { x: ROBOT.x + 50, y: ROBOT.y }, P(5, 0.6, 0.95), C.teal);
    s += packet({ x: VISION.x - 50, y: VISION.y }, { x: ROBOT.x + 50, y: ROBOT.y }, P(7, 0.6, 0.95), C.green);

    // Capture: wide viewfinder + depth sweep
    const wideOn = P(1, 0.35, 0.5) * (1 - P(3, 0, 0.3));
    s += brackets(56, 56, 428, 352, wideOn);
    const sweep = P(1, 0.5, 0.95);
    if (sweep > 0 && sweep < 1) {
      const x = 64 + 412 * sweep;
      s += el('rect', { x: x - 60, y: 64, width: 60, height: 336, fill: 'url(#depthGrad)', opacity: 0.55 });
      s += el('line', { x1: x, y1: 64, x2: x, y2: 400, stroke: C.teal, 'stroke-width': 2, opacity: 0.8 });
    }
    s += flash(P(1, 0.38, 0.62));
    if (P(1, 0.5) > 0 && P(2) < 1) s += text(474, 422, 'RGB + depth', { size: 11, weight: 600, fill: C.teal, anchor: 'end', opacity: (P(1, 0.5, 0.7) * (1 - P(2, 0.8, 1))).toFixed(3) });

    // Locate board: OBB
    const obbP = ease(P(2, 0.1, 0.6));
    if (obbP > 0) {
      const pts = obbPts(BC, BW + 16, BH + 16, ANG);
      s += drawPoly(pts, obbP, { stroke: C.copper, sw: 2.5 });
      if (P(2, 0.55) > 0) {
        const lp = P(2, 0.55, 0.8);
        s += g(el('rect', { x: pts[0].x, y: pts[0].y - 22, width: 92, height: 17, rx: 3, fill: C.copper }) + text(pts[0].x + 6, pts[0].y - 9.5, 'BOARD · OBB', { size: 10.5, weight: 700, fill: '#0B1218' }), { opacity: lp.toFixed(3) });
      }
    }

    // Close view brackets
    const closeOn = P(3, 0.25, 0.45) * (1 - P(4, 0.9, 1));
    s += brackets(BC.x - BW / 2 - 24, BC.y - BH / 2 - 34, BW + 48, BH + 68, closeOn, C.teal);
    s += flash(P(3, 0.3, 0.5));

    // Detect holes
    holes.forEach((h, k) => {
      const hp = P(3, 0.45 + k * 0.1, 0.65 + k * 0.1);
      const fade = 1 - P(6, k * 0.24 + 0.1, k * 0.24 + 0.2);
      if (hp > 0 && fade > 0) s += box(h.x - 16, h.y - 16, 32, 32, hp, C.red, k === 0 ? 'hole' : null, { opacity: fade.toFixed(3) });
    });

    // Refine: magnifier on hole 2 + order numbers
    const mp = P(4, 0.05, 0.25) * (1 - P(4, 0.88, 1));
    if (mp > 0) {
      const h = holes[1];
      let m = el('line', { x1: h.x + 12, y1: h.y + 12, x2: MAG.x - MAG.r * 0.72, y2: MAG.y + MAG.r * 0.4, stroke: C.teal, 'stroke-width': 1.5, 'stroke-dasharray': '3 4' });
      m += el('circle', { cx: MAG.x, cy: MAG.y, r: MAG.r, fill: '#0E161D', stroke: C.teal, 'stroke-width': 2 });
      m += el('circle', { cx: MAG.x, cy: MAG.y, r: 34, fill: '#0B1218', stroke: '#6E8794', 'stroke-width': 4 });
      m += el('circle', { cx: MAG.x, cy: MAG.y, r: 14, fill: 'none', stroke: '#3F515F', 'stroke-width': 3 });
      const cp = ease(P(4, 0.3, 0.65));
      const c0 = { x: MAG.x + 13, y: MAG.y - 10 };
      const cc = mixP(c0, MAG, cp);
      const fit = P(4, 0.35, 0.7);
      const L = 2 * Math.PI * 34;
      m += el('circle', { cx: MAG.x, cy: MAG.y, r: 34, fill: 'none', stroke: C.green, 'stroke-width': 2.5, 'stroke-dasharray': L, 'stroke-dashoffset': (L * (1 - fit)).toFixed(1) });
      m += el('path', { d: `M${cc.x - 12},${cc.y}H${cc.x + 12}M${cc.x},${cc.y - 12}V${cc.y + 12}`, stroke: cp >= 1 ? C.green : C.red, 'stroke-width': 2, 'stroke-linecap': 'round' });
      m += text(MAG.x, MAG.y + MAG.r + 18, 'circle fit', { size: 11, weight: 600, fill: C.teal, anchor: 'middle' });
      s += g(m, { opacity: mp.toFixed(3) });
    }
    holes.forEach((h, k) => {
      const np = P(4, 0.6 + k * 0.08, 0.72 + k * 0.08) * (1 - P(7, 0.8, 1));
      if (np > 0) {
        const off = { x: h.x + (k === 0 || k === 3 ? -26 : 26), y: h.y + (k < 2 ? -22 : 22) };
        s += g(el('circle', { cx: off.x, cy: off.y, r: 10, fill: C.copper }) + text(off.x, off.y + 4, String(k + 1), { size: 11, weight: 700, fill: '#0B1218', anchor: 'middle' }), { opacity: np.toFixed(3) });
      }
    });

    // Robot coordinates card
    const cardP = P(5, 0.05, 0.2) * (1 - P(5, 0.9, 1));
    if (cardP > 0) {
      const r1 = P(5, 0.15, 0.35), r2 = P(5, 0.35, 0.55), r3 = P(5, 0.55, 0.75);
      let c = text(564, 94, 'PIXELS → ROBOT', { size: 10, weight: 700, fill: C.faint, ls: 1.6 });
      c += g(text(564, 120, '(u, v) + depth d', { size: 14, weight: 600, fill: '#C9D4DA' }), { opacity: r1.toFixed(3) });
      c += g(text(564, 144, '× hand-eye  [ R | t ]', { size: 14, weight: 600, fill: C.teal }), { opacity: r2.toFixed(3) });
      c += g(text(564, 168, '= (X, Y, Z) in robot base', { size: 14, weight: 600, fill: C.copper }), { opacity: r3.toFixed(3) });
      s += card(548, 74, 238, 112, c, cardP);
    }
    holes.forEach((h, k) => {
      const tp = P(5, 0.6 + k * 0.06, 0.75 + k * 0.06) * (1 - P(6, k * 0.24, k * 0.24 + 0.1));
      if (tp > 0) s += el('circle', { cx: h.x, cy: h.y, r: 16, fill: 'none', stroke: C.copper, 'stroke-width': 2, opacity: tp.toFixed(3) });
    });

    // Fasten
    holes.forEach((h, k) => { s += screwHead(h, P(6, k * 0.24 + 0.13, k * 0.24 + 0.24)); });

    // Verify
    s += flash(P(7, 0.3, 0.5));
    holes.forEach((h, k) => { s += check(h.x + 16, h.y - 16, P(7, 0.45 + k * 0.08, 0.6 + k * 0.08), C.green, 0.8); });
    s += badge(270, 430, 'PASS · 4 / 4 SCREWS', C.green, P(7, 0.7, 0.85), { size: 12 });

    // Arm on top
    s += arm(B, armPos(t, T), L1, L2, 1);
    return s;
  };

  SCENE.defs = `<linearGradient id="depthGrad" x1="0" x2="1"><stop offset="0" stop-color="#7EC8C4" stop-opacity="0"/><stop offset="1" stop-color="#7EC8C4" stop-opacity="0.35"/></linearGradient>`;
})();
