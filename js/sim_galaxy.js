/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Mode 2 — Moving Milky Way Galaxy, Sun's Vertical Bobbing & Andromeda Merger
   3,000+ 3D Spiral Stars · Sgr A* Core · Dark Matter Flat Rotation Curve
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  // Deterministic 2,400-star Milky Way + 800-star Andromeda 3D point clouds
  const MW_STARS = [];
  for (let i = 0; i < 2400; i++) {
    const u = ((i * 0.6180339887) % 1);
    const r = 0.25 + Math.pow(u, 0.82) * 4.9;
    const arm = i % 4;
    const spread = (Math.sin(i * 12.9898) * 0.42) * (0.3 + r * 0.14);
    const baseAng = (arm * Math.PI) / 2 + Math.log(r + 0.35) * 2.55 + spread;
    const y = (Math.cos(i * 78.233) * 0.18) * Math.exp(-r * 0.35);
    const col = r < 1.1 ? '#fde68a' : (i % 5 === 0 ? '#93c5fd' : i % 7 === 0 ? '#c4b5fd' : '#e2e8f0');
    MW_STARS.push({ r, baseAng, y, col, sz: r < 1.0 ? 1.8 : 1.1 + (i % 3) * 0.35 });
  }
  const M31_STARS = [];
  for (let i = 0; i < 750; i++) {
    const u = ((i * 0.381966) % 1);
    const r = 0.2 + Math.pow(u, 0.85) * 3.8;
    const arm = i % 2;
    const baseAng = arm * Math.PI + Math.log(r + 0.3) * 2.4 + Math.sin(i * 19.3) * 0.35;
    const y = Math.cos(i * 41.7) * 0.14;
    M31_STARS.push({ r, baseAng, y, col: r < 0.9 ? '#fed7aa' : '#67e8f9' });
  }

  Cosmos.galaxy = {
    id: 'galaxy',
    title: 'Moving Milky Way, Galactic Year & Andromeda Merger',
    badge: 'Scale: 100,000 Light-Years · Galactic',
    simTitle: '3D Rotating Milky Way (2,400 Stars) + Sun’s 230 Myr Orbit + Galactic Drift',
    graphTitle: 'Galactic Rotation Curve v(r): Dark Matter Halo vs. Keplerian Drop',
    equation: 'T_Galactic = 230 Myr   |   v_Sun = 230 km/s   |   v_MW→CMB = 627 km/s',
    controls: [
      { key: 'scenario', label: 'Galactic Epoch', type: 'select', default: 'present', options: [
        { value: 'present', label: 'Present Day: Milky Way Rotating + Drifting (627 km/s)' },
        { value: 'merger', label: '+4.5 Gyr: Andromeda (M31) Gravitational Collision!' },
      ]},
      { key: 'dmHalo', label: 'Dark Matter Halo Mass Ratio', min: 0.0, max: 1.5, step: 0.05, default: 1.0, unit: '×' },
      { key: 'warp', label: 'Galactic Time Rate', min: 0.2, max: 3.0, step: 0.1, default: 1.0, unit: 'Myr/s' },
    ],
    notes: {
      motion: 'Our Sun sits 26,670 light-years out in the Orion Spur, completing one Galactic Year every 230 million years while bobbing vertically (±230 ly every 64 Myr) through the disk—AND the entire Milky Way itself hurtles at 627 km/s relative to the Cosmic Microwave Background!',
      gravity: 'If only visible stars & gas existed, outer stellar speeds would fall as 1/√r (Keplerian). Instead Vera Rubin measured flat ~230 km/s curves—direct gravitational evidence of an invisible Dark Matter Halo holding 85% of the galaxy’s mass!',
    },
    init: () => ({ tMyr: 0, sunTrail: [] }),
    step: (st, p, dt) => {
      st.tMyr += dt * p.warp * 12;
      // Sun at r = 2.65 world units (~26,670 ly), vertical disk bobbing period ~64 Myr!
      const ang = (st.tMyr / 230) * Math.PI * 2;
      const rSun = 2.65;
      const yBob = 0.42 * Math.sin((st.tMyr / 64) * Math.PI * 2);
      st.sunTrail.push([rSun * Math.cos(ang), yBob, rSun * Math.sin(ang)]);
      if (st.sunTrail.length > 140) st.sunTrail.shift();
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      const isMerger = p.scenario === 'merger';
      Cosmos.clearSpace(ctx, w, h, st.tMyr * 0.008);
      const cam = { dist: isMerger ? 17.5 : 13.0, fov: 560 };

      // Galactic Bulk Drift Vector (Milky Way moving at 627 km/s toward Great Attractor!)
      const driftShift = isMerger ? 0 : Math.sin(st.tMyr * 0.01) * 0.3;
      const mwCenter = isMerger ? [-2.8 + Math.min(2.3, (st.tMyr % 260) * 0.011), 0, 0] : [driftShift, 0, 0];

      // Optional translucent Dark Matter Halo rings around Milky Way
      if (p.dmHalo > 0.15) {
        const prC = Cosmos.project3D(mwCenter[0], mwCenter[1], mwCenter[2], w, h, cam);
        const haloR = 5.4 * prC.scale;
        const grad = ctx.createRadialGradient(prC.sx, prC.sy, haloR * 0.1, prC.sx, prC.sy, haloR);
        grad.addColorStop(0, `rgba(179, 136, 235, ${0.14 * p.dmHalo})`);
        grad.addColorStop(1, 'rgba(179, 136, 235, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(prC.sx, prC.sy, haloR, 0, Math.PI * 2); ctx.fill();
      }

      // Differential rotation speed v(r) influenced by Dark Matter slider!
      const rotSpeed = (r) => {
        const vKep = 2.2 / Math.sqrt(r + 0.35);
        const vFlat = 1.95;
        const v = vKep * (1 - Math.min(1, p.dmHalo)) + vFlat * Math.min(1, p.dmHalo);
        return v / (r + 0.45);
      };

      // Draw Milky Way stars
      for (const s of MW_STARS) {
        const a = s.baseAng + st.tMyr * 0.018 * rotSpeed(s.r);
        const x = mwCenter[0] + s.r * Math.cos(a);
        const z = mwCenter[2] + s.r * Math.sin(a);
        const pr = Cosmos.project3D(x, s.y, z, w, h, cam);
        if (!pr.visible) continue;
        ctx.fillStyle = s.col;
        ctx.globalAlpha = Math.max(0.25, Math.min(0.95, 7.5 / pr.depth));
        ctx.fillRect(pr.sx, pr.sy, s.sz, s.sz);
      }
      ctx.globalAlpha = 1;

      // Sagittarius A* Core
      Cosmos.drawPlanet3D(ctx, w, h, mwCenter, 0.34, '#fef08a', 'Sgr A* (4.3M M☉)', { isStar: true }, cam);

      // Milky Way Bulk Motion Vector (627 km/s -> Great Attractor)
      Cosmos.drawVector3D(ctx, w, h, mwCenter, [mwCenter[0] + 2.4, mwCenter[1] + 1.3, mwCenter[2] - 1.2], C.purple, 'Milky Way Drift 627 km/s →', 2.4, cam);

      // Our Sun orbiting in Orion Spur + Vertical Bobbing Trail!
      const shiftedSunTrail = st.sunTrail.map((q) => [q[0] + mwCenter[0], q[1] + mwCenter[1], q[2] + mwCenter[2]]);
      Cosmos.drawTrail3D(ctx, w, h, shiftedSunTrail, C.gold, 2.8, cam);
      const sunPos = shiftedSunTrail[shiftedSunTrail.length - 1] || [mwCenter[0] + 2.65, 0, 0];
      Cosmos.drawPlanet3D(ctx, w, h, sunPos, 0.14, C.gold, 'Sun (Orion Spur)', { isStar: true, selected: true }, cam);

      // Andromeda (M31) Approaching on Collision Course!
      if (isMerger) {
        const prog = (st.tMyr % 260) / 260;
        const m31C = [5.8 - prog * 5.2, 1.8 - prog * 1.6, -2.5 + prog * 2.2];
        for (const s of M31_STARS) {
          const a = s.baseAng - st.tMyr * 0.02;
          // Tilted galactic plane for M31 + tidal distortion as they near!
          const tidal = prog > 0.55 ? (prog - 0.55) * 1.4 * Math.sin(a * 2) : 0;
          const lx = s.r * Math.cos(a) * (1 + tidal * 0.3);
          const lz = s.r * Math.sin(a);
          const x = m31C[0] + lx * 0.85;
          const y = m31C[1] + s.y + lx * 0.52 + tidal * 0.4;
          const z = m31C[2] + lz;
          const pr = Cosmos.project3D(x, y, z, w, h, cam);
          if (!pr.visible) continue;
          ctx.fillStyle = s.col;
          ctx.globalAlpha = 0.78;
          ctx.fillRect(pr.sx, pr.sy, 1.4, 1.4);
        }
        ctx.globalAlpha = 1;
        Cosmos.drawPlanet3D(ctx, w, h, m31C, 0.30, '#67e8f9', 'Andromeda M31 (110 km/s)', { isStar: true }, cam);
        Cosmos.drawVector3D(ctx, w, h, m31C, [m31C[0] - 1.8, m31C[1] - 0.5, m31C[2] + 0.8], C.cyan, 'Infall 110 km/s', 2.2, cam);
      }

      Cosmos.draw3DHint(ctx, w, h, '2,400+ 3D Stars · Sun Bobbing ±230 ly');

      // Right Graph: Milky Way Rotation Curve v(r) — Visible Keplerian vs Observed Dark Matter!
      const ptsVis = [], ptsObs = [], ptsCur = [];
      for (let r = 1; r <= 50; r += 1) {
        const vVis = 225 * Math.sqrt(r / (r + 3.2)) * Math.sqrt(8 / Math.max(8, r));
        const vDm = 230 * Math.tanh(r / 4.2);
        const vCur = vVis + p.dmHalo * (vDm - vVis);
        ptsVis.push([r, vVis]);
        ptsObs.push([r, vDm]);
        ptsCur.push([r, Math.max(10, vCur)]);
      }
      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: 0, xMax: 50, yMin: 0, yMax: 280,
        xLabel: 'Galactocentric Radius r (×1,000 Light-Years)', yLabel: 'Orbital Speed v(r) (km/s)',
        vLines: [{ x: 26.7, color: C.gold, label: 'Sun (26.7 kly)' }],
        series: [
          { pts: ptsVis, color: C.coral, width: 2.0, dashed: true, label: 'Visible Matter Only' },
          { pts: ptsObs, color: C.muted, width: 1.8, dashed: true, label: 'Observed (Rubin)' },
          { pts: ptsCur, color: C.cyan, width: 2.8, label: `Active Halo (${p.dmHalo.toFixed(1)}×)` },
        ],
        markers: [{ x: 26.7, y: 230 * (0.55 + 0.45 * Math.min(1.2, p.dmHalo)), color: C.gold, r: 5.5, label: 'Sun' }],
      });

      const galYears = st.tMyr / 230;
      return {
        readout: `Elapsed ${st.tMyr.toFixed(0)} Myr (${galYears.toFixed(2)} Galactic Yrs)`,
        metrics: [
          { k: 'Sun Gal. Orbit', v: '230 km/s · 230 Myr' },
          { k: 'Vertical Disk Bob', v: '±230 ly / 64 Myr' },
          { k: 'MW Bulk Velocity', v: '627 km/s (CMB)' },
          { k: 'Dark Matter Share', v: `${Math.round((p.dmHalo / (0.18 + p.dmHalo)) * 100)}% of Mass` },
        ],
      };
    },
  };
})();
