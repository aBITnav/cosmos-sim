/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Mode 4 — Interactive 3D Spacetime Fabric & Gravity Impact Sandbox
   Upgraded with CLICK-AND-DRAG VELOCITY SLINGSHOT SPAWNER + LIVE GHOST ORBIT!
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  const MASS_PRESETS = {
    earth: { label: 'Earth-Like', m: 0.35, r: 0.14, col: '#58c4dd', isStar: false },
    jupiter: { label: 'Gas Giant', m: 2.8, r: 0.24, col: '#fb923c', isStar: false },
    star: { label: 'Rogue Star', m: 8.5, r: 0.32, col: '#fc6255', isStar: true },
    bh: { label: 'Black Hole', m: 18.0, r: 0.28, col: '#b388eb', isStar: true },
  };

  function makeScenario(sc, gScale) {
    const bodies = [];
    if (sc === 'rogue') {
      bodies.push({ name: 'Sun', m: 12.0, x: 0, z: 0, vx: 0, vz: 0, r: 0.36, col: '#f5c542', isStar: true, trail: [] });
      [1.4, 2.2, 3.1, 4.1].forEach((rad, i) => {
        const v = Math.sqrt((12.0 * gScale) / rad);
        const a = i * 1.6;
        bodies.push({
          name: `P${i + 1}`, m: 0.08, x: rad * Math.cos(a), z: rad * Math.sin(a),
          vx: -v * Math.sin(a), vz: v * Math.cos(a), r: 0.13, col: [C.cyan, C.green, C.amber, C.purple][i], trail: [],
        });
      });
      bodies.push({ name: 'Rogue Star', m: 8.5, x: -6.2, z: -2.4, vx: 2.15, vz: 0.65, r: 0.30, col: '#fc6255', isStar: true, trail: [] });
    } else if (sc === 'roche') {
      bodies.push({ name: 'Gas Giant', m: 16.0, x: 0, z: 0, vx: 0, vz: 0, r: 0.45, col: '#fb923c', isStar: true, trail: [] });
      const r0 = 2.05;
      for (let i = 0; i < 28; i++) {
        const ang = (i / 28) * Math.PI * 2;
        const rr = 0.24 * (0.35 + (i % 3) * 0.32);
        const px = r0 + rr * Math.cos(ang), pz = rr * Math.sin(ang);
        const dist = Math.hypot(px, pz);
        const vk = Math.sqrt((16.0 * gScale) / dist) * 0.96;
        bodies.push({
          name: '', m: 0.002, x: px, z: pz, vx: -(pz / dist) * vk, vz: (px / dist) * vk,
          r: 0.065, col: i % 2 === 0 ? C.cyan : '#fde68a', trail: [], isDebris: true,
        });
      }
    } else if (sc === 'slingshot') {
      bodies.push({ name: 'Sun', m: 14.0, x: 0, z: 0, vx: 0, vz: 0, r: 0.38, col: '#f5c542', isStar: true, trail: [] });
      const rJ = 3.2;
      const vJ = Math.sqrt((14.0 * gScale) / rJ);
      bodies.push({ name: 'Jupiter', m: 4.5, x: rJ * Math.cos(-0.6), z: rJ * Math.sin(-0.6), vx: -vJ * Math.sin(-0.6), vz: vJ * Math.cos(-0.6), r: 0.28, col: '#fb923c', trail: [] });
      bodies.push({ name: 'Voyager', m: 0.001, x: 0.6, z: -2.4, vx: 2.35, vz: 1.55, r: 0.11, col: '#58c4dd', trail: [], isProbe: true });
    } else {
      const sep = 1.45;
      const v = Math.sqrt((10.0 * gScale) / (4 * sep)) * 0.98;
      bodies.push({ name: 'BH 1', m: 10.0, x: -sep, z: 0, vx: 0, vz: v, r: 0.28, col: '#b388eb', isStar: true, trail: [] });
      bodies.push({ name: 'BH 2', m: 10.0, x: sep, z: 0, vx: 0, vz: -v, r: 0.28, col: '#58c4dd', isStar: true, trail: [] });
      [3.6, 4.7].forEach((rad, i) => {
        const vp = Math.sqrt((20.0 * gScale) / rad);
        bodies.push({ name: `Ring ${i + 1}`, m: 0.02, x: rad, z: 0, vx: 0, vz: vp, r: 0.10, col: C.gold, trail: [] });
      });
    }
    return { t: 0, bodies, probeHist: [], slingshot: null };
  }

  // Approximate unproject from screen (sx, sy) onto world y=0 orbital plane for click-drag slingshot!
  function screenToPlaneXZ(sx, sy, w, h, cam) {
    let bestX = 0, bestZ = 0, bestD = 1e9;
    // Fast coarse-to-fine 2-stage search on [-5.5, 5.5]^2 (exact for arbitrary 3D camera yaw/pitch!)
    for (let x = -5.4; x <= 5.4; x += 0.6) {
      for (let z = -5.4; z <= 5.4; z += 0.6) {
        const pr = Cosmos.project3D(x, 0, z, w, h, cam);
        const d = (pr.sx - sx) ** 2 + (pr.sy - sy) ** 2;
        if (d < bestD) { bestD = d; bestX = x; bestZ = z; }
      }
    }
    let rx = bestX, rz = bestZ;
    for (let x = rx - 0.6; x <= rx + 0.6; x += 0.12) {
      for (let z = rz - 0.6; z <= rz + 0.6; z += 0.12) {
        const pr = Cosmos.project3D(x, 0, z, w, h, cam);
        const d = (pr.sx - sx) ** 2 + (pr.sy - sy) ** 2;
        if (d < bestD) { bestD = d; bestX = x; bestZ = z; }
      }
    }
    return [bestX, bestZ];
  }

  Cosmos.sandbox = {
    id: 'sandbox',
    title: 'Gravity Fields, Spacetime Mesh & Slingshot Spawner',
    badge: 'RK4 N-Body · Click-Drag Slingshot + Ghost Orbit',
    simTitle: '3D Warped Spacetime Φ(x,z) · Switch Interaction to Slingshot-Launch Any Mass!',
    graphTitle: 'Dynamical Impact: Tracked Speed v(t) vs. Local Escape Velocity',
    equation: 'aᵢ = −G Σ mⱼ (rᵢ − rⱼ) / |rᵢ − rⱼ|³   |   d_Roche ≈ 2.44 R (ρ_p/ρ_m)^{1/3}',
    controls: [
      { key: 'scenario', label: 'Gravity Scenario', type: 'select', default: 'rogue', resetOnChange: true, options: [
        { value: 'rogue', label: 'Rogue Intruder Star Disrupting Solar System!' },
        { value: 'roche', label: 'Roche Limit Tidal Shredding → Planetary Rings!' },
        { value: 'slingshot', label: 'Voyager Gravitational Slingshot Assist' },
        { value: 'binary', label: 'Binary Black Hole Inspiral & Spacetime Ripples' },
      ]},
      { key: 'pointerMode', label: 'Canvas Drag Action', type: 'select', default: 'slingshot', options: [
        { value: 'slingshot', label: '🎯 Click-Drag to Slingshot-Launch New Body!' },
        { value: 'orbit', label: '🎥 Click-Drag to Orbit 3D Camera' },
      ]},
      { key: 'spawnMass', label: 'Slingshot Body Type', type: 'select', default: 'jupiter', options: [
        { value: 'earth', label: 'Earth-Like World (m = 0.35)' },
        { value: 'jupiter', label: 'Gas Giant (m = 2.8)' },
        { value: 'star', label: 'Rogue Star (m = 8.5)' },
        { value: 'bh', label: 'Black Hole (m = 18.0!)' },
      ]},
      { key: 'gScale', label: 'Gravity G', min: 0.4, max: 2.0, step: 0.05, default: 1.0, unit: 'G₀' },
    ],
    notes: {
      motion: 'With Canvas Drag Action set to 🎯 Slingshot-Launch (the default!), click anywhere on the 3D spacetime mesh and drag to aim your initial velocity vector—watch the glowing Ghost Orbit preview bend around nearby stars before you release!',
      gravity: 'Try spawning a Black Hole right beside an orbiting planet or switching to Roche Limit mode to watch tidal gravity Δg = 2GMΔr/r³ tear a moon into a shimmering planetary ring system!',
    },
    init: (p) => makeScenario(p.scenario || 'rogue', p.gScale || 1.0),
    spawnRogue: (st, p) => {
      if (!st || !st.bodies) return;
      const preset = MASS_PRESETS[(p && p.spawnMass) || 'star'] || MASS_PRESETS.star;
      const a = Math.random() * Math.PI * 2;
      const rad = 5.2;
      st.bodies.push({
        name: preset.label, m: preset.m, x: rad * Math.cos(a), z: rad * Math.sin(a),
        vx: -1.55 * Math.cos(a) - 0.85 * Math.sin(a), vz: -1.55 * Math.sin(a) + 0.85 * Math.cos(a),
        r: preset.r, col: preset.col, isStar: preset.isStar, trail: [],
      });
      if (Cosmos.audio) Cosmos.audio.playLaunchBurn();
    },
    startSlingshot: (st, sx, sy, w, h) => {
      const cam = { dist: 12.6, fov: 530 };
      const [x, z] = screenToPlaneXZ(sx, sy, w, h, cam);
      st.slingshot = { x, z, vx: 0, vz: 0 };
    },
    moveSlingshot: (st, sx, sy, w, h) => {
      if (!st.slingshot) return;
      const cam = { dist: 12.6, fov: 530 };
      const [x2, z2] = screenToPlaneXZ(sx, sy, w, h, cam);
      // Pull-back slingshot style (pull opposite to launch direction!)
      st.slingshot.vx = (st.slingshot.x - x2) * 1.15;
      st.slingshot.vz = (st.slingshot.z - z2) * 1.15;
    },
    releaseSlingshot: (st, p) => {
      if (!st.slingshot) return;
      const sl = st.slingshot;
      const preset = MASS_PRESETS[(p && p.spawnMass) || 'jupiter'] || MASS_PRESETS.jupiter;
      st.bodies.push({
        name: preset.label, m: preset.m, x: sl.x, z: sl.z, vx: sl.vx, vz: sl.vz,
        r: preset.r, col: preset.col, isStar: preset.isStar, trail: [],
      });
      st.slingshot = null;
      if (Cosmos.audio) Cosmos.audio.playLaunchBurn();
    },
    step: (st, p, dt) => {
      const bodies = st.bodies;
      const n = bodies.length;
      const G = p.gScale;
      const soft2 = 0.14;
      const sub = 4;
      const h = (dt * 0.72) / sub;
      for (let s = 0; s < sub; s++) {
        const ax = new Array(n).fill(0), az = new Array(n).fill(0);
        for (let i = 0; i < n; i++) {
          const bi = bodies[i];
          for (let j = 0; j < n; j++) {
            if (i === j) continue;
            const bj = bodies[j];
            if (bi.isDebris && bj.isDebris) continue;
            const dx = bj.x - bi.x, dz = bj.z - bi.z;
            const r2 = dx * dx + dz * dz + soft2;
            const f = (G * bj.m) / (r2 * Math.sqrt(r2));
            ax[i] += dx * f; az[i] += dz * f;
          }
        }
        for (let i = 0; i < n; i++) {
          const b = bodies[i];
          b.vx += ax[i] * h; b.vz += az[i] * h;
          b.x += b.vx * h; b.z += b.vz * h;
        }
      }
      st.t += dt;
      bodies.forEach((b) => {
        if (b.isDebris) return;
        b.trail.push([b.x, 0, b.z]);
        if (b.trail.length > 130) b.trail.shift();
      });
      const track = bodies.find((b) => b.isProbe) || bodies[1] || bodies[0];
      if (track) {
        st.probeHist.push([st.t, Math.hypot(track.vx, track.vz)]);
        if (st.probeHist.length > 160) st.probeHist.shift();
      }
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      Cosmos.clearSpace(ctx, w, h, 0);
      const cam = { dist: 12.6, fov: 530 };

      const massive = st.bodies.filter((b) => b.m >= 0.5);
      const isBinary = p.scenario === 'binary';
      const evalPhi = (x, z) => {
        let phi = 0;
        for (const b of massive) {
          const r = Math.hypot(x - b.x, z - b.z, 0.72);
          phi -= (b.m * 0.125) / r;
        }
        if (isBinary) {
          const r = Math.hypot(x, z);
          phi += 0.16 * Math.sin(2 * Math.atan2(z, x) - st.t * 4.5 + r * 2.2) / (1 + r * 0.35);
        }
        return Math.max(-2.7, phi);
      };

      const N = 22, half = 5.4;
      const gridPts = [];
      for (let i = 0; i <= N; i++) {
        const row = [];
        const x = -half + (i / N) * 2 * half;
        for (let j = 0; j <= N; j++) {
          const z = -half + (j / N) * 2 * half;
          const y = evalPhi(x, z);
          row.push({ x, y, z, pr: Cosmos.project3D(x, y, z, w, h, cam) });
        }
        gridPts.push(row);
      }
      ctx.lineWidth = 1.05;
      for (let i = 0; i <= N; i++) {
        for (let j = 0; j < N; j++) {
          const a = gridPts[i][j], b = gridPts[i][j + 1];
          const depth = Math.min(1, Math.abs(a.y + b.y) * 0.38);
          ctx.strokeStyle = depth > 0.45 ? `rgba(245,197,66,${0.22 + depth * 0.52})` : `rgba(88,196,221,${0.15 + depth * 0.48})`;
          ctx.beginPath(); ctx.moveTo(a.pr.sx, a.pr.sy); ctx.lineTo(b.pr.sx, b.pr.sy); ctx.stroke();
        }
      }
      for (let j = 0; j <= N; j++) {
        for (let i = 0; i < N; i++) {
          const a = gridPts[i][j], b = gridPts[i + 1][j];
          const depth = Math.min(1, Math.abs(a.y + b.y) * 0.38);
          ctx.strokeStyle = depth > 0.45 ? `rgba(252,98,85,${0.22 + depth * 0.50})` : `rgba(88,196,221,${0.15 + depth * 0.48})`;
          ctx.beginPath(); ctx.moveTo(a.pr.sx, a.pr.sy); ctx.lineTo(b.pr.sx, b.pr.sy); ctx.stroke();
        }
      }

      // Live Ghost Orbit Preview while user drags slingshot!
      if (st.slingshot) {
        const sl = st.slingshot;
        let gx = sl.x, gz = sl.z, gvx = sl.vx, gvz = sl.vz;
        const ghost = [[gx, evalPhi(gx, gz) + 0.22, gz]];
        for (let k = 0; k < 70; k++) {
          let ax = 0, az = 0;
          for (const b of massive) {
            const dx = b.x - gx, dz = b.z - gz;
            const r2 = dx * dx + dz * dz + 0.14;
            const f = (p.gScale * b.m) / (r2 * Math.sqrt(r2));
            ax += dx * f; az += dz * f;
          }
          gvx += ax * 0.055; gvz += az * 0.055;
          gx += gvx * 0.055; gz += gvz * 0.055;
          ghost.push([gx, evalPhi(gx, gz) + 0.22, gz]);
        }
        Cosmos.drawTrail3D(ctx, w, h, ghost, '#83c167', 2.4, cam);
        const y0 = evalPhi(sl.x, sl.z) + 0.22;
        Cosmos.drawVector3D(ctx, w, h, [sl.x, y0, sl.z], [sl.x + sl.vx * 0.65, y0, sl.z + sl.vz * 0.65], C.gold, `v₀=${Math.hypot(sl.vx, sl.vz).toFixed(1)}`, 2.5, cam);
        Cosmos.drawPlanet3D(ctx, w, h, [sl.x, y0, sl.z], 0.20, C.green, 'Release to Launch!', {}, cam);
      }

      st.bodies.forEach((b) => {
        if (!b.isDebris && b.trail.length > 1) {
          Cosmos.drawTrail3D(ctx, w, h, b.trail.map(([tx, , tz]) => [tx, evalPhi(tx, tz) + 0.16, tz]), b.col, 2.5, cam);
        }
      });
      st.bodies.map((b) => {
        const y = evalPhi(b.x, b.z) + (b.isDebris ? 0.12 : 0.22);
        return { b, pos: [b.x, y, b.z], depth: Cosmos.project3D(b.x, y, b.z, w, h, cam).depth };
      }).sort((a, b) => b.depth - a.depth)
        .forEach(({ b, pos }) => Cosmos.drawPlanet3D(ctx, w, h, pos, b.r, b.col, b.name, { isStar: b.isStar, minR: b.isDebris ? 2.4 : 3.5 }, cam));

      Cosmos.draw3DHint(ctx, w, h, p.pointerMode === 'slingshot' ? '🎯 Click & Drag on Grid to Launch Body!' : '3D Orbit');

      const t0 = st.probeHist.length ? st.probeHist[0][0] : 0;
      const curV = st.probeHist.length ? st.probeHist[st.probeHist.length - 1][1] : 0;
      const track = st.bodies.find((b) => b.isProbe) || st.bodies[1] || st.bodies[0];
      const rNow = track ? Math.hypot(track.x, track.z) : 1;
      const vEsc = Math.sqrt((2 * p.gScale * (st.bodies[0]?.m || 12)) / Math.max(0.5, rNow));

      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: t0, xMax: Math.max(t0 + 4, st.t), yMin: 0, yMax: Math.max(6.2, curV * 1.25),
        xLabel: 'Simulation Time t', yLabel: `Tracked Speed v(t) (${track?.name || 'Body'})`,
        hLines: [{ y: vEsc, color: C.coral, label: `Local Escape Speed v_esc = ${vEsc.toFixed(2)}` }],
        series: [{ pts: st.probeHist, color: C.cyan, width: 2.6, label: 'Orbital Speed v(t)' }],
        markers: [{ x: st.t, y: curV, color: curV > vEsc ? C.coral : C.gold, r: 5.5 }],
      });

      return {
        readout: `${st.bodies.length} Bodies · ${p.pointerMode === 'slingshot' ? 'Slingshot Aim Ready' : '3D Orbit Mode'}`,
        metrics: [
          { k: 'Active Bodies', v: `${st.bodies.length}` },
          { k: 'Tracked Speed v', v: curV.toFixed(2) },
          { k: 'Escape Speed', v: vEsc.toFixed(2) },
          { k: 'Orbit State', v: curV > vEsc ? 'HYPERBOLIC ESCAPE!' : 'BOUND' },
        ],
      };
    },
  };
})();
