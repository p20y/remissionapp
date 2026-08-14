# Remission

A mobile app for tracking Inflammatory Bowel Disease (IBD) symptoms, meals, and medications, built with [Expo](https://expo.dev) (React Native + TypeScript) and [Firebase](https://firebase.google.com).

Design source of truth: [design/mockups.html](design/mockups.html) (adult) and [design/mockups-v2-teen.html](design/mockups-v2-teen.html) (ages 10–18). Implementation plan: [ARCHITECTURE.md](ARCHITECTURE.md) and [BACKLOG.md](BACKLOG.md).

## Status

Foundation in progress (BACKLOG.md milestone M0): navigation shell, theming, Firebase client, anonymous Welcome/auth, and the Firestore data layer (models, repos, security rules) are wired up. Onboarding, the check-in flow, and every other feature are still placeholder screens — see BACKLOG.md for what's next and in what order.

## Getting started

Requires [Node.js](https://nodejs.org) and npm.

```bash
npm install
npm start
```

This opens the Expo dev tools. From there you can:

- Press `i` to open in the iOS simulator (macOS only)
- Press `a` to open in an Android emulator
- Press `w` to open in a web browser
- Scan the QR code with the [Expo Go](https://expo.dev/go) app on your phone

## Local development (Firebase)

The app talks to Firebase (Auth, Firestore, Storage, Cloud Functions) through the [Firebase JS SDK](https://firebase.google.com/docs/web/setup). In development it connects to the **Local Emulator Suite** automatically — no real Firebase project is required to run the app.

1. Copy `.env.example` to `.env`. You can leave it blank for emulator-only work — `app.config.ts` falls back to Firebase's `demo-remission` project, which the emulators accept without any real credentials. Fill it in with a real project's web config only once you need to test against production.
2. Start the emulators (Auth, Firestore, Functions, Storage) in one terminal. The Firebase CLI needs **JDK 21+** (`java -version`).
   ```bash
   npm run emulators
   ```
   ```bash
   npm run emulators
   ```
   The Emulator UI is at http://localhost:4000.
3. Start the app in another terminal:
   ```bash
   npm start
   ```
4. Verify the connection: the Metro/terminal logs should print `[firebase] dev mode — using local emulators at localhost` (or `10.0.2.2` on the Android emulator) on launch. Tapping **Start now — no account needed** on Welcome should print `[auth] uid …` and land on the onboarding placeholder. Reloading the app should skip Welcome and keep the same uid (AsyncStorage persistence). Any auth/Firestore/Storage call made from the app will show up in the Emulator UI, not in a real Firebase project.

Production builds (`__DEV__ === false`) connect to the real project configured via `.env` instead of the emulators.

## Testing

```bash
npm test
```

Runs the Jest suite (`jest-expo` preset) — theme tokens, auth helpers, and zod schema/parse tests. Firestore security-rules tests need the emulator (and Java):

```bash
npm run test:rules
```

Deploy rules/indexes to a real Firebase project with `npm run rules:deploy`. Local emulators load `firestore.rules` automatically from `firebase.json`.

## Project structure

```
App.tsx                    # Entry point: SafeAreaProvider + AuthProvider + RootNavigator
index.ts                   # registerRootComponent
app.config.ts               # Dynamic Expo config — injects Firebase web config into `extra`
firebase.json               # Local Emulator Suite ports + Firestore rules/indexes paths
.firebaserc                  # Default Firebase project alias (emulator-only "demo-remission")
firestore.rules              # Owner-only access to users/{uid}/**
firestore.indexes.json       # Composite indexes (mealLogs date+time)
src/
  app/                      # Navigation shell: RootNavigator, AuthStack, MainTabs,
                            # OnboardingStack, AuthProvider, route param types.
                            # Placeholder screens live here until their real feature
                            # story lands.
  theme/                    # Color/type/spacing tokens (light + dark) transcribed from
                            # the mockups, and the useTheme() hook.
  data/
    firebase.ts             # Firebase app/auth/db/storage singletons + emulator wiring
    models/                 # zod schemas + types per Firestore collection
    repos/                  # the only files allowed to import firebase/firestore
  features/                 # one folder per feature area — auth (ST-004), then onboarding,
                            # checkin, home, medications, meals, calendar, insights, ...
  lib/                      # (as they land) pure, unit-tested logic — streaks, day
                            # status, trigger matching, notification scheduling, ...
design/
  mockups.html               # Adult mockups (17 screens) — the v1 baseline
  mockups-v2-teen.html        # Teen-focused mockups (ages 10–18) — approved simplification
```

## Tech stack

- [Expo](https://docs.expo.dev/) SDK 54 (managed workflow) + TypeScript
- React Navigation 7 (bottom tabs + native stack)
- [Firebase](https://firebase.google.com/docs/web/setup) (Auth, Firestore, Storage, Cloud Functions) via the JS SDK
- [Zod](https://zod.dev/) for Firestore document validation
- [Jest](https://jestjs.io/) (`jest-expo` preset) for unit tests

## Next steps

See BACKLOG.md — work is organized into milestones (M0 foundation → M1 core check-in loop → M2 medications/food → M3 insights/AI → M4 wellness content → M5 hardening), with hard dependencies and per-story acceptance criteria written for handoff to coding agents.
