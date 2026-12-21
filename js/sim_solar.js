/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Mode 1 — Helical Solar System (Sun @ 230 km/s + Live J2000 UTC Ephemeris +
   Ride-Along Planet Reference Frames)
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  // Real J2000.0 NASA orbital elements (L0 = mean longitude at J2000 deg, a in AU, T in tropical yrs)
  const PLANETS = [
    { name: 'Mercury', a: 0.387, T: 0.2408, L0: 252.25, v: 47.36, vEsc: 4.25, rVis: 0.08, col: '#cbd5e1', orrR: 1.05, ecc: 0.205, inc: 0.12 },
    { name: 'Venus',   a: 0.723, T: 0.6152, L0: 181.98, v: 35.02, vEsc: 10.36, rVis: 0.12, col: '#fde68a', orrR: 1.50, ecc: 0.007, inc: 0.06 },
    { name: 'Earth',   a: 1.000, T: 1.0000, L0: 100.46, v: 29.78, vEsc: 11.19, rVis: 0.13, col: '#58c4dd', orrR: 2.02, ecc: 0.017, inc: 0.00, hasMoon: true },
    { name: 'Mars',    a: 1.524, T: 1.8808, L0: 355.45, v: 24.07, vEsc: 5.03, rVis: 0.10, col: '#fc6255', orrR: 2.55, ecc: 0.093, inc: 0.03 },
    { name: 'Jupiter', a: 5.203, T: 11.862, L0: 34.40,  v: 13.07, vEsc: 59.5, rVis: 0.26, col: '#fb923c', orrR: 3.45, ecc: 0.049, inc: 0.02 },
    { name: 'Saturn',  a: 9.537, T: 29.457, L0: 49.94,  v: 9.68,  vEsc: 35.5, rVis: 0.22, col: '#f5c542', orrR: 4.40, ecc: 0.056, inc: 0.04, rings: true },
    { name: 'Uranus',  a: 19.19, T: 84.011, L0: 313.23, v: 6.80,  vEsc: 21.3, rVis: 0.16, col: '#67e8f9', orrR: 5.25, ecc: 0.046, inc: 0.01 },
    { name: 'Neptune', a: 30.07, T: 164.79, L0: 304.88, v: 5.43,  vEsc: 23.5, rVis: 0.16, col: '#60a5fa', orrR: 6.00, ecc: 0.010, inc: 0.03 },
  ];

  // Convert JS Date to Julian Years since J2000.0 (2000-01-01 12:00 UTC)
  function nowYearsSinceJ2000() {
    const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
    return (Date.now() - j2000Ms) / (365.25 * 86400 * 1000);
  }
  function formatJ2000Date(yrs) {
    const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
    const d = new Date(j2000Ms + yrs * 365.25 * 86400 * 1000);
    return d.toISOString().slice(0, 10) + ' UTC';
  }

  Cosmos.solar = {
    id: 'solar',
    title: 'Helical Solar System & Live J2000 UTC Ephemeris',
    badge: 'Scale: 0.4 → 30 AU · Live Ephemeris',
    simTitle: '3D Helical Motion (Sun @ 230 km/s) · Ride-Along Planet Camera & Live Sky',
    graphTitle: 'Kepler’s Law: Orbital Velocity v(r) = √(GM/r) vs. Distance (AU)',
    equation: 'v_Sun = 230 km/s (Galactic)   |   L(t) = L₀ + (360°/T)(t − J2000)',
    controls: [
      { key: 'frame', label: 'Motion Frame', type: 'select', default: 'helical', options: [
        { value: 'helical', label: 'Galactic Helical (Sun Flying @ 230 km/s!)' },
        { value: 'helio', label: 'Heliocentric Orrery (Live J2000 Sky Positions)' },
      ]},
      { key: 'cameraLock', label: 'Ride-Along Camera Lock', type: 'select', default: 'Sun', options: [
        { value: 'Sun', label: 'Follow Sun (Default Overview)' },
        { value: 'Earth', label: 'Ride on Earth (Watch Helical Wake!)' },
        { value: 'Mars', label: 'Ride on Mars' },
        { value: 'Jupiter', label: 'Ride on Jupiter' },
        { value: 'Saturn', label: 'Ride on Saturn’s Rings' },
      ]},
      { key: 'scale', label: 'Distance Scale', type: 'select', default: 'orrery', options: [
        { value: 'orrery', label: 'Visual Orrery Spacing' },
        { value: 'logau', label: 'True Logarithmic AU (0.39 → 30.1 AU)' },
      ]},
      { key: 'speed', label: 'Time Warp (Years / Sec)', min: 0.0, max: 4.0, step: 0.05, default: 0.65, unit: 'yr/s' },
    ],
    notes: {
      motion: 'Every planet’s initial position is computed from NASA J2000.0 Keplerian mean longitudes for TODAY’s real UTC date! Switch Motion Frame between Helical (Sun flying at 230 km/s tilted 60.2° to the ecliptic) and Heliocentric, or lock your camera to Ride on Earth or Saturn!',
      gravity: 'The Sun holds 99.86% of the Solar System’s mass. Its inverse-square gravitational field g = GM/r² drops 900× from Earth (1 AU) to Neptune (30 AU), slowing orbital velocities from 47.4 km/s (Mercury) to 5.4 km/s (Neptune).',
    },
    init: () => ({
      jYr: nowYearsSinceJ2000(),
      elapsedYr: 0,
      sunZ: 0,
      trails: PLANETS.map(() => []),
      sunTrail: [],
      cometTrail: [],
    }),
    jumpToday: (st) => {
      st.jYr = nowYearsSinceJ2000();
      st.elapsedYr = 0;
      st.sunZ = 0;
      st.trails = PLANETS.map(() => []);
      st.sunTrail = [];
      st.cometTrail = [];
    },
    step: (st, p, dt) => {
      const dYr = dt * p.speed;
      st.jYr += dYr;
      st.elapsedYr += dYr;
      const isHelical = p.frame === 'helical';
      st.sunZ += dYr * (isHelical ? 2.6 : 0);

      const getRad = (pl) => p.scale === 'logau' ? 1.1 + Math.log10(pl.a / 0.3 + 0.1) * 2.55 : pl.orrR;
      const tilt = isHelical ? (60.2 * Math.PI) / 180 : 0;
      const ct = Math.cos(tilt), stilt = Math.sin(tilt);

      st.sunTrail.push([0, 0, st.sunZ]);
      if (st.sunTrail.length > 160) st.sunTrail.shift();

      PLANETS.forEach((pl, i) => {
        // Real J2000 heliocentric ecliptic longitude!
        const deg = pl.L0 + (360 / pl.T) * st.jYr;
        const ang = (deg * Math.PI) / 180;
        const r = getRad(pl) * (1 - pl.ecc * Math.cos(ang));
        const ex = r * Math.cos(ang);
        const ey = r * Math.sin(ang) * Math.sin(pl.inc);
        const ez = r * Math.sin(ang);
        st.trails[i].push([ex, ey * ct + ez * stilt, st.sunZ + (-ey * stilt + ez * ct)]);
        if (st.trails[i].length > 150) st.trails[i].shift();
      });

      const ca = (st.jYr / 75.3) * Math.PI * 2 * 10;
      const cr = 2.9 * (1 - 0.65 * 0.65) / (1 + 0.65 * Math.cos(ca));
      const cex = cr * Math.cos(ca), cez = cr * Math.sin(ca), cey = cr * 0.25 * Math.sin(ca);
      st.cometTrail.push([cex, cey * ct + cez * stilt, st.sunZ + (-cey * stilt + cez * ct)]);
      if (st.cometTrail.length > 130) st.cometTrail.shift();
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      const isHelical = p.frame === 'helical';
      Cosmos.clearSpace(ctx, w, h, st.sunZ * 0.18);

      // Compute Ride-Along Camera Center Offset!
      let lockPos = [0, 0, st.sunZ - (isHelical ? 1.8 : 0)];
      const lockIdx = PLANETS.findIndex((pl) => pl.name === p.cameraLock);
      if (lockIdx >= 0 && st.trails[lockIdx].length) {
        lockPos = st.trails[lockIdx][st.trails[lockIdx].length - 1];
      }
      const cam = { dist: lockIdx >= 0 ? 8.2 : 14.5, fov: 560 };
      const shiftPt = (pt) => [pt[0] - lockPos[0], pt[1] - lockPos[1], pt[2] - lockPos[2]];

      if (!isHelical) {
        const getRad = (pl) => p.scale === 'logau' ? 1.1 + Math.log10(pl.a / 0.3 + 0.1) * 2.55 : pl.orrR;
        PLANETS.forEach((pl) => {
          const r = getRad(pl);
          ctx.save();
          ctx.strokeStyle = pl.name === p.cameraLock ? 'rgba(88,196,221,0.58)' : 'rgba(148,163,184,0.16)';
          ctx.lineWidth = pl.name === p.cameraLock ? 1.8 : 1.0;
          ctx.beginPath();
          for (let k = 0; k <= 60; k++) {
            const a = (k / 60) * Math.PI * 2;
            const s = shiftPt([r * Math.cos(a), 0, r * Math.sin(a)]);
            const pr = Cosmos.project3D(s[0], s[1], s[2], w, h, cam);
            if (k === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
          }
          ctx.stroke();
          ctx.restore();
        });
      }

      if (isHelical) {
        Cosmos.drawTrail3D(ctx, w, h, st.sunTrail.map(shiftPt), C.gold, 3.6, cam);
        const s0 = shiftPt([0, 0, st.sunZ]), s1 = shiftPt([0, 0, st.sunZ + 2.5]);
        Cosmos.drawVector3D(ctx, w, h, s0, s1, C.gold, 'Sun 230 km/s →', 2.4, cam);
      }
      PLANETS.forEach((pl, i) => {
        Cosmos.drawTrail3D(ctx, w, h, st.trails[i].map(shiftPt), pl.col, pl.name === p.cameraLock ? 3.2 : 1.9, cam);
      });
      Cosmos.drawTrail3D(ctx, w, h, st.cometTrail.map(shiftPt), '#a5f3fc', 1.7, cam);

      // Depth-sorted bodies
      const bodies = [];
      bodies.push({ p: shiftPt([0, 0, st.sunZ]), r: 0.42, col: '#f5c542', lbl: 'Sun', isStar: true, sel: p.cameraLock === 'Sun' });
      PLANETS.forEach((pl, i) => {
        const cur = st.trails[i][st.trails[i].length - 1];
        if (!cur) return;
        const sp = shiftPt(cur);
        bodies.push({ p: sp, r: pl.rVis, col: pl.col, lbl: pl.name, rings: pl.rings, sel: p.cameraLock === pl.name });
        if (pl.hasMoon) {
          const ma = st.jYr * 13.368 * Math.PI * 2;
          bodies.push({ p: [sp[0] + 0.30 * Math.cos(ma), sp[1] + 0.08 * Math.sin(ma), sp[2] + 0.30 * Math.sin(ma)], r: 0.045, col: '#e2e8f0', lbl: p.cameraLock === 'Earth' ? 'Moon' : '', minR: 2.3 });
        }
      });
      const cCur = st.cometTrail[st.cometTrail.length - 1];
      if (cCur) bodies.push({ p: shiftPt(cCur), r: 0.06, col: '#a5f3fc', lbl: 'Halley', minR: 2.6 });

      bodies.map((b) => ({ b, depth: Cosmos.project3D(b.p[0], b.p[1], b.p[2], w, h, cam).depth }))
        .sort((a, b) => b.depth - a.depth)
        .forEach(({ b }) => Cosmos.drawPlanet3D(ctx, w, h, b.p, b.r, b.col, b.lbl, { isStar: b.isStar, rings: b.rings, selected: b.sel, minR: b.minR }, cam));

      // Top-left live UTC date stamp
      ctx.fillStyle = C.cyan; ctx.font = '600 11.5px "JetBrains Mono", monospace';
      ctx.fillText(`J2000 Ephemeris: ${formatJ2000Date(st.jYr)} · Lock: ${p.cameraLock}`, 14, 22);
      Cosmos.draw3DHint(ctx, w, h, isHelical ? 'Sun 230 km/s · 60.2° Tilt' : 'Heliocentric');

      // Kepler v(r) curve
      const curve = [];
      for (let a = 0.35; a <= 31; a += 0.45) curve.push([a, 29.78 / Math.sqrt(a)]);
      const selPl = PLANETS.find((x) => x.name === p.cameraLock);
      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: 0, xMax: 32, yMin: 0, yMax: 52,
        xLabel: 'Semi-Major Axis a (AU)', yLabel: 'Orbital Velocity v (km/s) · Kepler v ∝ r⁻¹/²',
        series: [{ pts: curve, color: C.cyan, width: 2.4, label: 'v = √(GM/r)' }],
        markers: PLANETS.map((pl) => ({
          x: pl.a, y: pl.v, color: pl.name === p.cameraLock ? C.gold : pl.col,
          r: pl.name === p.cameraLock ? 6.5 : 4.0, label: (pl.name === p.cameraLock || pl.name === 'Mercury' || pl.name === 'Neptune') ? pl.name : '',
        })),
      });

      const distKm = st.elapsedYr * 7.25e9;
      return {
        readout: `${formatJ2000Date(st.jYr)} · Sun +${(distKm / 1e9).toFixed(1)}B km`,
        metrics: selPl ? [
          { k: `${selPl.name} Orbit`, v: `${selPl.a} AU (${selPl.T.toFixed(2)} yr)` },
          { k: 'Orbital Speed', v: `${selPl.v} km/s` },
          { k: 'Escape Speed', v: `${selPl.vEsc} km/s` },
          { k: 'Helical Net Speed', v: `${Math.hypot(230, selPl.v * 0.86).toFixed(1)} km/s` },
        ] : [
          { k: 'Ephemeris Date', v: formatJ2000Date(st.jYr) },
          { k: 'Sun Galactic Speed', v: '230 km/s (828K km/h)' },
          { k: 'Ecliptic Tilt', v: '60.2° to Galactic Plane' },
          { k: 'Sun Mass Share', v: '99.86% of Solar System' },
        ],
      };
    },
  };
})();
