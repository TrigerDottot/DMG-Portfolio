# DMG — Diego Martínez

Computer Systems Engineer building software across web, Android, and desktop systems.

**Live Portfolio:** [trigerdottot.github.io/DMG-Portfolio](https://trigerdottot.github.io/DMG-Portfolio/)  
**GitHub:** [@TrigerDottot](https://github.com/TrigerDottot)  
**Location:** Hermosillo, Sonora, Mexico (UTC-7, open to remote, hybrid, or relocation)  
**Languages:** Spanish (Native), English (B2)

---

## Overview

This repository hosts an interactive, bilingual (**English** / **Español MX**) engineering portfolio designed as a working showcase of UI craft, cross-platform architecture, and clean frontend engineering.

From the **Studio** dialog, visitors can switch live between:

- **Four surface architectures:** Expressive Crystal, Frosted Glass, Liquid Glass, and Material 3 Expressive
- **Three UI component engines:** Original Crystal (Radix & Motion), shadcn/ui (New York tokens), and Vercel ui-sdk (`@ui-sdk/react` primitives)
- **Light and Dark color modes**
- **English and Español (MX) localization**

All preferences persist locally in the browser.

---

## Surface Architectures

| Architecture | Visual Character | Motion & Surface Feel |
| :--- | :--- | :--- |
| **Expressive Crystal** | Glacial wave backdrop, luminous translucent panels, squircle icon tiles, and beveled teal actions | Smooth deceleration with specular top rims |
| **Frosted Glass** | Sheer acrylic translucency with micro-grain texture and multi-plane color bleed | Soft layered depth with high backdrop saturation |
| **Liquid Glass** | Floating capsules, optical lensing, edge refraction, and pointer-reactive rim highlights | Buoyant glass pills with subtle specular glints |
| **Material 3 Expressive** | Opaque high-chroma tonal containers with zero glass blur and shape-morphing tabs | Snappy, spring-driven transitions |

## UI Component Engines

| Engine | Implementation |
| :--- | :--- |
| **Original Crystal** | Bespoke Radix UI primitives styled with custom glass/tonal tokens and Motion |
| **shadcn/ui** | New York style tokens wired through `@theme inline` and `tw-animate-css` |
| **Vercel ui-sdk** | Headless `@ui-sdk/react` primitives (`button`, `input`, `textarea`, `switch`, `segmented-control`, `tabs`, `dialog`) |

---

## Flagship Public Repositories

The portfolio highlights four active public Android repositories from [`github.com/TrigerDottot`](https://github.com/TrigerDottot), enriched live with GitHub API metadata (primary language, stars, forks, and last updated date):

### [AetherFiles](https://github.com/TrigerDottot/AetherFiles)
Zero-knowledge encrypted Android file manager built with Jetpack Compose.
- Hardware-backed `AES-256-GCM` vault with PIN-wrapped keys, decoy mode, and portable `.aethervault` / encrypted `.zip` packages
- `ECDH P-256` LAN end-to-end encrypted transfers with SAS match code and QR pairing
- `SFTP` / `WebDAV` remote mounts, `DLNA` streaming, `Room` indexing, APK inspection, and `Glance` widgets
- **Stack:** Kotlin, Jetpack Compose, Material 3, Lumo UI, Haze, Room, AES-256-GCM, ECDH P-256, Glance

### [Visualizer App (Android)](https://github.com/TrigerDottot/Visualizer-app-android)
Native audio-reactive music video visualizer and local MP4 exporter.
- Local audio decoding and FFT analysis using `MediaExtractor` and `MediaCodec`
- Layered spectrum, waveform oscillator, kaleidoscope, background, and beat-reactive text scenes with portable `.vproj` ZIP projects
- Off-UI deterministic `H.264 / AAC` MP4 rendering via `MediaCodec` and `MediaMuxer` (`16:9`, `4:3`, `1:1` at 24/30/60 FPS)
- Includes an interactive beat-driven canvas preview inside the Projects page
- **Stack:** Kotlin, Jetpack Compose, MediaExtractor, MediaCodec, MediaMuxer, FFT Audio, H.264 / AAC

### [RollCraft](https://github.com/TrigerDottot/RollCraft)
Tactile tabletop polyhedral dice roller for Android.
- Velocity-driven 2D and pseudo-3D rigid-body physics with elastic multi-die cluster collisions
- Single cast and Stack mode (up to 8 dice in the app), accelerometer shake cooking effects, custom skins, and procedural PCM audio
- Includes an interactive mini dice demo (`d4`–`d20`, Single or Stack up to 4 dice, tap/flick rolls, and recent history) inside the Projects page
- **Stack:** Kotlin, Jetpack Compose, Material 3, Room, Rigid-Body Physics, Procedural PCM Audio

### [Duality](https://github.com/TrigerDottot/Duality)
Dual-mode quote and habit-campaign Android engine switching between Hero and Villain personas.
- Offline `Room` quote vaults paired with Firebase AI Logic voice rewriting and encrypted BYOK API key support
- Shareable quote cards, interactive `Glance` home-screen widgets, Calendar and Health Connect triggers
- Cloud Firestore community feed backed by Firebase Auth and AdMob
- **Stack:** Kotlin, Jetpack Compose, Material 3, Room, Firebase Auth, Cloud Firestore, Firebase AI Logic, Glance, AdMob

---

## Key Features

- **Cached Live GitHub Sync:** Shares a `sessionStorage`-cached GitHub API feed across Home and Projects (using the `/api/github/*` Express proxy in full-stack mode and falling back to the public GitHub REST API on static hosts like GitHub Pages).
- **Interactive Project Demos:** Beat-reactive canvas visualizer (`Visualizer App`) and tactile polyhedral dice roller (`RollCraft`).
- **Dual-Mode Contact Page:** Switch between **Send a Message** (Firestore-backed inbox, lazily loaded on submit) and **Email Draft** (pre-filled `mailto:` composer with collaboration tracks), plus char-code protected direct email reveal and copy.
- **Print-Ready Bilingual Resume:** ATS-friendly CV modal accessible from About and Contact, printing via a dedicated body-level portal (`Print / Save PDF` or `Ctrl+P` / `Cmd+P`) across all browsers and UI engines.
- **AdMob Verification:** Serves `public/app-ads.txt` directly from the deployed site root.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion
- **UI Primitives:** Radix UI, shadcn/ui, `@ui-sdk/react`, Lucide Icons
- **Backend / Dev Server:** Express (`server.ts`) with Vite middleware in development and cached GitHub API proxy routes
- **Cloud Persistence:** Firebase Firestore (lazy-loaded client SDK, validated with `firestore.rules`)

---

## Local Development

```bash
npm install
npm run dev
```

Available scripts:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Express + Vite middleware dev server (`tsx server.ts`) |
| `npm run build` | Builds the production SPA bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist/` and compiled server output |

---

## Environment Configuration

Copy `.env.example` for optional local or CI configuration. Never commit secrets to the repository.

| Variable | Purpose |
| :--- | :--- |
| `GITHUB_TOKEN` | Optional server-side token for higher GitHub API rate limits |
| `VITE_BASE_PATH` | Optional public base path (set automatically by GitHub Pages workflow) |
| `VITE_FIREBASE_API_KEY` | Firebase Web API key (for GitHub Pages / static builds) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase Web app ID |
| `VITE_FIREBASE_DATABASE_ID` | Optional named Firestore database ID |

When deploying to GitHub Pages via GitHub Actions, store the `VITE_FIREBASE_*` values as repository secrets and add your GitHub Pages domain (e.g., `trigerdottot.github.io`) to **Firebase Console → Authentication → Settings → Authorized domains**. Without Firebase env vars configured, the portfolio, GitHub sync, interactive demos, email draft composer, and print-ready resume continue to work normally.

---

Crafted by **Diego Martínez** — Hermosillo, Sonora, Mexico.
