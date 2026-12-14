<div align="center">

# 3D ASCII Christmas Tree — Interactive WebGL Particle Experience

**A full-screen interactive 3D ASCII & particle Christmas tree built with Three.js and custom GLSL shaders: morph between Rainbow and Classic themes, scatter into a cosmic starfield, switch 3D motifs, launch fireworks, and export clean screenshots.**

[![GitHub Repo](https://img.shields.io/badge/GitHub-viochris%2Fascii--christmas--tree--3d-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/viochris/ascii-christmas-tree-3d)
[![React](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite%206-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![GLSL Shaders](https://img.shields.io/badge/GLSL-Custom%20GPU%20Shaders-7C3AED?style=for-the-badge)](https://www.khronos.org/opengl/wiki/Core_Language_(GLSL))
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](./LICENSE)
[![XERJ Corpus Hub contributor](https://hub.xerj.org/contributors/viochris/badge.svg)](https://hub.xerj.org/contributors/viochris)

<br />

<img src="img/01-hero-rainbow-fairy.png" alt="3D ASCII Christmas Tree in Rainbow mode with circling Fairy, falling snow, meteors, and glassmorphic controls" width="860" />

<sub>Rainbow theme with the circling ASCII Fairy and pixie-dust spiral trace, golden 5-pointed star topper, ASCII gift boxes, shooting stars, and falling snow.</sub>

<br />

**[Overview](#overview)** · **[Visual Concept and Design Goals](#visual-concept-and-design-goals)** · **[Features](#features)** · **[Screenshots](#screenshots)** · **[How It Works](#how-it-works)** · **[Controls and Shortcuts](#controls-and-shortcuts)** · **[Getting Started](#getting-started)** · **[Roadmap](#roadmap)**

</div>

---

## Table of Contents

1. [Overview](#overview)
2. [Visual Concept and Design Goals](#visual-concept-and-design-goals)
3. [Features](#features)
4. [Screenshots](#screenshots)
5. [How It Works](#how-it-works)
6. [Controls and Shortcuts](#controls-and-shortcuts)
7. [Tech Stack](#tech-stack)
8. [Project Structure](#project-structure)
9. [Getting Started](#getting-started)
10. [Configuration and Scripts](#configuration-and-scripts)
11. [Production Build and Deployment](#production-build-and-deployment)
12. [Design Challenges and Solutions](#design-challenges-and-solutions)
13. [Known Limitations](#known-limitations)
14. [Roadmap](#roadmap)
15. [Troubleshooting](#troubleshooting)
16. [Contributing](#contributing)
17. [License](#license)

---

## Overview

**3D ASCII Christmas Tree** is an interactive client-side 3D WebGL experience built with **React 19**, **TypeScript**, and **Three.js**. Every needle, ornament, gift box, star, snowflake, meteor, firework, and motif silhouette is rendered as crisp, luminous ASCII typography (`%`, `X`, `#`, `*`, `o`, `.`, `0`, `+`, `@`, `^`, `=`, `:`, `~`, `x`, `&`, `$`) sampled from a single shared mipmapped `CanvasTexture` atlas and animated directly on the GPU.

At a glance:

| | |
|---|---|
| **Type** | Interactive full-screen 3D WebGL web application (`100vw × 100dvh`) |
| **What it does** | 3D ASCII Christmas tree, Rainbow↔Classic theme morph, Scatter/Assemble explosion, 5 3D ASCII motifs, sky aurora & meteors, interactive fireworks, cursor comet trail, clean PNG export |
| **Rendering** | Custom GLSL shaders + `EffectComposer` (`HalfFloatType` render target + `UnrealBloomPass` + `OutputPass`) |
| **Languages** | TypeScript + GLSL |
| **Data storage** | Client-only (`localStorage` stores the customized top greeting) |
| **Target FPS** | Smooth 60 fps on desktop and mobile with adaptive particle budgets and pixel-ratio capping |
| **Status** | Version 1.0.0 |

The engineering decisions behind bloom balance, glyph orientation, GPU ring buffers, and responsive camera framing are documented in [Design Challenges and Solutions](#design-challenges-and-solutions).

---

## Visual Concept and Design Goals

Standard particle demos often devolve into blurry circular blobs when additive glow is added. This project was built around keeping every ASCII character sharp, legible, and responsive across screens.

| Goal | How 3D ASCII Christmas Tree achieves it |
|---|---|
| **Crisp, upright ASCII typography** | A shared `1024×1024` `4×4` `CanvasTexture` atlas (`flipY = false`, `SRGBColorSpace`, inset cell UVs) ensures every glyph samples upright with zero atlas bleed. |
| **Luminous glow without white wash-out** | Volumetric layers (tree, gifts, interior motifs) use `NormalBlending` + alpha-cutout discard while `UnrealBloomPass` (`threshold: 0.72`, `strength: 0.42`) blooms only bright ornaments, starlight, fireworks, and golden rings. |
| **60 fps zero-GC animation loop** | Scatter arcs, color morphs, ring rotations, falling snow, shooting stars, fireworks, fairy wing flaps, and cursor trails run in vertex shaders with zero per-frame object allocations. |
| **Full-screen canvas, minimal UI** | Only a subtle editable greeting at the top and a floating frosted-glass pill dock at the bottom — plus a **Hide UI** mode with a 5-second countdown and tap-anywhere restore. |
| **Desktop, laptop, and mobile ready** | Adapts particle budgets (`isMobile`), pixel ratio (`<= 1.5` mobile / `<= 2` desktop), camera distance (`computeIdealDistance`), and dock layout (1-row desktop pill vs. 4×2 mobile dock). |

---

## Features

### 1. Dense 3D ASCII Tree, Star Topper & Base Gifts

* **10-tier sculpted evergreen canopy** (`5,200` desktop / `3,400` mobile particles) distributed with golden-angle (`GOLDEN_ANGLE`) stratification for uniform coverage with zero bald gaps.
* **Cylindrical ASCII trunk**, **5.5-turn spiraling garland**, and **outer branch ornaments** (`0`, `o`, `@`, `*`, `&`) with subtle per-particle twinkle.
* **Volumetric 3D 5-pointed golden star topper** with radiating light rays (`*`, `+`, `X`, `%`, `.`).
* **7 structured ASCII gift boxes** resting on the floor around the trunk, complete with contrasting cross-ribbons and 3D bow loops.
* **Radial ground glow disc** and **5 concentric alternating-rotation ASCII rings** on the floor plane.

### 2. Rainbow & Classic Color Theme Morph

* **Rainbow (default):** Iridescent helical gradient across cyan, magenta, neon mint, violet, and solar gold, paired with rainbow floor rings and cool aurora glow.
* **Classic Christmas:** Multi-tone emerald pine needles, crimson red and warm gold ornaments, rich brown trunk, traditional gift palettes, and luminous concentric **golden ASCII floor rings**.
* Switching themes smoothly damps `uTheme` (`0 ↔ 1`) on the GPU across the tree, gifts, floor, aurora, meteors, fireworks, and cursor trail.

### 3. Scatter & Assemble Particle Transition

* Triggers a staggered helical explosion (`uScatter: 0 ↔ 1`) where every tree, star, gift, and motif particle swirls outward into a gently drifting cosmic starfield and smoothly reassembles on command.

### 4. Five Interactive 3D ASCII Motifs

Cycle through five distinct GPU-animated ASCII silhouettes via the **Motif** button (or `R` / `M`):

1. **Fairy (default):** A luminous winged ASCII fairy with fluttering butterfly wings dancing up and down outside the tree along a 3D helical path, trailing a long sparkling pixie-dust ribbon.
2. **Reindeer:** An anatomical prancing stag silhouette with twin 3D branching antlers centered inside the tree, dynamically tracking the camera's Y-azimuth (`uYaw`) so it always presents a crisp 3/4 side profile while the center canopy dims for contrast.
3. **Snowflake:** A 6-fold symmetric crystalline ASCII snowflake spinning gently inside the tree.
4. **Bell:** A warm pearl-gold Christmas bell with top ribbon bow, hanging clapper, sound-chime arcs, and pendulum swing.
5. **Sleigh:** Santa's sleigh with gift sack, golden runners, stardust wake, and two tandem flying reindeer (complete with Rudolph's red nose) orbiting the upper tree.

### 5. Sky Atmosphere: Snow, Meteors & Northern Lights

* **Falling ASCII Snow (`Snow`):** GPU-looped snowfall with sinusoidal horizontal sway and soft top/bottom horizon fades.
* **Shooting Stars (`Meteors`):** 7 staggered diagonal ASCII meteors (`*`, `+`, `~`, `.`) streaking across the upper night sky.
* **Sky Aurora:** Subtle multi-harmonic northern-lights curtains high in the sky dome, adapting color to the active theme.

### 6. Interactive Fireworks & Cursor Comet Trail

* **Click/tap anywhere in the sky** (or press **Firework** / `F`) to launch spherical ASCII firework bursts integrated with ballistic air drag and gravity inside a 6-slot GPU ring buffer.
* Dragging to orbit (> `6px` pointer travel) never triggers an accidental firework.
* **Cursor Comet Trail:** Moving the pointer across the screen spawns luminous ASCII stardust (`*`, `+`, `x`, `~`, `.`) along the cursor's trajectory in a `96`-particle screen-space ring buffer.

### 7. Clean PNG Export, Hide UI (`5s` Countdown) & Custom Greeting

* **Save PNG (`P`):** Synchronously renders a fresh frame (temporarily hiding the cursor trail), composites the top greeting onto an offscreen canvas with theme-matched glow, and downloads `ascii-christmas-tree.png` without the bottom controls.
* **Hide UI (`H` / `Esc`):** Smoothly hides the bottom bar and displays a non-blocking `"Tap anywhere to show controls"` toast with a live **`5s → 4s → 3s → 2s → 1s`** countdown before fading out completely. Tapping anywhere on screen restores the controls cleanly without firing a firework.
* **Editable Greeting:** Click **Merry Christmas** at the top to customize the title inline (persisted in `localStorage`).

---

## Screenshots

> The default **Rainbow + Fairy** view is shown at the top of this README. Below are additional verified states and the responsive mobile layout in [`img/`](./img).

| Classic + Fairy & Pixie Trace | Classic + Reindeer Silhouette |
|:---:|:---:|
| ![Classic emerald pine tree with circling Fairy and golden pixie-dust trace](img/02-classic-fairy.png) | ![Classic Christmas tree with glowing white ASCII Reindeer inside](img/03-classic-reindeer.png) |
| Classic emerald pine, red/gold ornaments, and the **Fairy** with golden spiral trace. | Camera-tracking **Reindeer** silhouette inside the dimmed core + golden floor rings. |

| Orbiting Santa's Sleigh + Fireworks | Mobile Portrait (`390×844`) 4×2 Dock |
|:---:|:---:|
| ![Santa's sleigh orbiting upper tree with pink and gold ASCII fireworks](img/04-sleigh-fireworks.png) | ![Responsive mobile portrait layout with 4x2 glassmorphic control dock](img/05-mobile-layout.png) |
| **Sleigh** + flying reindeer orbiting the upper tree alongside ASCII firework bursts. | Adaptive camera distance + balanced **4×2** touch dock on narrow portrait screens. |

---

## How It Works

### Architecture

```mermaid
flowchart LR
    subgraph UI[React 19 UI Layer]
        APP[App State & Shortcuts]
        HDR[GreetingHeader]
        BAR[ControlBar + 5s Countdown]
        APP --- HDR
        APP --- BAR
    end

    subgraph Engine[Three.js Scene Controller]
        CTRL[TreeSceneController]
        ATLAS[Shared 1024x1024 ASCII Atlas]
        LAYERS[11 GPU Particle & Mesh Layers]
        POST[EffectComposer + UnrealBloomPass + OutputPass]
        CTRL --> ATLAS
        CTRL --> LAYERS
        LAYERS --> POST
    end

    APP -->|SceneControlState & Imperative Handle| CTRL
```

### Frame & Interaction Flow

```mermaid
sequenceDiagram
    actor User
    participant DOM as Canvas & Controls
    participant Ctrl as TreeSceneController
    participant GPU as GLSL Vertex/Fragment Shaders

    User->>DOM: Drag / Zoom / Tap / Toggle Controls
    DOM->>Ctrl: applyState() / triggerFirework() / spawn trail
    Ctrl->>Ctrl: Timer.update() + MathUtils.damp() weights
    Ctrl->>GPU: Update scalar/array uniforms (uTime, uScatter, uTheme, uYaw)
    GPU-->>DOM: EffectComposer renders scene + selective bloom
    User->>DOM: Click Save PNG
    DOM->>Ctrl: captureCleanPng(greeting, theme)
    Ctrl-->>User: Downloads ascii-christmas-tree.png
```

---

## Controls and Shortcuts

| Control | Action | Shortcut |
|---|---|---|
| **Scatter / Assemble** | Explode particles outward or reassemble the tree | `Space` |
| **Theme: Rainbow / Classic** | Morph colors between Rainbow and Classic Christmas | `T` |
| **Motif** | Cycle `Fairy` → `Reindeer` → `Snowflake` → `Bell` → `Sleigh` → `Off` | `R` or `M` |
| **Snow** | Toggle falling ASCII snow | `S` |
| **Meteors** | Toggle diagonal ASCII shooting stars | `C` |
| **Firework** (or click sky) | Launch an ASCII firework burst | `F` |
| **Save PNG** (camera icon) | Download clean `.png` screenshot with top greeting | `P` |
| **Hide** (eye-off icon) | Hide controls (`5s` countdown toast; tap anywhere to restore) | `H` / `Esc` |
| **Orbit / Zoom** | Drag to rotate 360°; scroll or pinch to zoom | Mouse / Touch |
| **Greeting Title** | Click `Merry Christmas` at the top to customize text | Click / Tap |

---

## Tech Stack

| Category | Technology |
|---|---|
| **Framework** | [React 19](https://react.dev/), [TypeScript 5.8](https://www.typescriptlang.org/) |
| **3D & Post-Processing** | [Three.js](https://threejs.org/) (`WebGLRenderer`, `OrbitControls`, `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass`, `THREE.Timer`) |
| **Shaders** | Custom GLSL ES 1.00 vertex & fragment shaders |
| **Styling** | Pure CSS with glassmorphic backdrop blur, CSS grid/flexbox, and safe-area insets |
| **Build Tooling** | [Vite 6](https://vite.dev/) with manual vendor chunk splitting (`react-vendor`, `three`) |

---

## Project Structure

```text
ascii-christmas-tree-3d/
├── img/                                  # Verified README screenshots (5 PNGs)
├── src/
│   ├── components/
│   │   ├── ControlBar.tsx                # Floating glassmorphic bar, 4x2 mobile dock & 5s countdown toast
│   │   ├── ErrorBoundary.tsx             # WebGL fallback error boundary
│   │   ├── GreetingHeader.tsx            # Inline-editable top greeting title
│   │   └── SceneCanvas.tsx               # Canvas wrapper & imperative scene handle
│   ├── scene/
│   │   ├── layers/
│   │   │   ├── BellLayer.ts              # Swinging golden ASCII Christmas bell
│   │   │   ├── CursorTrailLayer.ts       # Screen-space 96-particle comet cursor trail
│   │   │   ├── FairyLayer.ts             # Winged fairy + helical pixie-dust spiral trace
│   │   │   ├── FireworksLayer.ts         # 6-slot GPU ballistic firework burst pool
│   │   │   ├── FloorLayer.ts             # Radial glow disc + 5 rotating concentric ASCII rings
│   │   │   ├── GiftsLayer.ts             # 7 structured ASCII gift boxes with ribbons & bows
│   │   │   ├── ReindeerLayer.ts          # Camera-tracking prancing stag + 3D branching antlers
│   │   │   ├── SkyEffectsLayer.ts        # Northern-lights aurora + 7 diagonal shooting stars
│   │   │   ├── SleighLayer.ts            # Orbiting Santa's sleigh + 2 tandem flying reindeer
│   │   │   ├── SnowflakeLayer.ts         # Rotating 6-fold symmetric ASCII crystal snowflake
│   │   │   ├── SnowLayer.ts              # GPU-looped falling ASCII snow
│   │   │   ├── StarfieldLayer.ts         # Distant twinkling ASCII starfield backdrop
│   │   │   ├── StarTopperLayer.ts        # Volumetric 3D 5-pointed star topper + rays
│   │   │   └── TreeLayer.ts              # 10-tier golden-angle foliage, trunk, garland & ornaments
│   │   ├── AsciiAtlas.ts                 # Shared 1024x1024 4x4 CanvasTexture glyph atlas
│   │   ├── shaders.ts                    # All custom GLSL ShaderMaterials
│   │   ├── TreeSceneController.ts        # Renderer, EffectComposer, OrbitControls, input & PNG export
│   │   └── utils.ts                      # Mulberry32 PRNG, scatter helper, pointInPolygon & shared types
│   ├── App.tsx                           # Application state, timers, and keyboard shortcuts
│   ├── index.css                         # Full-screen styles, glassmorphism & responsive media queries
│   ├── main.tsx                          # React 19 entry point
│   └── types.ts                          # ThemeMode, MotifMode, SceneControlState
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── .gitignore
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites

* [Node.js](https://nodejs.org/) **20+** (tested on Node 24)
* npm (included with Node.js)
* A WebGL-capable desktop or mobile browser

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/viochris/ascii-christmas-tree-3d.git
cd ascii-christmas-tree-3d

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **http://localhost:5173/** in your browser.

---

## Configuration and Scripts

No API keys or `.env` files are required — everything runs 100% locally in the browser.

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server on port `5173`. |
| `npm run build` | Type-checks (`tsc -b`) and builds the split production bundle into `dist/`. |
| `npm run preview` | Serves the production `dist/` bundle locally for preview. |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`). |

---

## Production Build and Deployment

```bash
npm run build
```

`vite.config.ts` splits `react-vendor` (`react`, `react-dom`) and `three` into separate cacheable chunks alongside the application bundle in `dist/`. Because the app is a pure static SPA, `dist/` can be deployed directly to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages** with zero backend configuration.

---

## Design Challenges and Solutions

| # | Challenge | Solution |
|---|---|---|
| 1 | **Additive blending blew out the tree into white glare.** Overlapping 3,000+ additive sprites saturated RGB far past `1.0`. | Switched volumetric foliage, gifts, and interior motifs to `NormalBlending` with crisp alpha discard (`0.20–0.24`), and raised `UnrealBloomPass` threshold to `0.72` so only ornaments, starlight, fireworks, and golden rings bloom. |
| 2 | **Upside-down ASCII glyphs in `gl_PointCoord`.** WebGL `gl_PointCoord.y` runs top-to-bottom (`0 → 1`), which inverts standard flipped textures. | Set `texture.flipY = false` on the `CanvasTexture` atlas and inset cell UVs (`0.06..0.94`) so every glyph renders upright with zero bleed. |
| 3 | **Static reindeer looked edge-on as the camera orbited.** | Added a dynamic `uYaw` uniform driven by `atan2(camera.position.x, camera.position.z) - 0.14` so the stag always presents a crisp 3/4 side profile from any angle, while dimming the inner tree canopy behind it. |
| 4 | **High particle counts + 4× MSAA HalfFloat caused WebGL context loss on constrained GPUs.** | Used `samples: 0` on the `HalfFloatType` render target (atlas mipmaps + bloom already smooth sprite edges), optimized counts (`5,200` desktop / `3,400` mobile) with golden-angle stratification, and removed blocking external font links. |
| 5 | **WebGL screenshots return blank frames without `preserveDrawingBuffer`.** | `captureCleanPng()` temporarily hides the cursor trail, calls `this.composer.render()` synchronously right before `ctx.drawImage()`, and composites the top greeting cleanly. |
| 6 | **Distinguishing orbit drags from sky firework clicks or UI-restore taps.** | Pointer travel distance (`<= 6px`) separates taps from orbit drags; when UI is hidden, the first tap restores the controls and consumes the event so no accidental firework launches. |
| 7 | **Strict WebGL1/GLSL ES 1.00 array indexing limits.** | Replaced dynamic attribute indexing into `uBurstOrigins[slot]` with a constant-index `for (int i = 0; i < 6; i++)` selector in `createFireworksMaterial`. |

---

## Known Limitations

* **WebGL required:** Devices or environments with WebGL disabled fall back to the `ErrorBoundary` alert screen.
* **No automated E2E test suite yet:** Verified through strict TypeScript checking (`tsc -b`), production builds, and live multi-viewport Chromium browser QA.
* **Local-only greeting persistence:** Custom top greetings are saved in the browser's `localStorage` on the current device.

---

## Roadmap

### Completed in 1.0.0

- [x] Dense 10-tier 3D ASCII Christmas tree, golden star topper, gifts, and concentric floor rings
- [x] Rainbow ↔ Classic theme morph and helical Scatter / Assemble transition
- [x] Five interactive ASCII motifs (`Fairy` with helical trace, `Reindeer`, `Snowflake`, `Bell`, `Sleigh`)
- [x] Sky aurora, 7 diagonal shooting stars (`Meteors`), falling `Snow`, interactive `Fireworks`, and cursor comet trail
- [x] Clean `.png` screenshot export (`Save PNG`) and `Hide UI` mode with `5s → 1s` countdown & tap-anywhere restore
- [x] Responsive desktop pill + mobile `4×2` dock + adaptive 3D camera distance

### Planned

- [ ] **Ambient spatial audio / festive chimes** toggle synchronized with bell swings and firework bursts
- [ ] **Shareable URL presets** (encoding theme, motif, and custom greeting into query params)
- [ ] **Automated Playwright visual regression tests** across desktop and mobile viewports

---

## Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Blank screen or *"Unable to initialize 3D WebGL Scene"* | Hardware acceleration / WebGL may be disabled or blocked after a GPU reset. Enable hardware acceleration or reload in a fresh tab. |
| `npm run dev` says port `5173` is busy | Stop any existing Vite process on `5173`, or run `npx vite --port 5174`. |
| Saved PNG looks smaller than monitor resolution | Pixel ratio is capped (`<= 2` desktop, `<= 1.5` mobile) for 60 fps performance. |

---

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch: `git checkout -b feature/your-feature`.
2. Make your changes, then run `npm run lint` and `npm run build`.
3. Commit with a clear message and open a pull request describing what changed and why.

Bug reports and ideas are welcome at the [issue tracker](https://github.com/viochris/ascii-christmas-tree-3d/issues).

---

## License

Released under the [MIT License](./LICENSE).

---

<div align="center">

Built by [@viochris](https://github.com/viochris)

🎄 **[GitHub Repository](https://github.com/viochris/ascii-christmas-tree-3d)** · 🐛 **[Report an Issue](https://github.com/viochris/ascii-christmas-tree-3d/issues)**

</div>
