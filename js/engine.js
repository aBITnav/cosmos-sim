/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Cosmos Sim — Shared 3D Perspective Camera, Starfield, RK4 & Astrophysics Plotter
   ========================================================================== */
window.Cosmos = window.Cosmos || {};

Cosmos.COLORS = {
  bg: '#03060d',
  grid: 'rgba(148, 163, 184, 0.075)',
  axis: 'rgba(203, 213, 225, 0.42)',
  cyan: '#58c4dd',
  blue: '#3b82f6',
  gold: '#f5c542',
  amber: '#fb923c',
  coral: '#fc6255',
  green: '#83c167',
  purple: '#b388eb',
  teal: '#2dd4bf',
  white: '#eef2ff',
  muted: '#94a3b8',
};

// Precomputed deep-space background starfield (deterministic, zero allocation per frame)
Cosmos.BG_STARS = [];
for (let i = 0; i < 240; i++) {
  const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
  const s3 = Math.sin(i * 419.2 + 97.1) * 43758.5453;
  Cosmos.BG_STARS.push({
    x: s1 - Math.floor(s1),
    y: s2 - Math.floor(s2),
    r: 0.5 + (s3 - Math.floor(s3)) * 1.4,
    a: 0.22 + ((i * 37) % 100) / 140,
    tint: i % 7 === 0 ? '#93c5fd' : i % 11 === 0 ? '#fde68a' : '#e2e8f0',
  });
}

Cosmos.prepCanvas = function (canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(300, Math.floor(rect.width));
  const h = Math.max(220, Math.floor(rect.height));
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
};

Cosmos.clearSpace = function (ctx, w, h, starShift = 0) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  grad.addColorStop(0, '#070d1d');
  grad.addColorStop(1, '#02040a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  for (const s of Cosmos.BG_STARS) {
    const sx = ((s.x + starShift * 0.04) % 1 + 1) % 1 * w;
    const sy = s.y * h;
    ctx.globalAlpha = s.a;
    ctx.fillStyle = s.tint;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};

Cosmos.clearGrid = function (ctx, w, h, step = 36) {
  ctx.fillStyle = '#040812';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = Cosmos.COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = step; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
};

/* Interactive 3D Camera with Inertia, Target Offset & Scroll Zoom */
Cosmos.cam = {
  yaw: 0.58,
  pitch: 0.44,
  dist: 12.0,
  fov: 560,
  zoom: 1.0,
  targetZoom: 1.0,
  velYaw: 0,
  velPitch: 0,
  autoSpin: false,
  dragging: false,
};

Cosmos.stepCamera = function (dt) {
  const c = Cosmos.cam;
  if (!c.dragging) {
    c.yaw += c.velYaw * dt * 60;
    c.pitch = Math.max(-1.42, Math.min(1.42, c.pitch + c.velPitch * dt * 60));
    const damp = Math.pow(0.89, dt * 60);
    c.velYaw *= damp; c.velPitch *= damp;
    if (Math.abs(c.velYaw) < 1e-4) c.velYaw = 0;
    if (Math.abs(c.velPitch) < 1e-4) c.velPitch = 0;
    if (c.autoSpin) c.yaw += dt * 0.18;
  }
  c.zoom += (c.targetZoom - c.zoom) * Math.min(1, dt * 10);
};

Cosmos.project3D = function (x, y, z, w, h, camOverride) {
  const c = Object.assign({}, Cosmos.cam, camOverride || {});
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  const x1 = x * cy - z * sy;
  const z1 = x * sy + z * cy;
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp + c.dist;
  const safeZ = Math.max(0.45, z2);
  const scale = (c.fov * (c.zoom || 1.0)) / safeZ;
  return { sx: w * 0.5 + x1 * scale, sy: h * 0.52 - y2 * scale, depth: z2, scale, visible: z2 > 0.35 };
};

Cosmos.drawVector = function (ctx, x1, y1, x2, y2, color, label = '', width = 2.0) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const ux = dx / len, uy = dy / len;
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width;
  ctx.shadowColor = color; ctx.shadowBlur = 7;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * 7, y2 - uy * 7); ctx.stroke();
  const ah = 8.5, aw = 4.2;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * ah - uy * aw, y2 - uy * ah + ux * aw);
  ctx.lineTo(x2 - ux * ah + uy * aw, y2 - uy * ah - ux * aw);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  if (label) {
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillText(label, x2 + 6, y2 - 4);
  }
  ctx.restore();
};

Cosmos.drawVector3D = function (ctx, w, h, p1, p2, color, label = '', width = 2.1, cam) {
  const a = Cosmos.project3D(p1[0], p1[1], p1[2], w, h, cam);
  const b = Cosmos.project3D(p2[0], p2[1], p2[2], w, h, cam);
  if (!a.visible || !b.visible) return;
  Cosmos.drawVector(ctx, a.sx, a.sy, b.sx, b.sy, color, label, width);
};

Cosmos.drawLine3D = function (ctx, w, h, p1, p2, color, width = 1.4, dashed = false, cam) {
  const a = Cosmos.project3D(p1[0], p1[1], p1[2], w, h, cam);
  const b = Cosmos.project3D(p2[0], p2[1], p2[2], w, h, cam);
  if (!a.visible || !b.visible) return;
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
  ctx.restore();
};

Cosmos.drawTrail3D = function (ctx, w, h, pts, color, maxWidth = 2.4, cam) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  const n = pts.length;
  const step = Math.max(1, Math.floor(n / 110));
  for (let i = step; i < n; i += step) {
    const frac = i / n;
    const p0 = Cosmos.project3D(pts[i - step][0], pts[i - step][1], pts[i - step][2], w, h, cam);
    const p1 = Cosmos.project3D(pts[i][0], pts[i][1], pts[i][2], w, h, cam);
    if (!p0.visible || !p1.visible) continue;
    ctx.strokeStyle = color;
    ctx.globalAlpha = Math.pow(frac, 1.65) * 0.85;
    ctx.lineWidth = Math.max(0.7, maxWidth * frac);
    ctx.beginPath(); ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.stroke();
  }
  ctx.restore();
};

Cosmos.drawPlanet3D = function (ctx, w, h, p, radiusWorld, color, label = '', opts = {}, cam) {
  const pr = Cosmos.project3D(p[0], p[1], p[2], w, h, cam);
  if (!pr.visible) return pr;
  const r = Math.max(opts.minR || 2.8, radiusWorld * pr.scale);
  ctx.save();
  if (opts.rings) {
    ctx.strokeStyle = 'rgba(245, 197, 66, 0.55)';
    ctx.lineWidth = Math.max(1.5, r * 0.22);
    ctx.beginPath();
    ctx.ellipse(pr.sx, pr.sy, r * 2.15, r * 0.68, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  const grad = ctx.createRadialGradient(pr.sx - r * 0.32, pr.sy - r * 0.32, r * 0.1, pr.sx, pr.sy, r);
  grad.addColorStop(0, opts.isStar ? '#ffffff' : '#f8fafc');
  grad.addColorStop(opts.isStar ? 0.45 : 0.32, color);
  grad.addColorStop(1, opts.isStar ? color : '#060a14');
  ctx.shadowColor = color;
  ctx.shadowBlur = opts.isStar ? 26 : 10;
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(pr.sx, pr.sy, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  if (opts.selected) {
    ctx.strokeStyle = '#58c4dd'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(pr.sx, pr.sy, r + 5, 0, Math.PI * 2); ctx.stroke();
  }
  if (label) {
    ctx.fillStyle = opts.selected ? '#58c4dd' : 'rgba(238,242,255,0.88)';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillText(label, pr.sx + r + 5, pr.sy + 4);
  }
  ctx.restore();
  return pr;
};

Cosmos.drawGlowDot = function (ctx, x, y, r, color, stroke = null) {
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = 11;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.restore();
};

Cosmos.draw3DHint = function (ctx, w, h, extra = '') {
  ctx.save();
  ctx.fillStyle = 'rgba(148, 163, 184, 0.68)';
  ctx.font = '10.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText((extra ? extra + ' · ' : '') + '3D Drag Orbit · Scroll Zoom', w - 12, h - 10);
  ctx.restore();
};

/* Clean 2-Row Header Astrophysics Plotter */
Cosmos.drawPlot = function (ctx, w, h, opts) {
  Cosmos.clearGrid(ctx, w, h, 36);
  const pad = { l: 56, r: 20, t: 44, b: 36 };
  const pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
  const xMin = opts.xMin ?? 0, xMax = opts.xMax ?? 10;
  const yMin = opts.yMin ?? 0, yMax = opts.yMax ?? 1;
  const mapX = (x) => pad.l + ((x - xMin) / (xMax - xMin || 1)) * pw;
  const mapY = (y) => pad.t + ph - ((y - yMin) / (yMax - yMin || 1)) * ph;

  ctx.strokeStyle = 'rgba(148,163,184,0.28)'; ctx.lineWidth = 1;
  ctx.strokeRect(pad.l, pad.t, pw, ph);

  ctx.fillStyle = Cosmos.COLORS.muted;
  ctx.font = '10.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  const fmtY = opts.yFmt || ((v) => v.toFixed(opts.yDec ?? 1));
  const fmtX = opts.xFmt || ((v) => v.toFixed(opts.xDec ?? 0));
  ctx.fillText(fmtY(yMax), pad.l - 6, pad.t + 9);
  ctx.fillText(fmtY((yMax + yMin) / 2), pad.l - 6, pad.t + ph / 2 + 4);
  ctx.fillText(fmtY(yMin), pad.l - 6, pad.t + ph);
  if (!opts.bars || !opts.bars.length) {
    ctx.textAlign = 'left'; ctx.fillText(fmtX(xMin), pad.l, pad.t + ph + 14);
    ctx.textAlign = 'right'; ctx.fillText(fmtX(xMax), pad.l + pw, pad.t + ph + 14);
  }
  ctx.textAlign = 'center'; ctx.fillText(opts.xLabel || 'x', pad.l + pw / 2, h - 7);
  ctx.textAlign = 'left'; ctx.fillText(opts.yLabel || 'y', pad.l + 4, 15);

  (opts.hLines || []).forEach((hl) => {
    const py = mapY(hl.y);
    if (py < pad.t || py > pad.t + ph) return;
    ctx.save(); ctx.strokeStyle = hl.color || '#f5c542'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(pad.l, py); ctx.lineTo(pad.l + pw, py); ctx.stroke();
    if (hl.label) { ctx.fillStyle = hl.color || '#f5c542'; ctx.font = '600 10px "JetBrains Mono", monospace'; ctx.fillText(hl.label, pad.l + 6, py - 4); }
    ctx.restore();
  });
  (opts.vLines || []).forEach((vl) => {
    const px = mapX(vl.x);
    if (px < pad.l || px > pad.l + pw) return;
    ctx.save(); ctx.strokeStyle = vl.color || '#58c4dd'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, pad.t + ph); ctx.stroke();
    if (vl.label) { ctx.fillStyle = vl.color || '#58c4dd'; ctx.font = '600 10px "JetBrains Mono", monospace'; ctx.fillText(vl.label, px + 4, pad.t + 12); }
    ctx.restore();
  });

  if (opts.bars && opts.bars.length) {
    const bw = (pw / opts.bars.length) * 0.58;
    opts.bars.forEach((b, i) => {
      const cx = pad.l + ((i + 0.5) / opts.bars.length) * pw;
      const top = mapY(b.v);
      const base = mapY(Math.max(yMin, 0));
      ctx.save();
      ctx.fillStyle = b.color || Cosmos.COLORS.cyan;
      ctx.shadowColor = b.color || Cosmos.COLORS.cyan; ctx.shadowBlur = 7;
      ctx.fillRect(cx - bw / 2, top, bw, Math.max(2, base - top));
      ctx.shadowBlur = 0;
      ctx.fillStyle = Cosmos.COLORS.muted; ctx.font = '9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(b.label, cx, pad.t + ph + 14);
      ctx.fillStyle = Cosmos.COLORS.white;
      ctx.fillText(b.valText || b.v.toFixed(1), cx, top - 5);
      ctx.restore();
    });
  }

  (opts.series || []).forEach((s) => {
    if (!s.pts || s.pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = s.color; ctx.lineWidth = s.width || 2.3;
    if (s.dashed) ctx.setLineDash([6, 4]);
    ctx.shadowColor = s.color; ctx.shadowBlur = s.glow === false ? 0 : 6;
    ctx.beginPath();
    let started = false;
    for (const [x, y] of s.pts) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) { started = false; continue; }
      const px = mapX(x), py = Math.max(pad.t, Math.min(pad.t + ph, mapY(y)));
      if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.restore();
  });

  (opts.markers || []).forEach((m) => {
    if (!Number.isFinite(m.x) || !Number.isFinite(m.y)) return;
    const px = mapX(m.x), py = mapY(m.y);
    if (px < pad.l - 4 || px > pad.l + pw + 4 || py < pad.t - 4 || py > pad.t + ph + 4) return;
    Cosmos.drawGlowDot(ctx, px, py, m.r || 5, m.color, '#eef2ff');
    if (m.label) {
      ctx.save(); ctx.fillStyle = m.color; ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = px > pad.l + pw * 0.72 ? 'right' : 'left';
      ctx.fillText(m.label, px + (ctx.textAlign === 'right' ? -7 : 7), py + (m.dy ?? -6));
      ctx.restore();
    }
  });

  let lx = pad.l + pw - 4;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  for (let i = (opts.series || []).length - 1; i >= 0; i--) {
    const s = opts.series[i];
    if (!s.label) continue;
    ctx.fillStyle = s.color;
    ctx.fillText('● ' + s.label, lx, pad.t - 10);
    lx -= ctx.measureText('● ' + s.label).width + 12;
  }
  ctx.textAlign = 'left';
};

Cosmos.rk4 = function (y, dt, derivFn) {
  const n = y.length;
  const k1 = derivFn(y);
  const y2 = y.map((v, i) => v + 0.5 * dt * k1[i]);
  const k2 = derivFn(y2);
  const y3 = y.map((v, i) => v + 0.5 * dt * k2[i]);
  const k3 = derivFn(y3);
  const y4 = y.map((v, i) => v + dt * k3[i]);
  const k4 = derivFn(y4);
  return y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
};
