# Remission — Technical Architecture (Firebase)

Companion docs: [PLAN.md](PLAN.md) (product plan) · [BACKLOG.md](BACKLOG.md) (user stories & milestones for agent handoff) · [design/mockups.html](design/mockups.html) (17 screen mockups — screen numbers referenced throughout as "Screen NN").

This document is the implementation-facing architecture. It is written so that a coding agent can pick up any work package in BACKLOG.md and know where code goes, what the data looks like, and which decisions are already made.

---

## 1. Stack

| Layer | Choice | Notes |
|---|---|---|
| Client | Expo SDK 54, React Native 0.81, TypeScript | Repo is pinned to SDK 54 for Expo Go compatibility (commit `9e59e01`). ⚠️ AGENTS.md points at Expo v57 docs — resolve before M0 ends: either upgrade to SDK 57 or fix AGENTS.md to v54 docs. Do not mix. |
| Navigation | React Navigation 7 (already installed) | Bottom tabs (4) + native stacks + full-screen modal for Check-in |
| Backend | **Google Firebase** | Auth, Firestore, Storage, Cloud Functions (2nd gen, TS), FCM later |
| Firebase client | **Firebase JS (Web) SDK, modular v10+** | Chosen over `react-native-firebase` because it runs in Expo Go (no dev build). See §7 Offline for the tradeoff this creates and the planned hardening path. |
| Local notifications | `expo-notifications` | All Phase 1 reminders are local; FCM push only when family features arrive |
| Charts | `react-native-svg` + hand-rolled charts | The mockups' charts are simple (bars, sparklines, dots); a charting lib is not required for Phase 1 |
| AI | Claude API, called **only** from Cloud Functions | API key lives in Firebase Secret Manager; the client never talks to Claude directly |
| PDF export | `expo-print` client-side for v1 | Cloud Function rendering only if fidelity demands it later |

## 2. Repository layout

```
remissionapp/
  App.tsx                 # exists — renders src/app root
  index.ts                # exists — registerRootComponent
  design/mockups.html     # visual source of truth (Screen 01–17)
  src/
    app/                  # RootNavigator, providers (Auth, Theme), tab + stack config
    theme/                # tokens.ts (palette, spacing, type scale), useTheme()
    components/           # shared primitives: Chip, Card, Pill, Seg, Slider010,
                          # SwitchRow, Stepper, TextField, ScreenHeader, TabBar icons
    features/
      onboarding/         # Screens 01–02
      checkin/            # Screens 05–09 (5-step wizard incl. flare entry)
        bodymap/          # SVG figure, tap zones, draw/shade layer
        stool/            # Bristol selector
      home/               # Screen 03
      aisummary/          # Screen 04
      meals/              # Screen 11
      medications/        # Screens 12–14 (manager + post-dose logs)
      bathroom/           # Screen 10 (trends)
      calendar/           # Screen 17 (month view + insights section)
      insights/           # pattern engine (pure TS, no UI of its own)
      breathing/          # Screen 15
      recipes/            # Screen 16
      settings/           # profile edit, data export/delete (Phase 1.5)
    data/
      firebase.ts         # app init, emulator wiring
      models/             # TS types + zod schemas per collection
      repos/              # one repo per collection; ONLY place Firestore is touched
    lib/                  # dates, streaks, notification scheduling, trigger matching
  functions/              # Cloud Functions workspace (TypeScript, 2nd gen)
    src/aiSummary.ts
  firestore.rules
  firestore.indexes.json
  firebase.json
```

**Rules for agents:**
- UI components never import Firestore directly — always via `data/repos/*`.
- All colors/type come from `src/theme/tokens.ts` — no hex literals in feature code. Palette (from mockups v9): deep teal `#56706E` primary, sage `#7FA99B` = good, gold-brown `#96762E` = maybe-a-flare, brick red `#A85D60` = flare/immediate, mist ground `#F7FAF9`; dark-theme variants in mockups CSS `.ph.dark .scr`.
- Severity colors are semantic and never reused decoratively.
- Every collection has a zod schema in `data/models`; repos validate on read and write.

## 3. Identity & auth

- **Anonymous auth on first launch** — the user can log a flare within seconds of installing; no signup wall (core UX principle: flare logging can't wait).
- Onboarding writes the profile against the anonymous UID.
- **Account upgrade** (email/password or email link) via `linkWithCredential` keeps the same UID, so no data migration.
- Auth state persisted with AsyncStorage (`getReactNativePersistence`).
- Parent/child family linking is Phase 2 (see PLAN.md §Phase 2); nothing in Phase 1 should assume multi-user access to a subtree.

## 4. Firestore data model

One document convention everywhere: `createdAt`, `updatedAt` (server timestamps), all dates stored as `YYYY-MM-DD` strings for calendar-day logic (avoids timezone drift on day boundaries), exact times as Firestore Timestamps.

```
users/{uid}
  profile (doc)
    name, age, gender ('female'|'male'|'nonbinary'|'undisclosed'),
    diagnosis ('crohns'|'uc'|'ibdu'), yearDiagnosed,
    treatmentType ('pills'|'injectable'|'infusion'|'liquid'),
    isTeen (derived: 11–18, drives check-in step 4),
    cycleTrackingEnabled (bool, only offered when gender=female),
    foodTriggers: string[]           // lowercase, e.g. ["dairy","spicy food"]
    gastroenterologist?, onboardingComplete: bool

  checkIns/{id}                      // Screens 05–09: ONE combined log.
    date: 'YYYY-MM-DD', isFlare: bool     // flare button opens same flow, flagged
    pain: 0–10, fatigue: 0–10
    bodyMap: { zones: string[],           // e.g. ["stomach","lowerAbdomen"]
               drawnRegion?: string }     // serialized path/mask from draw mode
    descriptors: string[]                 // cramping, stabbing, bloating, gas…
    stool: { bristolType: 1–7, frequency: 'normal'|'increased'|'frequent'|'severe',
             bloodOrMucus: bool, urgency: 'none'|'mild'|'moderate'|'severe',
             happening: string[] }        // loose stools, cramps, urge, tenesmus
    symptoms: { fever: bool, nausea: bool, medsTaken: bool,
                appetite: 'low'|'ok'|'good',
                chips: string[], otherText?: string }
    teen?: { attendedSchool, missedClasses: 0–6, homeworkImpact,
             schoolStress: 0–10, family: 'poor'|'fair'|'good'|'great',
             friends: same, extracurriculars?: string, sleepHours: number }
    waterGlasses: number, weight?: number, foodNote?: string, notes?: string
    dayStatus: 'good'|'maybeFlare'|'flare'   // derived at save; see §6

  mealLogs/{id}                      // Screen 11
    date, mealType, freeText, matchedTriggers: string[],   // computed at save
    portion, time, withWater: bool, notes?

  medications/{medId}                // Screen 12
    name, type ('pill'|'liquid'|'biologic'|'infusion'|'injectable'),
    dose, schedule: { frequency, times: ['08:00','20:00'], everyNDays? },
    reminderEnabled, nextSite?       // injectables: site rotation pointer
    doses/{doseId}                   // one per scheduled occurrence
      scheduledFor: Timestamp, takenAt?: Timestamp, skipped?: bool
    postDoseLogs/{id}                // Screens 13–14, shape by med type
      injectable?: { location, painAtSite: 0–10, reactions: string[],
                     otherText?, durationText?, photoPath? }
      oral?: { boxes: string[], otherText?, onset, overall }

  cycleLogs/{id}                     // only if cycleTrackingEnabled
  aiSummaries/{id}                   // Screen 04: generated summaries (audit trail)
    rangeStart, rangeEnd, sections: string[], previewText, sharedAt?,
    disclaimerShown: true
```

**Not in Firestore:** recipes (Screen 16) and breathing exercises (Screen 15) are static bundled content (`features/recipes/recipes.json`) — no reads, no cost, works offline. Move to a global `content/` collection only if remote editing becomes a real need.

**Indexes:** composite index on `checkIns(date desc)` per user is automatic (single-field); add composite `mealLogs(date, time)` if needed. Keep `firestore.indexes.json` in repo.

## 5. Security rules (Phase 1 shape)

```
match /users/{uid}/{document=**} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```
Plus per-collection schema guards (field type checks on write) for `checkIns` and `medications`. Rules are tested against the **Firestore emulator** in CI (see BACKLOG ST-502). Photos in Storage follow the same owner-only rule: `users/{uid}/postDose/{file}`.

## 6. Derived logic (pure TS in `src/lib`, unit-tested)

These are deliberately client-side pure functions — no Cloud Function needed, testable in isolation:

- **`dayStatus(checkIn) → good | maybeFlare | flare`** — drives calendar dots and home banner. `flare` if `isFlare` or blood+high urgency or pain ≥ 7; `maybeFlare` on the gold-brown heuristics (bristol 6–7, pain 4–6, frequency increased); else `good`.
- **`streak(checkIns)`** — consecutive days with a check-in.
- **`matchTriggers(freeText, profile.foodTriggers)`** — substring/word match, returns matched triggers for the amber meal alert (Screen 11). Never phrased as causation.
- **Pattern engine (`features/insights/engine.ts`)** — counted correlations with 1-day lag over a date range: sleep→pain, sleep→stool (bristol 6–7), stress→bathroom frequency. Output is a typed `Insight { templateId, numerator, denominator, params }` rendered from a fixed template library — the non-diagnostic guardrail is structural: there is no free-text generation in this layer.

## 7. Offline — the one hard tradeoff (read this before M0)

The Firebase **JS SDK on React Native has no persistent Firestore cache** (no IndexedDB). Consequences and plan:

- **Phase 1 (Expo Go, JS SDK):** writes made offline are queued in memory and sync when connectivity returns — but the queue is lost if the app is killed while offline. Reads served from memory cache during the session. Acceptable for building/iterating; not acceptable for the "flare logging in a dead zone" promise long-term.
- **Mitigation now (cheap):** check-in wizard keeps its draft in AsyncStorage until the Firestore write is confirmed, so a killed app never loses an in-progress or just-saved log — it re-submits on next launch.
- **Hardening later (ST-501):** move to `expo-dev-client` build with `@react-native-firebase/firestore` (full disk persistence), or keep JS SDK + a small outbox pattern. Decide when Phase 1 features are stable; the repo layer is the only code that changes either way — this is why nothing outside `data/repos` may touch Firestore.

## 8. Cloud Functions (the only backend code)

| Function | Trigger | Purpose |
|---|---|---|
| `generateAiSummary` | callable | Input: uid (from auth), date range, selected sections (Screen 04 chips). Reads the user's logs, runs the pattern engine's structured output through Claude with a hard-constrained system prompt (organize/summarize only; diagnostic or treatment-change phrasing forbidden), returns preview text. Writes an `aiSummaries` doc with `disclaimerShown: true`. |
| `cleanupOnDelete` | auth onDelete | Full data + Storage deletion when an account is deleted |

Claude API key in Secret Manager. Functions never accept a uid parameter from the client — always `context.auth.uid`.

## 9. Notifications (Phase 1: all local)

`src/lib/notifications.ts` owns all scheduling. On medication create/update, (re)schedule local notifications from `schedule.times`; on "Mark as taken", clear that day's pending reminder. A daily check-in reminder (user-set time, default off) uses the same module. Type-aware reminder chains (fridge/ice/site-rotation for injectables — Screen 12 chips) are computed from `medication.type` + `nextSite` and are plain additional local notifications, not a new system.

## 10. Navigation map

```
RootNavigator
├─ (no profile) OnboardingStack: AboutYou → DiagnosisCare        Screens 01–02
└─ MainTabs: Home · Track · Calendar · More                      4 tabs (v8+)
   ├─ Home ── AiSummary · Breathing · Recipes                    03, 04, 15, 16
   ├─ Track ── hub → MealLog · BathroomTrends                    11, 10
   ├─ Calendar (month + insights section, one scroll)            17
   └─ More ── Medications → PostDoseLog(injectable|oral)         12, 13, 14
CheckInModal (full-screen, from Home "I'm Having a Flare" with
isFlare=true, or Track "Daily check-in" with isFlare=false)      05–09
```

## 11. Environments & CI

- Two Firebase projects: `remission-dev`, `remission-prod`. Config via `app.config.ts` env switch; **no secrets in the client bundle** (Firebase web config is not secret; Claude key never leaves Functions).
- Local dev runs against **Firebase emulators** (auth, firestore, functions, storage) — `firebase.ts` auto-connects when `__DEV__`.
- CI (GitHub Actions): typecheck, lint, unit tests (`lib/` + `insights/engine`), rules tests against emulator. E2E later.

## 12. Decisions already made (do not relitigate in feature work)

1. One combined 5-step Daily Check-in; the flare button opens the same flow flagged `isFlare` (mockups v4+). No separate flare screens.
2. Insights has no tab — pattern cards render at the bottom of Calendar (v8).
3. Severity palette: sage=good, gold-brown=maybe, brick red=flare/immediate action; never used decoratively (v6).
4. Recipes/breathing are bundled static content in Phase 1.
5. AI is server-side only, summarize-only, disclaimer recorded in data (§8).
6. Repos are the only Firestore boundary (§2, §7).
