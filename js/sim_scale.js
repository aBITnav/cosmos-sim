/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Mode 6 — Continuous Powers-of-10 Cosmic Scale Explorer (10^6 m → 10^26.5 m)
   Smooth Logarithmic Zoom From Moon → Earth → Sun → Solar System →
   Light-Year → Milky Way → Local Group → Laniakea → Observable Universe!
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  const LANDMARKS = [
    { logM: 6.54, name: 'The Moon', sub: 'Diameter 3,474 km', col: '#cbd5e1', light: '0.012 sec', vel: '1.02 km/s around Earth' },
    { logM: 7.11, name: 'Planet Earth', sub: 'Diameter 12,742 km', col: '#58c4dd', light: '0.042 sec', vel: '29.78 km/s around Sun' },
    { logM: 8.58, name: 'Earth–Moon Orbit', sub: '384,400 km radius', col: '#67e8f9', light: '1.28 sec', vel: 'Moon receding 3.8 cm/yr' },
    { logM: 9.14, name: 'The Sun (G2V Star)', sub: 'Diameter 1.39M km (109× Earth)', col: '#f5c542', light: '4.64 sec', vel: '230 km/s in Milky Way' },
    { logM: 11.17, name: '1 Astronomical Unit (AU)', sub: 'Earth Orbit · 149.6M km', col: '#38bdf8', light: '8.3 min', vel: '29.78 km/s' },
    { logM: 12.65, name: 'Neptune & Kuiper Belt', sub: '30 AU · 4.5 Billion km', col: '#60a5fa', light: '4.16 hours', vel: '5.43 km/s' },
    { logM: 15.98, name: '1 Light-Year / Oort Cloud', sub: '9.46 × 10¹⁵ m · 63,241 AU', col: '#83c167', light: '1.0 year', vel: 'Edge of Sun’s Hill Sphere' },
    { logM: 16.60, name: 'Proxima Centauri', sub: '4.24 Light-Years away', col: '#fb923c', light: '4.24 years', vel: 'Nearest Exoplanet Star' },
    { logM: 20.98, name: 'Milky Way Galaxy', sub: '105,700 ly · 200B+ Stars', col: '#b388eb', light: '105,700 yr', vel: '627 km/s toward Shapley' },
    { logM: 22.37, name: 'Local Group (MW + M31)', sub: '2.5M ly to Andromeda', col: '#f472b6', light: '2.54 Myr', vel: 'M31 approaching 110 km/s' },
    { logM: 24.69, name: 'Laniakea Supercluster', sub: '520M ly · 100,000 Galaxies', col: '#fc6255', light: '520 Myr', vel: 'Flows into Great Attractor' },
    { logM: 26.94, name: 'Observable Universe', sub: '93 Billion Light-Years!', col: '#f5c542', light: '93 Gyr (Comoving)', vel: 'Horizon receding > c (H₀)' },
  ];

  Cosmos.scaleExplorer = {
    id: 'scale',
    title: 'Powers-of-10 Cosmic Scale Explorer (10⁶ m → 10²⁷ m)',
    badge: '20 Orders of Magnitude · True Logarithmic Scale',
    simTitle: 'Continuous Concentric Scale Rings — Zoom From Moon to Observable Universe',
    graphTitle: 'Light-Travel Time Across Cosmic Scales (Seconds → Billion Years)',
    equation: 'Scale R = 10^p meters   |   Light-Travel Time t = R / c',
    controls: [
      { key: 'logScale', label: 'Log₁₀ Scale Exponent (meters)', min: 6.4, max: 27.2, step: 0.05, default: 11.2, unit: '10^p m' },
      { key: 'autoZoom', label: 'Cinematic Auto-Zoom Sweep', type: 'select', default: 'off', options: [
        { value: 'off', label: 'Manual Scale Exploration' },
        { value: 'out', label: 'Auto-Zoom Outward (Moon → Universe!)' },
      ]},
    ],
    notes: {
      motion: 'Drag the Powers-of-10 slider smoothly across 20 orders of magnitude! Watch how a ring representing the entire Earth–Sun orbit (1 AU) shrinks into an invisible sub-atomic speck once you step out to 1 Light-Year and the Milky Way!',
      gravity: 'Gravity dominates structure across 18 orders of magnitude (Moons → Planets → Stars → Galaxies → Superclusters), until Dark Energy overtakes gravity beyond ~10²⁴ m (100+ Mpc) to accelerate cosmic expansion!',
    },
    init: () => ({ t: 0, autoP: 6.8 }),
    step: (st, p, dt) => {
      st.t += dt;
      if (p.autoZoom === 'out') {
        st.autoP += dt * 1.15;
        if (st.autoP > 27.2) st.autoP = 6.5;
      } else {
        st.autoP = p.logScale;
      }
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      const curLog = p.autoZoom === 'out' ? st.autoP : p.logScale;
      Cosmos.clearSpace(ctx, w, h, curLog * 0.35);

      const cx = w * 0.5, cy = h * 0.52;
      const maxR = Math.min(w, h) * 0.44;

      // Render every landmark whose logM lies within [curLog - 3.6, curLog + 1.6] as expanding concentric rings!
      let nearest = LANDMARKS[0];
      let bestDist = 999;
      for (const lm of LANDMARKS) {
        const d = Math.abs(lm.logM - curLog);
        if (d < bestDist) { bestDist = d; nearest = lm; }

        const diff = lm.logM - curLog;
        if (diff < -3.6 || diff > 1.8) continue;
        // Map diff = 0 -> 0.55 * maxR, exponential visual scaling!
        const rad = maxR * 0.52 * Math.pow(3.2, diff);
        if (rad < 2 || rad > Math.max(w, h) * 1.4) continue;

        const alpha = Math.max(0.08, Math.min(1, 1 - Math.abs(diff) * 0.35));
        ctx.save();
        ctx.strokeStyle = lm.col;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.abs(diff) < 0.45 ? 2.8 : 1.5;
        ctx.shadowColor = lm.col; ctx.shadowBlur = Math.abs(diff) < 0.45 ? 14 : 4;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();

        // Orbiting glowing marker dot along the ring
        const a = st.t * (0.45 + (lm.logM % 1) * 0.6) + lm.logM;
        Cosmos.drawGlowDot(ctx, cx + rad * Math.cos(a), cy + rad * Math.sin(a), Math.abs(diff) < 0.5 ? 5.5 : 3.2, lm.col);

        // Label cleanly positioned around the ring
        if (rad > 28 && rad < maxR * 1.15) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = lm.col;
          ctx.font = '600 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${lm.name} (10^${lm.logM.toFixed(1)} m)`, cx, cy - rad - 7);
        }
        ctx.restore();
      }

      // Center HUD crosshair
      ctx.fillStyle = C.gold; ctx.font = '600 13px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
      ctx.fillText(`Current Scale: 10^${curLog.toFixed(2)} m`, 16, 24);
      ctx.fillStyle = C.cyan; ctx.font = '11.5px "Inter", sans-serif';
      ctx.fillText(`Nearest Landmark: ${nearest.name} — ${nearest.sub}`, 16, 44);

      // Right Graph: Log10 Light-Travel Time (seconds) vs Log10 Distance (meters)
      const pts = [];
      for (let x = 6; x <= 27; x += 0.5) pts.push([x, x - Math.log10(2.998e8)]);
      const curSecLog = curLog - Math.log10(2.998e8);
      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: 6, xMax: 27.5, yMin: -3, yMax: 19,
        xLabel: 'log₁₀(Cosmic Scale in Meters)', yLabel: 'log₁₀(Light-Travel Time in Seconds)',
        hLines: [
          { y: Math.log10(3.156e7), color: C.green, label: '1 Light-Year (3.15×10⁷ s)' },
          { y: Math.log10(3.156e16), color: C.purple, label: '1 Billion Light-Years' },
        ],
        series: [{ pts, color: C.cyan, width: 2.6, label: 't = R / c (Speed of Light)' }],
        markers: LANDMARKS.map((lm) => ({
          x: lm.logM, y: lm.logM - Math.log10(2.998e8),
          color: lm === nearest ? C.gold : lm.col, r: lm === nearest ? 6.5 : 3.5,
          label: lm === nearest ? lm.name : '',
        })),
      });

      const meters = Math.pow(10, curLog);
      const sec = meters / 2.998e8;
      const yr = sec / 3.156e7;
      const fmtTime = sec < 60 ? `${sec.toFixed(2)} sec`
        : sec < 3600 ? `${(sec / 60).toFixed(1)} min`
        : sec < 86400 ? `${(sec / 3600).toFixed(1)} hr`
        : yr < 1 ? `${(sec / 86400).toFixed(1)} days`
        : yr < 1e3 ? `${yr.toFixed(1)} yr`
        : yr < 1e6 ? `${(yr / 1e3).toFixed(1)} kyr`
        : yr < 1e9 ? `${(yr / 1e6).toFixed(1)} Myr`
        : `${(yr / 1e9).toFixed(1)} Gyr`;
      return {
        readout: `10^${curLog.toFixed(2)} m · Light crosses in ${fmtTime}`,
        metrics: [
          { k: 'Scale Radius', v: `10^${curLog.toFixed(2)} m` },
          { k: 'Light-Travel Time', v: fmtTime },
          { k: 'Nearest Landmark', v: nearest.name },
          { k: 'Dominant Motion', v: nearest.vel },
        ],
      };
    },
  };
})();
