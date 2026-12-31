<div align="center">

<br />

<sub><b>R O Y A L &nbsp; P L U M &nbsp; &amp; &nbsp; O C H R E &nbsp; · &nbsp; D I G I T A L &nbsp; M U S E U M &nbsp; E X H I B I T I O N</b></sub>

# The Robotics Atelier

### *Portfolio of **Jaideep Chouhan***

*Robotics Engineer building machines that **move**, **see**, and **speak**.*

<br />

[![Live Preview](https://img.shields.io/badge/Live_Atelier-Visit_Exhibition-4C1E3A?style=for-the-badge&labelColor=281220)](https://ais-pre-4ay44yzoc445c7zrfvlhap-86165862665.asia-southeast1.run.app)
[![GitHub](https://img.shields.io/badge/GitHub-%40JaideepChouhan-8C5E1C?style=for-the-badge&logo=github&logoColor=F6F0E8&labelColor=281220)](https://github.com/JaideepChouhan/)

![React](https://img.shields.io/badge/React_19-4C1E3A?style=flat-square&logo=react&logoColor=DFC07E)
![TypeScript](https://img.shields.io/badge/TypeScript-4C1E3A?style=flat-square&logo=typescript&logoColor=DFC07E)
![Vite](https://img.shields.io/badge/Vite_8-8C5E1C?style=flat-square&logo=vite&logoColor=FFFFFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-8C5E1C?style=flat-square&logo=tailwindcss&logoColor=FFFFFF)
![Firebase](https://img.shields.io/badge/Firebase_Firestore-281220?style=flat-square&logo=firebase&logoColor=DFC07E)

<br />

<img src="./src/assets/images/atelier_desk_hero_1798615604082.jpg" alt="The Robotics Atelier Drafting Table" width="90%" />

<sub><i>“Let’s think which is never thought by anyone!”</i></sub>

</div>

---

## Visual Direction

A quiet, light-mode-only gallery inspired by classic monographs and antique engineering drafting tables — built for effortless readability without visual noise.

| Swatch | Role | Hex |
| :---: | :--- | :--- |
| ![#F6F0E8](https://img.shields.io/badge/-F6F0E8-F6F0E8?style=flat-square) | **Warm Parchment Canvas** | `#F6F0E8` |
| ![#4C1E3A](https://img.shields.io/badge/-4C1E3A-4C1E3A?style=flat-square) | **Royal Plum Accent** | `#4C1E3A` |
| ![#8C5E1C](https://img.shields.io/badge/-8C5E1C-8C5E1C?style=flat-square) | **Gilded Ochre Rule** | `#8C5E1C` |
| ![#281220](https://img.shields.io/badge/-281220-281220?style=flat-square) | **Bound Leather Folio** | `#281220` |
| ![#140D12](https://img.shields.io/badge/-140D12-140D12?style=flat-square) | **Archival Ink** | `#140D12` |

**Typography:** Upright **`Cinzel`** (display headings) · **`Lora`** (editorial prose) · **`DM Sans`** (UI copy) · **`IBM Plex Mono`** (archival labels) · *`Cormorant Garamond` italic* reserved strictly for decorative accents (*Ex Libris*, *Colophon*).

---

## Rooms of the Exhibition

| Room | Title | Experience |
| :---: | :--- | :--- |
| **I** | **Studio** | Framed portrait, four-act robotics journey, interactive gallery wall, disciplines & leadership. |
| **II** | **GitHub Archive** | Live public repositories pulled from [`@JaideepChouhan`](https://github.com/JaideepChouhan/) with category filters & curated fallbacks. |
| **III** | **Project Roadmap** | Wavy dashed-line journey map (horizontal atlas on desktop, vertical winding road on phones) with flag waypoints.<br>• **Most Creative Projects** → summary popup card with **GitHub** button *(hover or click-to-pin)*.<br>• **Blender & Design Projects** → clean **rendered image only** popup. |
| **IV** | **Certificate Book** | Enlarged leather-bound folio with gilded edges, silk ribbon & scroll-driven right-to-left 3D page flips *(two-page spreads on desktop, single-page folio on mobile)*. |
| **V** | **Contact Desk** | Direct mail & socials, Firestore private note drop box, and a privacy-first **WhatsApp Connect** introduction draft builder. |
| **✦** | **Guestbook & Audio** | Persistent Firestore visitor ledger with verified-owner moderation + toggleable ambient classical music. |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Launch the development server (http://localhost:3000)
npm run dev

# 3. Run unit tests (categorization, book flip math, WhatsApp & validation)
npx tsx --test src/utils/portfolioLogic.test.ts

# 4. Type-check and build for production
npm run lint
npm run build
```

---

## How to Update Your Portfolio

Everything curated in this portfolio lives in **`src/data/portfolioData.ts`** and **`src/assets/images/`**.

### 1. Replace AI Images with Real Photos & Blender Renders
1. Drop your real image files (`.jpg` / `.png` / `.webp`) into **`src/assets/images/`**.
2. Open **`src/data/portfolioData.ts`** and swap the imports at the top:
   ```ts
   import studioPortrait from '../assets/images/my_real_portrait.jpg';
   import sparkHexapodPlate from '../assets/images/spark_real_photo.jpg';
   import blenderArmPlate from '../assets/images/air0214_blender_render.png';
   import lidarPlasterPlate from '../assets/images/dtmpointnet2_result.png';
   import atelierDeskHero from '../assets/images/my_desk.jpg';
   ```
3. All gallery plates (`GALLERY_PLATES`), **GitHub repository cards** (`REPO_IMAGES`), and roadmap popups (`CREATIVE_ROADMAP`, `BLENDER_ROADMAP`) automatically pick up the new images.
   > **Tip:** To give a specific Blender render or GitHub repo its own unique image instead of reusing a shared import, add a new `import` line at the top of `portfolioData.ts` and assign it to that item's `image` field.

### 2. Add or Edit Projects on the Roadmap
- Edit **`CREATIVE_ROADMAP`** (summary + GitHub link) or **`BLENDER_ROADMAP`** (image-only popup) inside `src/data/portfolioData.ts`.
- If you add **more stops** than the current count (6 Creative / 4 Blender), also add matching `{ xPct, yPct, align, popPlacement }` points and extend the SVG curve in **`src/components/ProjectsPage.tsx`** (`CREATIVE_POINTS` / `CREATIVE_SVG_PATH` or `BLENDER_POINTS` / `BLENDER_SVG_PATH`).

### 3. Add More Certificates to the Leather Book
1. Add each new certificate object to **`CERTIFICATE_PLATES`** in `src/data/portfolioData.ts` (you can also add an optional `image` field if you later want scanned certificate photos displayed inside the sheet or zoom modal).
2. Add the new plate references to:
   - **`src/components/CertificatesPage.tsx`** → append a new `{ id, label, front, back }` sheet in `SHEETS` and a matching label in `SPREAD_LABELS` (desktop shows two plates side by side per sheet).
   - **`src/components/MobileCertificateBook.tsx`** → append the plate leaf in `MOBILE_LEAVES` (mobile flips one certificate per page).
3. Run `npm run lint && npm run build` and push to GitHub to redeploy.

---

## Project Architecture

```text
├── public/                        # Static files
├── src/
│   ├── assets/images/             # Portrait, hardware photos, Blender renders & leather cover
│   ├── components/
│   │   ├── AmbientPlayer.tsx      # Ambient classical audio toggle
│   │   ├── CertificatesPage.tsx   # Desktop two-page scroll-flip leather book
│   │   ├── MobileCertificateBook.tsx
│   │   ├── ContactPage.tsx        # Private note form + WhatsApp draft builder
│   │   ├── ErrorBoundary.tsx
│   │   ├── GitHubPage.tsx         # Live GitHub repo gallery & filters
│   │   ├── GuestbookModal.tsx     # Firestore guestbook + owner inbox/moderation
│   │   ├── Header.tsx
│   │   ├── LandingPage.tsx        # Studio intro, life chapters & art gallery wall
│   │   ├── ProjectsPage.tsx       # Wavy dashed-line roadmap + hover/pin popups
│   │   └── RepoPlateArt.tsx
│   ├── data/portfolioData.ts      # Single source of truth for content & media
│   ├── utils/
│   │   ├── firestoreErrors.ts
│   │   ├── portfolioLogic.ts
│   │   └── portfolioLogic.test.ts
│   ├── firebase.ts                # Firebase App, Auth & named Firestore setup
│   ├── App.tsx
│   ├── index.css                  # Royal Plum & Ochre theme tokens
│   └── main.tsx
├── firebase-blueprint.json        # Firestore collection & validation schemas
├── firestore.rules                # Security rules (verified-owner isolation)
├── firebase-applet-config.json    # Public Firebase client configuration
└── vite.config.ts
```

---

## Database & Security

Powered by **Firebase Firestore** with strict rules in `firestore.rules`:

- **`/guestbook/{entryId}`** — Publicly readable (bounded queries) with validated creates and server timestamps; updates disabled; deletions limited to the verified portfolio owner.
- **`/contactNotes/{noteId}`** — Write-only correspondence drop box with strict validation; reading and deleting restricted solely to the verified owner (`jaideepchouhan123@gmail.com`).

> After deploying to a custom domain, add it under **Firebase Console → Authentication → Settings → Authorized domains** so Owner Sign-In works seamlessly.

---

<div align="center">

### Connect

[![LinkedIn](https://img.shields.io/badge/LinkedIn-in%2Fjd0214-4C1E3A?style=for-the-badge&logo=linkedin&logoColor=DFC07E)](https://www.linkedin.com/in/jd0214/)
[![GitHub](https://img.shields.io/badge/GitHub-%40JaideepChouhan-281220?style=for-the-badge&logo=github&logoColor=DFC07E)](https://github.com/JaideepChouhan/)
[![X](https://img.shields.io/badge/X-%40JDchouhan22-8C5E1C?style=for-the-badge&logo=x&logoColor=FFFFFF)](https://x.com/JDchouhan22)
[![Instagram](https://img.shields.io/badge/Instagram-%40__jaideep__chouhan__-4C1E3A?style=for-the-badge&logo=instagram&logoColor=DFC07E)](https://www.instagram.com/_jaideep_chouhan_/)
[![Email](https://img.shields.io/badge/Email-jaideepchouhan123%40gmail.com-281220?style=for-the-badge&logo=gmail&logoColor=DFC07E)](mailto:jaideepchouhan123@gmail.com)

<br />

<sub>Curated in Jaipur, Rajasthan, India · <b>The Robotics Atelier</b></sub>

</div>
