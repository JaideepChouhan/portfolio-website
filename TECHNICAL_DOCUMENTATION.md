# The Robotics Atelier — Complete Technical & Product Documentation

> **Project Name:** The Robotics Atelier — Jaideep Chouhan  
> **Document Type:** Full Engineering Handoff Specification  
> **Version / Snapshot:** Production-ready build (Royal Plum & Ochre + Thick-Glass Glassmorphism Pass)  
> **Owner:** Jaideep Chouhan (`jaideepchouhan123@gmail.com`) — Jaipur, Rajasthan, India  
> **Audience:** Frontend Engineers, Full-Stack Engineers, UI/UX Designers, QA Engineers, and Future Maintainers

---

## Table of Contents

1. [Executive Overview](#1-executive-overview)
2. [Technology Stack & Dependencies](#2-technology-stack--dependencies)
3. [Repository Structure & File Inventory](#3-repository-structure--file-inventory)
4. [Application Shell, Navigation & Layout System](#4-application-shell-navigation--layout-system)
5. [Design System, Typography & Glassmorphism Specification](#5-design-system-typography--glassmorphism-specification)
6. [Page-by-Page Functional & UI Specification](#6-page-by-page-functional--ui-specification)
   - [6.1 Room I — Studio (`LandingPage.tsx`)](#61-room-i--studio-landingpagetsx)
   - [6.2 Room II — GitHub Archive (`GitHubPage.tsx` & `RepoPlateArt.tsx`)](#62-room-ii--github-archive-githubpagetsx--repoplatearttsx)
   - [6.3 Room III — Project Roadmap (`ProjectsPage.tsx`)](#63-room-iii--project-roadmap-projectspagetsx)
   - [6.4 Room IV — Certificate Book (`CertificatesPage.tsx` & `MobileCertificateBook.tsx`)](#64-room-iv--certificate-book-certificatespagetsx--mobilecertificatebooktsx)
   - [6.5 Room V — Contact Desk (`ContactPage.tsx`)](#65-room-v--contact-desk-contactpagetsx)
7. [Global Interactive Systems](#7-global-interactive-systems)
   - [7.1 Shared-Element Pop-Out Overlay & Scroll Lock (`PopOutOverlay.tsx`)](#71-shared-element-pop-out-overlay--scroll-lock-popoutoverlaytsx)
   - [7.2 Visitor Guestbook & Owner Inbox (`GuestbookModal.tsx`)](#72-visitor-guestbook--owner-inbox-guestbookmodaltsx)
   - [7.3 Ambient Classical Audio Engine (`AmbientPlayer.tsx`)](#73-ambient-classical-audio-engine-ambientplayertsx)
   - [7.4 Error Boundary (`ErrorBoundary.tsx`)](#74-error-boundary-errorboundarytsx)
8. [Static Data Layer & Asset Registry](#8-static-data-layer--asset-registry)
9. [Pure Business Logic & Unit Tests](#9-pure-business-logic--unit-tests)
10. [Firebase Backend, Auth, Schema & Security Rules](#10-firebase-backend-auth-schema--security-rules)
11. [Configuration, Build Pipeline & Deployment](#11-configuration-build-pipeline--deployment)
12. [Maintenance & Content Update Playbook](#12-maintenance--content-update-playbook)
13. [Accessibility, Responsive Breakpoints & Security Notes](#13-accessibility-responsive-breakpoints--security-notes)
14. [Known Technical Debt & Recommended Next Improvements](#14-known-technical-debt--recommended-next-improvements)

---

## 1. Executive Overview

**The Robotics Atelier** is a single-page React + TypeScript web application styled as a quiet, light-mode digital museum portfolio for robotics engineer **Jaideep Chouhan** (B.Tech ECE, Final Year, Arya College of Engineering & IT, Jaipur).

### Core Product Goals
- Present robotics hardware builds, LiDAR/perception research, ROS 2 software, and Blender 4.3 industrial design studies with classic editorial gravitas and modern thick-glass Glassmorphism.
- Keep the site **light-mode only** with a finalized **Royal Plum & Ochre** palette (no dark mode or theme switcher).
- Maintain **strict legibility** by using upright classic serif/sans fonts for all informative text and reserving cursive/italic serif strictly for non-informative decorative ornaments.
- Omit **dates and years** across UI copy to prevent timeline conflicts or stale maintenance overhead.
- Provide genuine **real-time integrations**:
  - **Live GitHub REST API** fetching public non-fork repositories for `@JaideepChouhan` (with curated offline fallback).
  - **Firebase Firestore** persisting public Visitor Guestbook signatures and private Contact Desk correspondence notes.
  - **Firebase Google Authentication** gating owner moderation (delete guestbook entries, read private contact notes).
  - **Client-side Web Audio API synthesizer** generating 5 soft, minimalist ambient classical studies with zero external audio hosting dependencies.

### Runtime URLs & Identifiers
| Item | Value |
|---|---|
| Applet ID | `ef7fbc54-09f6-49a9-9768-e74ac0495cc6` |
| Development URL | `https://ais-dev-4ay44yzoc445c7zrfvlhap-86165862665.asia-southeast1.run.app` |
| Shared Preview URL | `https://ais-pre-4ay44yzoc445c7zrfvlhap-86165862665.asia-southeast1.run.app` |
| Firebase Project ID | `aerial-transmitter-bq6d2` |
| Firestore Database ID | `ai-studio-ef7fbc54-09f6-49a9-9768-e74ac0495cc6` |
| Verified Owner Email | `jaideepchouhan123@gmail.com` |
| GitHub Account | `https://github.com/JaideepChouhan/` |

---

## 2. Technology Stack & Dependencies

### Runtime Dependencies (`package.json`)
| Package | Version | Role in App |
|---|---|---|
| `react` | `^19.0.1` | Core UI framework (functional components + hooks) |
| `react-dom` | `^19.0.1` | DOM rendering & `createPortal` for viewport-locked modals |
| `firebase` | `^13.5.1` | Firebase App, Firestore database, and Google Auth SDK |
| `lucide-react` | `^0.546.0` | Minimal line iconography across header, roadmap, book, player, contact |
| `@tailwindcss/vite` | `^4.3.3` | Tailwind CSS v4 Vite integration (`@import "tailwindcss";`) |
| `@vitejs/plugin-react` | `^6.1.1` | React JSX transform & Vite plugin |
| `vite` | `^8.3.0` | Dev server & production bundler |
| `@google/genai` | `^2.4.0` | *Template dependency — not actively called by the portfolio* |
| `express` | `^4.21.2` | *Template dependency — no custom backend server route is used* |
| `dotenv` | `^17.2.3` | *Template dependency — unused in current client-only architecture* |

### Dev Dependencies (`package.json`)
| Package | Version | Role |
|---|---|---|
| `typescript` | `^7.0.2` | Static type checking (`tsc --noEmit`) |
| `tailwindcss` | `^4.3.3` | Utility-first CSS framework |
| `autoprefixer` | `^10.4.21` | CSS vendor prefixing |
| `esbuild` | `^0.25.0` | Fast bundling helper |
| `tsx` | `^4.21.0` | TypeScript script runner |
| `@types/node` | `^22.14.0` | Node.js type definitions (used by `vite.config.ts` & unit tests) |
| `@types/react` | `^19.3.0` | React types |
| `@types/react-dom` | `^19.3.0` | React DOM types |
| `@types/express` | `^4.17.21` | *Template type package* |

### External Services & Browser APIs
- **Google Fonts CDN** (`Cinzel`, `Cormorant Garamond` italic, `DM Sans`, `IBM Plex Mono`, `Lora`)
- **GitHub Public REST API** (`https://api.github.com/users/JaideepChouhan/repos?per_page=100&sort=updated`)
- **Firebase Cloud Firestore & Firebase Auth** (Google Sign-In popup)
- **WhatsApp Deep Link** (`https://wa.me/<E164>?text=<encoded>`)
- **Web Audio API** (`AudioContext`, `OscillatorNode`, `GainNode`, `BiquadFilterNode`)
- **Clipboard API** (`navigator.clipboard.writeText`)
- **Browser APIs:** `requestAnimationFrame`, `matchMedia('(prefers-reduced-motion: reduce)')`, `getBoundingClientRect()`

---

## 3. Repository Structure & File Inventory

```text
/
├── index.html                        # Entry HTML, meta/OG/Twitter tags, Google Fonts links
├── metadata.json                     # AI Studio app metadata
├── package.json                      # Dependencies and npm scripts
├── tsconfig.json                     # TypeScript compiler config (ES2022, bundler, noEmit)
├── vite.config.ts                    # Vite config + copy-unbundled-src-assets build plugin
├── .env.example                      # Placeholder env vars template
├── .gitignore                        # Git ignore rules
├── README.md                         # Public-facing visual GitHub README
├── TECHNICAL_DOCUMENTATION.md        # This complete engineering handoff specification
├── firebase-applet-config.json       # Generated Firebase client config (do NOT commit secret rotations manually)
├── firebase-blueprint.json           # Declarative Firestore schema blueprint
├── firestore.rules                   # Deployed Cloud Firestore security rules
├── bun.lock                          # Package lockfile
└── src/
    ├── main.tsx                      # React root mount (createRoot)
    ├── App.tsx                       # App shell, client-side page state, header/footer/player/guestbook wiring
    ├── index.css                     # Tailwind import, Royal Plum & Ochre tokens, Glassmorphism, 3D book & keyframes
    ├── firebase.ts                   # Firebase App, Auth, GoogleAuthProvider, Firestore db & OWNER_EMAIL
    ├── data/
    │   └── portfolioData.ts          # All static portfolio copy, assets, repo images, fallbacks, roadmap, certificates
    ├── utils/
    │   ├── portfolioLogic.ts         # Pure functions: repo categorization/filtering, book physics, validation, WhatsApp URL
    │   ├── portfolioLogic.test.ts    # Node.js unit test suite (node:test + node:assert/strict)
    │   └── firestoreErrors.ts        # Structured Firestore error serializer & logger
    ├── assets/
    │   └── images/                   # 11 bundled studio & repository plate JPEG assets
    └── components/
        ├── Header.tsx                # Floating curved thick-glass capsule nav + curved mobile drawer
        ├── LandingPage.tsx           # Room I: Hero, 4-Act velvet band, Gallery Wall + FLIP lightbox, Skills & Roles
        ├── GitHubPage.tsx            # Room II: Live GitHub API fetcher, category tabs, responsive 1–4 col grid
        ├── RepoPlateArt.tsx          # Repository card cover image plate component
        ├── ProjectsPage.tsx          # Room III: Wavy dashed SVG roadmap (desktop horizontal & mobile vertical)
        ├── CertificatesPage.tsx      # Room IV: Enlarged desktop 2-page 3D scroll-flip leather book + zoom modal
        ├── MobileCertificateBook.tsx # Room IV (mobile): Single-page 3D scroll-flip folio
        ├── ContactPage.tsx           # Room V: Direct channels, Firestore private note form, WhatsApp draft builder
        ├── PopOutOverlay.tsx         # Reusable viewport-portaled FLIP pop-out/return modal + ref-counted scroll lock
        ├── GuestbookModal.tsx        # Slide-over frosted drawer for public signatures + owner-only inbox
        ├── AmbientPlayer.tsx         # Fixed bottom-right thick-glass "Music" button + 5 soft Web Audio tracks
        └── ErrorBoundary.tsx         # React class error boundary fallback UI
```

---

## 4. Application Shell, Navigation & Layout System

### Entry Point (`src/main.tsx`)
Mounts `<App />` into `#root` using `createRoot` and imports `./index.css`.

### Routing Architecture (`src/App.tsx`)
State-driven SPA navigation (no `react-router` dependency, no hash/URL mutation):
- State: `activePage: PageId` (`'studio' | 'github' | 'projects' | 'certificates' | 'contact'`), default `'studio'`.
- State: `guestbookOpen: boolean`, default `false`.
- `navigate(page)`: Sets `activePage` and calls `window.scrollTo({ top: 0, behavior: 'auto' })`.
- Dynamic `document.title`:
  - Studio: `"The Robotics Atelier — Jaideep Chouhan"`
  - Other rooms: `"<CapitalizedPage> · Jaideep Chouhan"` (e.g., `"Projects · Jaideep Chouhan"`).

### Persistent Shell Layers
1. `<ErrorBoundary>` (top-level error catcher)
2. `<Header>` (floating sticky curved thick-glass capsule, `z-40`)
3. `<main className="flex-1">` (renders active room component)
4. `<footer>` (Royal Plum tinted archival band, `border-t`, Studio title, name, location, quick nav buttons for GitHub, Projects, Certificates, Guestbook, Contact; extra bottom padding `pb-20 md:pb-12` so fixed `Music` button never obscures footer links on mobile)
5. `<AmbientPlayer>` (fixed bottom-right corner across all pages, `z-40`)
6. `<GuestbookModal>` (slide-over drawer, `z-50`)

### Global Header (`src/components/Header.tsx`)
- **Outer Wrapper:** `sticky top-2.5 z-40 mx-auto w-full max-w-[1680px] px-3 sm:top-3.5 sm:px-6 lg:px-8 xl:px-10`
- **Capsule Bar:** `<header className="glass-header">` — fully rounded pill (`border-radius: 9999px`) with thick multi-layered crystal glass specular borders and bottom plum refraction.
- **Height:** `h-13` (`52px`) on mobile, `h-14` (`56px`) on `sm+`.
- **Three Zones:**
  1. **Left — Wordmark button:** `Jaideep` (deep velvet ink) + `Chouhan` (royal plum `var(--accent)`), `Cinzel`, returns to `'studio'`.
  2. **Center — Desktop Nav (`hidden md:flex`):** `Studio`, `GitHub`, `Projects`, `Certificates`, `Contact`. Active item renders a `2px` rounded `var(--gilt)` underline indicator.
  3. **Right — CTA & Mobile Trigger:** Rounded Royal Plum `Guestbook` pill button (`rounded-full`) + mobile hamburger button (`glass-control rounded-full md:hidden`).
- **Mobile Navigation Drawer:** Appears when `mobileOpen === true` directly beneath the pill as a separate curved glass card (`glass-popup mt-2 rounded-[24px] border-[1.5px] border-white/85`). Lists rooms numbered `01`–`05` in `IBM Plex Mono`.

### Global Width & Margin System
To prevent massive blank side gutters on laptops and wide monitors while preserving comfortable phone margins:
- **Outer Container Class (uniform across Header, Footer, Studio, GitHub, Projects, Certificates header, Contact):**
  `mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8 xl:px-10`
- **Rendered Width Benchmarks:**
  - Mobile (`390px`): `16px` left/right margins (`358px` content)
  - Desktop (`1440px`): `40px` left/right margins (`1360px` content, `0px` horizontal overflow)
  - Full HD (`1920px`): `120px` left/right margins (`1680px` content)

---

## 5. Design System, Typography & Glassmorphism Specification

All design tokens and custom surface classes live in `src/index.css`.

### 5.1 Color Palette — Finalized "Royal Plum & Ochre" (Light Mode Only)
| CSS Variable | Hex | Usage |
|---|---|---|
| `--canvas` | `#f6f0e8` | Primary warm parchment page background |
| `--band` | `#ebe0d5` | Secondary warm tinted surface / footer / image placeholders |
| `--paper` | `#fffcf8` | Certificate paper pages & crisp light backing |
| `--ink` | `#140d12` | Primary headings & sharp high-contrast text |
| `--ink-soft` | `#2e2029` | Body paragraphs & descriptions |
| `--muted` | `#564550` | Secondary metadata, inactive nav links, captions |
| `--hairline` | `#c7b6ac` | Subtle dividers, borders, rules |
| `--accent` | `#4c1e3a` | Royal Imperial Plum — CTAs, active tabs, velvet band, road line, active states |
| `--accent-hover` | `#351228` | Hover state for primary Royal Plum buttons |
| `--accent-ink` | `#fdf7ef` | Crisp ivory text over Royal Plum surfaces |
| `--gilt` | `#8c5e1c` | Deep Burnished Ochre — high-contrast eyebrow labels, icons, borders on light backgrounds |
| `--gilt-bright` | `#dfc07e` | Luminous Gold — highlights & rules on dark plum/leather surfaces |
| `--leather` | `#281220` | Deep Plum Morocco Leather hardcover backing |
| `--leather-deep` | `#170912` | Inner left board / shadow spine of certificate book |
| `--desk` | `#e2d4c8` | Neutral warm desk tone token |

### 5.2 Typography Hierarchy (`index.html` + `src/index.css`)
| Role | Font Family | CSS Class / Selector | Weights | Usage Rule |
|---|---|---|---|---|
| Display Headings | `Cinzel`, Georgia, serif | `h1, h2, h3, .font-display` | 400–700 | Upright royal headings, brand wordmark, card titles, certificate titles |
| Editorial Body | `Lora`, Georgia, serif | `.font-editorial` | 400–700 | Readable informative lead lines, issuers, quotes, guestbook entries |
| Body / UI Sans | `DM Sans`, system sans | `html` default | 400–700 | Navigation, buttons, descriptions, forms, metadata |
| Archival Mono | `IBM Plex Mono`, monospace | `.font-mono-archival` | 400–500 | Eyebrow labels, plate numbers, star counts, tabular counters (`tabular-nums`) |
| Decorative Ornament | `Cormorant Garamond`, serif | `.font-ornament` | Italic 500–600 | **Strictly non-informative** flourishes (`Ex Libris`, `✦`, `Colophon`, `Journey Start`, `Atelier Horizon`, `Bound Monograph`) |

### 5.3 Gentle Highlight & Editorial Utilities
- `.royal-mark`: Semibold ink text with `1.5px` ochre bottom border and subtle luminous-gold bottom highlighter band (`64%` vertical split). Used on key phrases like `Robotics Engineer`, `move`, `see`, `speak`, `LiDAR terrain reliefs`, `ROS 2 autonomy`, etc.
- `.royal-mark-light`: Light-mode highlight helper for dark plum surfaces (`#fff6e6` + `var(--gilt-bright)` underline).
- `.royal-rule-label`: Small bordered ochre-tinted badge used for roadmap stop highlights (e.g., `2× National Winner`).
- `.classic-dropcap::first-letter`: `Cinzel` `2.95rem` floated drop cap in `var(--accent)` for the Disciplines & Craft opening paragraph.
- `.ornament-rule`: Centered flex hairline rule with fading ochre gradient flanking a small `✦` ornament.

### 5.4 Atmospheric Fixed Canvas (`body`)
To make frosted Glassmorphism visibly refract real color and geometry across every scrolled page, `body` uses `background-attachment: fixed` layered with:
1. Two delicate concentric **architectural drafting contour rings** (`rgba(76,30,58,0.13–0.14)` and `rgba(140,94,28,0.14–0.15)`) positioned at `(84%, 12%)` and `(12%, 48%)`.
2. Six large **Royal Plum & Ochre watercolor light pools** (`opacity 0.20–0.34`) distributed across viewport corners and edges.
3. Fine **SVG fractalNoise paper grain overlay** (`opacity: 0.036`).

### 5.5 Glassmorphism Material Classes (`src/index.css`)
| Class | Blur & Saturation | Opacity Character | Visual Features | Applied To |
|---|---|---|---|---|
| `.glass-header` | `blur(26px) saturate(175%)` | Medium-low translucent (`0.64 → 0.36 → 0.42`) | `rounded-full` (`9999px`), thick `1.5px` white border, upper curved glossy band (`::before`), `inset 0 2.5px` highlight, `inset 0 -3px 6px` bottom plum refraction, outer gold hairline lip | Top header bar, fixed `Music` capsule button |
| `.glass-panel` | `blur(22px) saturate(160%)` | Low translucent (`0.58 → 0.28 → 0.18`) | Beveled `1.5px` white rim, top-left diagonal light sheen (`::before`), deep layered floating shadow | Project Roadmap atlas frame (desktop & mobile), Certificate Book desk plinth |
| `.glass-popup` | `blur(28px) saturate(165%)` | Crisp readable frost (`0.86 → 0.76 → 0.70`) | High text contrast with soft background blur, beveled white rim + thick drop shadow | Gallery lightbox, Certificate zoom modal, Roadmap popups, Music track menu, Mobile nav drawer |
| `.glass-control` | `blur(16px) saturate(155%)` | Translucent (`0.52 → 0.30`) | Clean floating glass button/container edge | Mobile menu trigger, arrow controls, roadmap tab bar, copy-email button, modal close buttons, WhatsApp draft preview |
| `.glass-velvet-card` | `blur(18px) saturate(145%)` | Smoked crystal (`0.20 → 0.08 → 0.06` ivory over plum) | Translucent gold-tinted rim + diagonal light sheen (`::before`, `z-index: 0`) | 4 Act cards inside the Royal Plum velvet band |
| `.parchment-sheet` | `blur(20px) saturate(158%)` | Translucent glass sheet (`0.44 → 0.28 → 0.22`) | Diagonal top-left reflection (`::after`, `z-index: 0`), elevates & warms rim to burnished ochre on `:hover` | GitHub repository cards, empty-filter state |
| `.mat-frame` | `blur(22px) saturate(162%)` | Double-beveled glass mount (`0.50 → 0.30 → 0.24`) | Outer translucent halo ring (`0 0 0 5px` + `0 0 0 6px`), diagonal sheen (`::before`, `z-index: 0`) | Hero studio portrait, Gallery Wall exhibition plates, Contact Desk form panel |

> **Stacking Rule:** All `::before` and `::after` specular sheen pseudo-elements are strictly set to `z-index: 0; pointer-events: none;` so typography, icons, and photos remain razor-sharp with full contrast and clickability.

### 5.6 3D Book CSS Primitives
- `.book-stage`: `perspective: 2600px; perspective-origin: 50% 48%;`
- `.book-sheet`: `transform-style: preserve-3d; transform-origin: left center; will-change: transform;`
- `.book-face`: `backface-visibility: hidden;`
- `.book-verso`: `transform: rotateY(180deg);`
- `.book-gutter-right` / `.book-gutter-left`: Spine curvature gradients.
- `.gilded-stack-right` / `.gilded-stack-left`: Layered paper-edge box shadows simulating gold-edged folio pages.

### 5.7 Keyframe Animations
- **`atelierFadeUp` (`.animate-atelier-in`):** Page entrance (`translateY(10px) → 0`, `opacity 0 → 1`, `420ms cubic-bezier(0.22, 1, 0.36, 1)`). **Crucial:** Uses `animation-fill-mode: backwards` (NOT `both`!) so once finished, `transform` resets to `none` and never traps `position: fixed` descendants.
- **`roadmapPopAbove` / `roadmapPopBelow`:** Directional spring pop (`translateY(±18px) scale(0.76) → 0 scale(1)`, `320ms cubic-bezier(0.19, 1, 0.22, 1)`). Used for the Music popover and standalone popups.
- **`@media (prefers-reduced-motion: reduce)`:** Disables CSS entrance/pop animations automatically.

---

## 6. Page-by-Page Functional & UI Specification

### 6.1 Room I — Studio (`src/components/LandingPage.tsx`)
Sections from top to bottom:
1. **Monumental Asymmetric Split Hero** (`lg:grid-cols-12`):
   - Left (`lg:col-span-5`, `lg:max-w-[500px]`): Double-framed glass portrait (`mat-frame`, `aspect-[3/4]`, `object-cover object-top`), caption `"Studio Portrait · Jaipur"` + decorative `"Ex Libris"`.
   - Right (`lg:col-span-7`): Eyebrow `"The Robotics Atelier"`, H1 `"Jaideep"` / `"Chouhan"` (`62px` desktop), editorial lead with `.royal-mark` highlights, gold `✦` ornament rule, motto quote, primary CTA `"Explore Projects"` (navigates to `'projects'`), secondary underlined CTA `"Open Certificate Book"` (navigates to `'certificates'`).
2. **Full-Bleed Royal Plum Velvet Band (`velvet-band`)**:
   - Label `"A Four-Act Studio Journey"` (no dates).
   - 4-column grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`) rendering `LIFE_CHAPTERS` inside `.glass-velvet-card` smoked crystal cards with hover lift (`hover:-translate-y-1`).
3. **Interactive Gallery Wall — "Studies from the Workbench"** (`id="gallery-wall-heading"`):
   - Asymmetric magazine grid (`md:grid-cols-12`): plates 0 & 3 span `md:col-span-7`, plates 1 & 2 span `md:col-span-5`.
   - Plate image windows: `h-[220px] sm:h-[320px] md:h-[380px] xl:h-[420px]`, hover zoom `scale-[1.03]`, reveal `Maximize2` corner icon.
   - **Click Behavior:** Calls `openPlate(plate)`, captures the card's `.mat-frame` DOM ref & `DOMRect`, dims the home slot to `scale-[0.985] opacity-15` (so the card visibly lifts out of its own slot), locks page scroll, and opens `<PopOutOverlay>` dead-center in the visible viewport (`max-w-5xl`, `max-h-[90vh]`).
   - **Lightbox Interior:** Left `md:col-span-7` displays full image (`object-contain`); right `md:col-span-5` has frosted ivory tint (`bg-[rgba(255,252,248,0.62)] backdrop-blur-md`) for zero text bleed-through, showing accession, title, curator note, Medium, and Scale / Result. Closing (backdrop click, X button, or `Escape`) flies the modal straight back into its wall frame and restores opacity.
4. **Disciplines & Experience Monograph Ledger**:
   - Frosted full-bleed band (`bg-[rgba(255,252,248,0.34)] backdrop-blur-xl`).
   - Left (`lg:col-span-5`): `"Hardware & Stillness"` heading, `.classic-dropcap` education bio, 4-row definition list (`PROFILE.skills`).
   - Right (`lg:col-span-7`): `"Leadership & Roles"` 3-item list (`EXPERIENCE_SUMMARY`, no dates), plus CTAs `"Sign the Guestbook"` and `"Browse GitHub Archive"`.

### 6.2 Room II — GitHub Archive (`src/components/GitHubPage.tsx` & `RepoPlateArt.tsx`)
- **Initial State:** Initializes immediately with `CURATED_REPOS_FALLBACK` (18 items) so there is zero blank flash.
- **Live Fetch (`useEffect`):**
  - Calls `GET https://api.github.com/users/JaideepChouhan/repos?per_page=100&sort=updated` with `Accept: application/vnd.github+json`.
  - Filters out forks (`!r.fork`).
  - Matches each API repo (case-insensitive by `name`) against `CURATED_REPOS_FALLBACK` to enrich short/missing descriptions (`rawDesc.length >= 35 ? rawDesc : matched.description`), assign `featured`, and attach `visualKey` / custom `image`.
  - Infers fallback `visualKey` via keyword matching (`inferVisualKey`: `hexapod`, `voice`, `slam`, `lidar`, `grid`, `radar`, `arm`, `circuit`, `sketch`).
  - Sorts featured repos first, then descending by `stargazers_count`.
  - Sets `sourceNote` to `'live'` (`"<N> repositories · Live GitHub feed"`) or silently falls back to `'archive'` (`"<N> repositories · Curated studio archive"`).
- **Category Filter Tabs:** `All`, `Robotics & ROS 2`, `AI & Perception`, `Embedded`, `Creative` with dynamic counts. Horizontally scrollable on phones (`overflow-x-auto`), wrapping on `sm+`.
- **Responsive Grid:** `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4`.
- **Card Design:** Each card is an `<a target="_blank" rel="noopener noreferrer">` wrapped in `.parchment-sheet` (3D floating frosted glass sheet), containing:
  - `<RepoPlateArt>` (`aspect-[16/10]` studio photograph resolved via `image || REPO_IMAGES[visualKey] || REPO_IMAGES.sketch`, lazy loaded, `hover:scale-[1.045]`)
  - Title (`Cinzel`), external arrow icon, `line-clamp-3` description, bottom metadata bar (`language · category` + star icon & count).

### 6.3 Room III — Project Roadmap (`src/components/ProjectsPage.tsx`)
Interactive wavy dashed-line journey map (replaces traditional scroll index).

#### Branch Switcher (`role="tablist"`)
- **Most Creative Projects** (`branch = 'creative'`, 6 stops)
- **Blender & Design Projects** (`branch = 'blender'`, 4 stops)
- Switching branches clears hover, pin, and mobile selection states.

#### Desktop Horizontal Roadmap (`hidden md:block`)
- Wrapped in `.glass-panel` with inner antique hairline frame and decorative corner labels (`Journey Start`, `Atelier Horizon`).
- Canvas: `h-[520px] w-full max-w-[1440px]`.
- SVG `viewBox="0 0 1000 500" preserveAspectRatio="none"` with 3 layered paths: wide shadow track (`stroke="var(--band)" strokeWidth="28"`), subtle curb (`stroke="var(--hairline)" strokeWidth="16" opacity="0.6"`), dashed center line (`stroke="var(--accent)" strokeWidth="3.5" strokeDasharray="13 11"`).
- **Pin Anchoring Precision:** Each waypoint wrapper is zero-sized (`h-0 w-0`) at `left: xPct%`, `top: yPct%`. Inside, the `<button>` uses **`absolute left-0 top-0 h-0 w-0`** (eliminating inline baseline offset so every gilded circular pin dot sits dead-center on the dashed road curve).

**Desktop Waypoint Coordinate Tables**

*Most Creative Projects (`CREATIVE_SVG_PATH`):*
| Stop | Name | `xPct` | `yPct` | `align` | `popPlacement` | Popup Content |
|---|---|---:|---:|---|---|---|
| 01 | Smart Earthing | 11 | 68 | `left` | `above` | Discipline, highlight badge, summary, GitHub button |
| 02 | SPARK Hexapod | 27 | 30 | `center` | `below` | Discipline, highlight badge, summary, GitHub button |
| 03 | DTMPointNet2 | 43 | 68 | `center` | `above` | Discipline, highlight badge, summary, GitHub button |
| 04 | OpenVIO-SLAM | 59 | 28 | `center` | `below` | Discipline, highlight badge, summary, GitHub button |
| 05 | Kinect ROS 2 | 75 | 68 | `center` | `above` | Discipline, highlight badge, summary, GitHub button |
| 06 | DETROIT Voice AI | 89 | 32 | `right` | `below` | Discipline, highlight badge, summary, GitHub button |

*Blender & Design Projects (`BLENDER_SVG_PATH`):*
| Stop | Name | `xPct` | `yPct` | `align` | `popPlacement` | Popup Content |
|---|---|---:|---:|---|---|---|
| Study I | Drafting Table | 16 | 64 | `left` | `above` | **Rendered image ONLY** (no text, no GitHub link) |
| Study II | SPARK Hexapod CAD | 39 | 30 | `center` | `below` | **Rendered image ONLY** |
| Study III | AIR0214 Arm | 62 | 66 | `center` | `above` | **Rendered image ONLY** |
| Study IV | Terrain Relief | 84 | 32 | `right` | `below` | **Rendered image ONLY** |

#### Hover-Vanish Glitch Prevention
1. **260ms Grace Timer (`closeTimerRef`):** Leaving a flag schedules close 260ms later; entering the flag or its popup cancels the timer immediately.
2. **Continuous Invisible Hover Bridge:** An invisible vertical `<span>` connects the pennant banner, flagpole, pin dot, and popup padding (`pb-4` / `pt-4`).
3. **Focus-Safe `onBlur`:** Checks `e.currentTarget.contains(e.relatedTarget)` so tabbing into the `View on GitHub` button does not close the card.
4. **Click-to-Pin:** Clicking any flag toggles `pinnedId`; clicking the empty map background or pressing `Escape` unpins and closes.
5. **Directional Pop Animation:** Popup containers remain mounted with CSS transition (`duration-300 ease-[cubic-bezier(0.19,1,0.22,1)]`), `origin-bottom` / `origin-top`, smoothly sprouting outward from (`scale(0.72) ±translateY(16px) opacity-0`) and retracting back into their exact flag!

#### Mobile Vertical Roadmap (`md:hidden`)
- `getMobilePath(count)` generates a winding vertical cubic Bezier path (`viewBox="0 0 360 <height>"`), alternating `x = 112` / `248` with `step = 128`, `startY = 58`, `mobileHeight = count * 128 + 38`.
- Tapping any flag launches `<PopOutOverlay>` flying out of the tapped flag button, scroll-locking the viewport, and returning home on close.

### 6.4 Room IV — Certificate Book (`src/components/CertificatesPage.tsx` & `MobileCertificateBook.tsx`)

#### Desktop Open Hardcover Book (`hidden md:block`)
- **Scroll Stage:** Height `(sheetCount + 1) * 76vh` (`380vh`, min `2600px`). Sticky interior pinned at `sticky top-[74px] flex min-h-[calc(100vh-4.625rem)]` to clear the floating curved glass header cleanly.
- **Outer Frame:** `max-w-[1260px]` wrapping `.glass-panel`, inside which sits `.book-stage aspect-[3/2] max-h-[540px] w-full`.
- **Physical Anatomy:** Leather hardcover outer backing (`var(--leather)` + gold hairline), hanging Royal Plum silk bookmark ribbon (`clip-path` swallowtail), left base board (`Ex Libris · The Robotics Atelier`), right base board (`Colophon` + `Return to Cover` button), center spine shadow seam.
- **4 Double-Sided Physical Sheets / 5 Spreads:**
  | Sheet | Front Face (Right before flip) | Back Face / Verso (Left after flip) |
  |---|---|---|
  | `sheet-0` | Bound leather cover (`"Scroll to turn pages"` — **ONLY** scroll instruction on the page) | Plate I: National Podiums & Filed Patent |
  | `sheet-1` | Plate II: MATLAB & Simulink Onramp | Plate III: Python Bootcamp Certification |
  | `sheet-2` | Plate IV: Drone Developer & IoT Software Analyst | Plate V: Embedded & VLSI for Beginners |
  | `sheet-3` | Plate VI: Generative AI & LLMs | Index of Plates (clickable list opening full-sheet zoom) |
- **High-Sensitivity Real-Time Flip Loop:**
  - `scroll` listener updates `targetProgressRef.current` passively (`0..1`).
  - Continuous `requestAnimationFrame` loop interpolates `current += (target - current) * 0.34` (snapping when `|diff| <= 0.00025`).
  - Writes `rotateY(${angleDeg}deg)`, `zIndex`, shadow `opacity`, and sheen `opacity` **directly to DOM refs** (zero React re-renders per scroll frame!).
  - Respects `prefers-reduced-motion: reduce` (binary snap at `-90deg`, zero shadows).
- **Controls:** Spread counter (`01 / 05 · Closed Folio`), prev/next `.glass-control` margin arrows, clickable sheet faces (jump forward/back 1 spread), bottom rail (`Cover`, `Spread 1`, `Spread 2`, `Spread 3`, `Index`).

#### Mobile Single-Page Folio (`md:hidden`, `MobileCertificateBook.tsx`)
- Renders 8 sequential leaves (`Cover`, `I`–`VI`, `Index`), 7 turning sheets over `(turnCount + 1) * 56vh` scroll stage.
- Sticky viewport pinned at `sticky top-[68px]`.
- Single-page `aspect-[3/4] max-h-[60svh] max-w-[360px]` leather folio.
- Uses an on-demand `rAF` loop (stops when settled to save mobile battery).

#### Full-Sheet Certificate Zoom Modal
- Clicking `Sheet` on any plate (or any row in `Index of Plates`) calls `openZoomPlate(plate, sourceEl)` passing the `.book-face` card (or index row button).
- Opens `<PopOutOverlay>` portaled to `document.body`, flying out of the exact certificate face/row, locking scroll so the book remains frozen on its current spread, and flying cleanly back on close.

### 6.5 Room V — Contact Desk (`src/components/ContactPage.tsx`)
- **Left Column (`lg:col-span-5`) — Direct Channels:**
  - Electronic Mail (`mailto:jaideepchouhan123@gmail.com`) with `.glass-control` copy button (`Check` confirmation for 2 seconds).
  - External Links: LinkedIn (`in/jd0214`), GitHub (`@JaideepChouhan`), X (`@JDchouhan22`), Instagram (`@_jaideep_chouhan_`).
  - Privacy note explaining WhatsApp phone number stays hidden until the visitor drafts an intro message.
- **Right Column (`lg:col-span-7`, `.mat-frame`) — Dual-Tab Correspondence Desk:**
  - **Tab 1: `Send Note` (Default)**
    - Fields: `Your Name` (2–80 chars), `Reply Email` (5–120 chars, RFC-style regex), `Topic` pills (`Collaboration`, `Robotics Role`, `Event`, `Research`, `Just Say Hi`), `Message` (8–1200 chars).
    - Client validation via `validateContactNoteInput(...)` matching Firestore rules exactly.
    - Writes to `contactNotes/{autoId}` using `setDoc` + `serverTimestamp()`.
    - Success banner confirms note is sealed to the studio desk; failures pass through `handleFirestoreError`.
  - **Tab 2: `Request WhatsApp Connect`**
    - Fields: `Your Name`, `Reason for Connect`, `Brief context before connecting` (8–500 chars).
    - Calls `buildWhatsAppConnectUrl(...)`, shows a `.glass-control` `"Ready Draft Preview"` box with `"Open in WhatsApp"` deep link and `"Edit request"` reset button.

---

## 7. Global Interactive Systems

### 7.1 Shared-Element Pop-Out Overlay & Scroll Lock (`src/components/PopOutOverlay.tsx`)

#### `useBodyScrollLock(locked: boolean)`
Reference-counted lock safe for stacked overlays:
- On first lock (`activeScrollLocks === 0`): saves `window.scrollY`, `html.style.overflow`, `body` inline positioning/padding, measures scrollbar width (`window.innerWidth - document.documentElement.clientWidth`), applies `html { overflow: hidden }` and `body { position: fixed; top: -<scrollY>px; left: 0; right: 0; width: 100%; overflow: hidden; padding-right: <scrollbarWidth>px; }`.
- On last unlock (`activeScrollLocks === 0`): restores all saved inline styles and calls `window.scrollTo({ top: savedScrollY, behavior: 'auto' })` returning to the exact pixel.

#### `<PopOutOverlay />` Component
Props: `isOpen`, `onCloseComplete`, `onRequestClose`, `originEl`, `originRect`, `ariaLabel`, `backdropClassName`, `panelClassName`, `children`.

- **Viewport Portal:** Rendered via **`createPortal(overlayNode, document.body)`** so it is **100% immune** to transformed/filtered ancestors and always centers dead-on `(window.innerWidth/2, window.innerHeight/2)` even when scrolled to the bottom of a long page.
- **FLIP Animation State Machine:**
  1. `measuring` (synchronous `useLayoutEffect` before paint): reads resting `panel.getBoundingClientRect()`, reads live `originEl` rect (or fallback `originRect`), computes uniform aspect-preserving transform:
     ```ts
     dx = originCenterX - targetCenterX
     dy = originCenterY - targetCenterY
     scale = clamp(min(originW / targetW, originH / targetH), 0.16, 0.92)
     ```
  2. `entering`: commits inverted origin transform with `transition: none`, forces one reflow (`void panel.offsetWidth`), schedules double `requestAnimationFrame`.
  3. `open`: transitions to `translate3d(0, 0, 0) scale(1)`, `opacity: 1`, backdrop `opacity: 1` over **`460ms cubic-bezier(0.19, 1, 0.22, 1)`**.
  4. `exiting` (when `isOpen` becomes `false`): recomputes target→origin vector (in case of resize), transitions back to `(dx, dy, scale)` with `opacity: 0.14` and backdrop `opacity: 0` over **`380ms cubic-bezier(0.4, 0, 0.2, 1)`**, then invokes `onCloseComplete()` after `380ms`.
- **Dismissal:** Backdrop click or `Escape` key. Clicking inside `panel` stops propagation.
- **Reduced Motion:** Skips FLIP flights and closes instantaneously.

### 7.2 Visitor Guestbook & Owner Inbox (`src/components/GuestbookModal.tsx`)
- Slide-over drawer (`max-w-xl`), `backdrop-blur-2xl`, `bg-[rgba(255,252,248,0.68)]`, smooth `translateX(100%) → 0` (`300ms cubic-bezier(0.19, 1, 0.22, 1)`).
- Locks background scroll via `useBodyScrollLock(rendered)` while mounted (`320ms` unmount delay for exit slide).
- **Public View (`Signatures` tab):**
  - Sign form (`Name`, optional `Role or City`, `Leave a short note`), validated via `validateGuestbookInput`.
  - Queries `guestbook` collection ordered by `createdAt desc` with `limit(50)` (matches `allow list: if request.query.limit <= 50;` in `firestore.rules`).
- **Owner View (`isOwner = user?.emailVerified && user.email === OWNER_EMAIL`):**
  - Footer hosts `"Owner Sign-In"` (Google Auth popup via `signInWithPopup`) / `"Sign out"`.
  - When verified as owner: reveals `"Private Notes"` tab (queries `contactNotes` ordered by `createdAt desc`, `limit(50)`) and renders a delete trash icon on each guestbook entry (`deleteDoc`).

### 7.3 Ambient Classical Audio Engine (`src/components/AmbientPlayer.tsx`)
- **Placement:** Fixed bottom-right (`fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5`) across **every page** regardless of scroll position.
- **Closed / Minimalist State:** Thick-glass curved capsule (`glass-header`) displaying **only** a circular Royal Plum Play/Pause button + a minimalist `"Music"` button (`Music` icon + label).
- **Open Menu State:** Curved thick-glass popover (`glass-popup rounded-[22px] w-[248px]`) anchored bottom-right (`origin: bottom right`), closing on outside `mousedown` or `Escape`. Includes all 5 selectable tracks, active Royal Plum highlight, mute toggle, and volume slider (`min=0.05`, `max=1`, `step=0.05`, default `0.42`, scaled by `* 0.24` master gain for soft background listening).
- **Web Audio Signal Chain:**
  `OscillatorNode (fundamental)` + `OscillatorNode (2x octave overtone * overtoneGain)` → `GainNode (AD envelope)` → `masterGain` → `BiquadFilterNode (lowpass, Q=0.65)` → `AudioContext.destination`.
- **Scheduler:** Steps every `tempoMs`; on `arpIdx === 0` plays sustained bass root + fifth; every step plays gentle arpeggiated melody note from the chord array. Cleanly closes `AudioContext` on unmount.

**Complete Track & Synth Parameter Table**

| # | Track ID | Title | Instrument | Tempo (ms) | Low-Pass Cutoff (Hz) | Base / Overtone Wave | Overtone Gain | Attack (s) | Chord Progression (Hz roots) |
|---|---|---|---|---:|---:|---|---:|---:|---|
| 1 | `nocturne-f` | Nocturne in F | Felt Piano | 1220 | 1120 | `sine` / `triangle` | 0.14 | 0.08 | Fmaj7 → Dm9 → Gm9 → C9 (`174.61 / 146.83 / 196.0 / 130.81`) |
| 2 | `atelier-d` | Atelier Study in D | Warm Strings | 1460 | 940 | `triangle` / `sine` | 0.18 | 0.28 | Dmaj → Bm7 → Gmaj7 → A (`146.83 / 123.47 / 196.0 / 110.0`) |
| 3 | `moonlight-rain` | Moonlight Rain | Soft Keys | 1340 | 1260 | `sine` / `sine` | 0.10 | 0.12 | Am9 → Fmaj7 → Cmaj9 → Em7 (`220.0 / 174.61 / 130.81 / 164.81`) |
| 4 | `ivory-stillness` | Ivory Stillness | Glass Harp | 1580 | 1520 | `sine` / `sine` | 0.22 | 0.22 | Ebmaj9 → Cm9 → Abmaj9 → Bbsus2 (`155.56 / 130.81 / 207.65 / 116.54`) |
| 5 | `velvet-dusk` | Velvet Dusk | Chamber Cello | 1680 | 760 | `triangle` / `sine` | 0.12 | 0.34 | Gm → Ebmaj9 → Bb → F (`98.0 / 155.56 / 116.54 / 87.31`) |

### 7.4 Error Boundary (`src/components/ErrorBoundary.tsx`)
React class boundary wrapping the entire app. On render error, displays a calm recovery card with a `"Reload Studio"` button triggering `window.location.reload()`. *(See Section 14 for theme-token cleanup note.)*

---

## 8. Static Data Layer & Asset Registry

All curated data lives in `src/data/portfolioData.ts`. Images are imported statically via ES module imports so Vite bundles/hashes them cleanly.

### 8.1 Image Asset Inventory (`src/assets/images/`)
| Asset Filename | `ASSETS` Key | `REPO_IMAGES` Key(s) | Used In |
|---|---|---|---|
| `studio_portrait_1798615603647.jpg` | `studioPortrait` | — | Studio Hero portrait |
| `atelier_desk_hero_1798615604082.jpg` | `atelierDeskHero` | `sketch` | Gallery Plate IV, Creative & Blender roadmaps, GitHub `Creative` fallback, README hero |
| `spark_hexapod_plate_1798615603891.jpg` | `sparkHexapodPlate` | `hexapod` | Gallery Plate I, Roadmaps, GitHub hexapod repos |
| `lidar_plaster_plate_1798615604680.jpg` | `lidarPlasterPlate` | `lidar` | Gallery Plate II, Roadmaps, GitHub LiDAR/Kinect repos |
| `blender_arm_plate_1798615606471.jpg` | `blenderArmPlate` | `arm` | Gallery Plate III, Roadmaps, GitHub arm/Isaac repos |
| `leather_folio_cover_1798615606645.jpg` | `leatherFolioCover` | — | Desktop & Mobile Certificate Book hardcover texture |
| `repo_voice_ai_1798639788153.jpg` | `repoVoiceAi` | `voice` | GitHub `DETROIT` & voice-AI repos |
| `repo_vio_slam_1798639786440.jpg` | `repoVioSlam` | `slam` | GitHub `OpenVIO-SLAM` & VIO repos |
| `repo_embedded_pcb_1798639788072.jpg` | `repoEmbeddedPcb` | `circuit` | GitHub `Smart-Earthing`, ESP32 & embedded repos |
| `repo_power_grid_1798639786666.jpg` | `repoPowerGrid` | `grid` | GitHub `Angad_System` & power-grid repos |
| `repo_turret_vision_1798639787344.jpg` | `repoTurretVision` | `radar` | GitHub `tactical-rws` & YOLOv8 repos |

### 8.2 Exported Data Structures (`src/data/portfolioData.ts`)
- **`PROFILE`**: Name, studio name, role line, motto, location, public contact email, GitHub username, social links (`github`, `linkedin`, `instagram`, `x`), education line, 4-entry `skills` array (`Robotics`, `Simulation`, `Perception`, `Embedded`).
- **`LIFE_CHAPTERS`** (4 items): `Act I` (`Spark`), `Act II` (`Autonomy`), `Act III` (`AI & Vision`), `Act IV` (`Leadership`).
- **`GALLERY_PLATES`** (4 items): `Plate I` (`SPARK 12-DOF Hexapod`), `Plate II` (`Topographic Relief — DTMPointNet2`), `Plate III` (`AIR0214`), `Plate IV` (`The Drafting Table`).
- **`CURATED_REPOS_FALLBACK`** (18 items): 8 `featured: true` repos (`SPARK-Hexapod-v1`, `DETROIT`, `OpenVIO-SLAM`, `kinect_ros2`, `DTMPointNet2`, `Angad_System`, `Smart-Earthing-Monitoring-System`, `tactical-rws`) + 10 supplemental studio repos (`SPARK-2.0`, `AIR0214-Robotic-Arm`, `Kitto-Biped`, `OA-Cat-Enclosure`, `GeoDrain-AI`, `ESP32-CAM-Teleop`, `PCA9685-Gait-Lab`, `IsaacSim-Kinematic-Scenes`, `YOLOv8-Field-Detector`, `Atelier-Field-Notes`).
- **`CREATIVE_ROADMAP`** (6 stops): `smart-earthing`, `spark-hexapod`, `dtmpointnet2`, `openvio-slam`, `kinect-ros2`, `detroit-voice`.
- **`BLENDER_ROADMAP`** (4 stops): `drafting-desk`, `spark-cad`, `air0214-arm`, `lidar-relief`.
- **`CERTIFICATE_PLATES`** (1 cover + 6 plates):
  - `Cover`: Honors & Verified Credentials
  - `Plate I`: National Podiums & Filed Patent (*Vigyan Bharti · IEEE JECRC · StartupExpo · USGV Patent in progress*) — aligned to **2nd Runner-up** at IEEE JECRC Robotics
  - `Plate II`: MATLAB & Simulink Onramp (*MathWorks*)
  - `Plate III`: Python Bootcamp Certification (*OpenCV University*)
  - `Plate IV`: Drone Developer & IoT Software Analyst (*NSDC*)
  - `Plate V`: Embedded & VLSI for Beginners (*NIELIT*)
  - `Plate VI`: Generative AI & Large Language Models (*Google Cloud*)
- **`EXPERIENCE_SUMMARY`** (3 roles): AIR Revolutionaries Project Lead, Lead of Arya Drones Club, BDE Intern at Vaayu Robotics.

---

## 9. Pure Business Logic & Unit Tests

### 9.1 `src/utils/portfolioLogic.ts`
Framework-free, pure functions decoupled from React for deterministic unit testing:

| Export | Signature / Behavior |
|---|---|
| `RepoCategory` | `'All' \| 'Robotics & ROS 2' \| 'AI & Perception' \| 'Embedded' \| 'Creative'` |
| `ContactReason` | `'Collaboration' \| 'Robotics Role' \| 'Event' \| 'Research' \| 'Just Say Hi'` |
| `CONTACT_REASONS` | Ordered array of the 5 allowed topic enums (mirrors `firestore.rules`) |
| `WHATSAPP_NUMBER_E164` | E.164 recipient string used exclusively when generating `wa.me` deep links *(keep redacted in public docs)* |
| `categorizeRepo(repo)` | Uses explicit `repo.category` if provided; else regex priority order: **Robotics & ROS 2 → AI & Perception → Embedded → Creative** |
| `filterRepos(repos, cat)` | Returns all repos if `'All'`, else those matching `categorizeRepo(repo) === cat` |
| `computeBookSpreadState(scrollProgress, sheetCount)` | Clamps progress `[0..1]`, computes linear `local` per sheet, `angleDeg = -local * 180`, `zIndex = angleDeg <= -90 ? i + 1 : safeCount - i`, `shadowOpacity = sin(|angle|) * 0.42`, `sheenOpacity = sin(|angle|) * 0.20`, `activeSpread = min(safeCount, round(continuousTurn))` |
| `formatPlateNumber(idx, total)` | Formats zero-padded `"01 / 04"` strings safely clamped to bounds |
| `buildWhatsAppConnectUrl({name, reason, context})` | Validates `name` (2–80 chars), `reason` enum, `context` (8–500 chars); returns `{ ok: true, url, preview }` or `{ ok: false, error }` |
| `validateGuestbookInput({authorName, affiliation, message})` | Validates `authorName` (2–60), `affiliation` (0–60), `message` (4–320) matching `firestore.rules` |
| `validateContactNoteInput({senderName, senderEmail, reason, message})` | Validates `senderName` (2–80), `senderEmail` (5–120 + regex), `reason` enum, `message` (8–1200) matching `firestore.rules` |

### 9.2 `src/utils/portfolioLogic.test.ts`
Uses Node.js built-in test runner (`node:test` + `node:assert/strict`) covering:
1. Repository categorization across all 4 categories and `filterRepos`.
2. `computeBookSpreadState` physics at `0`, `0.0625` (`-45°`), `0.1875` (`-135°`, spine z-index flip), `1.0` (`-180°` final stack), and out-of-range clamping.
3. `buildWhatsAppConnectUrl` valid encoding and invalid input rejection.
4. `validateGuestbookInput` and `validateContactNoteInput` mirroring Firestore rule limits.

**Run tests locally:**
```bash
npx tsx --test src/utils/portfolioLogic.test.ts
```

---

## 10. Firebase Backend, Auth, Schema & Security Rules

### 10.1 Initialization (`src/firebase.ts`)
- Imports client config from `../firebase-applet-config.json` (credentials intentionally omitted from this document).
- Exports:
  - `app` (`initializeApp(firebaseConfig)`)
  - `auth` (`getAuth(app)`)
  - `googleProvider` (`new GoogleAuthProvider()`)
  - `db` (`getFirestore(app, firebaseConfig.firestoreDatabaseId)`)
  - `OWNER_EMAIL` (`'jaideepchouhan123@gmail.com'`)
  - `testConnection()` (runs non-blocking check at boot against `test/connection` to warn on offline client misconfiguration)

### 10.2 Error Reporting (`src/utils/firestoreErrors.ts`)
`handleFirestoreError(error, operationType, path)` builds a structured JSON payload (`error`, `operationType`, `path`, `authInfo`), logs via `console.error`, and throws a wrapped `Error` so callers can display clean user-facing notices without silently swallowing errors.

### 10.3 Firestore Data Model (`firebase-blueprint.json`)

#### Collection: `/guestbook/{entryId}` (Public, zero PII)
| Field | Type | Required | Constraints |
|---|---|---|---|
| `authorName` | `string` | Yes | 2–60 characters |
| `affiliation` | `string` | Yes | 0–60 characters (may be empty string) |
| `message` | `string` | Yes | 4–320 characters |
| `createdAt` | `timestamp` | Yes | Must equal `request.time` (`serverTimestamp()`) |

#### Collection: `/contactNotes/{noteId}` (Write-only public drop box, owner-only read)
| Field | Type | Required | Constraints |
|---|---|---|---|
| `senderName` | `string` | Yes | 2–80 characters |
| `senderEmail` | `string` | Yes | 5–120 chars, valid email regex (PII — owner read only) |
| `reason` | `string` | Yes | Enum: `'Collaboration' \| 'Robotics Role' \| 'Event' \| 'Research' \| 'Just Say Hi'` |
| `message` | `string` | Yes | 8–1200 characters |
| `createdAt` | `timestamp` | Yes | Must equal `request.time` (`serverTimestamp()`) |

### 10.4 Security Rules Matrix (`firestore.rules`, Rules v2)
- **Global Default:** `match /{document=**} { allow read, write: if false; }`
- **ID Guard (`isValidId`):** `1–128` chars matching `^[a-zA-Z0-9_\-]+$`.
- **Owner Guard (`isAdmin`):** `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'jaideepchouhan123@gmail.com'`.
- **Exact Keys Guard:** Both validators enforce `hasAll(...)` AND `hasOnly(...)` preventing arbitrary injected fields.

| Collection | `get` | `list` | `create` | `update` | `delete` |
|---|---|---|---|---|---|
| `/guestbook/{entryId}` | Public (valid ID) | Public **if `request.query.limit <= 50`** | Public (valid ID + strict schema + `request.time`) | Denied (`false`) | Verified Owner (`isAdmin()`) |
| `/contactNotes/{noteId}` | Verified Owner | Verified Owner | Public (valid ID + strict schema + `request.time`) | Denied (`false`) | Verified Owner (`isAdmin()`) |

---

## 11. Configuration, Build Pipeline & Deployment

### 11.1 NPM Scripts (`package.json`)
| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `vite --port=3000 --host=0.0.0.0` | Start dev server on port 3000 |
| `npm run build` | `vite build` | Production build into `dist/` |
| `npm run preview` | `vite preview` | Serve production `dist/` locally |
| `npm run lint` | `tsc --noEmit` | Strict TypeScript check |
| `npm run clean` | `rm -rf dist server.js` | Clean build artifacts |

### 11.2 Vite Configuration (`vite.config.ts`)
- Plugins: `@vitejs/plugin-react`, `@tailwindcss/vite`, and custom **`copy-unbundled-src-assets`** build hook (copies `src/assets` → `dist/src/assets` so any root-relative asset URLs continue resolving in production).
- `optimizeDeps.include`: `['react', 'react-dom', 'react-dom/client', 'lucide-react']` (prevents split-React hash mismatches when HMR is disabled).
- Path alias: `@` → project root.
- `server.hmr` / `server.watch`: automatically disabled when `process.env.DISABLE_HMR === 'true'`.

### 11.3 TypeScript Config (`tsconfig.json`)
`target: ES2022`, `module: ESNext`, `moduleResolution: bundler`, `jsx: react-jsx`, `isolatedModules: true`, `allowImportingTsExtensions: true`, `noEmit: true`, `skipLibCheck: true`.

### 11.4 HTML Entry & SEO (`index.html` & `metadata.json`)
- `<title>`, `<meta name="description">`, `og:title`, `og:description`, `og:type=website`, `twitter:card=summary_large_image`.
- Preconnects to `fonts.googleapis.com` and `fonts.gstatic.com` and loads all 5 font families.

### 11.5 Environment Variables (`.env.example`)
Template defines `GEMINI_API_KEY` and `APP_URL` (standard AI Studio runtime variables; neither is required by the current client-only features). Firebase client configuration is read directly from `firebase-applet-config.json`.

### 11.6 Local Development & Verification Workflow
```bash
# 1. Install dependencies
npm install

# 2. Run pure logic unit tests
npx tsx --test src/utils/portfolioLogic.test.ts

# 3. Type-check & build
npm run lint && npm run build

# 4. Run locally on http://localhost:3000
npm run dev
```

---

## 12. Maintenance & Content Update Playbook

### A. Replace Placeholder Images with Real Photos / Renders
1. Place new `.jpg`/`.png`/`.webp` files in `src/assets/images/` (recommended: 4:3 or 16:10, compressed `<400 KB`).
2. Update the ES imports at the top of `src/data/portfolioData.ts`.
3. Vite automatically bundles and hashes them on build—no path hacks needed.

### B. Add or Change GitHub Card Cover Images
- To change a whole category/keyword cover: replace the asset assigned in `REPO_IMAGES` (`src/data/portfolioData.ts`).
- To attach a unique photo to one specific repo: find or add its entry in `CURATED_REPOS_FALLBACK` (matching exact GitHub repo `name`, case-insensitive) and add `image: myCustomPhoto`. `GitHubPage.tsx` automatically merges it into the live API feed.

### C. Update Project Roadmap Stops (`ProjectsPage.tsx` & `portfolioData.ts`)
- Edit entries inside `CREATIVE_ROADMAP` or `BLENDER_ROADMAP`.
- If changing the **count** of stops: update the corresponding `CREATIVE_POINTS` / `BLENDER_POINTS` coordinate array and SVG Bezier path (`CREATIVE_SVG_PATH` / `BLENDER_SVG_PATH`) in `src/components/ProjectsPage.tsx` so pins stay mathematically centered on the curve peaks/troughs. The mobile vertical path scales automatically via `getMobilePath(stops.length)`.
- **Remember:** `BLENDER_ROADMAP` popups intentionally display **only the rendered image** (`isBlender` branch in `RoadmapPopupCard`).

### D. Add More Certificates to the Bound Book
- Add entries to `CERTIFICATE_PLATES` in `src/data/portfolioData.ts`.
- Desktop **2-page spreads** require adding physical double-sided sheets in `SHEETS` inside `src/components/CertificatesPage.tsx` and matching label entries in `SPREAD_LABELS` (each sheet adds 1 front + 1 back page).
- Mobile **single-page folio** requires adding corresponding entries to `MOBILE_LEAVES` in `src/components/MobileCertificateBook.tsx`.

### E. Add or Customize Soft Music Tracks
- Add/edit objects inside `CHAMBER_PIECES` in `src/components/AmbientPlayer.tsx` (`id`, `title`, `instrument`, `tempoMs`, `filterHz`, `oscType`, `overtoneType`, `overtoneGain`, `attackSec`, `progression`).

### F. Change the Verified Portfolio Owner Email
Must be updated in **both** places and Firestore rules redeployed:
1. `OWNER_EMAIL` in `src/firebase.ts`
2. `isAdmin()` check in `firestore.rules`

### G. Update Public WhatsApp Number
Update `WHATSAPP_NUMBER_E164` in `src/utils/portfolioLogic.ts` (digits only with country code, no `+` or spaces) and update the corresponding assertion in `src/utils/portfolioLogic.test.ts`.

---

## 13. Accessibility, Responsive Breakpoints & Security Notes

### Accessibility
- Semantic landmarks: `<header>`, `<nav aria-label=...>`, `<main>`, `<section aria-labelledby=...>`, `<figure>`, `<footer>`, `role="dialog" aria-modal="true"`, `role="tablist" / role="tab" / aria-selected`.
- Keyboard support: `Escape` dismisses all pop-out modals, roadmap hover/pin cards, Guestbook drawer, and Music menu; focus-safe `onBlur` on roadmap waypoints lets keyboard users tab into GitHub links.
- Motion sensitivity: `prefers-reduced-motion: reduce` disables CSS transitions/animations, FLIP flights, and book micro-rotation interpolation.
- High contrast: Deep velvet ink (`#140d12`) and body ink (`#2e2029`) over frosted ivory glass sheets; frosted text backing added inside the Studio lightbox right column.

### Responsive Breakpoints (Tailwind v4)
- **Phone (`< 640px`, tested at `390×844`):** Compact single-row curved glass header with drawer, stacked hero portrait, 1-column cards, vertical winding roadmap, single-page mobile leather folio, compact fixed `Music` pill. Zero horizontal overflow (`scrollWidth === clientWidth`).
- **Tablet (`640px – 1023px`):** 2-column grids, expanded header & margins.
- **Desktop (`1024px – 1535px`, tested at `1440×900`):** 3-column GitHub grid, horizontal wavy roadmap (`1360px` container), enlarged 2-page 3D leather book, asymmetric `7/5` gallery wall.
- **Ultra-Wide (`≥ 1536px`):** Container caps smoothly at `1680px`; GitHub grid expands to 4 columns.

### Security Highlights
- **Default-deny Firestore rules** with strict key allowlists (`hasOnly`), string length bounds, email regex validation, topic enum enforcement, and server-side timestamp integrity (`createdAt == request.time`).
- **PII isolation:** `contactNotes` (sender emails & private messages) can never be listed or read publicly—only by the Google-verified owner (`email_verified == true`).
- **No `dangerouslySetInnerHTML`** or raw HTML injection anywhere in the codebase.
- **External links:** All outbound links use `target="_blank" rel="noopener noreferrer"`.
- **Anti-spam/DoS guard:** `guestbook` queries capped at `limit <= 50` in rules.

---

## 14. Known Technical Debt & Recommended Next Improvements

Audited from the current codebase for the incoming development team:

1. **Legacy colors in `src/components/ErrorBoundary.tsx`:** Still references earlier hex codes (`#8C6A34`, `#1B1713`, `#655B4E`, `#1E3F37`, `#FBF8F2`). Refactor to Royal Plum & Ochre CSS variables (`var(--gilt)`, `var(--ink)`, `var(--muted)`, `var(--accent)`, `var(--accent-ink)`).
2. **Stale copy in `metadata.json`:** `description` still mentions `"parchment-and-brass"` and `"dual B.Tech timelines"`. Note: keep `name` unchanged if managed by AI Studio workspace metadata.
3. **Unused template dependencies in `package.json`:** `@google/genai`, `express`, `dotenv`, and `@types/express` are installed from the base template but unused by the app. Safe to prune if migrating to standalone Vite hosting.
4. **Boot-time `testConnection()` in `src/firebase.ts`:** Attempts `getDocFromServer(doc(db, 'test', 'connection'))` on load (which is denied by default-deny rules, caught silently unless client is offline). Replace with a cleaner offline check or remove once monitoring is set up.
5. **Client-side WhatsApp E.164 constant:** Although hidden from the UI copy, `WHATSAPP_NUMBER_E164` is bundled inside `src/utils/portfolioLogic.ts`. If strict scraping protection is desired, move URL generation behind a lightweight serverless endpoint.
6. **GitHub API Rate Limit Caching:** Unauthenticated requests to `api.github.com` are limited to 60 requests/hour per IP. Adding a 10–15 minute `localStorage` cache for successful fetches will prevent hitting limits during heavy browsing.
7. **Certificate Asset Support:** Current Certificate Book faces render typographic archival plates. Adding an optional `image?: string` field on `CertificatePlate` will allow displaying real scanned certificates inside the book and zoom modal.
8. **URL-synced routing (optional):** Adding hash or History API routing (`/projects`, `/certificates`, `/github`, `/contact`) would allow deep-linking individual portfolio rooms when shared externally.
