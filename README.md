# VoteWise – Election Education Assistant 🗳️

An interactive web app that teaches users how Indian elections work — combining a verified-answer AI assistant, a voting simulator, eligibility checker, polling-booth finder, gamified progress tracking, and a live election timeline.

> **Status:** Production-ready (Phase 1–4 upgrade complete). 28 unit/integration tests passing.

---

## ✨ Features

| Area | Highlights |
|------|------------|
| **Election Flow** | 6-step interactive journey, contextual help, inline quizzes, progress bar, "Next step" suggestions |
| **AI Assistant** | Hybrid: verified ECI answers first, Gemini fallback. Sanitized input, sliding-window rate-limit (10/min), session cache, voice input (Web Speech API) |
| **Voting Simulator** | 4 candidates + NOTA, one-vote-per-user lock (Firestore + localStorage), live bar+pie charts, winner margin & NOTA share analytics |
| **Eligibility Checker** | Zod-validated form, clear next steps, contributes to user progress |
| **Timeline** | Phase-by-phase schedule with live D/H/M/S countdown to the next polling day |
| **Polling Booth Finder** | 15-booth mock dataset, search by city/pincode/constituency, geolocation-based proximity sort (Haversine) |
| **Personalized Dashboard** | Beginner → Aware → Expert level, stat tiles, "Resume progress" CTA |
| **Accessibility** | TTS, dark mode, skip-link, ARIA roles (`search`, `timer`, `alert`), `aria-pressed` toggles, keyboard focus rings |

---

## 🧱 Tech stack

- **Framework:** React 19 + TanStack Start v1 + Vite 7
- **Styling:** Tailwind CSS v4 (semantic OKLCH design tokens in `src/styles.css`)
- **Auth + DB:** Firebase Authentication + Firestore (rules in `firestore.rules`)
- **AI:** Google Gemini `gemini-2.0-flash` (with verified-answer pre-filter)
- **Charts:** Recharts · **Animation:** Framer Motion · **Validation:** Zod
- **Testing:** Vitest

---

## 🚀 Setup

### 1. Firebase
1. Create a project at <https://console.firebase.google.com>.
2. Enable **Authentication → Email/Password**.
3. **Authentication → Settings → Authorized domains** → add `localhost` and your preview/production domains.
4. Enable **Firestore Database** (production mode).
5. Deploy the supplied rules:
   ```bash
   firebase deploy --only firestore:rules
   ```
6. Copy your web config from *Project settings → Your apps*.

### 2. Gemini API key
Get one from <https://aistudio.google.com/apikey>. In **Google Cloud Console → APIs & Services → Credentials**, restrict the key to the *Generative Language API* and your domain referrers.

### 3. Environment variables
Edit `.env` (or set them in Lovable Workspace Settings → Secrets — `VITE_*` so they reach the client bundle):

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-app
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...

VITE_GEMINI_API_KEY=...
```

> ⚠️ `VITE_*` variables are bundled into the client. For a public production deployment, **proxy Gemini through a backend** (e.g. a TanStack server function or edge function) so the key isn't exposed. The current setup is suitable for educational/demo use and is hardened by per-session rate limiting and the verified-answers pre-filter (most questions never reach Gemini).

---

## 🛠️ Run

```bash
npm install
npm run dev      # start dev server
npm run test     # run all 28 unit/integration tests
npm run build    # production build
npm run lint     # eslint
```

---

## 📁 Project structure

```
src/
  components/    ElectionFlow, Header, MicButton, SpeakButton, ui/*
  contexts/      ThemeContext, AuthContext
  hooks/         useProgress, useVoiceInput, use-mobile
  lib/           firebase, gemini, verifiedAnswers, eligibility, voting,
                 quizzes, pollingBooths, rateLimit, tts, utils
  routes/        index, simulator, eligibility, timeline, chat,
                 booths, dashboard, login
  styles.css     OKLCH design tokens (light + dark)
tests/           eligibility · voting · chat   (28 tests)
firestore.rules  per-user, immutable-vote, deny-by-default rules
```

---

## 🔒 Security model

- **Firestore rules** (`firestore.rules`) — deny by default; per-user `uid` scoping; votes are **immutable once cast**; field-shape validation on every write.
- **Input sanitization** (`src/lib/gemini.ts`) — strips control chars, `<script>` tags, `javascript:` URIs, inline event handlers; caps length at 1000 chars.
- **Rate limiting** (`src/lib/rateLimit.ts`) — sliding-window 10 messages / 60 s per session, raising `RateLimitError`.
- **Verified-answer pre-filter** (`src/lib/verifiedAnswers.ts`) — curated ECI answers served before any LLM call.
- **No PII collected** — eligibility check is purely client-side; the assistant is instructed never to request Aadhaar, EPIC, or passwords.
- **Auth** — Firebase Email/Password; restrict the Firebase Web API key in Google Cloud Console to your domain referrers and to the Identity Toolkit + Generative Language APIs.

---

## ✅ Testing

`npm run test` runs:
- `tests/eligibility.test.ts` — Zod schema + decision logic (5)
- `tests/voting.test.ts` — tally, NOTA exclusion, winner margin, one-vote lock (10)
- `tests/chat.test.ts` — sanitization, verified-answer matcher, rate limiter (13)

---

## 📝 License & disclaimer

VoteWise is an **educational** project. It is **not affiliated with the Election Commission of India**. Always verify official information at <https://eci.gov.in>.
