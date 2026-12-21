/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Mode 5 — Lagrange Points (L1–L5), JWST Halo Orbit & Earth→Mars Mission Planner
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  const TARGETS = {
    mars: { name: 'Mars', r1: 1.0, r2: 1.524, T2: 1.8808, col: '#fc6255', idealPhase: 44.3, dv1: 2.94, dv2: 2.65, days: 259 },
    venus: { name: 'Venus', r1: 1.0, r2: 0.723, T2: 0.6152, col: '#fde68a', idealPhase: -54.1, dv1: 2.50, dv2: 2.71, days: 146 },
    jupiter: { name: 'Jupiter', r1: 1.0, r2: 5.203, T2: 11.862, col: '#fb923c', idealPhase: 97.1, dv1: 8.79, dv2: 5.64, days: 997 },
  };

  Cosmos.missions = {
    id: 'missions',
    title: 'Lagrange Points (L₁–L₅), JWST Halo & Hohmann Mission Planner',
    badge: 'Astrodynamics · 3-Body Equilibrium & Orbital Transfers',
    simTitle: '3D Rotating Potential (L₁–L₅ + JWST) / Interactive Hohmann Transfer Launch',
    graphTitle: 'Effective Potential Φ_eff(x) Collinear Saddles / Mission Δv & Rocket Fuel',
    equation: 'Φ_eff = −GM₁/r₁ − GM₂/r₂ − ½ω²r²   |   Δv = v_e ln(m₀ / m_f)',
    controls: [
      { key: 'submode', label: 'Astrodynamics Lab', type: 'select', default: 'lagrange', resetOnChange: true, options: [
        { value: 'lagrange', label: 'Lagrange Points (L₁–L₅) + JWST Halo & Trojans' },
        { value: 'hohmann', label: 'Interactive Earth → Planet Hohmann Mission Planner' },
      ]},
      { key: 'target', label: 'Hohmann Target Planet', type: 'select', default: 'mars', resetOnChange: true, options: [
        { value: 'mars', label: 'Mars (1.52 AU · Ideal Window +44.3°)' },
        { value: 'venus', label: 'Venus (0.72 AU · Ideal Window −54.1°)' },
        { value: 'jupiter', label: 'Jupiter (5.20 AU · Ideal Window +97.1°)' },
      ]},
      { key: 'phase', label: 'Launch Phase Angle φ (deg)', min: -90, max: 130, step: 1, default: 44, unit: '°', resetOnChange: true },
      { key: 'muVis', label: 'Secondary Mass Ratio μ (Lagrange)', min: 0.04, max: 0.22, step: 0.01, default: 0.12, unit: '' },
    ],
    notes: {
      motion: 'In the rotating frame of two orbiting bodies (Sun + Earth/Jupiter), centrifugal force balances gravity at 5 exact equilibrium points! JWST orbits the unstable L₂ saddle point in a graceful 3D Halo orbit to stay permanently shielded from Sun & Earth heat, while thousands of Trojan asteroids sit stably at L₄ and L₅ (±60°)!',
      gravity: 'Switch to the Hohmann Mission Planner and adjust the Launch Phase Angle φ! For Mars, Earth must launch when Mars is ~44.3° ahead so the spacecraft arrives at aphelion 259 days later right as Mars crosses that exact point in space!',
    },
    init: () => ({ t: 0, launched: true, probeTrail: [] }),
    launchMission: (st) => {
      st.t = 0; st.launched = true; st.probeTrail = [];
      if (Cosmos.audio) Cosmos.audio.playLaunchBurn();
    },
    step: (st, p, dt) => {
      st.t += dt;
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      Cosmos.clearSpace(ctx, w, h, 0);

      if (p.submode === 'lagrange') {
        const cam = { dist: 11.4, fov: 530 };
        const mu = p.muVis;
        const x1 = -mu * 3.4, x2 = (1 - mu) * 3.4;
        const evalEff = (x, z) => {
          const r1 = Math.hypot(x - x1, z, 0.55);
          const r2 = Math.hypot(x - x2, z, 0.38);
          const cent = 0.055 * (x * x + z * z);
          return Math.max(-2.6, -(1 - mu) * 2.1 / r1 - mu * 1.15 / r2 - cent);
        };

        // 3D Rotating Effective Potential Contour Mesh!
        const N = 22, half = 4.6;
        const grid = [];
        for (let i = 0; i <= N; i++) {
          const row = [];
          const x = -half + (i / N) * 2 * half;
          for (let j = 0; j <= N; j++) {
            const z = -half + (j / N) * 2 * half;
            const y = evalEff(x, z) + 0.65;
            row.push({ pr: Cosmos.project3D(x, y, z, w, h, cam), y });
          }
          grid.push(row);
        }
        ctx.lineWidth = 1.0;
        for (let i = 0; i <= N; i++) {
          for (let j = 0; j < N; j++) {
            const a = grid[i][j], b = grid[i][j + 1];
            ctx.strokeStyle = a.y < -0.5 ? 'rgba(245,197,66,0.42)' : 'rgba(88,196,221,0.22)';
            ctx.beginPath(); ctx.moveTo(a.pr.sx, a.pr.sy); ctx.lineTo(b.pr.sx, b.pr.sy); ctx.stroke();
          }
        }
        for (let j = 0; j <= N; j++) {
          for (let i = 0; i < N; i++) {
            const a = grid[i][j], b = grid[i + 1][j];
            ctx.strokeStyle = a.y < -0.5 ? 'rgba(252,98,85,0.40)' : 'rgba(88,196,221,0.22)';
            ctx.beginPath(); ctx.moveTo(a.pr.sx, a.pr.sy); ctx.lineTo(b.pr.sx, b.pr.sy); ctx.stroke();
          }
        }

        // Primary (Sun) + Secondary (Earth/Jupiter)
        Cosmos.drawPlanet3D(ctx, w, h, [x1, evalEff(x1, 0) + 0.85, 0], 0.36, '#f5c542', 'Sun', { isStar: true }, cam);
        Cosmos.drawPlanet3D(ctx, w, h, [x2, evalEff(x2, 0) + 0.85, 0], 0.19, '#58c4dd', 'Earth', {}, cam);

        // 5 Lagrange Points L1..L5!
        const R = x2 - x1;
        const hill = R * Math.cbrt(mu / 3);
        const ptsL = [
          { name: 'L₁ (SOHO)', x: x2 - hill, z: 0, col: C.cyan },
          { name: 'L₂ (JWST)', x: x2 + hill, z: 0, col: C.gold },
          { name: 'L₃', x: x1 - R * (1 - 5 * mu / 12), z: 0, col: C.coral },
          { name: 'L₄ (Trojans)', x: x1 + R * 0.5, z: R * 0.866, col: C.green },
          { name: 'L₅ (Trojans)', x: x1 + R * 0.5, z: -R * 0.866, col: C.green },
        ];
        ptsL.forEach((lp) => {
          const y = evalEff(lp.x, lp.z) + 0.85;
          Cosmos.drawPlanet3D(ctx, w, h, [lp.x, y, lp.z], 0.10, lp.col, lp.name, { minR: 4 }, cam);
        });

        // JWST 3D Lissajous / Halo Orbit around L2!
        const l2 = ptsL[1];
        const jwX = l2.x + 0.12 * Math.cos(st.t * 2.6);
        const jwY = evalEff(l2.x, 0) + 0.88 + 0.36 * Math.sin(st.t * 2.6);
        const jwZ = 0.38 * Math.cos(st.t * 2.6);
        Cosmos.drawPlanet3D(ctx, w, h, [jwX, jwY, jwZ], 0.08, '#fde047', 'JWST', { isStar: true }, cam);

        // Trojan Asteroids librating smoothly in L4 & L5!
        for (let k = 0; k < 10; k++) {
          const base = k < 5 ? ptsL[3] : ptsL[4];
          const tx = base.x + 0.28 * Math.sin(st.t * 1.1 + k * 1.4);
          const tz = base.z + 0.22 * Math.cos(st.t * 1.1 + k * 1.4);
          Cosmos.drawPlanet3D(ctx, w, h, [tx, evalEff(tx, tz) + 0.84, tz], 0.045, '#83c167', '', { minR: 2.3 }, cam);
        }
        Cosmos.draw3DHint(ctx, w, h, 'Rotating Frame · JWST Halo @ L₂ + Trojans @ L₄/L₅');

        // Right Graph: Collinear Effective Potential Slice Φ_eff(x) along Sun–Earth axis!
        const slice = [];
        for (let x = -4.8; x <= 4.8; x += 0.1) slice.push([x, evalEff(x, 0)]);
        Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
          xMin: -4.8, xMax: 4.8, yMin: -2.8, yMax: -0.2,
          xLabel: 'Rotating Sun–Earth Axis x', yLabel: 'Effective Potential Φ_eff(x, 0)',
          vLines: [
            { x: ptsL[0].x, color: C.cyan, label: 'L₁' },
            { x: ptsL[1].x, color: C.gold, label: 'L₂' },
            { x: ptsL[2].x, color: C.coral, label: 'L₃' },
          ],
          series: [{ pts: slice, color: C.cyan, width: 2.5, label: 'Roche Potential Φ_eff(x)' }],
        });

        return {
          readout: 'L₁–L₃ Saddle Equilibria · L₄/L₅ Coriolis-Stabilized',
          metrics: [
            { k: 'JWST Station', v: 'L₂ Halo (1.5M km)' },
            { k: 'L₄ / L₅ Angle', v: '±60° Equilateral' },
            { k: 'Stability (L₄/L₅)', v: mu < 0.0385 ? 'STABLE' : 'DEMO EXAGGERATED μ' },
            { k: 'Hill Radius R_H', v: `${(hill / R * 100).toFixed(1)}% of separation` },
          ],
        };
      }

      // ================= HOHMANN INTERPLANETARY MISSION PLANNER =================
      const tgt = TARGETS[p.target] || TARGETS.mars;
      const cam = { dist: 12.0, fov: 530 };
      const r1Vis = 2.0;
      const r2Vis = p.target === 'jupiter' ? 4.8 : p.target === 'venus' ? 1.45 : 3.2;

      // Transfer time in simulation seconds (smooth 5s arc)
      const Tsim = 5.2;
      const u = Math.min(1.0, (st.t % (Tsim + 1.4)) / Tsim); // 0 -> 1 along half-ellipse!
      const phi0 = (p.phase * Math.PI) / 180;

      // Angular speeds scaled so Earth completes (days/365.25) revolutions during transfer
      const earthRevs = tgt.days / 365.25;
      const tgtRevs = tgt.days / (365.25 * tgt.T2);
      const aE = u * earthRevs * Math.PI * 2;
      const aT = phi0 + u * tgtRevs * Math.PI * 2;
      // Spacecraft moves along Hohmann transfer ellipse from angle 0 (r1) to angle π (r2)
      const aP = u * Math.PI;
      const aSemi = (r1Vis + r2Vis) / 2;
      const cOff = (r2Vis - r1Vis) / 2;
      const bSemi = Math.sqrt(r1Vis * r2Vis);
      // Center of transfer ellipse sits at x = -cOff so perihelion is at (+r1Vis, 0) and aphelion is at (-r2Vis, 0)
      const px = -cOff + aSemi * Math.cos(aP);
      const pz = bSemi * Math.sin(aP);

      // Draw circular orbits & dashed Hohmann transfer ellipse!
      [ { r: r1Vis, col: 'rgba(88,196,221,0.35)' }, { r: r2Vis, col: 'rgba(252,98,85,0.35)' } ].forEach((o) => {
        ctx.strokeStyle = o.col; ctx.lineWidth = 1.6; ctx.beginPath();
        for (let k = 0; k <= 64; k++) {
          const a = (k / 64) * Math.PI * 2;
          const pr = Cosmos.project3D(o.r * Math.cos(a), 0, o.r * Math.sin(a), w, h, cam);
          if (k === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
        }
        ctx.stroke();
      });
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2.2; ctx.setLineDash([6, 4]); ctx.beginPath();
      for (let k = 0; k <= 40; k++) {
        const a = (k / 40) * Math.PI;
        const pr = Cosmos.project3D(-cOff + aSemi * Math.cos(a), 0, bSemi * Math.sin(a), w, h, cam);
        if (k === 0) ctx.moveTo(pr.sx, pr.sy); else ctx.lineTo(pr.sx, pr.sy);
      }
      ctx.stroke(); ctx.setLineDash([]);

      Cosmos.drawPlanet3D(ctx, w, h, [0, 0, 0], 0.36, '#f5c542', 'Sun', { isStar: true }, cam);
      Cosmos.drawPlanet3D(ctx, w, h, [r1Vis * Math.cos(aE), 0, r1Vis * Math.sin(aE)], 0.16, C.cyan, 'Earth', {}, cam);
      Cosmos.drawPlanet3D(ctx, w, h, [r2Vis * Math.cos(aT), 0, r2Vis * Math.sin(aT)], 0.18, tgt.col, tgt.name, {}, cam);
      Cosmos.drawPlanet3D(ctx, w, h, [px, 0.05, pz], 0.11, C.gold, 'Spacecraft', { isStar: true }, cam);

      // Check capture accuracy at arrival!
      const errDeg = Math.abs(p.phase - tgt.idealPhase);
      const hit = errDeg <= 6.5;
      ctx.fillStyle = hit ? C.green : C.coral;
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(hit ? `✓ OPTIMAL LAUNCH WINDOW! Intercepting ${tgt.name} in ${tgt.days} days!` : `✗ Phase Error ${errDeg.toFixed(1)}° — Aim for φ ≈ ${tgt.idealPhase}°!`, 14, 24);
      Cosmos.draw3DHint(ctx, w, h, `Hohmann Transfer Earth → ${tgt.name}`);

      // Right Graph: Tsiolkovsky Propellant Mass Ratio vs Total Δv (Isp = 350s Methalox vs 450s Hydrolox)
      const ptsMeth = [], ptsHydro = [];
      for (let dv = 1; dv <= 15; dv += 0.5) {
        ptsMeth.push([dv, Math.exp((dv * 1000) / (350 * 9.81))]);
        ptsHydro.push([dv, Math.exp((dv * 1000) / (450 * 9.81))]);
      }
      const totDv = tgt.dv1 + tgt.dv2;
      const ratioMeth = Math.exp((totDv * 1000) / (350 * 9.81));
      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: 1, xMax: 15, yMin: 1, yMax: 25,
        xLabel: 'Mission Total Δv (km/s)', yLabel: 'Rocket Mass Ratio m₀ / m_f (Exponential!)',
        series: [
          { pts: ptsMeth, color: C.coral, width: 2.3, label: 'Methalox (Isp 350s)' },
          { pts: ptsHydro, color: C.cyan, width: 2.5, label: 'Hydrolox (Isp 450s)' },
        ],
        markers: [{ x: totDv, y: Math.min(24.5, ratioMeth), color: C.gold, r: 6, label: `${tgt.name}: ${totDv.toFixed(1)} km/s` }],
      });

      return {
        readout: `Earth → ${tgt.name} · Δv = ${totDv.toFixed(2)} km/s · ${tgt.days} days`,
        metrics: [
          { k: 'Transfer Burn Δv₁', v: `${tgt.dv1} km/s` },
          { k: 'Capture Burn Δv₂', v: `${tgt.dv2} km/s` },
          { k: 'Flight Duration', v: `${tgt.days} days` },
          { k: 'Window Status', v: hit ? 'ON TARGET ✓' : `OFF BY ${errDeg.toFixed(0)}°` },
        ],
      };
    },
  };
})();
