# The Robotics Atelier — Jaideep Chouhan

A light-mode, digital-museum portfolio for robotics engineer **Jaideep Chouhan**, designed in a finalized **Royal Plum & Ochre** palette with upright classic typography (`Cinzel`, `Lora`, `DM Sans`, and `IBM Plex Mono`).

## Features

- **Studio (Landing Room)** — Minimalist editorial introduction with studio portrait, four-act journey overview, interactive framed art gallery wall, technical disciplines, and leadership highlights.
- **GitHub Archive** — Live public repository gallery sourced from [`@JaideepChouhan`](https://github.com/JaideepChouhan/) with category filtering and curated fallback entries.
- **Project Roadmap** — Interactive wavy dashed-line journey map (sweeping horizontal atlas on desktop, vertical winding road on mobile) split into two branches:
  - **Most Creative Projects**: Flag waypoints along the road reveal summary popup cards with **GitHub** links.
  - **Blender & Design Projects**: Flag waypoints reveal **rendered study image** popup cards.
- **Certificate Book** — Leather-bound folio with gilded edges, silk bookmark ribbon, and scroll-driven right-to-left 3D page flips (side-by-side two-page spreads on desktop, dedicated single-page folio on phones), plus full-sheet inspection modal.
- **Contact Desk & WhatsApp Connect** — Direct social/email links, private note submission stored in Firestore (owner-only read), and a privacy-first WhatsApp introduction draft builder.
- **Visitor Guestbook & Owner Moderation** — Persistent Firestore guestbook with public signatures and Google Sign-In owner controls for moderating entries and reading private contact notes.
- **Ambient Chamber Audio** — Minimal custom audio toggle for quiet classical background accompaniment.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Backend & Database**: Firebase Firestore & Firebase Authentication (`firebase` v13)
- **Testing**: Node's built-in test runner (`node:test`) with `tsx`

## Project Structure

```text
├── public/                     # Static assets
├── src/
│   ├── assets/images/          # Studio portrait, hardware plates & folio textures
│   ├── components/
│   │   ├── AmbientPlayer.tsx   # Toggleable classical audio player
│   │   ├── CertificatesPage.tsx
│   │   ├── ContactPage.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── GitHubPage.tsx
│   │   ├── GuestbookModal.tsx
│   │   ├── Header.tsx
│   │   ├── LandingPage.tsx
│   │   ├── MobileCertificateBook.tsx
│   │   ├── ProjectsPage.tsx    # Interactive wavy dashed-line roadmap
│   │   └── RepoPlateArt.tsx
│   ├── data/portfolioData.ts   # Profile, chapters, plates, roadmap & certificate data
│   ├── utils/
│   │   ├── firestoreErrors.ts
│   │   ├── portfolioLogic.ts
│   │   └── portfolioLogic.test.ts
│   ├── firebase.ts             # Firebase app, Auth & named Firestore DB setup
│   ├── App.tsx
│   ├── index.css               # Royal Plum & Ochre tokens & typography classes
│   └── main.tsx
├── firebase-blueprint.json     # Firestore entity schemas & collection definitions
├── firestore.rules             # Security rules for guestbook & private contact notes
├── firebase-applet-config.json # Public Firebase web client configuration
├── index.html
├── package.json
└── vite.config.ts
```

## Local Development

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev

# Run unit tests
npx tsx --test src/utils/portfolioLogic.test.ts

# Type-check and build for production
npm run lint
npm run build
```

## Firebase & Security Rules

Firestore uses two collections defined in `firebase-blueprint.json` and enforced by `firestore.rules`:

- **`/guestbook/{entryId}`** — Publicly readable (bounded queries) with validated creates and server timestamps; updates disabled; deletions restricted to the verified portfolio owner.
- **`/contactNotes/{noteId}`** — Write-only drop box with validated creates for visitor inquiries; reading and deleting are restricted strictly to the verified portfolio owner (`jaideepchouhan123@gmail.com`).

> When deploying to a custom domain, add the domain under **Firebase Console → Authentication → Settings → Authorized domains** so Owner Sign-In works smoothly.

## Connect

- **GitHub**: [github.com/JaideepChouhan](https://github.com/JaideepChouhan/)
- **LinkedIn**: [linkedin.com/in/jd0214](https://www.linkedin.com/in/jd0214/)
- **X (Twitter)**: [@JDchouhan22](https://x.com/JDchouhan22)
- **Instagram**: [@_jaideep_chouhan_](https://www.instagram.com/_jaideep_chouhan_/)
- **Email**: [jaideepchouhan123@gmail.com](mailto:jaideepchouhan123@gmail.com)
