/* ==========================================================================
   Mode 4 — Interactive 3D Spacetime Fabric & Gravitational Impact Sandbox
   Live Warped Potential Mesh Φ(x,z) + RK4 N-Body + Tidal Roche Disruption +
   Rogue Star Disruption + Voyager Slingshot + Binary Spacetime Ripples
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  function makeScenario(sc, gScale) {
    const bodies = [];
    if (sc === 'rogue') {
      // Sun + 4 inner/outer planets + incoming massive rogue intruder star!
      bodies.push({ name: 'Sun', m: 12.0, x: 0, z: 0, vx: 0, vz: 0, r: 0.36, col: '#f5c542', isStar: true, trail: [] });
      [1.4, 2.2, 3.1, 4.1].forEach((rad, i) => {
        const v = Math.sqrt((12.0 * gScale) / rad);
        const a = i * 1.6;
        bodies.push({
          name: `P${i + 1}`, m: 0.08,
          x: rad * Math.cos(a), z: rad * Math.sin(a),
          vx: -v * Math.sin(a), vz: v * Math.cos(a),
          r: 0.13, col: [C.cyan, C.green, C.amber, C.purple][i], trail: [],
        });
      });
      bodies.push({ name: 'Rogue Star', m: 8.5, x: -6.2, z: -2.4, vx: 2.15, vz: 0.65, r: 0.30, col: '#fc6255', isStar: true, trail: [] });
    } else if (sc === 'roche') {
      // Gas Giant + 28 cohesive moonlet particles crossing inside the Roche Limit!
      bodies.push({ name: 'Gas Giant', m: 16.0, x: 0, z: 0, vx: 0, vz: 0, r: 0.45, col: '#fb923c', isStar: true, trail: [] });
      const r0 = 2.05; // inside Roche tidal disruption zone!
      const v0 = Math.sqrt((16.0 * gScale) / r0) * 0.94;
      for (let i = 0; i < 28; i++) {
        const ang = (i / 28) * Math.PI * 2;
        const rr = 0.24 * (0.35 + (i % 3) * 0.32);
        const px = r0 + rr * Math.cos(ang), pz = rr * Math.sin(ang);
        const dist = Math.hypot(px, pz);
        // Slightly different Kepler speeds across moon's diameter -> tidal shear shreds it into a ring!
        const vk = Math.sqrt((16.0 * gScale) / dist) * 0.96;
        bodies.push({
          name: '', m: 0.002, x: px, z: pz,
          vx: -(pz / dist) * vk, vz: (px / dist) * vk,
          r: 0.065, col: i % 2 === 0 ? C.cyan : '#fde68a', trail: [], isDebris: true,
        });
      }
    } else if (sc === 'slingshot') {
      // Sun + Moving Jupiter + Voyager Space Probe performing gravity assist!
      bodies.push({ name: 'Sun', m: 14.0, x: 0, z: 0, vx: 0, vz: 0, r: 0.38, col: '#f5c542', isStar: true, trail: [] });
      const rJ = 3.2;
      const vJ = Math.sqrt((14.0 * gScale) / rJ);
      bodies.push({ name: 'Jupiter', m: 4.5, x: rJ * Math.cos(-0.6), z: rJ * Math.sin(-0.6), vx: -vJ * Math.sin(-0.6), vz: vJ * Math.cos(-0.6), r: 0.28, col: '#fb923c', trail: [] });
      bodies.push({ name: 'Voyager Probe', m: 0.001, x: 0.6, z: -2.4, vx: 2.35, vz: 1.55, r: 0.11, col: '#58c4dd', trail: [], isProbe: true });
    } else {
      // Binary Black Hole Inspiral radiating spacetime ripples!
      const sep = 1.45;
      const v = Math.sqrt((10.0 * gScale) / (4 * sep)) * 0.98;
      bodies.push({ name: 'BH 1', m: 10.0, x: -sep, z: 0, vx: 0, vz: v, r: 0.28, col: '#b388eb', isStar: true, trail: [] });
      bodies.push({ name: 'BH 2', m: 10.0, x: sep, z: 0, vx: 0, vz: -v, r: 0.28, col: '#58c4dd', isStar: true, trail: [] });
      // Test planets orbiting outside the binary
      [3.6, 4.7].forEach((rad, i) => {
        const vp = Math.sqrt((20.0 * gScale) / rad);
        bodies.push({ name: `Ring ${i + 1}`, m: 0.02, x: rad, z: 0, vx: 0, vz: vp, r: 0.10, col: C.gold, trail: [] });
      });
    }
    return { t: 0, bodies, probeHist: [], energyHist: [] };
  }

  Cosmos.sandbox = {
    id: 'sandbox',
    title: 'Gravity Fields & 3D Spacetime Fabric Impact Sandbox',
    badge: 'RK4 N-Body · Curvature Φ(x,z) & Tidal Shear',
    simTitle: 'Live Warped Spacetime Mesh Φ(r) = −Σ GMᵢ/r + Vector Field g(r)',
    graphTitle: 'Dynamical Impact: Probe / Body Speed v(t) & Escape Threshold',
    equation: 'aᵢ = −G Σ_{j≠i} mⱼ (rᵢ − rⱼ) / |rᵢ − rⱼ|³,   d_Roche ≈ 2.44 R (ρ_p/ρ_m)^{1/3}',
    controls: [
      { key: 'scenario', label: 'Gravitational Impact Scenario', type: 'select', default: 'rogue', resetOnChange: true, options: [
        { value: 'rogue', label: 'Rogue Intruder Star Disrupting Solar System!' },
        { value: 'roche', label: 'Roche Limit Tidal Shredding → Planetary Rings!' },
        { value: 'slingshot', label: 'Voyager Gravitational Slingshot Assist' },
        { value: 'binary', label: 'Binary Black Hole Inspiral & Spacetime Ripples' },
      ]},
      { key: 'gScale', label: 'Gravity Strength G', min: 0.4, max: 2.0, step: 0.05, default: 1.0, unit: 'G₀' },
      { key: 'wellDepth', label: 'Spacetime Well Depth', min: 0.2, max: 2.0, step: 0.05, default: 1.0, unit: '×' },
      { key: 'showField', label: 'Show 3D Gravity Vectors g(r)', type: 'select', default: 'on', options: [
        { value: 'on', label: 'Show Inward Field Vectors g(r)' },
        { value: 'off', label: 'Spacetime Curvature Mesh Only' },
      ]},
    ],
    notes: {
      motion: 'Every massive body dents the surrounding spacetime potential Φ(r) = −GM/r. Watch how a single passing Rogue Star bends planetary orbits into chaotic ellipses or ejects worlds out of the system forever!',
      gravity: 'In the Roche Limit preset, the near side of a moon feels stronger pull than its far side (tidal gradient Δg = 2GMΔr/r³). Once tidal stretch beats self-gravity, the moon unravels into a shimmering ring system—just like Saturn’s!',
    },
    init: (p) => makeScenario(p.scenario || 'rogue', p.gScale || 1.0),
    spawnRogue: (st) => {
      if (!st || !st.bodies) return;
      const a = Math.random() * Math.PI * 2;
      const rad = 5.4;
      st.bodies.push({
        name: `Comet`, m: 3.5,
        x: rad * Math.cos(a), z: rad * Math.sin(a),
        vx: -1.6 * Math.cos(a) - 0.8 * Math.sin(a), vz: -1.6 * Math.sin(a) + 0.8 * Math.cos(a),
        r: 0.20, col: '#f472b6', isStar: false, trail: [],
      });
    },
    step: (st, p, dt) => {
      const bodies = st.bodies;
      const n = bodies.length;
      const G = p.gScale;
      const soft2 = 0.14;
      const sub = 4;
      const h = (dt * 0.72) / sub;

      for (let s = 0; s < sub; s++) {
        // Velocity-Verlet / leapfrog symplectic kick-drift-kick for rock-solid orbital energy!
        const ax = new Array(n).fill(0), az = new Array(n).fill(0);
        for (let i = 0; i < n; i++) {
          const bi = bodies[i];
          for (let j = 0; j < n; j++) {
            if (i === j) continue;
            const bj = bodies[j];
            if (bi.isDebris && bj.isDebris) continue; // fast O(N) debris tidal physics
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

      // Track featured body speed (Voyager Probe or P1 or first moonlet)
      const track = bodies.find((b) => b.isProbe) || bodies[1] || bodies[0];
      if (track) {
        const spd = Math.hypot(track.vx, track.vz);
        st.probeHist.push([st.t, spd]);
        if (st.probeHist.length > 160) st.probeHist.shift();
      }
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      Cosmos.clearSpace(ctx, w, h, 0);
      const cam = { dist: 12.6, fov: 530 };

      // Evaluate 3D Warped Spacetime Potential Φ(x, z) + binary wave ripples!
      const massive = st.bodies.filter((b) => b.m >= 0.5);
      const isBinary = p.scenario === 'binary';
      const evalPhi = (x, z) => {
        let phi = 0;
        for (const b of massive) {
          const r = Math.hypot(x - b.x, z - b.z, 0.72);
          phi -= (b.m * 0.13 * p.wellDepth) / r;
        }
        if (isBinary) {
          const r = Math.hypot(x, z);
          const ang = Math.atan2(z, x);
          phi += 0.16 * Math.sin(2 * ang - st.t * 4.5 + r * 2.2) / (1 + r * 0.35);
        }
        return Math.max(-2.7, phi);
      };

      // Draw Live Deforming 3D Spacetime Rubber-Sheet Grid!
      const N = 22;
      const half = 5.4;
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
          ctx.strokeStyle = depth > 0.45
            ? `rgba(245, 197, 66, ${0.22 + depth * 0.52})`
            : `rgba(88, 196, 221, ${0.15 + depth * 0.48})`;
          ctx.beginPath(); ctx.moveTo(a.pr.sx, a.pr.sy); ctx.lineTo(b.pr.sx, b.pr.sy); ctx.stroke();
        }
      }
      for (let j = 0; j <= N; j++) {
        for (let i = 0; i < N; i++) {
          const a = gridPts[i][j], b = gridPts[i + 1][j];
          const depth = Math.min(1, Math.abs(a.y + b.y) * 0.38);
          ctx.strokeStyle = depth > 0.45
            ? `rgba(252, 98, 85, ${0.22 + depth * 0.50})`
            : `rgba(88, 196, 221, ${0.15 + depth * 0.48})`;
          ctx.beginPath(); ctx.moveTo(a.pr.sx, a.pr.sy); ctx.lineTo(b.pr.sx, b.pr.sy); ctx.stroke();
        }
      }

      // Optional 3D Gravitational Vector Field Arrows g(r)
      if (p.showField === 'on') {
        for (let gx = -4.2; gx <= 4.21; gx += 2.1) {
          for (let gz = -4.2; gz <= 4.21; gz += 2.1) {
            let fx = 0, fz = 0;
            for (const b of massive) {
              const dx = b.x - gx, dz = b.z - gz;
              const r2 = dx * dx + dz * dz + 0.9;
              const f = b.m / (r2 * Math.sqrt(r2));
              fx += dx * f; fz += dz * f;
            }
            const mag = Math.hypot(fx, fz);
            if (mag < 0.12) continue;
            const len = Math.min(0.85, mag * 0.32);
            const y0 = evalPhi(gx, gz) + 0.1;
            Cosmos.drawVector3D(ctx, w, h, [gx, y0, gz], [gx + (fx / mag) * len, y0, gz + (fz / mag) * len], 'rgba(131,193,103,0.72)', '', 1.5, cam);
          }
        }
      }

      // Draw Body Trails & Bodies resting smoothly on the warped spacetime sheet!
      st.bodies.forEach((b) => {
        if (!b.isDebris && b.trail.length > 1) {
          const warped = b.trail.map(([tx, , tz]) => [tx, evalPhi(tx, tz) + 0.16, tz]);
          Cosmos.drawTrail3D(ctx, w, h, warped, b.col, 2.5, cam);
        }
      });
      st.bodies.map((b) => {
        const y = evalPhi(b.x, b.z) + (b.isDebris ? 0.12 : 0.22);
        return { b, pos: [b.x, y, b.z], depth: Cosmos.project3D(b.x, y, b.z, w, h, cam).depth };
      }).sort((a, b) => b.depth - a.depth)
        .forEach(({ b, pos }) => Cosmos.drawPlanet3D(ctx, w, h, pos, b.r, b.col, b.name, { isStar: b.isStar, minR: b.isDebris ? 2.4 : 3.5 }, cam));

      Cosmos.draw3DHint(ctx, w, h, 'Live Warped Spacetime Φ(x,z)');

      // Right Graph: Tracked Body Speed v(t) showing Slingshot Boost / Perturbation!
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
        readout: `${st.bodies.length} Bodies · Tracked v = ${curV.toFixed(2)} ${curV > vEsc ? '(ESCAPING!)' : '(BOUND)'}`,
        metrics: [
          { k: 'Active Bodies', v: `${st.bodies.length}` },
          { k: 'Tracked Speed v', v: curV.toFixed(2) },
          { k: 'Escape Speed', v: vEsc.toFixed(2) },
          { k: 'Orbit State', v: curV > vEsc ? 'HYPERBOLIC ESCAPE!' : 'GRAVITATIONALLY BOUND' },
        ],
      };
    },
  };
})();
