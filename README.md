# Cosmos Sim — Real-Time 3D & WebGL Multi-Scale Space, Missions & Astrophysics Simulator

<p align="center">
  <a href="https://eabhisoft.github.io/cosmos-sim/">
    <img src="https://img.shields.io/badge/Launch%20Live%20Space%20Sim-GitHub%20Pages-f5c542?style=for-the-badge&logo=githubpages&logoColor=02040a" alt="Launch Live Cosmos Sim" />
  </a>
  <img src="https://img.shields.io/badge/Modes-9%20Interactive%20Cosmic%20Labs-58c4dd?style=for-the-badge" alt="9 Cosmic Labs" />
  <img src="https://img.shields.io/badge/WebGL%20%2B%20Audio-Black%20Holes%20%2B%20LIGO%20Chirp-b388eb?style=for-the-badge" alt="WebGL + Audio" />
  <img src="https://img.shields.io/badge/Scale-20%20Orders%20(10%E2%81%B6m%20%E2%86%92%2010%C2%B2%E2%81%B7m)-83c167?style=for-the-badge" alt="20 Orders of Magnitude" />
</p>

> **Launch Live Simulator:** **[https://eabhisoft.github.io/cosmos-sim/](https://eabhisoft.github.io/cosmos-sim/)**
>
> *Nothing in the universe stands still: explore live **J2000 UTC planetary positions** with a **Ride-Along Planet Camera**, watch the **Sun rocket at 230 km/s** in 3D corkscrew helices, the **Milky Way rotate & collide with Andromeda**, **slingshot-launch black holes** onto a live 3D warped spacetime mesh, fly **Hohmann missions to Mars** & **JWST at $L_2$**, inspect **TRAPPIST-1's Habitable Zone**, witness **Supernovae & Spinning Pulsars**, and hear **LIGO gravitational-wave chirps** via Web Audio!*

---

## Nine Interactive Cosmic Modes

| Mode | Scale / Domain | Highlights & Interactivity | Live Deep-Link |
| :--- | :---: | :--- | :---: |
| 🌞 **Helical Solar System & Live UTC** | $0.4 \to 30\text{ AU}$ | **Real NASA J2000.0 UTC ephemeris** (`📅 Jump to Today`) + **Ride-Along Camera Lock** (Earth, Mars, Jupiter, Saturn) + **Galactic Helical Frame** (Sun flying at $230\text{ km/s}$, $60.2^\circ$ tilt) + Kepler $v(r)$ curve. | [`#solar` →](https://eabhisoft.github.io/cosmos-sim/#solar) |
| 🌌 **Moving Milky Way & Merger** | $100,000\text{ ly}$ | **2,400+ 3D spiral stars** orbiting Sagittarius A\*, Sun's **230-Myr Galactic Year** & $\pm 230\text{ ly}$ vertical bobbing, Milky Way $627\text{ km/s}$ drift, **+4.5 Gyr Andromeda Merger**, & live **Dark Matter Rotation Curve**. | [`#galaxy` →](https://eabhisoft.github.io/cosmos-sim/#galaxy) |
| 🕸 **Laniakea & Cosmic Web** | $520\text{ Mly}$ | 3D gravitational watershed streams pulling the Local Group toward **Virgo, Great Attractor & Shapley** + **Hubble Expansion ($v = H_0 d$)** + full **Nested Cosmic Velocity Ladder**. | [`#cosmicweb` →](https://eabhisoft.github.io/cosmos-sim/#cosmicweb) |
| 🕳 **Gravity & Slingshot Sandbox** | RK4 N-Body | **Live 3D warped spacetime mesh $\Phi(x,z)$** + **🎯 Click-and-Drag Slingshot Spawner with Ghost Orbit Preview** (Earth / Gas Giant / Star / Black Hole) + Rogue Star, **Roche Limit Tidal Ring Shredding**, Voyager Slingshot & Binary Ripples. | [`#sandbox` →](https://eabhisoft.github.io/cosmos-sim/#sandbox) |
| 🛰 **Missions & Lagrange ($L_1$–$L_5$)** | Astrodynamics | **3D Rotating Roche Potential Surface** with **JWST Halo Orbit around $L_2$** & **Trojan Asteroids at $L_4/L_5$** + interactive **Earth → Mars / Venus / Jupiter Hohmann Mission Planner** with phase window targeting & Tsiolkovsky propellant ratio! | [`#missions` →](https://eabhisoft.github.io/cosmos-sim/#missions) |
| 🪐 **Real Exoplanets & Climate Lab** | NASA Archive | Real confirmed **TRAPPIST-1** (7 resonant Earth-sized worlds + Web Audio harmonic chords!), **Proxima Centauri**, **Kepler-186**, & **Solar Climate Lab** with dynamic **Emerald Habitable Zone** & $T_{\text{eq}}(r)$ profile! | [`#exoplanets` →](https://eabhisoft.github.io/cosmos-sim/#exoplanets) |
| 🌟 **Stellar Lifecycle & Pulsar** | $0.6 \to 35 M_\odot$ | Full 3D evolution from **Main Sequence → Red Giant/Supergiant → Planetary Nebula / Core-Collapse Supernova → White Dwarf / Spinning Millisecond Pulsar (Twin Relativistic Jets + Radio Ticks!) / Black Hole** + **Live HR Diagram**! | [`#stellar` →](https://eabhisoft.github.io/cosmos-sim/#stellar) |
| ✨ **WebGL Black Holes & Shaders** | 60 FPS GPU | **3 Real-Time GLSL Shaders**: **Sagittarius A\* Geodesic Lensing & Einstein Ring**, **LIGO Binary Gravitational Waves ($h_+/h_\times$ + Web Audio Chirp!)**, and **Volumetric 3D Milky Way + Dark Matter Halo**. | [`#shaders` →](https://eabhisoft.github.io/cosmos-sim/#shaders) |
| 📏 **Powers-of-10 Scale Explorer** | $10^6 \to 10^{27}\text{ m}$ | Continuous logarithmic zoom (or auto-sweep) across **20 orders of magnitude** from the Moon to the Observable Universe (93 Billion ly) with live light-travel time (`sec → kyr → Myr → Gyr`). | [`#scale` →](https://eabhisoft.github.io/cosmos-sim/#scale) |

---

## Running Locally

```bash
git clone https://github.com/eAbhiSoft/cosmos-sim.git
cd cosmos-sim
python3 -m http.server 8000
# Open http://localhost:8000
```

## License & Copyright

[![License: eAbhiSoft EASL-1.0](https://img.shields.io/badge/License-eAbhiSoft_EASL--1.0-6366f1?style=flat-square)](https://eabhisoft.github.io/eAbhiSoft/license.html)

**Copyright © 2018–2026 [eAbhiSoft](https://eabhisoft.github.io/eAbhiSoft/) — Founded by [Abhinav Jha (`aBITnav`)](https://github.com/aBITnav)**

This project is an official artifact under the **eAbhiSoft** umbrella, licensed under the **[eAbhiSoft Public License v1.0 (`EASL-1.0`)](LICENSE)** (`LicenseRef-EASL-1.0`) — see [COPYRIGHT.md](COPYRIGHT.md), [NOTICE](NOTICE), and the [Interactive License Portal](https://eabhisoft.github.io/eAbhiSoft/license.html).
