/*
 * Copyright (c) 2018-2026 eAbhiSoft — Abhinav Jha (aBITnav)
 * Licensed under the eAbhiSoft Public License v1.0 (EASL-1.0)
 * SPDX-License-Identifier: LicenseRef-EASL-1.0
 * https://eabhisoft.github.io/eAbhiSoft/license.html
 */

/* ==========================================================================
   Cosmos Sim — 3 Real-Time GPU WebGL Relativistic & Astrophysical Shaders
     1. Gargantua / Sagittarius A* Black Hole Geodesic Lensing & Einstein Ring
     2. Binary Black Hole Gravitational Wave Quadrupole Strain (LIGO Chirp)
     3. Volumetric 3D Spiral Milky Way + Dark Matter Halo Shader
   ========================================================================== */
(() => {
  const VERT = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;

  const SHADERS = [
    {
      id: 'cgl-bh',
      title: 'Sagittarius A* Black Hole & Gravitational Lensing',
      badge: 'WebGL Geodesics · General Relativity',
      equation: 'r_s = 2GM/c²,   r_photon = 1.5 r_s,   Δφ = 4GM / (bc²)',
      desc: 'GPU ray-traced null geodesics around a supermassive black hole (like Sagittarius A* at the Milky Way’s core). Light from behind the horizon bends over the top and bottom to form a luminous Einstein ring and Doppler-beamed accretion disk!',
      physics: 'On the approaching left side of the swirling plasma disk, relativistic Doppler beaming boosts brightness and shifts emission toward cyan-blue; on the receding side, light redshifts and dims!',
      controls: [
        { key: 'p1', label: 'Schwarzschild Radius r_s', min: 0.5, max: 1.4, step: 0.02, default: 0.92, unit: 'r₀' },
        { key: 'p2', label: 'Accretion Spin & Doppler', min: 0.0, max: 3.0, step: 0.1, default: 1.5, unit: 'c' },
        { key: 'p3', label: 'Spacetime Curvature GM', min: 0.5, max: 2.2, step: 0.05, default: 1.3, unit: '×' },
      ],
      frag: `
        precision highp float;
        varying vec2 v_uv;
        uniform vec2 u_res;
        uniform float u_time;
        uniform vec2 u_cam;
        uniform float u_zoom;
        uniform float u_p1;
        uniform float u_p2;
        uniform float u_p3;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        vec3 stars(vec3 d) {
          vec2 uv = vec2(atan(d.z, d.x) / 6.283185 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159 + 0.5);
          vec2 gv = fract(uv * vec2(120.0, 60.0)) - 0.5;
          vec2 id = floor(uv * vec2(120.0, 60.0));
          float n = hash21(id);
          float st = smoothstep(0.08, 0.005, length(gv)) * step(0.90, n);
          vec3 tint = mix(vec3(0.65, 0.85, 1.0), vec3(1.0, 0.88, 0.65), fract(n * 37.3));
          float mw = exp(-pow((uv.y - 0.5 + 0.14 * sin(uv.x * 6.28)) * 5.2, 2.0)) * 0.10;
          return vec3(0.008, 0.014, 0.032) + tint * st * 1.45 + vec3(0.18, 0.28, 0.56) * mw;
        }
        void main() {
          vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
          float yaw = u_cam.x + u_time * 0.09;
          float pitch = clamp(u_cam.y * 0.72 + 0.16, -1.1, 1.1);
          float dist = 10.6 / max(0.5, u_zoom);
          vec3 ro = vec3(dist * cos(pitch) * sin(yaw), dist * sin(pitch), dist * cos(pitch) * cos(yaw));
          vec3 fwd = normalize(-ro);
          vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
          vec3 up = cross(right, fwd);
          vec3 rd = normalize(fwd * 1.52 + right * uv.x + up * uv.y);

          float rs = u_p1;
          vec3 p = ro, v = rd, glow = vec3(0.0);
          bool cap = false;
          for (int i = 0; i < 120; i++) {
            float r = length(p);
            if (r < rs * 1.02) { cap = true; break; }
            if (r > 24.0) break;
            vec3 prevP = p;
            vec3 L = cross(p, v);
            vec3 acc = -1.5 * rs * u_p3 * dot(L, L) * p / pow(r, 5.0);
            v = normalize(v + acc * 0.13);
            p += v * 0.13;
            glow += vec3(0.36, 0.80, 1.0) * exp(-pow((r - 1.52 * rs) * 4.5, 2.0)) * 0.019;
            if (prevP.y * p.y <= 0.0) {
              float f = abs(prevP.y) / max(0.0001, abs(prevP.y - p.y));
              vec3 hit = mix(prevP, p, f);
              float hr = length(hit.xz);
              float inR = rs * 1.58, outR = rs * 5.4;
              if (hr > inR && hr < outR) {
                float ang = atan(hit.z, hit.x);
                float sp = 0.55 + 0.45 * sin(ang * 4.0 + hr * 5.2 - u_time * 2.2 * u_p2);
                float rg = 0.65 + 0.35 * sin(hr * 13.0 - u_time * 1.5 * u_p2);
                float rad = smoothstep(inR, inR + 0.45, hr) * smoothstep(outR, inR + 0.65, hr);
                vec3 vel = normalize(vec3(-hit.z, 0.0, hit.x));
                float dop = clamp(1.0 + 0.52 * u_p2 * dot(vel, -v), 0.35, 2.2);
                vec3 dc = mix(vec3(0.98, 0.36, 0.14), vec3(1.0, 0.88, 0.44), rad * sp);
                dc = mix(dc, vec3(0.45, 0.90, 1.0), clamp((dop - 1.15) * 0.75, 0.0, 0.78));
                glow += dc * rad * rg * sp * dop * 0.74;
              }
            }
          }
          vec3 col = cap ? vec3(0.0) : stars(v);
          col += glow;
          gl_FragColor = vec4(col / (1.0 + col * 0.48), 1.0);
        }
      `,
    },
    {
      id: 'cgl-gw',
      title: 'Binary Black Hole Gravitational Wave Ripples (h₊ / hₓ)',
      badge: 'WebGL Spacetime Strain · LIGO Quadrupole',
      equation: 'h(r,t) ∝ (G/c⁴r) d²Q/dt² · cos(2φ − 2Ω(t−r/c))',
      desc: 'Two orbiting black holes stir spacetime itself into spiral quadrupole gravitational waves propagating outward at the speed of light c—stretching space along one axis while squeezing it orthogonally!',
      physics: 'Because gravitational radiation is quadrupolar (m = 2 spiral arms), wave frequency is strictly TWICE the binary orbital frequency (f_GW = 2 f_orb). As energy radiates away, the orbit shrinks and chirps faster!',
      controls: [
        { key: 'p1', label: 'Orbital Frequency Ω (Chirp)', min: 0.6, max: 3.6, step: 0.1, default: 1.8, unit: 'Hz' },
        { key: 'p2', label: 'Binary Separation a', min: 0.18, max: 0.65, step: 0.02, default: 0.36, unit: 'r₀' },
        { key: 'p3', label: 'Wave Strain Amplitude h₀', min: 0.4, max: 2.2, step: 0.05, default: 1.25, unit: '×' },
      ],
      frag: `
        precision highp float;
        varying vec2 v_uv;
        uniform vec2 u_res;
        uniform float u_time;
        uniform float u_p1;
        uniform float u_p2;
        uniform float u_p3;

        void main() {
          vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y) * 3.4;
          float r = length(p) + 0.001;
          float phi = atan(p.y, p.x);
          float om = u_p1 * 2.2;
          float k = om * 1.45;

          // Quadrupole m=2 spiral gravitational wave strain
          float env = smoothstep(u_p2 * 0.7, u_p2 * 1.9, r) / sqrt(r + 0.35);
          float strain = sin(2.0 * phi - 2.0 * om * u_time + k * r) * env * u_p3;

          // Warped spacetime coordinate grid showing tidal stretch & squeeze!
          vec2 warpP = p + vec2(p.x, -p.y) * strain * 0.055;
          vec2 gv = abs(fract(warpP * 2.4 - 0.5) - 0.5);
          float grid = smoothstep(0.055, 0.012, min(gv.x, gv.y));

          // Orbiting Binary Black Holes
          vec2 b1 = u_p2 * vec2(cos(om * u_time), sin(om * u_time));
          vec2 b2 = -b1;
          float d1 = length(p - b1);
          float d2 = length(p - b2);

          vec3 col = vec3(0.012, 0.020, 0.045);
          col += vec3(0.22, 0.76, 0.96) * max(0.0, strain) * 0.95;
          col += vec3(0.68, 0.36, 0.98) * max(0.0, -strain) * 0.85;
          col += vec3(0.55, 0.82, 1.0) * grid * (0.14 + 0.25 * abs(strain));

          // Glowing event horizon rings around both black holes
          float ring1 = exp(-pow((d1 - 0.13) * 28.0, 2.0));
          float ring2 = exp(-pow((d2 - 0.13) * 28.0, 2.0));
          col += vec3(1.0, 0.86, 0.35) * (ring1 + ring2) * 1.5;
          if (d1 < 0.12 || d2 < 0.12) col = vec3(0.0);

          gl_FragColor = vec4(col / (1.0 + col * 0.35), 1.0);
        }
      `,
    },
    {
      id: 'cgl-mw',
      title: 'Volumetric 3D Milky Way Spiral & Dark Matter Halo',
      badge: 'WebGL Volumetric · Galactic Dynamics',
      equation: 'v(r) = √[ G(M_baryon(r) + M_DM(r)) / r ] ≈ 230 km/s',
      desc: 'Volumetric GPU simulation of a barred spiral galaxy with differential rotation, glowing star-forming spiral density arms, central Sagittarius A* bulge, and an optional translucent Violet Dark Matter Halo encapsulating the entire disk!',
      physics: 'Spiral arms are NOT rigid spokes—they are traffic-jam density waves! Stars and our Sun speed into a spiral arm, trigger star formation, and sail right back out on the far side while the invisible Dark Matter halo keeps outer stars orbiting at 230 km/s.',
      controls: [
        { key: 'p1', label: 'Dark Matter Halo Visibility', min: 0.0, max: 1.5, step: 0.05, default: 0.65, unit: 'DM' },
        { key: 'p2', label: 'Spiral Arm Winding', min: 1.2, max: 4.5, step: 0.1, default: 2.6, unit: '' },
        { key: 'p3', label: 'Galactic Rotation Speed', min: 0.0, max: 2.5, step: 0.1, default: 1.0, unit: '×' },
      ],
      frag: `
        precision highp float;
        varying vec2 v_uv;
        uniform vec2 u_res;
        uniform float u_time;
        uniform vec2 u_cam;
        uniform float u_zoom;
        uniform float u_p1;
        uniform float u_p2;
        uniform float u_p3;

        void main() {
          vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
          float yaw = u_cam.x + u_time * 0.14 * u_p3;
          float pitch = clamp(u_cam.y * 0.8 + 0.52, -1.25, 1.25);
          float dist = 7.6 / max(0.5, u_zoom);
          vec3 ro = vec3(dist * cos(pitch) * sin(yaw), dist * sin(pitch), dist * cos(pitch) * cos(yaw));
          vec3 fwd = normalize(-ro);
          vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
          vec3 up = cross(right, fwd);
          vec3 rd = normalize(fwd * 1.5 + right * uv.x + up * uv.y);

          vec3 col = vec3(0.01, 0.016, 0.036);
          vec3 acc = vec3(0.0);
          float t = max(0.2, dist - 5.2);
          float tMax = dist + 5.2;

          for (int i = 0; i < 64; i++) {
            vec3 p = ro + rd * t;
            float r3 = length(p);
            if (r3 < 4.8) {
              float r = length(p.xz) + 0.001;
              float ang = atan(p.z, p.x);
              // Thin galactic disk + central bulge
              float disk = exp(-abs(p.y) * (5.2 + r * 0.9)) * exp(-r * 0.48);
              float spiral = 0.5 + 0.5 * cos(2.0 * (ang - log(r + 0.22) * u_p2 - u_time * 0.35 * u_p3));
              float knots = 0.65 + 0.35 * sin(ang * 9.0 + r * 11.0);
              float arm = pow(spiral, 3.2) * disk * knots;
              float bulge = exp(-r3 * r3 * 2.4);
              // Spherical NFW-like Dark Matter Halo!
              float dmHalo = u_p1 * 0.026 / (0.72 + r3 * r3 * 0.6) * exp(-r3 * 0.25);

              vec3 starCol = mix(vec3(0.32, 0.78, 1.0), vec3(1.0, 0.90, 0.52), exp(-r * 0.65));
              acc += starCol * arm * 0.22 + vec3(1.0, 0.92, 0.68) * bulge * 0.14 + vec3(0.58, 0.34, 0.98) * dmHalo;
            }
            t += 0.16;
            if (t > tMax) break;
          }
          col += acc;
          gl_FragColor = vec4(col / (1.0 + col * 0.45), 1.0);
        }
      `,
    },
  ];

  const cache = new WeakMap();
  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(sh)); return null; }
    return sh;
  }
  function getGL(canvas) {
    let st = cache.get(canvas);
    if (st) return st;
    const gl = canvas.getContext('webgl', { antialias: true }) || canvas.getContext('experimental-webgl');
    if (!gl) return null;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    st = { gl, buf, progs: {} };
    cache.set(canvas, st);
    return st;
  }

  Cosmos.shaders = SHADERS;
  Cosmos.renderWebGL = function (canvas, def, t, params) {
    const st = getGL(canvas);
    if (!st) return false;
    const { gl, buf } = st;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width * dpr));
    const h = Math.max(240, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);

    if (!st.progs[def.id]) {
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, def.frag);
      if (!vs || !fs) return false;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      st.progs[def.id] = {
        prog,
        locs: {
          a_pos: gl.getAttribLocation(prog, 'a_pos'),
          u_res: gl.getUniformLocation(prog, 'u_res'),
          u_time: gl.getUniformLocation(prog, 'u_time'),
          u_cam: gl.getUniformLocation(prog, 'u_cam'),
          u_zoom: gl.getUniformLocation(prog, 'u_zoom'),
          u_p1: gl.getUniformLocation(prog, 'u_p1'),
          u_p2: gl.getUniformLocation(prog, 'u_p2'),
          u_p3: gl.getUniformLocation(prog, 'u_p3'),
        },
      };
    }
    const { prog, locs } = st.progs[def.id];
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(locs.a_pos);
    gl.vertexAttribPointer(locs.a_pos, 2, gl.FLOAT, false, 0, 0);
    if (locs.u_res) gl.uniform2f(locs.u_res, w, h);
    if (locs.u_time) gl.uniform1f(locs.u_time, t);
    if (locs.u_cam) gl.uniform2f(locs.u_cam, Cosmos.cam.yaw, Cosmos.cam.pitch);
    if (locs.u_zoom) gl.uniform1f(locs.u_zoom, Cosmos.cam.zoom || 1.0);
    if (locs.u_p1) gl.uniform1f(locs.u_p1, parseFloat(params.p1 ?? 1));
    if (locs.u_p2) gl.uniform1f(locs.u_p2, parseFloat(params.p2 ?? 1));
    if (locs.u_p3) gl.uniform1f(locs.u_p3, parseFloat(params.p3 ?? 1));
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return true;
  };
})();
