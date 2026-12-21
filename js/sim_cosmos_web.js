/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Mode 3 — Local Group → Laniakea Supercluster & Expanding Cosmic Web
   Gravitational Watershed Filaments (627 km/s Bulk Flow) + Hubble Expansion
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  // Key Cosmic Attractors & Clusters in 3D Supergalactic Space (1 unit ≈ 80 Mly)
  const NODES = [
    { name: 'Milky Way (Us)', p: [-2.4, 0.2, 1.4], col: '#f5c542', r: 0.22, role: 'home' },
    { name: 'Andromeda (M31)', p: [-2.0, 0.35, 1.15], col: '#58c4dd', r: 0.18, role: 'local' },
    { name: 'Virgo Cluster', p: [-0.9, 0.4, 0.6], col: '#83c167', r: 0.30, role: 'cluster' },
    { name: 'Great Attractor', p: [1.1, -0.1, -0.3], col: '#fc6255', r: 0.42, role: 'attractor' },
    { name: 'Shapley Supercluster', p: [3.2, -0.4, -1.2], col: '#b388eb', r: 0.48, role: 'attractor' },
    { name: 'Perseus–Pisces', p: [-3.4, -0.6, -1.8], col: '#60a5fa', r: 0.32, role: 'external' },
    { name: 'Coma Supercluster', p: [-0.2, 2.2, -1.5], col: '#fb923c', r: 0.34, role: 'external' },
  ];

  // Generate 280 flowing galaxies along Laniakea gravitational watershed streams
  const FLOW_GALS = [];
  for (let i = 0; i < 280; i++) {
    const lane = i % 5;
    const u0 = ((i * 0.6180339) % 1);
    const spreadX = Math.sin(i * 17.1) * 0.55;
    const spreadY = Math.cos(i * 29.3) * 0.48;
    const spreadZ = Math.sin(i * 43.7) * 0.55;
    FLOW_GALS.push({ lane, u0, spreadX, spreadY, spreadZ, col: i % 3 === 0 ? '#58c4dd' : i % 5 === 0 ? '#fde68a' : '#b388eb' });
  }

  Cosmos.cosmicWeb = {
    id: 'cosmicweb',
    title: 'Laniakea Supercluster & Expanding Cosmic Web',
    badge: 'Scale: 520 Million Light-Years · Cosmological',
    simTitle: '3D Laniakea Gravitational Flow Streams → Great Attractor & Shapley',
    graphTitle: 'Your True Nested Cosmic Velocity Ladder (0.46 → 627 km/s)',
    equation: 'v_total = v_spin + v_orbit + v_Galactic + v_LocalGroup + H₀ d',
    controls: [
      { key: 'hubble', label: 'Hubble Constant H₀ (Expansion)', min: 0, max: 120, step: 2, default: 70, unit: 'km/s/Mpc' },
      { key: 'flow', label: 'Gravitational Flow Speed', min: 0.2, max: 2.5, step: 0.1, default: 1.0, unit: '×' },
      { key: 'distMpc', label: 'Probe Galaxy Distance d', min: 10, max: 500, step: 10, default: 150, unit: 'Mpc' },
    ],
    notes: {
      motion: 'Even sitting completely still in your chair, you are spinning at 0.46 km/s (Earth), orbiting at 29.8 km/s (Sun), flying at 230 km/s (Milky Way), and surfing a colossal gravitational river at 627 km/s toward the Great Attractor & Shapley Supercluster!',
      gravity: 'Inside Laniakea (520 Mly across, 100,000 galaxies), mutual gravity overcomes cosmic expansion and pulls galaxies along luminous filaments. Beyond ~100 Mpc, Dark Energy & Hubble expansion v = H₀ d stretches space itself faster and faster!',
    },
    init: () => ({ t: 0 }),
    step: (st, p, dt) => { st.t += dt * p.flow; },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      Cosmos.clearSpace(ctx, w, h, st.t * 0.05);
      const cam = { dist: 12.2, fov: 530 };
      const expScale = 1 + (p.hubble / 70) * 0.12 * Math.sin(st.t * 0.4);

      // Draw Laniakea Watershed Spine Filaments (Us -> Virgo -> Great Attractor -> Shapley)
      const spine = [NODES[0].p, NODES[2].p, NODES[3].p, NODES[4].p];
      for (let i = 0; i < spine.length - 1; i++) {
        Cosmos.drawLine3D(ctx, w, h, spine[i], spine[i + 1], 'rgba(88,196,221,0.42)', 2.4, false, cam);
      }
      // Receding external supercluster Hubble vectors
      Cosmos.drawVector3D(ctx, w, h, NODES[5].p, [NODES[5].p[0] * 1.25, NODES[5].p[1] * 1.25, NODES[5].p[2] * 1.25], C.coral, 'Hubble Recede', 1.8, cam);
      Cosmos.drawVector3D(ctx, w, h, NODES[6].p, [NODES[6].p[0] * 1.25, NODES[6].p[1] * 1.25, NODES[6].p[2] * 1.25], C.coral, 'Hubble Recede', 1.8, cam);

      // Flowing stream galaxies streaming along curved gravitational filaments into Great Attractor & Shapley
      for (const g of FLOW_GALS) {
        const u = (g.u0 + st.t * 0.09) % 1.0;
        let x, y, z;
        if (g.lane < 3) {
          // Stream flowing from Local Group / Virgo -> Great Attractor -> Shapley
          const start = g.lane === 0 ? [-3.4, 1.4, 2.2] : g.lane === 1 ? [-2.6, -1.2, 2.0] : [-1.8, 1.5, -0.4];
          const mid = [0.8, 0.0, -0.2];
          const end = [3.2, -0.4, -1.2];
          const om = 1 - u;
          x = om * om * start[0] + 2 * om * u * mid[0] + u * u * end[0] + g.spreadX * (1 - u * 0.65);
          y = om * om * start[1] + 2 * om * u * mid[1] + u * u * end[1] + g.spreadY * (1 - u * 0.65);
          z = om * om * start[2] + 2 * om * u * mid[2] + u * u * end[2] + g.spreadZ * (1 - u * 0.65);
        } else {
          // External Cosmic Web filaments expanding outward with Hubble H0!
          const a = g.u0 * Math.PI * 2;
          const rad = (2.6 + (g.lane - 2.5) * 1.2) * expScale;
          x = rad * Math.cos(a) + g.spreadX;
          y = g.spreadY * 2.4;
          z = rad * Math.sin(a) + g.spreadZ;
        }
        const pr = Cosmos.project3D(x, y, z, w, h, cam);
        if (!pr.visible) continue;
        ctx.fillStyle = g.col;
        ctx.globalAlpha = 0.72;
        ctx.beginPath(); ctx.arc(pr.sx, pr.sy, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Render Supercluster Nodes depth-sorted
      NODES.map((n) => ({ n, depth: Cosmos.project3D(n.p[0], n.p[1], n.p[2], w, h, cam).depth }))
        .sort((a, b) => b.depth - a.depth)
        .forEach(({ n }) => Cosmos.drawPlanet3D(ctx, w, h, n.p, n.r, n.col, n.name, { isStar: n.role === 'attractor' || n.role === 'home', selected: n.role === 'home' }, cam));

      Cosmos.draw3DHint(ctx, w, h, 'Laniakea Basin (~100,000 Galaxies)');

      // Right Graph: Nested Cosmic Velocity Ladder (Log10 km/s) + Hubble Recession at distance d
      const vHubble = p.hubble * p.distMpc;
      const bars = [
        { label: 'Earth Spin', v: Math.log10(0.46 + 1), color: C.green, valText: '0.46' },
        { label: 'Earth→Sun', v: Math.log10(29.8 + 1), color: C.cyan, valText: '29.8' },
        { label: 'M31 Infall', v: Math.log10(110 + 1), color: C.teal, valText: '110' },
        { label: 'Sun→MW', v: Math.log10(230 + 1), color: C.gold, valText: '230' },
        { label: 'MW→CMB', v: Math.log10(627 + 1), color: C.purple, valText: '627' },
        { label: `H₀·${p.distMpc}Mpc`, v: Math.log10(vHubble + 1), color: C.coral, valText: `${Math.round(vHubble)}` },
      ];
      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: 0, xMax: bars.length, yMin: 0, yMax: 4.9,
        xLabel: 'Nested Motion Hierarchy (km/s shown above bars)', yLabel: 'log₁₀(Velocity in km/s)',
        bars,
      });

      return {
        readout: `Bulk Flow = 627 km/s · Hubble @ ${p.distMpc} Mpc = ${vHubble.toLocaleString()} km/s`,
        metrics: [
          { k: 'Local Group → CMB', v: '627 km/s' },
          { k: 'Laniakea Diameter', v: '520 Million ly' },
          { k: `Hubble v (${p.distMpc} Mpc)`, v: `${vHubble.toLocaleString()} km/s` },
          { k: 'Redshift z ≈ v/c', v: (vHubble / 299792).toFixed(4) },
        ],
      };
    },
  };
})();
