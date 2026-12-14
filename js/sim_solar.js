/* ==========================================================================
   Mode 1 — Helical Solar System (The Sun Moves at 230 km/s Through the Galaxy!)
   All 8 Planets + Earth's Moon + Halley's Comet with NASA Orbital Data
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  // Real astronomical data (a in AU, T in Earth yrs, v in km/s, vEsc in km/s, radius visual)
  const PLANETS = [
    { name: 'Mercury', a: 0.39, T: 0.241, v: 47.36, vEsc: 4.25, rVis: 0.08, col: '#cbd5e1', orrR: 1.05, ecc: 0.205, inc: 0.12 },
    { name: 'Venus',   a: 0.72, T: 0.615, v: 35.02, vEsc: 10.36, rVis: 0.12, col: '#fde68a', orrR: 1.50, ecc: 0.007, inc: 0.06 },
    { name: 'Earth',   a: 1.00, T: 1.000, v: 29.78, vEsc: 11.19, rVis: 0.13, col: '#58c4dd', orrR: 2.02, ecc: 0.017, inc: 0.00, hasMoon: true },
    { name: 'Mars',    a: 1.52, T: 1.881, v: 24.07, vEsc: 5.03, rVis: 0.10, col: '#fc6255', orrR: 2.55, ecc: 0.093, inc: 0.03 },
    { name: 'Jupiter', a: 5.20, T: 11.86, v: 13.07, vEsc: 59.5, rVis: 0.26, col: '#fb923c', orrR: 3.45, ecc: 0.049, inc: 0.02 },
    { name: 'Saturn',  a: 9.58, T: 29.45, v: 9.68,  vEsc: 35.5, rVis: 0.22, col: '#f5c542', orrR: 4.40, ecc: 0.056, inc: 0.04, rings: true },
    { name: 'Uranus',  a: 19.2, T: 84.02, v: 6.80,  vEsc: 21.3, rVis: 0.16, col: '#67e8f9', orrR: 5.25, ecc: 0.046, inc: 0.01 },
    { name: 'Neptune', a: 30.1, T: 164.8, v: 5.43,  vEsc: 23.5, rVis: 0.16, col: '#60a5fa', orrR: 6.00, ecc: 0.010, inc: 0.03 },
  ];

  Cosmos.solar = {
    id: 'solar',
    title: 'Helical Solar System — Sun Flying at 230 km/s',
    badge: 'Scale: 0.4 → 30 AU · Solar System',
    simTitle: '3D Helical Corkscrew Motion (Sun + 8 Planets + Moon + Halley’s Comet)',
    graphTitle: 'Kepler’s Law: Orbital Velocity v(r) = √(GM/r) vs. Distance (AU)',
    equation: 'v_Sun = 230 km/s (Galactic)   |   v_planet = √(GM_☉ / r)   |   T² = a³',
    controls: [
      { key: 'frame', label: 'Reference Frame', type: 'select', default: 'helical', options: [
        { value: 'helical', label: 'Galactic Helical Frame (Sun Hurtling @ 230 km/s!)' },
        { value: 'helio', label: 'Heliocentric Orrery Frame (Sun Centered)' },
      ]},
      { key: 'scale', label: 'Distance Scaling', type: 'select', default: 'orrery', options: [
        { value: 'orrery', label: 'Visual Orrery Spacing (All 8 Clear)' },
        { value: 'logau', label: 'True Logarithmic AU Scale (0.39 → 30.1 AU)' },
      ]},
      { key: 'focus', label: 'Inspect Body Telemetry', type: 'select', default: 'Earth', options: [
        { value: 'Sun', label: 'Sun (G2V Star · 99.86% System Mass)' },
        ...PLANETS.map((p) => ({ value: p.name, label: `${p.name} (${p.a} AU · ${p.v} km/s)` })),
      ]},
      { key: 'speed', label: 'Time Warp (Years / Sec)', min: 0.1, max: 4.0, step: 0.1, default: 0.8, unit: 'yr/s' },
    ],
    notes: {
      motion: 'Our Solar System does NOT sit stationary! The Sun rockets through the Milky Way at 230 km/s (828,000 km/h) inclined at 60.2° to the planetary ecliptic plane—dragging Earth and all planets forward in sweeping 3D helical corkscrews!',
      gravity: 'The Sun holds 99.86% of the Solar System’s mass. Its inverse-square gravitational field g = GM/r² drops 900× from Earth (1 AU) to Neptune (30 AU), slowing orbital speeds from 47.4 km/s (Mercury) down to 5.4 km/s (Neptune).',
    },
    init: () => ({
      tYr: 0,
      sunZ: 0,
      trails: PLANETS.map(() => []),
      sunTrail: [],
      cometTrail: [],
    }),
    step: (st, p, dt) => {
      const dYr = dt * p.speed;
      st.tYr += dYr;
      const isHelical = p.frame === 'helical';
      // In helical mode, Sun moves smoothly along +Z (camera follows Sun so helix scrolls cleanly behind!)
      const sunVelVis = isHelical ? 2.6 : 0;
      st.sunZ += dYr * sunVelVis;

      const getRad = (pl) => p.scale === 'logau' ? 1.1 + Math.log10(pl.a / 0.3 + 0.1) * 2.55 : pl.orrR;
      const tilt = isHelical ? (60.2 * Math.PI) / 180 : 0;
      const ct = Math.cos(tilt), stilt = Math.sin(tilt);

      st.sunTrail.push([0, 0, st.sunZ]);
      if (st.sunTrail.length > 160) st.sunTrail.shift();

      PLANETS.forEach((pl, i) => {
        const ang = (st.tYr / pl.T) * Math.PI * 2 + i * 1.1;
        const r = getRad(pl) * (1 - pl.ecc * Math.cos(ang));
        // Ecliptic plane (x, z_ecl) tilted by 60.2° relative to Sun's galactic velocity vector (+Z)!
        const ex = r * Math.cos(ang);
        const ey = r * Math.sin(ang) * Math.sin(pl.inc);
        const ez = r * Math.sin(ang);
        // Rotate ecliptic into galactic frame: orbit plane nearly perpendicular to +Z!
        const gx = ex;
        const gy = ey * ct + ez * stilt;
        const gz = st.sunZ + (-ey * stilt + ez * ct);
        st.trails[i].push([gx, gy, gz]);
        if (st.trails[i].length > 150) st.trails[i].shift();
      });

      // Halley's eccentric comet (ecc = 0.72 visual, period 7.6 scaled)
      const ca = (st.tYr / 6.5) * Math.PI * 2;
      const cr = 2.9 * (1 - 0.65 * 0.65) / (1 + 0.65 * Math.cos(ca));
      const cex = cr * Math.cos(ca), cez = cr * Math.sin(ca), cey = cr * 0.25 * Math.sin(ca);
      st.cometTrail.push([cex, cey * ct + cez * stilt, st.sunZ + (-cey * stilt + cez * ct)]);
      if (st.cometTrail.length > 130) st.cometTrail.shift();
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      const isHelical = p.frame === 'helical';
      Cosmos.clearSpace(ctx, w, h, st.sunZ * 0.2);

      const cam = { dist: 14.5, fov: 560 };
      const zOff = isHelical ? -st.sunZ + 1.8 : 0; // Keep Sun slightly ahead of center so trailing helices shine!
      const shiftPt = (pt) => [pt[0], pt[1], pt[2] + zOff];

      // In heliocentric mode, draw subtle ecliptic orbital guide rings
      if (!isHelical) {
        const getRad = (pl) => p.scale === 'logau' ? 1.1 + Math.log10(pl.a / 0.3 + 0.1) * 2.55 : pl.orrR;
        PLANETS.forEach((pl) => {
          const r = getRad(pl);
          ctx.save();
          ctx.strokeStyle = pl.name === p.focus ? 'rgba(88,196,221,0.55)' : 'rgba(148,163,184,0.16)';
          ctx.lineWidth = pl.name === p.focus ? 1.8 : 1.0;
          ctx.beginPath();
          for (let k = 0; k <= 60; k++) {
            const a = (k / 60) * Math.PI * 2;
            const pr = Cosmos.project3D(r * Math.cos(a), 0, r * Math.sin(a), w, h, cam);
            if (k === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
          }
          ctx.stroke();
          ctx.restore();
        });
      }

      // Draw luminous corkscrew trails!
      if (isHelical) {
        Cosmos.drawTrail3D(ctx, w, h, st.sunTrail.map(shiftPt), C.gold, 3.6, cam);
        // Sun's galactic velocity vector arrow
        Cosmos.drawVector3D(ctx, w, h, [0, 0, st.sunZ + zOff], [0, 0, st.sunZ + zOff + 2.4], C.gold, 'Sun 230 km/s → Apex', 2.6, cam);
      }
      PLANETS.forEach((pl, i) => {
        Cosmos.drawTrail3D(ctx, w, h, st.trails[i].map(shiftPt), pl.col, pl.name === p.focus ? 3.2 : 1.9, cam);
      });
      Cosmos.drawTrail3D(ctx, w, h, st.cometTrail.map(shiftPt), '#a5f3fc', 1.8, cam);

      // Depth-sort Sun + Planets + Moon + Comet
      const bodies = [];
      bodies.push({ p: [0, 0, st.sunZ + zOff], r: 0.42, col: '#f5c542', lbl: 'Sun', isStar: true, sel: p.focus === 'Sun' });
      PLANETS.forEach((pl, i) => {
        const cur = st.trails[i][st.trails[i].length - 1];
        if (!cur) return;
        const sp = shiftPt(cur);
        bodies.push({ p: sp, r: pl.rVis, col: pl.col, lbl: pl.name, rings: pl.rings, sel: p.focus === pl.name });
        if (pl.hasMoon) {
          const ma = st.tYr * 13.37 * Math.PI * 2;
          bodies.push({ p: [sp[0] + 0.30 * Math.cos(ma), sp[1] + 0.08 * Math.sin(ma), sp[2] + 0.30 * Math.sin(ma)], r: 0.045, col: '#e2e8f0', lbl: '', minR: 2.2 });
        }
      });
      const cCur = st.cometTrail[st.cometTrail.length - 1];
      if (cCur) bodies.push({ p: shiftPt(cCur), r: 0.06, col: '#a5f3fc', lbl: 'Halley', minR: 2.6 });

      bodies.map((b) => ({ b, depth: Cosmos.project3D(b.p[0], b.p[1], b.p[2], w, h, cam).depth }))
        .sort((a, b) => b.depth - a.depth)
        .forEach(({ b }) => Cosmos.drawPlanet3D(ctx, w, h, b.p, b.r, b.col, b.lbl, { isStar: b.isStar, rings: b.rings, selected: b.sel, minR: b.minR }, cam));

      Cosmos.draw3DHint(ctx, w, h, isHelical ? 'Sun Moving 230 km/s (60.2° Ecliptic Tilt)' : 'Heliocentric Frame');

      // Synchronized Kepler v(r) = 29.78 / sqrt(a) plot
      const curve = [];
      for (let a = 0.35; a <= 31; a += 0.45) curve.push([a, 29.78 / Math.sqrt(a)]);
      const selPl = PLANETS.find((x) => x.name === p.focus);
      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: 0, xMax: 32, yMin: 0, yMax: 52,
        xLabel: 'Semi-Major Axis a (AU)', yLabel: 'Orbital Velocity v (km/s) · Kepler v ∝ r⁻¹/²',
        series: [{ pts: curve, color: C.cyan, width: 2.4, label: 'v = √(GM/r)' }],
        markers: PLANETS.map((pl) => ({
          x: pl.a, y: pl.v, color: pl.name === p.focus ? C.gold : pl.col,
          r: pl.name === p.focus ? 6.5 : 4.0, label: (pl.name === p.focus || pl.name === 'Mercury' || pl.name === 'Neptune') ? pl.name : '',
        })),
      });

      const distKm = st.tYr * 7.25e9; // Sun travels ~7.25 billion km per Earth year!
      return {
        readout: `t = ${st.tYr.toFixed(1)} yr · Sun traveled ${(distKm / 1e9).toFixed(1)}B km`,
        metrics: selPl ? [
          { k: `${selPl.name} Orbit`, v: `${selPl.a} AU (${selPl.T} yr)` },
          { k: 'Orbital Speed', v: `${selPl.v} km/s` },
          { k: 'Escape Speed', v: `${selPl.vEsc} km/s` },
          { k: 'Helical Net Speed', v: `${Math.hypot(230, selPl.v * 0.86).toFixed(1)} km/s` },
        ] : [
          { k: 'Sun Galactic Speed', v: '230 km/s (828K km/h)' },
          { k: 'Ecliptic Tilt', v: '60.2° to Galactic Plane' },
          { k: 'Sun Escape Speed', v: '617.5 km/s' },
          { k: 'System Mass Share', v: '99.86% in Sun' },
        ],
      };
    },
  };
})();
