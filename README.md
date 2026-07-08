# tv-spatial-navigation

> Zoneless, signal-based spatial (D-pad) navigation for Angular smart-TV apps.

[![npm version](https://img.shields.io/npm/v/tv-spatial-navigation)](https://www.npmjs.com/package/tv-spatial-navigation)
[![license](https://img.shields.io/npm/l/tv-spatial-navigation)](./LICENSE)
[![Angular](https://img.shields.io/badge/Angular-21%2B-dd0031)](https://angular.dev)

On a smart TV there's no touch and no mouse — users move a highlight around the screen
with the arrow keys of a remote's D-pad. This library owns that highlight: you register
your rows, and it decides where focus goes when the user presses ← ↑ → ↓, based on where
things actually sit on screen.

Extracted from a production Angular smart-TV streaming app (Android TV / Tizen / webOS).

**📦 On npm:** [`tv-spatial-navigation`](https://www.npmjs.com/package/tv-spatial-navigation)

---

## Features

- **Zoneless & signal-based** — focus state is an Angular `signal`; works in both zoneless and zone-based apps, no `Zone.js` required.
- **Spatial arrow-key navigation** — ← / → within a row, ↑ / ↓ between rows, ordered by real on-screen position.
- **Sidebar / content zones** with focus memory across zones.
- **Skips hidden rows** (`display:none` / `visibility:hidden`).
- **Device gating** — auto-detects TV devices (`isTV()`) and stays inert elsewhere.
- **Boundary signals** and **vertical-only auto-scroll**.
- **Tiny** — zero runtime deps beyond Angular and `tslib`.

## Install (in your own app)

```bash
npm install tv-spatial-navigation
```

Full usage, Quick Start, and API reference:
**[`projects/tv-spatial-navigation/README.md`](./projects/tv-spatial-navigation/README.md)**

> On a desktop browser the library stays inert by design (it only activates on detected
> TV devices). To try it anywhere, opt in once: `constructor(nav: TvNavigationService) { nav.setEnabled(true); }`

## Run the demo locally

This repo includes a demo app that exercises the library — rows, a sidebar, focus memory,
and the Layer 7 polish.

```bash
# 1. clone and install
git clone https://github.com/nitesh-k-sahu/tv-spatial-navigation.git
cd tv-spatial-navigation
npm install

# 2. build the library
ng build tv-spatial-navigation

# 3. run the demo (http://localhost:4200)
ng serve demo
```

Then use the arrow keys: ← / → move within a row, ↑ / ↓ between rows, ← at the first card
opens the sidebar, **Enter** activates the focused item.

## Project structure

```
projects/
├─ tv-spatial-navigation/   # the published library (the npm package)
│  └─ src/lib/tv-navigation.service.ts
└─ demo/                    # a test app that consumes the library
```

The library is built with `ng build tv-spatial-navigation` into `dist/tv-spatial-navigation`,
and that build output is what gets published to npm (`cd dist/tv-spatial-navigation && npm publish`).

## License

MIT © Nitesh Kumar Sahu