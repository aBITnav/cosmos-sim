/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Cosmos Sim — Zero-Dependency Web Audio Cosmic Sonification Engine
     • LIGO GW150914 Gravitational-Wave Chirp
     • Millisecond Pulsar Radio Lighthouse Ticks
     • TRAPPIST-1 Orbital Resonance Harmonic Chords
   ========================================================================== */
(() => {
  let ctx = null;
  let enabled = false;
  let lastPulse = 0;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, dur = 0.14, gainVal = 0.08, type = 'sine', endFreq = null) {
    if (!enabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  Cosmos.audio = {
    isEnabled: () => enabled,
    toggle: () => {
      enabled = !enabled;
      if (enabled) {
        ensureCtx();
        playTone(440, 0.18, 0.06, 'sine', 660);
      }
      return enabled;
    },
    playLigoChirp: (omega = 1.8) => {
      if (!enabled) return;
      const now = performance.now();
      if (now - lastPulse < 1400) return;
      lastPulse = now;
      // Authentic rising gravitational-wave frequency sweep ("whoop!")
      playTone(55 * omega, 0.42, 0.11, 'sine', 260 * omega);
    },
    playPulsarTick: (spinRate = 1.0) => {
      if (!enabled) return;
      const now = performance.now();
      const interval = Math.max(85, 360 / Math.max(0.4, spinRate));
      if (now - lastPulse < interval) return;
      lastPulse = now;
      playTone(980, 0.032, 0.055, 'triangle', 320);
    },
    playResonanceNote: (idx) => {
      if (!enabled) return;
      const now = performance.now();
      if (now - lastPulse < 260) return;
      lastPulse = now;
      // Pentatonic / TRAPPIST-1 resonant harmonic ratios
      const freqs = [220, 275, 330, 440, 550, 660, 880];
      playTone(freqs[idx % freqs.length], 0.24, 0.05, 'sine');
    },
    playLaunchBurn: () => {
      playTone(180, 0.28, 0.09, 'sawtooth', 95);
    },
  };
})();
