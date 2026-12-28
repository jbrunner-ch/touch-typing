<p align="center">
  <img src="./public/keycraft-logo.svg" alt="KeyCraft Logo" width="380" />
</p>

<p align="center">
  <img src="./public/og-image.jpg" alt="KeyCraft — 10-Finger Touch Typing Trainer" width="760" />
</p>

# KeyCraft — 10-Finger Touch Typing Trainer

**Live App:** https://keycraft-typing.web.app

KeyCraft is a warm retro pixel, Duolingo-inspired 10-finger touch typing web app — start typing immediately as a guest with zero popups or login walls, or optionally sign in to sync streaks, XP, and weak-key stats across devices. Available in **English & German (auto-detected by region, switchable anytime in Settings)**.

> Built with **Antigravity**.

If KeyCraft helps you type faster, please consider giving this repository a **⭐ Star on GitHub**!

## Features

- **Landing Page & Instant Practice:** Try a quick home-row lesson right away or take the 2-minute placement quiz.
- **3 Physical Keyboard Layouts:** Swiss QWERTZ (`CH` — default, with `é/ö`, `à/ä`, `è/ü`, `ç`), German QWERTZ (`DE` — `ö`, `ä`, `ü`, `ß`), and US QWERTY (`US`), switchable anytime in Settings.
- **Bilingual (EN / DE):** Automatically detects English or German based on country (via IP) and can be changed anytime in Settings.
- **Personalized Learning Path:** Clean vertical node progression with stars, XP, daily streak flame, goal progress bar, and an on-demand Weak-Key drill.
- **Interactive Typing Engine & Virtual Keyboard:** Real-time character highlighting, focus-safe typo shake, `F`/`J` tactile home-row bumps, next-key + opposite-hand Shift + 10-finger highlights, optional Web Audio key clicks, `Alt+R` quick restart, and a Lesson Summary screen.
- **Guest-First + Optional Cloud Sync:** Works 100% locally via `localStorage` + JSON backup export/import. Optional sign-in supports **Google**, **GitHub**, and **Email & Password** (with mandatory email confirmation and password reset) synced to Cloud Firestore in `europe-west6` (Zurich, Switzerland).
- **Legal & Privacy Compliance:** Dedicated `/privacy`, `/terms`, and `/imprint` pages (Swiss FADP / nDSG & GDPR principles), zero tracking/ad cookies, and one-click cloud account deletion in Settings.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 + Framer Motion
- Firebase Hosting, Firebase Authentication & Cloud Firestore (`europe-west6`)

## Security & Privacy

Firestore Security Rules (`firestore.rules`) enforce strict owner-only access on `/typingProfiles/{userId}`, require verified emails for email/password accounts before cloud sync, validate the complete document schema and field size bounds, and deny all other paths by default.

## License

**All Rights Reserved — Source-Available (View-Only)** — see [LICENSE](./LICENSE). You are welcome to view the source code on GitHub and use the hosted app at https://keycraft-typing.web.app, but copying, modifying, redistributing, or reusing any part of this project without explicit prior written permission is prohibited.
