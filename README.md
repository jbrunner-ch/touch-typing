# KeyCraft — 10-Finger Touch Typing Trainer

**Live App:** https://keycraft-typing.web.app

KeyCraft is a warm retro pixel, Duolingo-inspired 10-finger touch typing web app — start typing immediately as a guest with zero popups or login walls, or optionally sign in to sync streaks, XP, and weak-key stats across devices.

> Built with **Antigravity**.

If KeyCraft helps you type faster, please consider giving this repository a **⭐ Star on GitHub**!

## Features

- **3 Physical Keyboard Layouts:** Swiss QWERTZ (`CH` — default, with `é/ö`, `à/ä`, `è/ü`, `ç`), German QWERTZ (`DE` — `ö`, `ä`, `ü`, `ß`), and US QWERTY (`US`), switchable anytime in Settings.
- **5-Step Onboarding & Practical Typing Test:** Measures real WPM, accuracy, and error-prone keys/fingers to build a tailored learning path.
- **Personalized Duolingo-Style Learning Path:** Vertical pixel node progression with stars, XP, daily streak flame, goal progress bar, and an on-demand Weak-Key Radar drill.
- **Interactive Typing Engine & Virtual Keyboard:** Real-time character highlighting, focus-safe typo shake, `F`/`J` tactile home-row bumps, next-key + opposite-hand Shift + 10-finger highlights, optional Web Audio mechanical key clicks, `Alt+R` quick restart, and a Lesson Summary screen.
- **Guest-First + Optional Cloud Sync:** Works 100% locally via `localStorage` + JSON backup export/import. Optional sign-in supports **Google**, **GitHub**, and **Email & Password** (with mandatory email confirmation and password reset) synced to Cloud Firestore in `europe-west6` (Zurich, Switzerland).
- **Legal & Privacy Compliance:** Built-in Legal Notice (Imprint), Privacy Policy (Swiss FADP / nDSG & GDPR principles), Terms of Use, zero tracking/ad cookies, and one-click cloud account deletion in Settings.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 + Framer Motion
- Firebase Hosting, Firebase Authentication & Cloud Firestore (`europe-west6`)

## Local Development

```bash
npm install
npm run dev
```

## Security & Privacy

Firestore Security Rules (`firestore.rules`) enforce strict owner-only access on `/typingProfiles/{userId}`, require verified emails for email/password accounts before cloud sync, validate the complete document schema and field size bounds, and deny all other paths by default.

## License

**All Rights Reserved — Source-Available (View-Only)** — see [LICENSE](./LICENSE). You are welcome to view the source code on GitHub and use the hosted app at https://keycraft-typing.web.app, but copying, modifying, redistributing, or reusing any part of this project without explicit prior written permission is prohibited.
