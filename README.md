# Cosmos Sim — Real-Time 3D & WebGL Multi-Scale Space & Gravity Simulator

<p align="center">
  <a href="https://abitnav.github.io/cosmos-sim/">
    <img src="https://img.shields.io/badge/Launch%20Live%20Space%20Sim-GitHub%20Pages-f5c542?style=for-the-badge&logo=githubpages&logoColor=02040a" alt="Launch Live Cosmos Sim" />
  </a>
  <img src="https://img.shields.io/badge/Cosmic%20Scale-20%20Orders%20(10%E2%81%B6m%20%E2%86%92%2010%C2%B2%E2%81%B7m)-58c4dd?style=for-the-badge" alt="20 Orders of Magnitude" />
  <img src="https://img.shields.io/badge/WebGL%20Shaders-Black%20Hole%20%2B%20LIGO%20GW%20%2B%20Milky%20Way-b388eb?style=for-the-badge" alt="WebGL Shaders" />
  <img src="https://img.shields.io/badge/Zero%20Dependencies-Pure%203D%20Canvas%20%2B%20GLSL-83c167?style=for-the-badge" alt="Zero Dependencies" />
</p>

> **Launch Live Simulator:** **[https://abitnav.github.io/cosmos-sim/](https://abitnav.github.io/cosmos-sim/)**
>
> *Nothing in the universe stands still: watch the Sun rocket through the Milky Way at **230 km/s** dragging all 8 planets in 3D corkscrew helices, the Milky Way rotate and drift at **627 km/s** toward the Great Attractor & Andromeda, 3D spacetime warp live under gravitational fields, and zoom continuously across **20 orders of magnitude** ($10^6\text{ m} \to 10^{27}\text{ m}$).*

---

## Six Interactive Cosmic Modes

| Mode | Scale | What You Experience & Control | Direct Link |
| :--- | :---: | :--- | :---: |
| 🌞 **Helical Solar System** | $0.4 \to 30\text{ AU}$ | **The Sun is moving!** Toggle **Galactic Helical Frame** (Sun hurtling at $230\text{ km/s}$, ecliptic tilted $60.2^\circ$, all 8 planets + Moon + Halley's Comet tracing 3D corkscrew helices) vs. **Heliocentric Orrery** & **True Logarithmic AU** scale + live Kepler $v(r) = \sqrt{GM/r}$ curve. | [`#solar` →](https://abitnav.github.io/cosmos-sim/#solar) |
| 🌌 **Moving Milky Way & Merger** | $100,000\text{ ly}$ | **2,400+ 3D spiral stars** orbiting Sagittarius A\*, our Sun completing a **230-Myr Galactic Year** while bobbing vertically ($\pm 230\text{ ly}$ / $64\text{ Myr}$) through the disk, the Milky Way drifting at **$627\text{ km/s}$**, a **+4.5 Gyr Andromeda (M31) Collision** toggle, and a live **Dark Matter vs. Keplerian Rotation Curve**! | [`#galaxy` →](https://abitnav.github.io/cosmos-sim/#galaxy) |
| 🕸 **Laniakea & Cosmic Web** | $520\text{ Mly}$ | 3D gravitational watershed filaments pulling the Local Group through Virgo toward the **Great Attractor & Shapley Supercluster**, competing against **Hubble Expansion ($v = H_0 d$)** + your full **Nested Cosmic Velocity Ladder** ($0.46 \to 29.8 \to 230 \to 627\text{ km/s}$). | [`#cosmicweb` →](https://abitnav.github.io/cosmos-sim/#cosmicweb) |
| 🕳 **Gravity & Spacetime Sandbox** | N-Body RK4 | **Live 3D warped spacetime mesh $\Phi(x,z) = -\sum GM_i/r$** + 3D $\vec{g}(\vec{r})$ field vectors! Run **Rogue Star Solar Disruption**, **Roche Limit Tidal Shredding (Planetary Ring Formation)**, **Voyager Gravitational Slingshot**, and **Binary Black Hole Spacetime Ripples** — plus **☄️ Launch Rogue Mass** live! | [`#sandbox` →](https://abitnav.github.io/cosmos-sim/#sandbox) |
| ✨ **WebGL Relativistic Shaders** | Event Horizon → Galaxy | **3 GPU GLSL Shaders at 60 FPS**: **Sagittarius A\* Geodesic Lensing & Einstein Ring**, **LIGO Binary Black Hole Gravitational Wave Quadrupole Strain ($h_+/h_\times$)**, and **Volumetric 3D Milky Way + Dark Matter Halo**. | [`#shaders` →](https://abitnav.github.io/cosmos-sim/#shaders) |
| 📏 **Powers-of-10 Scale Explorer** | $10^6\text{ m} \to 10^{27}\text{ m}$ | Single continuous logarithmic zoom slider (or cinematic auto-sweep) from the **Moon** → **Earth** → **Sun** → **1 AU** → **Neptune** → **Oort Cloud (1 ly)** → **Milky Way** → **Andromeda** → **Laniakea** → **Observable Universe (93 Billion ly)** with live light-travel time! | [`#scale` →](https://abitnav.github.io/cosmos-sim/#scale) |

---

## Your True Nested Cosmic Velocity (Even Sitting Completely Still!)

| Reference Frame | Speed | Period / Direction |
| :--- | :---: | :--- |
| **Earth Axial Spin (Equator)** | $0.46\text{ km/s}$ ($1,670\text{ km/h}$) | 23h 56m eastward |
| **Earth Orbit Around Sun** | $29.78\text{ km/s}$ ($107,200\text{ km/h}$) | 1.00 Year ($a = 1\text{ AU}$) |
| **Andromeda–Milky Way Infall** | $110\text{ km/s}$ | Collision in ~4.5 Billion Years |
| **Sun Around Milky Way Core** | $230\text{ km/s}$ ($828,000\text{ km/h}$) | 230 Myr Galactic Year + $\pm 230\text{ ly}$ vertical bob |
| **Milky Way Relative to CMB** | $627\text{ km/s}$ ($2.26\text{M km/h}$) | Toward Great Attractor & Shapley Supercluster |
| **Hubble Expansion ($H_0 \approx 70$)** | $v = H_0 d$ | Distant galaxies beyond ~4,280 Mpc recede $> c$! |

---

## Running Locally

```bash
git clone https://github.com/aBITnav/cosmos-sim.git
cd cosmos-sim
python3 -m http.server 8000
# Open http://localhost:8000
```

## License

MIT © 2026 [Abhinav Jha (`aBITnav`)](https://github.com/aBITnav)
