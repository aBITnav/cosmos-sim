/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Mode 6 — Real Exoplanet Systems (TRAPPIST-1, Proxima, Kepler-186) &
   Interactive Habitable Zone ("Goldilocks") Climate Simulator
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  // Real NASA Exoplanet Archive Data!
  const SYSTEMS = {
    trappist: {
      name: 'TRAPPIST-1 (40.7 ly · Ultra-Cool Red Dwarf)',
      starCol: '#fc6255', starTemp: 2566, lum0: 0.00055,
      hzIn: 0.024, hzOut: 0.049, maxA: 0.065,
      planets: [
        { name: '1b', a: 0.0115, T: 1.51, r: 0.11, col: '#fb923c' },
        { name: '1c', a: 0.0158, T: 2.42, r: 0.11, col: '#fde68a' },
        { name: '1d', a: 0.0223, T: 4.05, r: 0.09, col: '#a5f3fc' },
        { name: '1e', a: 0.0293, T: 6.10, r: 0.11, col: '#58c4dd' }, // Prime HZ!
        { name: '1f', a: 0.0385, T: 9.21, r: 0.11, col: '#83c167' }, // Prime HZ!
        { name: '1g', a: 0.0468, T: 12.35, r: 0.12, col: '#38bdf8' }, // Prime HZ!
        { name: '1h', a: 0.0619, T: 18.77, r: 0.09, col: '#c4b5fd' },
      ],
    },
    proxima: {
      name: 'Proxima Centauri (4.24 ly · Nearest Star!)',
      starCol: '#f97316', starTemp: 3042, lum0: 0.0017,
      hzIn: 0.039, hzOut: 0.082, maxA: 0.12,
      planets: [
        { name: 'Prox d', a: 0.0289, T: 5.12, r: 0.09, col: '#fb923c' },
        { name: 'Prox b', a: 0.0486, T: 11.19, r: 0.13, col: '#58c4dd' }, // Habitable Zone!
      ],
    },
    kepler186: {
      name: 'Kepler-186 (582 ly · First Earth-Size HZ Planet)',
      starCol: '#fb923c', starTemp: 3755, lum0: 0.041,
      hzIn: 0.22, hzOut: 0.44, maxA: 0.48,
      planets: [
        { name: '186b', a: 0.034, T: 3.89, r: 0.10, col: '#fc6255' },
        { name: '186c', a: 0.045, T: 7.27, r: 0.11, col: '#fb923c' },
        { name: '186d', a: 0.078, T: 13.34, r: 0.12, col: '#fde68a' },
        { name: '186e', a: 0.110, T: 22.41, r: 0.11, col: '#a5f3fc' },
        { name: '186f', a: 0.432, T: 129.9, r: 0.13, col: '#83c167' }, // HZ!
      ],
    },
    solar_hz: {
      name: 'Our Solar System (Climate & Star Luminosity Lab)',
      starCol: '#f5c542', starTemp: 5778, lum0: 1.0,
      hzIn: 0.85, hzOut: 1.65, maxA: 2.1,
      planets: [
        { name: 'Mercury', a: 0.39, T: 88.0, r: 0.09, col: '#cbd5e1' },
        { name: 'Venus', a: 0.72, T: 224.7, r: 0.12, col: '#fde68a' },
        { name: 'Earth', a: 1.00, T: 365.2, r: 0.13, col: '#58c4dd' },
        { name: 'Mars', a: 1.52, T: 687.0, r: 0.11, col: '#fc6255' },
      ],
    },
  };

  Cosmos.exoplanets = {
    id: 'exoplanets',
    title: 'Real Exoplanet Systems & Habitable Zone Climate Lab',
    badge: 'NASA Exoplanet Archive · Goldilocks Thermal Zone',
    simTitle: '3D Alien Star Systems + Live Emerald Habitable Zone (Resize Star Luminosity!)',
    graphTitle: 'Planetary Equilibrium Temperature T_eq(r) vs. Liquid-Water Band (220–340 K)',
    equation: 'T_eq = 278 K · (L / L_☉)^{1/4} · (1 − A)^{1/4} / √(a_AU)',
    controls: [
      { key: 'system', label: 'Confirmed Star System', type: 'select', default: 'trappist', resetOnChange: true, options: [
        { value: 'trappist', label: 'TRAPPIST-1 (7 Earth-Sized Worlds · 8:5:3:2 Resonance!)' },
        { value: 'proxima', label: 'Proxima Centauri (Nearest Star · 4.24 ly)' },
        { value: 'kepler186', label: 'Kepler-186 (First Earth-Size HZ World 186f)' },
        { value: 'solar_hz', label: 'Solar System Climate Lab (Test Sun Luminosity!)' },
      ]},
      { key: 'lumMult', label: 'Star Luminosity Multiplier', min: 0.25, max: 3.0, step: 0.05, default: 1.0, unit: '× L₀' },
      { key: 'albedo', label: 'Planetary Albedo A (Ice Reflectivity)', min: 0.05, max: 0.75, step: 0.02, default: 0.30, unit: '' },
    ],
    notes: {
      motion: 'All 7 planets of TRAPPIST-1 orbit closer to their ultra-cool red dwarf star than Mercury orbits our Sun—locked in an extraordinary resonant chain (periods in ratios 8:5:3:2) that plays a natural musical chord when you turn on 🔊 Audio Sonify!',
      gravity: 'Drag Star Luminosity up or down and watch the green Liquid-Water Habitable Zone expand or shrink! Because equilibrium temperature scales as L^{1/4} / √a, doubling a star’s brightness pushes the Habitable Zone outward by √2 ≈ 1.41×.',
    },
    init: () => ({ tDays: 0, lastRing: {} }),
    step: (st, p, dt) => {
      const sys = SYSTEMS[p.system];
      const rate = p.system === 'solar_hz' ? 45 : p.system === 'kepler186' ? 14 : 3.2;
      st.tDays += dt * rate;
      // Optional resonance chime when a TRAPPIST-1 planet crosses phase 0!
      if (Cosmos.audio && Cosmos.audio.isEnabled()) {
        sys.planets.forEach((pl, i) => {
          const rev = Math.floor(st.tDays / pl.T);
          if (st.lastRing[i] !== undefined && rev !== st.lastRing[i]) Cosmos.audio.playResonanceNote(i);
          st.lastRing[i] = rev;
        });
      }
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      const sys = SYSTEMS[p.system];
      Cosmos.clearSpace(ctx, w, h, 0);
      const cam = { dist: 11.4, fov: 530 };

      const L = sys.lum0 * p.lumMult;
      const scaleR = 4.6 / sys.maxA;
      const hzIn = sys.hzIn * Math.sqrt(p.lumMult);
      const hzOut = sys.hzOut * Math.sqrt(p.lumMult);

      // Draw translucent Emerald Habitable Zone Annulus in 3D!
      ctx.save();
      ctx.beginPath();
      for (let k = 0; k <= 64; k++) {
        const a = (k / 64) * Math.PI * 2;
        const pr = Cosmos.project3D(hzOut * scaleR * Math.cos(a), 0, hzOut * scaleR * Math.sin(a), w, h, cam);
        if (k === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
      }
      ctx.closePath();
      for (let k = 64; k >= 0; k--) {
        const a = (k / 64) * Math.PI * 2;
        const pr = Cosmos.project3D(hzIn * scaleR * Math.cos(a), 0, hzIn * scaleR * Math.sin(a), w, h, cam);
        if (k === 64) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(131, 193, 103, 0.16)';
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(131, 193, 103, 0.55)'; ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Orbit rings & Planets
      const evalTeq = (aAU) => 278.5 * Math.pow(L, 0.25) * Math.pow((1 - p.albedo) / 0.7, 0.25) / Math.sqrt(aAU);
      const bodies = [{ p: [0, 0, 0], r: 0.28 + Math.min(0.22, p.lumMult * 0.08), col: sys.starCol, lbl: 'Host Star', isStar: true }];
      let hzCount = 0;

      sys.planets.forEach((pl, i) => {
        const r = pl.a * scaleR;
        const inHz = pl.a >= hzIn && pl.a <= hzOut;
        if (inHz) hzCount++;
        ctx.strokeStyle = inHz ? 'rgba(131,193,103,0.48)' : 'rgba(148,163,184,0.20)';
        ctx.lineWidth = inHz ? 1.5 : 1.0;
        ctx.beginPath();
        for (let k = 0; k <= 56; k++) {
          const a = (k / 56) * Math.PI * 2;
          const pr = Cosmos.project3D(r * Math.cos(a), 0, r * Math.sin(a), w, h, cam);
          if (k === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
        }
        ctx.stroke();

        const ang = (st.tDays / pl.T) * Math.PI * 2 + i * 0.9;
        const Teq = evalTeq(pl.a);
        const col = Teq > 345 ? C.coral : Teq < 215 ? '#93c5fd' : C.green;
        bodies.push({ p: [r * Math.cos(ang), 0, r * Math.sin(ang)], r: pl.r, col, lbl: `${pl.name} (${Math.round(Teq)}K)`, sel: inHz });
      });

      bodies.map((b) => ({ b, depth: Cosmos.project3D(b.p[0], b.p[1], b.p[2], w, h, cam).depth }))
        .sort((a, b) => b.depth - a.depth)
        .forEach(({ b }) => Cosmos.drawPlanet3D(ctx, w, h, b.p, b.r, b.col, b.lbl, { isStar: b.isStar, selected: b.sel }, cam));

      ctx.fillStyle = C.green; ctx.font = '600 11.5px "JetBrains Mono", monospace';
      ctx.fillText(`${sys.name} · Emerald Band = Liquid Water Zone`, 14, 22);
      Cosmos.draw3DHint(ctx, w, h, `${hzCount} Worlds in Habitable Zone`);

      // Right Graph: T_eq(a) Curve + Habitable Zone Band (220K – 340K)
      const pts = [];
      for (let i = 1; i <= 70; i++) {
        const a = (i / 70) * sys.maxA;
        pts.push([a, Math.min(620, evalTeq(a))]);
      }
      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: 0, xMax: sys.maxA, yMin: 100, yMax: 620, xDec: sys.maxA < 0.2 ? 3 : 2,
        xLabel: 'Orbital Semi-Major Axis a (AU)', yLabel: 'Equilibrium Temperature T_eq (Kelvin)',
        hLines: [
          { y: 340, color: C.coral, label: 'Runaway Greenhouse (~340 K)' },
          { y: 220, color: C.cyan, label: 'Snowball Freeze Limit (~220 K)' },
        ],
        series: [{ pts, color: C.gold, width: 2.5, label: 'T_eq(a) Profile' }],
        markers: sys.planets.map((pl) => {
          const t = evalTeq(pl.a);
          return { x: pl.a, y: Math.min(610, t), color: (t >= 220 && t <= 340) ? C.green : t > 340 ? C.coral : C.cyan, r: 5, label: pl.name };
        }),
      });

      return {
        readout: `${hzCount}/${sys.planets.length} Habitable · L = ${p.lumMult.toFixed(2)}× L₀`,
        metrics: [
          { k: 'Worlds in HZ', v: `${hzCount} of ${sys.planets.length}` },
          { k: 'HZ Inner Edge', v: `${hzIn.toFixed(3)} AU` },
          { k: 'HZ Outer Edge', v: `${hzOut.toFixed(3)} AU` },
          { k: 'Host Star Temp', v: `${sys.starTemp} K` },
        ],
      };
    },
  };
})();
