/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Mode 7 — 3D Stellar Lifecycle, Core-Collapse Supernova, Millisecond Pulsar
   & Live Hertzsprung–Russell (HR) Diagram
   ========================================================================== */
(() => {
  const C = Cosmos.COLORS;

  function tempToColor(T) {
    if (T > 16000) return '#67e8f9';
    if (T > 9500) return '#bfdbfe';
    if (T > 6200) return '#fef9c3';
    if (T > 4800) return '#f5c542';
    if (T > 3600) return '#fb923c';
    return '#fc6255';
  }

  Cosmos.stellar = {
    id: 'stellar',
    title: 'Stellar Lifecycle, Supernova, Spinning Pulsar & HR Diagram',
    badge: 'Stellar Astrophysics · 0.5 M☉ → 40 M☉',
    simTitle: '3D Evolution: Main Sequence → Red Giant → Supernova / Pulsar / Black Hole',
    graphTitle: 'Live Hertzsprung–Russell (HR) Diagram (Hot Blue Left → Cool Red Right)',
    equation: 'τ_MS ≈ 10 Gyr · (M / M_☉)⁻²·⁵   |   L ∝ M³·⁵   (Massive Stars Die Young!)',
    controls: [
      { key: 'mass', label: 'Initial Stellar Mass (M / M☉)', min: 0.6, max: 35.0, step: 0.2, default: 14.0, unit: 'M☉' },
      { key: 'ageFrac', label: 'Lifecycle Stage (0=Birth → 1=Remnant)', min: 0.0, max: 1.0, step: 0.01, default: 0.0, unit: '' },
      { key: 'autoEvo', label: 'Auto-Advance Evolution', type: 'select', default: 'on', options: [
        { value: 'on', label: 'Auto-Play Full Lifecycle Loop' },
        { value: 'manual', label: 'Manual Stage Scrubbing' },
      ]},
    ],
    notes: {
      motion: 'Watch how initial mass M decides a star’s cosmic destiny! Sun-like stars (< 8 M☉) swell into Red Giants, gently shed a glowing Planetary Nebula, and cool as White Dwarfs. Massive stars (8–20 M☉) detonate in Core-Collapse Supernovae leaving a rapidly spinning Millisecond Pulsar sweeping twin relativistic lighthouse beams—while > 20 M☉ collapses straight into a Black Hole!',
      gravity: 'Stellar lifetime scales brutally as τ ∝ M⁻²·⁵: our 1 M☉ Sun burns steadily for 10 Billion years, whereas a 20 M☉ blue supergiant races through its entire nuclear fuel in just ~6 Million years!',
    },
    init: () => ({ t: 0, evo: 0.05 }),
    step: (st, p, dt) => {
      st.t += dt;
      if (p.autoEvo === 'on') {
        st.evo = (st.evo + dt * 0.085) % 1.0;
      } else {
        st.evo = p.ageFrac;
      }
    },
    render: (sim, gr, st, p) => {
      const { ctx, w, h } = sim;
      Cosmos.clearSpace(ctx, w, h, 0);
      const cam = { dist: 9.2, fov: 520 };
      const M = p.mass;
      const u = st.evo;

      // Determine Phase, Surface Temp (K), Log10(L/Lsun), Visual Radius, and Fate!
      const isSupernova = M >= 8.0;
      const isBH = M >= 20.0;
      const msT = Math.min(34000, 5778 * Math.pow(M, 0.52));
      const msLogL = 3.5 * Math.log10(M);
      let phase = '', T = msT, logL = msLogL, rStar = 0.65 + Math.log10(M + 1) * 0.45;
      let shellR = 0, showPulsar = false, showBH = false;

      if (u < 0.42) {
        phase = 'Main Sequence (H → He Fusion)';
        rStar *= (0.95 + u * 0.25);
      } else if (u < 0.72) {
        const k = (u - 0.42) / 0.30;
        phase = isSupernova ? 'Red Supergiant (He/C/O/Fe Core!)' : 'Red Giant Branch';
        T = msT * (1 - k * 0.62) + 3300 * k * 0.62;
        logL = msLogL + k * (isSupernova ? 1.4 : 2.8);
        rStar = rStar * (1 + k * 1.45);
      } else if (u < 0.84) {
        const k = (u - 0.72) / 0.12;
        phase = isSupernova ? 'CORE-COLLAPSE SUPERNOVA!!' : 'Planetary Nebula Ejection';
        shellR = 0.6 + k * 4.0;
        rStar = Math.max(0.18, rStar * (1 - k * 0.85));
        T = isSupernova ? 32000 : 24000;
        logL = isSupernova ? 6.2 : 3.2;
      } else {
        const k = (u - 0.84) / 0.16;
        shellR = 4.6 + k * 1.6;
        if (isBH) {
          phase = 'Stellar-Mass Black Hole';
          showBH = true; rStar = 0.42; T = 10000; logL = -2.2;
        } else if (isSupernova) {
          phase = 'Spinning Millisecond Pulsar (Neutron Star!)';
          showPulsar = true; rStar = 0.22; T = 28000; logL = -1.6;
          if (Cosmos.audio) Cosmos.audio.playPulsarTick(2.5);
        } else {
          phase = 'Cooling White Dwarf (Electron Degeneracy)';
          rStar = 0.24; T = 18000 - k * 6000; logL = -2.4 - k * 0.6;
        }
      }

      // Draw expanding Supernova Shockwave or Planetary Nebula Shell
      if (shellR > 0.2) {
        const prC = Cosmos.project3D(0, 0, 0, w, h, cam);
        const rr = shellR * prC.scale;
        ctx.save();
        ctx.strokeStyle = isSupernova ? 'rgba(252, 98, 85, 0.72)' : 'rgba(88, 196, 221, 0.65)';
        ctx.lineWidth = isSupernova ? 4.5 : 3.0;
        ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(prC.sx, prC.sy, rr, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(179, 136, 235, 0.42)'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(prC.sx, prC.sy, rr * 0.82, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Render Central Star / Pulsar / Black Hole
      if (showBH) {
        const pr = Cosmos.project3D(0, 0, 0, w, h, cam);
        const rPx = rStar * pr.scale;
        ctx.save();
        ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.shadowColor = C.gold; ctx.shadowBlur = 22;
        ctx.beginPath(); ctx.ellipse(pr.sx, pr.sy, rPx * 2.5, rPx * 0.72, -0.25, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#000000'; ctx.strokeStyle = '#58c4dd'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pr.sx, pr.sy, rPx, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (showPulsar) {
        // Spinning misaligned relativistic lighthouse jets!
        const spin = st.t * 7.5;
        const jx = 3.2 * Math.sin(0.55) * Math.cos(spin);
        const jy = 3.2 * Math.cos(0.55);
        const jz = 3.2 * Math.sin(0.55) * Math.sin(spin);
        Cosmos.drawVector3D(ctx, w, h, [0, 0, 0], [jx, jy, jz], '#67e8f9', 'Relativistic Jet', 3.4, cam);
        Cosmos.drawVector3D(ctx, w, h, [0, 0, 0], [-jx, -jy, -jz], '#67e8f9', '', 3.4, cam);
        Cosmos.drawPlanet3D(ctx, w, h, [0, 0, 0], rStar, '#67e8f9', 'Neutron Star', { isStar: true }, cam);
      } else {
        Cosmos.drawPlanet3D(ctx, w, h, [0, 0, 0], rStar, tempToColor(T), phase.split(' ')[0], { isStar: true }, cam);
      }

      ctx.fillStyle = C.gold; ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(`Phase: ${phase} (M = ${M.toFixed(1)} M☉)`, 14, 22);
      Cosmos.draw3DHint(ctx, w, h, `Progress ${(u * 100).toFixed(0)}%`);

      // Right Graph: Hertzsprung–Russell (HR) Diagram (X = -log10(T) so HOT is LEFT, COOL is RIGHT!)
      const msCurve = [];
      for (let m = 0.3; m <= 35; m *= 1.25) {
        const tm = Math.min(35000, 5778 * Math.pow(m, 0.52));
        msCurve.push([-Math.log10(tm), 3.5 * Math.log10(m)]);
      }
      const curX = -Math.log10(Math.max(2500, T));
      Cosmos.drawPlot(gr.ctx, gr.w, gr.h, {
        xMin: -4.6, xMax: -3.4, yMin: -3.5, yMax: 6.5,
        xLabel: 'Surface Temperature (HOT 40,000 K Left → COOL 2,500 K Right)',
        yLabel: 'log₁₀(Luminosity L / L☉)',
        xFmt: (v) => `${Math.round(Math.pow(10, -v) / 1000)}kK`,
        series: [{ pts: msCurve, color: 'rgba(88,196,221,0.55)', width: 2.2, dashed: true, label: 'Main Sequence' }],
        markers: [
          { x: -Math.log10(5778), y: 0, color: C.muted, r: 4, label: 'Sun (1 M☉)' },
          { x: curX, y: Math.max(-3.3, Math.min(6.3, logL)), color: tempToColor(T), r: 7, label: phase.split(' ')[0] },
        ],
      });

      const lifeGyr = 10 * Math.pow(M, -2.5);
      const lifeStr = lifeGyr >= 1 ? `${lifeGyr.toFixed(2)} Gyr` : `${(lifeGyr * 1000).toFixed(1)} Myr`;
      return {
        readout: `${phase} · MS Lifetime ${lifeStr}`,
        metrics: [
          { k: 'Initial Mass', v: `${M.toFixed(1)} M☉` },
          { k: 'MS Lifetime', v: lifeStr },
          { k: 'Surface Temp', v: `${Math.round(T).toLocaleString()} K` },
          { k: 'Final Fate', v: isBH ? 'BLACK HOLE' : isSupernova ? 'PULSAR (SUPERNOVA)' : 'WHITE DWARF' },
        ],
      };
    },
  };
})();
