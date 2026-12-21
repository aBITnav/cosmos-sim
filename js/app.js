/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Cosmos Sim v2.0 — Unified 9-Mode Controller (with Slingshot & Web Audio)
     Modes: solar | galaxy | cosmicweb | sandbox | missions | exoplanets |
            stellar | shaders | scale
   ========================================================================== */
(() => {
  const MODES_MAP = {
    solar: Cosmos.solar,
    galaxy: Cosmos.galaxy,
    cosmicweb: Cosmos.cosmicWeb,
    sandbox: Cosmos.sandbox,
    missions: Cosmos.missions,
    exoplanets: Cosmos.exoplanets,
    stellar: Cosmos.stellar,
    scale: Cosmos.scaleExplorer,
  };

  const modeTabsEl = document.getElementById('modeTabs');
  const viewSim = document.getElementById('view-sim');
  const viewShaders = document.getElementById('view-shaders');

  const simBadge = document.getElementById('simBadge');
  const simTitle = document.getElementById('simTitle');
  const simLabel = document.getElementById('simCanvasLabel');
  const graphLabel = document.getElementById('graphCanvasLabel');
  const mainEq = document.getElementById('mainEquation');
  const liveReadout = document.getElementById('liveReadout');
  const controlsEl = document.getElementById('controlsContainer');
  const metricsEl = document.getElementById('metricsStrip');
  const notesEl = document.getElementById('notesContainer');
  const simCanvas = document.getElementById('simCanvas');
  const graphCanvas = document.getElementById('graphCanvas');

  const btnPlayPause = document.getElementById('btnPlayPause');
  const btnReset = document.getElementById('btnReset');
  const btnSlowMo = document.getElementById('btnSlowMo');
  const btnAutoSpin = document.getElementById('btnAutoSpin');
  const btnToday = document.getElementById('btnToday');
  const btnSpawnRogue = document.getElementById('btnSpawnRogue');
  const btnLaunchMission = document.getElementById('btnLaunchMission');
  const btnAudio = document.getElementById('btnAudio');
  const inspectorTabsEl = document.getElementById('inspectorTabs');

  // Shader DOM
  const webglCanvas = document.getElementById('webglCanvas');
  const shaderBadge = document.getElementById('shaderBadge');
  const shaderTitle = document.getElementById('shaderTitle');
  const shaderEq = document.getElementById('shaderEq');
  const shaderSwitcher = document.getElementById('shaderSwitcher');
  const shaderControls = document.getElementById('shaderControls');
  const shaderDesc = document.getElementById('shaderDesc');
  const shaderPhysics = document.getElementById('shaderPhysics');
  const shPlayBtn = document.getElementById('shPlayBtn');
  const shResetBtn = document.getElementById('shResetBtn');

  let currentMode = 'solar';
  let activeSim = Cosmos.solar;
  let params = {};
  let simState = {};

  let activeShader = Cosmos.shaders[0];
  let shaderParams = {};
  let shaderTime = 0;

  let playing = true;
  let slowMo = false;
  let lastTs = 0;

  function setMode(mode, skipHash) {
    if (!MODES_MAP[mode] && mode !== 'shaders') mode = 'solar';
    currentMode = mode;
    if (!skipHash) window.history.replaceState(null, '', '#' + mode);

    modeTabsEl.querySelectorAll('.mode-tab').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    viewSim.classList.toggle('active', mode !== 'shaders');
    viewShaders.classList.toggle('active', mode === 'shaders');

    if (mode === 'shaders') {
      selectShader(activeShader.id);
      return;
    }

    activeSim = MODES_MAP[mode];
    btnToday.style.display = mode === 'solar' ? 'inline-block' : 'none';
    btnSpawnRogue.style.display = mode === 'sandbox' ? 'inline-block' : 'none';
    btnLaunchMission.style.display = mode === 'missions' ? 'inline-block' : 'none';

    simBadge.textContent = activeSim.badge;
    simTitle.textContent = activeSim.title;
    simLabel.textContent = activeSim.simTitle;
    graphLabel.textContent = activeSim.graphTitle;
    mainEq.textContent = activeSim.equation;

    Cosmos.cam.yaw = mode === 'solar' ? 0.82 : mode === 'galaxy' ? 0.48 : 0.58;
    Cosmos.cam.pitch = (mode === 'sandbox' || mode === 'missions' || mode === 'exoplanets') ? 0.54 : mode === 'galaxy' ? 0.52 : 0.36;
    Cosmos.cam.targetZoom = 1.0;

    controlsEl.innerHTML = '';
    params = {};
    activeSim.controls.forEach((c) => {
      params[c.key] = c.default;
      const row = document.createElement('div');
      row.className = 'control-row';
      if (c.type === 'select') {
        row.innerHTML = `<div class="control-top"><span class="control-label">${c.label}</span></div>
          <select class="control-select">${c.options.map((o) => `<option value="${o.value}" ${o.value === c.default ? 'selected' : ''}>${o.label}</option>`).join('')}</select>`;
        const sel = row.querySelector('select');
        sel.addEventListener('change', () => {
          params[c.key] = sel.value;
          if (c.resetOnChange || (mode === 'solar' && (c.key === 'frame' || c.key === 'scale'))) resetSim();
        });
      } else {
        const fmt = (v) => `${Number(v).toFixed(c.step < 0.1 ? 2 : c.step < 1 ? 1 : 0)}${c.unit ? ' ' + c.unit : ''}`;
        row.innerHTML = `<div class="control-top"><span class="control-label">${c.label}</span><span class="control-val">${fmt(c.default)}</span></div>
          <input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.default}" />`;
        const inp = row.querySelector('input');
        const val = row.querySelector('.control-val');
        inp.addEventListener('input', () => {
          params[c.key] = parseFloat(inp.value);
          val.textContent = fmt(params[c.key]);
          if (c.resetOnChange) resetSim();
        });
      }
      controlsEl.appendChild(row);
    });

    notesEl.innerHTML = `
      <div class="note-card"><h4>Cosmic Motion &amp; Frame of Reference</h4><p>${activeSim.notes.motion}</p></div>
      <div class="note-card grav"><h4>Gravitational Fields &amp; Physical Impact</h4><p>${activeSim.notes.gravity}</p></div>
    `;
    metricsEl.innerHTML = '';
    resetSim();
  }

  function resetSim() {
    if (activeSim && activeSim.init) simState = activeSim.init(params);
  }

  function updateMetrics(items) {
    if (!items || !items.length) return;
    if (metricsEl.childElementCount !== items.length) {
      metricsEl.innerHTML = items.map((m, i) => `
        <div class="metric-chip"><div class="metric-k" id="mk-${i}">${m.k}</div><div class="metric-v" id="mv-${i}">${m.v}</div></div>`).join('');
    } else {
      items.forEach((m, i) => {
        const kel = document.getElementById(`mk-${i}`);
        if (kel && kel.textContent !== m.k) kel.textContent = m.k;
        const vel = document.getElementById(`mv-${i}`);
        if (vel) vel.textContent = m.v;
      });
    }
  }

  function selectShader(id) {
    const sh = Cosmos.shaders.find((s) => s.id === id) || Cosmos.shaders[0];
    activeShader = sh;
    shaderBadge.textContent = sh.badge;
    shaderTitle.textContent = sh.title;
    shaderEq.textContent = sh.equation;
    shaderDesc.textContent = sh.desc;
    shaderPhysics.textContent = sh.physics;

    shaderSwitcher.innerHTML = Cosmos.shaders.map((s) => `
      <button class="sh-btn ${s.id === sh.id ? 'active' : ''}" data-sh="${s.id}">${s.title}</button>`).join('');
    shaderSwitcher.querySelectorAll('.sh-btn').forEach((b) => b.addEventListener('click', () => selectShader(b.dataset.sh)));

    shaderControls.innerHTML = '';
    shaderParams = {};
    sh.controls.forEach((c) => {
      shaderParams[c.key] = c.default;
      const fmt = (v) => `${Number(v).toFixed(2)}${c.unit ? ' ' + c.unit : ''}`;
      const row = document.createElement('div');
      row.className = 'control-row';
      row.innerHTML = `<div class="control-top"><span class="control-label">${c.label}</span><span class="control-val">${fmt(c.default)}</span></div>
        <input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.default}" />`;
      const inp = row.querySelector('input');
      const val = row.querySelector('.control-val');
      inp.addEventListener('input', () => {
        shaderParams[c.key] = parseFloat(inp.value);
        val.textContent = fmt(shaderParams[c.key]);
      });
      shaderControls.appendChild(row);
    });
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const dt = playing ? rawDt * (slowMo ? 0.3 : 1.0) : 0;
    Cosmos.stepCamera(rawDt);

    if (currentMode === 'shaders') {
      shaderTime += dt;
      Cosmos.renderWebGL(webglCanvas, activeShader, shaderTime, shaderParams);
      if (activeShader.id === 'cgl-gw' && playing && Cosmos.audio) {
        Cosmos.audio.playLigoChirp(shaderParams.p1 || 1.8);
      }
    } else if (activeSim) {
      if (activeSim.step && dt > 0) activeSim.step(simState, params, dt);
      const s = Cosmos.prepCanvas(simCanvas);
      const g = Cosmos.prepCanvas(graphCanvas);
      const out = activeSim.render(s, g, simState, params) || {};
      if (out.readout) liveReadout.textContent = out.readout;
      if (out.metrics) updateMetrics(out.metrics);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Dual Pointer Interaction: 3D Orbit OR Slingshot Launch ---------- */
  function attachPointer(canvas, allowSlingshot) {
    let lastPos = null;
    let isSlingshot = false;
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const rect = canvas.getBoundingClientRect();
      if (allowSlingshot && currentMode === 'sandbox' && (params.pointerMode === 'slingshot' || e.shiftKey)) {
        isSlingshot = true;
        Cosmos.sandbox.startSlingshot(simState, e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
        canvas.style.cursor = 'crosshair';
        return;
      }
      isSlingshot = false;
      lastPos = { x: e.clientX, y: e.clientY };
      Cosmos.cam.dragging = true; Cosmos.cam.velYaw = 0; Cosmos.cam.velPitch = 0;
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', (e) => {
      if (isSlingshot) {
        const rect = canvas.getBoundingClientRect();
        Cosmos.sandbox.moveSlingshot(simState, e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
        return;
      }
      if (!lastPos) return;
      const dx = e.clientX - lastPos.x, dy = e.clientY - lastPos.y;
      lastPos = { x: e.clientX, y: e.clientY };
      Cosmos.cam.yaw += dx * 0.008;
      Cosmos.cam.pitch = Math.max(-1.42, Math.min(1.42, Cosmos.cam.pitch + dy * 0.0075));
      Cosmos.cam.velYaw = dx * 0.0022; Cosmos.cam.velPitch = dy * 0.0018;
    });
    const end = () => {
      if (isSlingshot) {
        Cosmos.sandbox.releaseSlingshot(simState, params);
        isSlingshot = false;
      }
      lastPos = null; Cosmos.cam.dragging = false; canvas.style.cursor = 'grab';
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      Cosmos.cam.targetZoom = Math.max(0.42, Math.min(2.6, Cosmos.cam.targetZoom * (e.deltaY > 0 ? 0.92 : 1.08)));
    }, { passive: false });
  }
  attachPointer(simCanvas, true);
  attachPointer(webglCanvas, false);

  modeTabsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.mode-tab');
    if (b) setMode(b.dataset.mode);
  });
  inspectorTabsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.insp-tab');
    if (!b) return;
    inspectorTabsEl.querySelectorAll('.insp-tab').forEach((t) => t.classList.remove('active'));
    b.classList.add('active');
    document.querySelectorAll('.insp-body').forEach((p) => p.classList.remove('active'));
    document.getElementById('insp-' + b.dataset.tab).classList.add('active');
  });

  function togglePlay() {
    playing = !playing;
    const lbl = playing ? '⏸ Pause' : '▶ Play';
    btnPlayPause.textContent = lbl; shPlayBtn.textContent = lbl;
  }
  btnPlayPause.addEventListener('click', togglePlay);
  shPlayBtn.addEventListener('click', togglePlay);
  btnReset.addEventListener('click', () => { Cosmos.cam.targetZoom = 1.0; resetSim(); });
  shResetBtn.addEventListener('click', () => { Cosmos.cam.yaw = 0.58; Cosmos.cam.pitch = 0.36; Cosmos.cam.targetZoom = 1.0; shaderTime = 0; });
  btnSlowMo.addEventListener('click', () => { slowMo = !slowMo; btnSlowMo.textContent = slowMo ? '🐢 0.3×' : '🐢 1.0×'; btnSlowMo.classList.toggle('active-toggle', slowMo); });
  btnAutoSpin.addEventListener('click', () => { Cosmos.cam.autoSpin = !Cosmos.cam.autoSpin; btnAutoSpin.classList.toggle('active-toggle', Cosmos.cam.autoSpin); });
  btnToday.addEventListener('click', () => { if (currentMode === 'solar') Cosmos.solar.jumpToday(simState); });
  btnSpawnRogue.addEventListener('click', () => { if (currentMode === 'sandbox') Cosmos.sandbox.spawnRogue(simState, params); });
  btnLaunchMission.addEventListener('click', () => { if (currentMode === 'missions') Cosmos.missions.launchMission(simState); });
  btnAudio.addEventListener('click', () => {
    const on = Cosmos.audio.toggle();
    btnAudio.textContent = on ? '🔊 Audio ON' : '🔇 Audio';
    btnAudio.classList.toggle('active-toggle', on);
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'r' || e.key === 'R') resetSim();
  });

  function routeHash() {
    const h = (window.location.hash || '').replace('#', '').trim();
    setMode(h || 'solar', true);
  }
  window.addEventListener('hashchange', routeHash);
  routeHash();
  requestAnimationFrame(tick);
})();
