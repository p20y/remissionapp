# Remission — Backlog for Agent Implementation

Companion docs: [ARCHITECTURE.md](ARCHITECTURE.md) (read first — module layout, data model, decisions) · [design/mockups.html](design/mockups.html) (v1 mockups, "Screen NN") · [design/mockups-v2-teen.html](design/mockups-v2-teen.html) (v2 teen variant, "v2 Screen NN") · [PLAN.md](PLAN.md).

## How to use this backlog

- **One story = one agent session = one PR.** Stories are scoped to be completable without context from other in-flight stories.
- **Dependencies are hard ordering** — do not start a story until its deps are merged. Stories with no shared deps can run in parallel across agents.
- **Mockup sets:** v1 (adult) is the visual baseline all stories reference. v2-teen is an approved simplification direction for the 10–18 audience; where a story has a **Teen variant** block, apply it (it overrides v1 for that story). Where there is no Teen variant block, v1 stands.
- Where a mockup and this doc disagree: this doc wins for data/behavior, the mockup wins for layout/copy.

### Global Definition of Done (applies to every story, in addition to its own acceptance criteria)

1. `npx tsc --noEmit` passes with zero errors; lint passes.
2. No file outside `src/data/repos/` imports anything from `firebase/firestore`.
3. No hex color literals outside `src/theme/tokens.ts`; all severity coloring uses `severity.good | maybe | flare` tokens.
4. Every screen renders correctly in light **and** dark theme (manual check, both listed in the PR description with screenshots).
5. All interactive elements have `accessibilityLabel`s and hit targets ≥ 44×44pt.
6. New pure logic in `src/lib/` or `src/features/insights/` ships with unit tests in the same PR.
7. Works in Expo Go against the Firebase emulators; PR description lists manual test steps performed.
8. No scope creep: files outside the story's listed feature folders are touched only for exports/wiring.

## Milestone overview & dependency graph

Build order: **M0 → M1 → (M2 ∥ M4) → M3 → M5.** M1 is the smallest shippable core (log a day, see it on the calendar). M4 has almost no dependencies and is good parallel work for a second agent during M2.

```mermaid
graph TD
  subgraph M0 Foundation
    ST001[ST-001 Firebase setup]
    ST002[ST-002 Theme tokens]
    ST003[ST-003 Nav shell]
    ST004[ST-004 Welcome + anon auth]
    ST005[ST-005 Data layer + rules]
    ST006[ST-006 Shared components]
  end
  subgraph M1 Core loop
    ST101[ST-101/102/103 Onboarding]
    ST111[ST-111 Check-in wizard]
    ST112[ST-112 Pain + body map]
    ST113[ST-113 Draw mode - optional]
    ST114[ST-114 Bathroom and stool]
    ST115[ST-115 Other symptoms]
    ST116[ST-116 Wrap-up + save]
    ST117[ST-117 Flare entry]
    ST121[ST-121 Home dashboard]
    ST131[ST-131 Calendar month]
  end
  subgraph M2 Meds and food
    ST201[ST-201 Med CRUD]
    ST202[ST-202 Reminders]
    ST203[ST-203 Adherence]
    ST204[ST-204/205 Post-dose logs]
    ST211[ST-211 Meal log]
    ST212[ST-212 Trigger alerts]
    ST221[ST-221 Bathroom trends]
    ST231[ST-231 Teen step]
  end
  subgraph M3 Insights and AI
    ST301[ST-301 Pattern engine]
    ST302[ST-302 Calendar insights]
    ST311[ST-311 Functions setup]
    ST312[ST-312 AI summary fn]
    ST313[ST-313 AI summary UI]
  end
  subgraph M4 Wellness
    ST401[ST-401 Breathing]
    ST402[ST-402 Recipes]
    ST403[ST-403 Emergency card]
  end
  subgraph M5 Hardening
    ST501[ST-501 Offline]
    ST502[ST-502 Rules tests]
    ST503[ST-503 Accessibility]
    ST504[ST-504 Export/delete + settings]
  end
  ST001 --> ST004 --> ST005
  ST002 --> ST003 --> ST006
  ST005 --> ST101
  ST006 --> ST101 --> ST111
  ST111 --> ST112 --> ST113
  ST111 --> ST114
  ST111 --> ST115
  ST111 --> ST116 --> ST117
  ST116 --> ST121
  ST116 --> ST131
  ST005 --> ST201 --> ST202
  ST201 --> ST203
  ST201 --> ST204
  ST005 --> ST211 --> ST212
  ST101 --> ST212
  ST114 --> ST221
  ST101 --> ST231
  ST111 --> ST231
  ST116 --> ST301 --> ST302
  ST131 --> ST302
  ST311 --> ST312 --> ST313
  ST301 --> ST312
  ST003 --> ST401
  ST003 --> ST402
  ST101 --> ST403
  ST005 --> ST501
  ST005 --> ST502
```

---

## M0 — Foundation

### ST-001 · Firebase project & client init
**Deps:** none. **Files:** `src/data/firebase.ts`, `app.config.ts`, `firebase.json`, `README.md`.

Initialize the Firebase JS (Web) SDK — modular v10+ — for the `remission-dev` project, with emulator wiring.

**Acceptance criteria**
1. `src/data/firebase.ts` exports initialized `app`, `auth`, `db` (Firestore), `storage` singletons; importing it twice does not re-initialize (guard with `getApps()`).
2. Firebase web config is read from `app.config.ts` `extra` (values per env), **not** hardcoded in source files.
3. When `__DEV__` is true, auth/firestore/storage automatically connect to local emulators (`connectAuthEmulator` etc.) at the ports declared in `firebase.json`; when false, they connect to production. A single boolean log line states which mode is active.
4. `firebase.json` declares emulators for auth, firestore, functions, storage with fixed ports.
5. README gains a "Local development" section: install steps, `firebase emulators:start`, `npx expo start`, and how to verify the emulator connection.
6. `npx expo start` boots in Expo Go with no red-screen; a temporary smoke call (e.g., anonymous `signInAnonymously` behind a dev button) succeeds against the emulator. Remove the dev button before merge; describe the verification in the PR.

### ST-002 · Theme tokens & dark mode
**Deps:** none. **Files:** `src/theme/tokens.ts`, `src/theme/useTheme.ts`, `src/theme/index.ts`.

**Acceptance criteria**
1. `tokens.ts` exports `light` and `dark` token objects with identical shapes: `bg, card, ink, sub, line, primary, primarySoft, good, goodSoft, maybe, maybeSoft, flare, flareSoft, sky, skySoft` — values transcribed from `design/mockups.html` CSS (`--a-*` for light; `.ph.dark .scr` for dark).
2. A `severity` alias object maps `good → good`, `maybe → maybe`, `flare → flare` so feature code reads `theme.severity.maybe`, never a raw color name.
3. Type scale exported: `h1 (22/700), body (15/400), sub (13.5), label (11 uppercase +0.1em tracking), footnote (10 italic)` as `TextStyle` objects.
4. Spacing scale exported: `4, 8, 12, 16, 20, 24` as named constants; corner radii: `card: 20, control: 12, pill: 999`.
5. `useTheme()` returns the active token set based on `useColorScheme()` and re-renders on system theme change (verified by toggling the simulator's appearance).
6. Unit test asserts light and dark token objects have identical key sets (no missing dark value can ship).

### ST-003 · Navigation shell
**Deps:** ST-002. **Files:** `src/app/` (RootNavigator, MainTabs, placeholder screens).

**Acceptance criteria**
1. Bottom tab bar has exactly four tabs — **Home, Track, Calendar, More** — with labels and simple icon placeholders; active tab tinted `theme.primary` per Screen 03. (Five tabs is wrong; Insights was removed.)
2. A full-screen modal route `CheckInModal` exists (presentation: `fullScreenModal`), openable from a temporary dev button, rendering a placeholder.
3. An `OnboardingStack` exists and is rendered instead of MainTabs when a `hasProfile` boolean (hardcoded `false` for now, wired in ST-103) is false.
4. Tab bar background/border uses theme tokens and looks correct in both themes.
5. Deep structure matches ARCHITECTURE §10; navigators typed with `NavigatorScreenParams` (no `any` route params).
6. Android back button on `CheckInModal` closes the modal, not the app.

### ST-004 · Welcome screen & anonymous auth
**Deps:** ST-001. **Files:** `src/app/providers/AuthProvider.tsx`, `src/features/auth/WelcomeScreen.tsx`. **Mockup:** v2 Screens 01–02 (this story follows the v2 teen design).

**Acceptance criteria**
1. First launch shows the Welcome screen (v2 Screen 01): app mark, one-line pitch, primary button **"Start now — no account needed"**, secondary **"I already have an account"**, and the under-13 parent note as a footnote.
2. Tapping "Start now" calls `signInAnonymously`, shows a loading state on the button, and lands on onboarding (or MainTabs once ST-103 exists). Errors surface as an inline retry message, not an alert loop.
3. "I already have an account" navigates to a Sign-in screen (v2 Screen 02) with an email field and **"Email me a sign-in link"** primary action. For this story the button may show a "coming soon" toast — full email-link auth is deferred (M5) — but the screen, layout, and validation (disable until valid email) must be real.
4. Auth state persists via AsyncStorage (`getReactNativePersistence`): relaunching the app skips Welcome and keeps the same `uid` (assert by logging uid across two launches in the PR notes).
5. `useAuth()` hook exposes `{ user, initializing }`; the navigator shows a splash/blank until `initializing` is false (no Welcome flash for returning users).
6. Signed-in users can never navigate back to Welcome via back gestures.

### ST-005 · Data layer & security rules v1
**Deps:** ST-004. **Files:** `src/data/models/`, `src/data/repos/`, `firestore.rules`, `firestore.indexes.json`.

**Acceptance criteria**
1. Zod schemas + inferred TS types exist for: `Profile`, `CheckIn`, `MealLog`, `Medication`, `Dose`, `PostDoseLog`, `AiSummary` — field names and enums exactly as ARCHITECTURE §4 (e.g., `stool.bristolType` is `1|2|3|4|5|6|7`; `dayStatus` is `'good'|'maybeFlare'|'flare'`).
2. Every repo (`profileRepo`, `checkInRepo`, `mealLogRepo`, `medicationRepo`, `aiSummaryRepo`) exposes typed methods; minimum: `get`, `create`, `update`, plus `listByDateRange(startDate, endDate)` for dated collections. All paths are rooted at `users/{uid}/…` with uid taken from the auth session, never a parameter.
3. Writes set `createdAt`/`updatedAt` via `serverTimestamp()`; `date` fields are `YYYY-MM-DD` strings validated by zod regex.
4. Reads parse through zod; a document failing validation throws a typed `DataValidationError` including the doc path (no silent `as` casts).
5. `firestore.rules`: any authed user can read/write only `users/{uid}/**` where `request.auth.uid == uid`; all other paths deny. Deployed to the emulator by a script (`npm run rules:deploy`).
6. Jest integration tests (using `@firebase/rules-unit-testing` against the emulator) prove: (a) owner can round-trip a `CheckIn`; (b) a different uid is denied read and write; (c) unauthenticated access is denied.

### ST-006 · Shared component kit
**Deps:** ST-003. **Files:** `src/components/`.

**Acceptance criteria**
1. Components delivered, each matching the mockup CSS geometry (radius, padding, type): `Chip` + `ChipRow` (single- and multi-select modes, controlled), `Card`, `Pill` (variant: `good|maybe|flare|info`), `Seg` (segmented control, generic over string unions), `Slider010` (0–10, step 1, large thumb, value readout), `SwitchRow` (label + switch, `variant: 'good'|'warn'|'danger'` for on-color), `Stepper` (min/max/step), `TextField` (single + multiline), `ScreenHeader` (back slot · step counter slot on one row, then title on its own full-width line — the v9 no-wrap rule), `FootNote`, `ScrollHint` (bottom fade + "SCROLLS ↓" pill per v2).
2. Every component: controlled via props, no internal Firestore/network access, themed via `useTheme()` only.
3. A dev-only `ComponentGallery` screen (reachable from the More tab in `__DEV__`) renders every component in every variant/state — this is the review surface.
4. `Slider010` is operable with VoiceOver (adjustable role, increments announce values).
5. `ChipRow` supports an "Other" chip that, when selected, reveals a caller-provided input (render-prop or `onOtherSelected`) — needed by ST-115/204/205.
6. Snapshot or RTL tests cover: Seg selection change fires `onChange` with the typed value; ChipRow multi-select toggles membership; Stepper respects min/max.

---

## M1 — Core loop

### ST-101 · Onboarding: About you — *Screen 01; teen copy per v2 Screen 03*
**Deps:** ST-005, ST-006. **Files:** `src/features/onboarding/`.

**Acceptance criteria**
1. Fields: name (TextField, optional, max 40 chars), age (Stepper 5–99), gender ChipRow (`Female / Male / Non-binary / Prefer not to say`, single-select, optional).
2. Selecting **Female** reveals the cycle-tracking opt-in card (default ON per Screen 01) with copy "Optional — compare hormonal changes with your symptoms." Deselecting Female hides it and resets the flag.
3. If age is 11–18 inclusive, the Teen Wellness opt-in card appears (default ON) with copy explaining school-life questions will be added to daily check-ins; outside that range it is absent and the flag is forced false.
4. State lives in a wizard context (not persisted to Firestore yet); Continue advances to ST-102's screen and preserves state on back-navigation.
5. Continue is always enabled (every field is skippable) — the only hard requirement is age, which defaults to a neutral value and must be explicitly settable.
6. Progress header shows "Step 1 of 2" with the progress bar at 50%.

### ST-102 · Onboarding: Diagnosis, treatment & food triggers — *Screen 02*
**Deps:** ST-101.

**Acceptance criteria**
1. Diagnosis ChipRow single-select: `Crohn's disease / Ulcerative colitis / IBD-U` — plus a fourth option **"Not sure yet"** (v2 addition) which stores `diagnosis: null`.
2. Treatment ChipRow single-select: `Pills / Injectable / Infusion / Liquid` (optional).
3. Food triggers ChipRow multi-select with the preset list (dairy, gluten, spicy food, fried/fatty, caffeine, alcohol, raw veggies, nuts & seeds) and a **"＋ Add your own"** chip that opens a text input; custom entries are added as chips, deletable, deduplicated case-insensitively.
4. All trigger values are stored lowercase and trimmed.
5. Back returns to ST-101 with state intact; Continue proceeds to save (ST-103).

### ST-103 · Onboarding persistence & routing
**Deps:** ST-102.

**Acceptance criteria**
1. On finish, one `profile` doc is written via `profileRepo` containing all collected fields plus derived `isTeen` (age 11–18 && opted in), `cycleTrackingEnabled`, `onboardingComplete: true`.
2. RootNavigator subscribes to the profile doc: no profile or `onboardingComplete !== true` → OnboardingStack; otherwise MainTabs. The ST-003 hardcoded boolean is removed.
3. Kill-and-relaunch after finishing lands directly on Home (no onboarding flash — gate on profile load, show splash meanwhile).
4. If the profile write fails, the user stays on the last step with an inline error and a working Retry; wizard state is not lost.
5. Unit test for the `deriveProfileFlags(age, optIns)` helper: ages 10/11/18/19 × opt-in true/false produce correct `isTeen`.

### ST-111 · Check-in wizard scaffold — *Screens 05–09 frame*
**Deps:** ST-101, ST-006. **Files:** `src/features/checkin/` (wizard shell, step registry, draft persistence).

**Acceptance criteria**
1. `CheckInModal` hosts a step-based wizard. Step list is computed at open: `[pain, bathroom, symptoms, teen?, wrapup]` where `teen` is included only if `profile.isTeen`. Header shows dynamic "N of {total}" (so non-teens see "… of 4").
2. Steps render inside a `ScrollView` by default — every step must scroll when content exceeds the viewport (v2 fix #1); the Next button may be inside the scroll content, never overlapped by it.
3. Wizard state is a single typed `CheckInDraft` object in context; every field mutation debounce-saves the draft to AsyncStorage under `checkin-draft-{date}`.
4. Reopening the wizard the same day after force-kill restores the draft and resumes at the last step (banner: "Picked up where you left off").
5. Closing via ✕ prompts "Save for later / Discard" — Save keeps the draft; Discard clears it.
6. Back navigates steps without losing state; Android back maps to step-back, then to the ✕ prompt on step 1.
7. The wizard accepts an `isFlare: boolean` param at open and carries it into the draft (used by ST-117).
8. Unit tests: step-list computation for teen/non-teen; draft round-trip serialization.

### ST-112 · Step 1: Pain, fatigue & body map (tap zones) — *Screen 05 layout; zones per v2 Screen 06*
**Deps:** ST-111. **Files:** `src/features/checkin/bodymap/`.

**Acceptance criteria**
1. Two `Slider010`s (Pain, Fatigue) with live "N/10" readouts, writing `draft.pain` / `draft.fatigue`.
2. Body figure is an SVG (port the v1 Screen 05 figure) with **five tappable zones** overlaid per v2 Screen 06: `upperBelly, left, middle, right, lowerBelly` — each a labeled region with hit area ≥ 44pt.
3. Tapping toggles a zone; selected zones fill `severity.good` at ~30% opacity with a 2.5px stroke (location is neutral info — never flare-colored). Multi-select allowed. Selection stored as `draft.bodyMap.zones: string[]`.
4. Two auxiliary chips below the figure: **"My whole belly"** (selects all five) and **"Somewhere else"** (adds `other` to zones and reveals a short free-text field stored in `draft.bodyMap.otherText`).
5. Combined "What's it like?" ChipRow (multi-select): `Stabbing, Cramping, Burning, Dull ache, Bloating, Gas, Joint pain, Headache` → `draft.descriptors`.
6. Every zone is screen-reader accessible: role button, label like "Lower belly, selected".
7. Empty is valid: user can hit Next with nothing selected.

### ST-113 · Step 1: Draw/shade mode *(optional polish — do not build before M2 ships)*
**Deps:** ST-112.

**Acceptance criteria**
1. A "✎ Draw" toggle switches the figure into draw mode: finger drag paints a freeform region (PanResponder capturing points at ≤16ms intervals, Catmull-Rom smoothed, rendered as a closed translucent `severity.good` path).
2. Clear button removes the drawing; leaving draw mode preserves it; drawing coexists with tap-zone selections.
3. Serialized to `draft.bodyMap.drawnRegion` as an SVG path string ≤ 2KB (downsample points if needed).
4. Draw gestures do not fight the step ScrollView (scroll locks while a draw gesture is active).
5. With VoiceOver active, draw mode is hidden and tap zones remain the accessible path.
6. If this story is descoped, the app must be fully shippable without it — nothing may depend on `drawnRegion` existing.

### ST-114 · Step 2: Bathroom & stool — *Screen 06; plain-words labels per v2 Screen 07*
**Deps:** ST-111. **Files:** `src/features/checkin/stool/`.

**Acceptance criteria**
1. Visit count Stepper (0–20) → `draft.stool.frequencyCount` **and** a derived word-scale mapping stored as `frequency` (`0–3 normal / 4–5 increased / 6–8 frequent / 9+ severe`) — mapping implemented in `src/lib/stoolFrequency.ts` with unit tests.
2. Bristol selector grid: 7 type cards using the organic SVG icons from v1 Screen 06, each with number + plain-words label (`Hard lumps, Lumpy, Cracked, Smooth, Soft blobs, Mushy, Liquid`), plus two guilt-free options from v2: **"Didn't look"** (`bristolType: null, observed: false`) and **"Didn't go"** (`wentToday: false`, disables the rest of the step's inputs).
3. Selection ring color = that type's severity: type 4 `good`; 1–2 & 5–6 `maybe`; 7 `flare`. Single-select.
4. `SwitchRow` "Blood or mucus present?" (`variant: danger`) → `stool.bloodOrMucus`; `SwitchRow` "Had to rush to get there?" → maps to `urgency: 'severe'` true / `'none'` false (the 4-level scale is kept in the model for future use; UI is binary per v2).
5. "What's happening?" ChipRow multi-select: `Frequent diarrhea / loose stools, Belly cramps & stomach pain, Strong sudden urge, Urge but nothing comes out` → `stool.happening`.
6. Screen scrolls; `ScrollHint` shown when content overflows.

### ST-115 · Step 3: Other symptoms — *Screen 07*
**Deps:** ST-111.

**Acceptance criteria**
1. Switch rows: `Fever?`, `Nausea or throwing up?` (`variant: warn`), `Medication taken today?` (`variant: good`) → `symptoms.fever / nausea / medsTaken`.
2. Appetite Seg (`Low / OK / Good`) → `symptoms.appetite`.
3. "Anything else physical?" ChipRow multi-select with the full v7 list: `Bloating, Gas, Mouth sores, Joint pain or swelling, Skin rashes or sores, Red painful or irritated eyes, Extreme tiredness low energy, Losing weight without trying, Not wanting to eat, Low fever, Bad breath` + **Other** revealing a free-text field → `symptoms.chips` / `symptoms.otherText`.
4. Chip values stored as stable snake_case keys (e.g., `joint_pain_swelling`), not display strings — display mapping lives in one place.
5. Everything skippable; screen scrolls.

### ST-116 · Step 5: Wrap-up, mood, save & dayStatus — *Screen 09 + v2 Screen 05 mood row*
**Deps:** ST-111. **Files:** wizard step + `src/lib/dayStatus.ts`.

**Acceptance criteria**
1. **Mood capture** (fix for the v1 dangling reference): a 5-option face row (`Great / Okay / Meh / Low / Rough`, SVG faces per v2 Screen 05) → `draft.mood`. Optional.
2. Water Stepper (0–15) → `waterGlasses`; Optional card with Weight (numeric TextField + unit toggle lbs/kg, stored normalized to lbs with unit noted), "Food eaten recently" free text → `foodNote`, Notes multiline → `notes`.
3. Save button ("Save Check-in" / sage): builds a `CheckIn` from the draft, computes `dayStatus = computeDayStatus(draft)` and writes via `checkInRepo.create`; on success clears the AsyncStorage draft, closes the modal, and fires a lightweight success toast ("Logged. Nice work.").
4. `computeDayStatus` rules (unit-tested exhaustively): returns `'flare'` if `isFlare === true` OR (`stool.bloodOrMucus && urgency === 'severe'`) OR `pain >= 7`; else `'maybeFlare'` if `pain >= 4` OR `bristolType >= 6` OR `frequency in ('frequent','severe')`; else `'good'`.
5. One check-in per day: if a check-in already exists for `date`, Save **updates** it (repo `upsertByDate`) rather than creating a duplicate; the wizard pre-fills from the existing doc when reopened that day.
6. Save failure keeps the draft, shows inline error + Retry; the modal does not close on failure.
7. Disclaimer footnote rendered exactly: "This log is for your personal tracking. Share it with your healthcare team — it's not medical advice."

### ST-117 · Flare entry point — *v2 Screen 09 interstitial*
**Deps:** ST-116.

**Acceptance criteria**
1. Home's brick-red "I'm having a flare" button opens a **flare interstitial** (v2 Screen 09): empathetic headline, "Log my flare" (primary, coral), "Breathe with me first" (ghost — navigates to Breathing if ST-401 is merged, else hidden), and the safety card with plain-words escalation guidance + "View my emergency card ›" link (wired when ST-403 exists, hidden until then).
2. "Log my flare" opens the check-in wizard with `isFlare: true`; the wizard visually acknowledges flare mode (coral accents on header) but asks nothing extra.
3. Saving a flare check-in yields `dayStatus: 'flare'` regardless of other answers (via the ST-116 rules).
4. Track tab hosts the neutral entry: "Daily check-in" button opening the same wizard with `isFlare: false`.
5. If today's check-in exists, both entries open it for editing (per ST-116.5) — the flare path additionally sets `isFlare: true` on the existing doc.

### ST-121 · Home dashboard — *Screen 03; tone per v2 Screen 04*
**Deps:** ST-116. **Files:** `src/features/home/`.

**Acceptance criteria**
1. Greeting uses profile name ("Hey {name}" / "Good morning, {name}" by time of day); subline shows date + **gentle streak**: "logged N of your last 14 days" computed by `src/lib/streak.ts` (`countLoggedDays(checkIns, 14)`, unit-tested incl. gaps and empty history). No hard consecutive-day streak anywhere.
2. Status banner colored by today's `dayStatus` (`goodSoft/maybeSoft/flareSoft` backgrounds) with copy per state; when no check-in exists today, the banner becomes the CTA: "No check-in yet today" + prominent "✓ Do today's check-in" button opening the wizard.
3. Stat tiles show **only captured data**: Mood (from today's `mood` — hidden or "—" if absent, never a fake value), Pain (`N/10`), Bathroom (`N×`). Tiles render em-dash placeholders when today has no check-in.
4. Medication/appointment card: until M2 ships, this card is hidden (no placeholder lies); after ST-201 it lists the next dose and is tappable into Medications.
5. Three quick-link cards — Breathe, Recipes, For my doctor — navigate to their screens (or a themed "Coming soon" stub screen if the target story isn't merged; never a dead tap).
6. Flare button pinned visually at the bottom of the scroll content per mockup.
7. Home refreshes reactively when today's check-in is created/edited (Firestore listener, not manual refetch).

### ST-131 · Calendar month view — *Screen 17 top half*
**Deps:** ST-116. **Files:** `src/features/calendar/`.

**Acceptance criteria**
1. Month grid, Monday-first, correct day layout for any month (unit-test the grid builder for Feb leap year, months starting Sunday, etc.).
2. Each day with a check-in shows a dot colored by `dayStatus` (severity tokens); today has a ring outline; days without data show nothing.
3. ‹ › paging between months; data fetched per visible month via `checkInRepo.listByDateRange` and cached in memory for the session (no refetch on back-paging).
4. Tapping a day shows the day-detail card below the grid: date, status Pill, and a one-line summary ("Pain 6 · 5 bathroom visits · flare logged"); tapping a day with no data shows "Nothing logged."
5. Legend chips (Good / Iffy / Flare — v2 wording) under the grid.
6. Below the detail card, a placeholder section "Your patterns" with empty-state copy ("Patterns appear after about two weeks of check-ins") — replaced by ST-302.

**🏁 M1 exit criteria:** fresh install → welcome → onboard → complete a check-in (incl. flare path) → Home reflects today (mood included) → Calendar shows colored history. Demoable end-to-end on a clean emulator.

---

## M2 — Medications & food

### ST-201 · Medication CRUD — *Screen 12; tone per v2 Screen 11*
**Deps:** ST-005, ST-006. **Files:** `src/features/medications/`.

**Acceptance criteria**
1. List screen shows each medication as a card: name+dose, type, next scheduled dose time (from `schedule.times`), and injectable cards additionally show `nextSite`.
2. Add/edit form: name (required), type (Seg: pill/liquid/biologic/infusion/injectable), dose text, schedule builder — frequency (`daily / every N days / weekly`) + one or more times of day (time picker, 24h stored as `'HH:mm'`), reminders on/off.
3. For injectables: a site field cycling through the 7 site options; saving a post-dose log later advances `nextSite` (documented here, implemented in ST-204).
4. Validation: name non-empty; at least one time when frequency is daily/weekly; form cannot save otherwise (inline messages).
5. Delete with confirm; deleting cancels its notifications (no-op until ST-202, then required).
6. Adherence header shows "—" until ST-203 lands (no fake numbers).
7. Repo round-trip test for create/edit/delete incl. subcollection integrity.

### ST-202 · Local reminders
**Deps:** ST-201. **Files:** `src/lib/notifications.ts`.

**Acceptance criteria**
1. `notifications.ts` is the only module calling `expo-notifications`; exports `syncMedicationReminders(med)`, `cancelMedicationReminders(medId)`, `scheduleCheckInReminder(time|null)`.
2. Permission requested lazily on first reminder enablement, with a pre-permission explainer card; denial degrades gracefully (reminders toggle shows "notifications off in system settings" hint).
3. Creating/editing/deleting a medication schedules/reschedules/cancels its local notifications to match `schedule.times` exactly (verified by listing scheduled notifications in a dev screen).
4. Notification content: title "Time for {name}", body includes dose; tapping it opens the app to the Medications screen.
5. Injectable prep chain: when `type === 'injectable'`, additionally schedule "Take {name} out of the fridge" 30 minutes before dose time — single extra notification, no new system.
6. All scheduling is idempotent: calling `syncMedicationReminders` twice yields no duplicate notifications (tag/identifier scheme documented in the file header).

### ST-203 · Mark as taken & adherence
**Deps:** ST-201.

**Acceptance criteria**
1. Each due dose renders a "✓ I took it" (sage) button; tapping writes `doses/{id}.takenAt = now` and flips the row to a taken state ("Morning ✓") without full-screen reload.
2. Dose docs are created lazily: marking taken (or the day rolling over) materializes the day's dose doc from the schedule — helper `materializeDoses(med, date)` unit-tested for daily / every-N-days / weekly schedules.
3. Un-tap (long-press → "Undo") clears `takenAt` within the same day only.
4. Adherence = taken ÷ scheduled over trailing 30 days, computed in `src/lib/adherence.ts` (unit-tested: partial windows, meds added mid-window, zero-scheduled edge → shows "—"). Displayed as v2 copy: "Taken 27 of your last 30 doses."
5. Marking taken cancels that occurrence's pending reminder (via ST-202 API).

### ST-204 · Post-dose log — injectable — *Screen 13*
**Deps:** ST-201 (ST-203 for the prompt hook).

**Acceptance criteria**
1. After marking an injectable dose taken, a prompt card appears ("Two quick questions about how the spot feels — 10 seconds") with Open / Skip; skipping records nothing and never re-prompts for that dose.
2. Form per Screen 13: site grid (2-col, 7 options, single-select, defaults to the med's `nextSite`), pain-at-site `Slider010`, reactions ChipRow (`Redness, Swelling, Bruising, Itching, Warmth, Bleeding, Lump` + Other→free text), duration TextField, optional photo.
3. Photo: picker via `expo-image-picker`, uploaded to Storage at `users/{uid}/postDose/{docId}.jpg` (≤ 2048px longest edge, JPEG ~0.7), doc stores the storage path — never a public URL. Upload failure keeps the log savable without the photo (photo marked failed, retryable).
4. Saving writes `postDoseLogs` doc (shape per ARCHITECTURE §4 `injectable` branch) and advances the medication's `nextSite` to the next site in rotation order (helper unit-tested).
5. Form is skippable at every field; Save works with all fields empty except site.

### ST-205 · Post-dose log — oral — *Screen 14*
**Deps:** ST-201.

**Acceptance criteria**
1. Prompted the same way after oral/liquid doses (shared prompt component with ST-204).
2. Box grid: `Nausea, Stomach pain, Headache, Dizziness, Fatigue, Diarrhea` + full-width **Other** box revealing free text (`boxes` stored as snake_case keys).
3. Onset Seg (`Right away / 1–2 hours / Later`) and Overall Seg (`Worse / Same / Better`).
4. Skip and Save both dismiss; Save writes the `oral` branch shape; a dose can have at most one post-dose log (editing reopens it).

### ST-211 · Meal log — *Screen 11*
**Deps:** ST-005, ST-006. **Files:** `src/features/meals/`.

**Acceptance criteria**
1. Form: meal-type ChipRow (`Breakfast/Lunch/Dinner/Snack/Drink`, single), "What did you eat?" free text (required to save), portion Seg (`Small/Medium/Large`), time (defaults now, editable via time picker), "Water" toggle chip, optional notes.
2. Cancel discards without warning if untouched, confirms if dirty.
3. Below the form, entries listed grouped by day (most recent first), row = name · type · time · portion, with swipe-or-long-press delete (confirm).
4. Saving writes a `mealLogs` doc and clears the form inline (screen stays, list updates reactively).
5. List paginates by date range (initial load = last 7 days, "Show earlier" loads 7 more).

### ST-212 · Trigger alerts
**Deps:** ST-211, ST-103. **Files:** `src/lib/matchTriggers.ts`.

**Acceptance criteria**
1. `matchTriggers(text, triggers)` returns matched triggers using case-insensitive whole-word-ish matching (`dairy` matches "dairy"; also match a small built-in synonym map: milk/cheese/yogurt→dairy, chili/hot sauce→spicy food — map lives in the same file). Unit tests cover synonyms, no-match, multi-match, punctuation.
2. As the meal text changes (debounced 400ms), a gold-brown alert card appears listing matches with the exact non-causal copy pattern from Screen 11 ("You noted dairy as a personal trigger."); it never uses flare-red and never blocks saving.
3. Saving stores `matchedTriggers` on the doc (recomputed at save time, not from stale UI state).
4. Zero-trigger profiles never compute or show anything.

### ST-221 · Bathroom trends — *Screen 10*
**Deps:** ST-114 (reads its data).

**Acceptance criteria**
1. Weekly bar chart (Mon–Sun) of `stool.frequencyCount` from the week's check-ins, built with `react-native-svg`; bars colored `primary` at low opacity, switching to `maybe` for days ≥ 2 above the user's trailing-30-day median (computation in `src/lib/bathroomStats.ts`, unit-tested).
2. Week pager (‹ ›) with the current week default; empty weeks show a friendly empty state.
3. "＋ Log visit now" deep-links into the check-in wizard directly at the Bathroom step (wizard supports `initialStep` param — add it here if absent).
4. "Today" list shows today's stool summary line(s) from the check-in (time-less: type + flags), matching Screen 10's rows.

### ST-231 · Teen Wellness step — *Screen 08; compact variant v2 Screen 08*
**Deps:** ST-111, ST-103.

**Acceptance criteria**
1. Rendered as check-in step 4 **only** when `profile.isTeen` (wizard already supports this from ST-111); header badge says "Teen Wellness" — the user's age never appears.
2. Build the **compact v2 layout**: "School today" Seg (`Went, all good / Went, was hard / Missed it`), stress Seg (`Chill / Some / A lot`), optional missed-classes Stepper (0–6) revealed only when "Missed it" or "was hard" is selected, sleep Seg (`Bad / Fine / Great`).
3. Stored in `checkIn.teen` with typed enums; absent entirely for non-teens (schema allows undefined).
4. The step is skippable as a whole (Next with nothing answered is valid).
5. Settings toggle (ST-504) can disable the step later — read the flag from profile now (`teenQuestionsEnabled`, default true when isTeen).

---

## M3 — Insights & AI

### ST-301 · Pattern engine
**Deps:** ST-116 (checkIn shape final). **Files:** `src/features/insights/engine.ts` + fixtures.

**Acceptance criteria**
1. Pure TS module: input `CheckIn[]` (+ optional date range), output `Insight[]` where `Insight = { id, templateId, numerator, denominator, strength: number, params: Record<string,string|number> }` — no JSX, no Firestore, no free-text generation.
2. Implemented detectors (each its own function, each unit-tested against fixture data with known expected counts):
   - `sleepToPain`: days where sleep was "Bad" (or `teen.sleepHours < 6`) followed by next-day pain strictly greater than the user's median pain.
   - `sleepToStool`: same antecedent, next-day `bristolType >= 6`.
   - `stressToBathroom`: high-stress days (teen stress "A lot" / `schoolStress >= 7`) followed by next-day `frequencyCount` above trailing median.
3. Thresholds: a detector emits nothing unless `denominator >= 5`; engine returns insights sorted by `strength` (numerator/denominator), max 3.
4. Template rendering lives beside the engine: `renderInsight(insight) → string` from a fixed template map ("On days after poor sleep, your logged pain was higher in {numerator} of {denominator} entries."); unit test snapshots every template.
5. A fixed question-bank map `templateId → suggestedDoctorQuestion` exported for ST-302/313.
6. Performance: 730 check-ins (2 years) processed in < 50ms on a mid-tier device (measure with `performance.now()` in a test).

### ST-302 · Calendar insights section — *Screen 17 bottom half; tone per v2 Screen 12*
**Deps:** ST-301, ST-131.

**Acceptance criteria**
1. Replaces the ST-131 placeholder: "Things we noticed" section below the day-detail card, scrollable within the Calendar screen (ScrollHint when overflowing).
2. Renders up to 3 insight cards from the engine using v2 sentence style (bold claim + plain sentence with the counts); the sleep→pain card includes the small two-line sparkline per Screen 17 (reuse chart primitives from ST-221).
3. One suggested-doctor-question card (green-soft) from the question bank, keyed to the strongest insight.
4. Empty state below threshold: "Patterns appear after about two weeks of check-ins."
5. Persistent footnote on the section: "From your own logs — patterns, not diagnoses."
6. Engine runs on-device over the last 90 days of check-ins, computed once per screen focus (memoized per data hash — no recompute on every render).

### ST-311 · Cloud Functions workspace
**Deps:** ST-001. **Files:** `functions/`.

**Acceptance criteria**
1. `functions/` is an independent TS workspace (own `package.json`, Node 20, firebase-functions v2) building with `npm run build`; deploy scripts `deploy:dev` / `deploy:prod`.
2. Functions emulator runs locally with the suite (`firebase emulators:start` includes functions) and hot-reloads on rebuild.
3. Secret plumbing: `CLAUDE_API_KEY` declared via `defineSecret`, documented setup command in `functions/README.md`; code never reads it outside the function runtime.
4. `cleanupOnDelete` implemented on auth user deletion: recursively deletes `users/{uid}` (Firestore recursive delete) and `users/{uid}/**` Storage prefix; integration-tested against emulators (create data → delete auth user → assert empty).
5. A trivial `ping` callable exists and is invoked successfully from the app in dev (proves end-to-end callable wiring; remove or keep behind `__DEV__`).

### ST-312 · `generateAiSummary` function
**Deps:** ST-311, ST-301. **Files:** `functions/src/aiSummary.ts` (+ shared engine code — extract engine to a path both client and functions can compile, e.g. `shared/` with a build step, or duplicate with a shared fixture test asserting identical outputs).

**Acceptance criteria**
1. Callable `generateAiSummary({ rangeStart, rangeEnd, sections })`; uid strictly from `request.auth.uid` — unauthenticated calls rejected with `unauthenticated`; malformed dates/sections rejected with `invalid-argument` (zod-validated).
2. `sections` allow-list: `bathroom_stool, blood, pain_flares, food_diet, sleep, mood, medication_adherence` — only requested sections are read and included.
3. Function builds a **structured facts object** (counts, ranges, adherence %, flare episodes with peak pain, blood occurrences, insight outputs) — no free-text user notes are ever included in the prompt.
4. Claude call: latest Sonnet model via the API key secret; system prompt (checked into repo) constrains output to organizing/summarizing the provided facts, explicitly forbidding diagnosis, causal claims, treatment or medication-change suggestions; max ~250 words; plain prose.
5. Post-generation guard: response scanned for a deny-list (e.g., "you should take", "increase your dose", "you have", "diagnos-") — a hit triggers one retry with a corrective instruction, then falls back to a deterministic template summary built from the facts (function never fails open with unguarded text).
6. Result written to `users/{uid}/aiSummaries/{id}` with `rangeStart, rangeEnd, sections, previewText, disclaimerShown: true, model, createdAt`; the callable returns `{ summaryId, previewText }`.
7. Tests: prompt-builder unit tests (facts → prompt string snapshot); integration test with a mocked Claude client covering success, deny-list retry, and fallback paths.

### ST-313 · AI summary UI — *Screen 04*
**Deps:** ST-312, ST-121.

**Acceptance criteria**
1. Reached from Home's "For my doctor" quick-link. Range chips (`Last 30 days / Since last visit* / Custom` — *hidden until appointments exist; Custom opens two date pickers).
2. Include-section multi-select chips, defaults: bathroom & stool ✓, blood ✓, pain & flares ✓, medication adherence ✓; food, sleep, mood off — patient must opt-in to each additional section.
3. "Generate" calls the function with a loading state (skeleton preview card); errors show a retry card with the message, never a raw error object.
4. Preview card renders `previewText` verbatim + the permanent footnote "Organized from personal logs. Review before sharing — not medical advice."
5. Share button opens the system share sheet with the summary as text; "Export as PDF instead" renders title, date range, included sections, summary text, and footnote via `expo-print` and shares the resulting file.
6. Nothing is shared automatically anywhere — both actions are explicit user taps on the previewed content.

---

## M4 — Wellness content (parallel track)

### ST-401 · Breathing exercises — *Screen 15; picker per v2 Screen 13*
**Deps:** ST-003, ST-006. No backend.

**Acceptance criteria**
1. Three techniques as data (`breathing.ts`): Box (in 4 · hold 4 · out 4 · hold 4), Bee hum (in 4 · humming out 6), 4-7-8 (in 4 · hold 7 · out 8) — each with display name, phase list `{label, seconds}`, and rounds (default 4).
2. Technique picker cards per v2 Screen 13; selecting one and pressing Start runs the pacer.
3. Pacer: circle scales up on inhale, holds, scales down on exhale (Reanimated, 60fps), with live phase label + countdown and "round N of M"; completing all rounds shows a gentle done state ("Nice. Feel any calmer?") with Repeat / Done.
4. `prefers-reduced-motion` (via `AccessibilityInfo`): animation replaced by a static progress ring + text countdown.
5. Pause/resume by tapping the circle; leaving the screen stops timers (no background leaks — verify with a timer count assertion in tests for the phase state machine, which is a pure function `nextPhase(state, tick)`).
6. Footer copy exactly: "A moment to pause, reset, and breathe."

### ST-402 · Recipes — *Screen 16*
**Deps:** ST-003, ST-006. No backend.

**Acceptance criteria**
1. `recipes.json`: the ten v8 recipes (2 meat, 2 vegan, 2 vegetarian, 2 drinks, 1 snack, 1 dessert), each with `id, title, category, timeMinutes, summary, ingredients[] (with quantities), steps[] (3–6 plain-language steps)` — content written out in full, not lorem.
2. Filter chips (`All + 6 categories`, single-select) filter the list instantly.
3. List cards per Screen 16 (title, category chip, summary, time); tapping opens a detail screen: title, time, ingredients checklist (tappable checkboxes, ephemeral state), numbered steps.
4. Zod-validate `recipes.json` at build/test time so malformed content fails CI, not runtime.
5. Footer on list and detail: "General, gentle-food ideas — not a prescribed diet. Always check with your care team."

### ST-403 · Emergency card — *v2 Screen 14*
**Deps:** ST-101 (profile), ST-006.

**Acceptance criteria**
1. Reached from More menu and from the flare interstitial link (ST-117). Card shows: "I have {diagnosis}" (coral-outlined card), name · age, medication names (from ST-201 if present, else profile-entered free text), allergies.
2. Up to 3 emergency contacts, each name + phone with a tap-to-call row (`Linking.openURL('tel:…')`); contacts editable in an edit sheet (name, relationship, phone with basic validation).
3. "When to get help now" amber card with the fixed plain-words list (lots of blood, can't keep water down, high fever, worsening pain) — copy is hardcoded, not editable.
4. Data stored in `users/{uid}/emergencyInfo` (add schema + repo — extend ST-005 models in this PR).
5. Screen is fully readable without network once loaded (data cached by the Firestore listener for the session).

---

## M5 — Hardening (before any TestFlight/public release)

### ST-501 · Offline durability
**Deps:** stable M1/M2.

**Acceptance criteria**
1. Decision executed and documented in ARCHITECTURE §7: either (a) `expo-dev-client` + `@react-native-firebase/firestore` with disk persistence, or (b) JS SDK + outbox queue implemented entirely inside `data/repos`.
2. Acceptance test (manual, scripted in the PR): airplane mode ON → complete a full check-in → force-kill app → relaunch (still offline) → the check-in is visible in-app → airplane mode OFF → doc appears in Firestore within 30s with no duplicates.
3. Same test for "Mark as taken" and a meal log.
4. UI shows a subtle "waiting to sync" indicator on unsynced entries (row-level, not a global banner).
5. No feature code outside `data/repos` changed (this was the architectural bet — verify and state it in the PR).

### ST-502 · Security rules audit & CI
**Deps:** ST-005.

**Acceptance criteria**
1. Rules test suite covers every collection: owner read/write allowed; cross-uid read and write denied; unauthenticated denied; Storage rules tested for `users/{uid}/postDose/*` (owner-only read/write, 5MB max, image content-type only).
2. Schema guards in rules for `checkIns` (e.g., `dayStatus` in the allowed enum, `pain` is int 0–10) and `medications` — writes violating them are denied and tested.
3. GitHub Actions workflow runs typecheck, lint, unit tests, and the rules suite against the emulator on every PR; branch protection documented in README.
4. `firestore.indexes.json` committed and deployed; no index-missing errors under normal navigation (checked via emulator logs).

### ST-503 · Accessibility pass
**Deps:** M1 complete.

**Acceptance criteria**
1. VoiceOver (iOS) and TalkBack (Android) walkthrough of: onboarding, full check-in, Home, Calendar — every control announces role, label, and state; body-map zones announce "selected/not selected"; the pass is recorded as a checklist in the PR.
2. Dynamic Type at the largest non-accessibility size: no clipped text or broken layouts on the four screens above (screenshots in PR).
3. Contrast: all severity token combinations (text-on-soft-background pairs) measured ≥ 4.5:1; any failure fixed in tokens (both themes).
4. Reduce-motion respected globally (breathing pacer already per ST-401; add wizard step transitions).
5. All touch targets re-audited ≥ 44pt (automated check where feasible via testing-library queries on style).

### ST-504 · Settings, data export & delete — *v2 Screen 15*
**Deps:** ST-005, ST-311.

**Acceptance criteria**
1. Settings screen per v2 Screen 15: account-upgrade card ("Keep your data safe" — wires real email-link auth: send link, complete link, `linkWithCredential` preserving uid; hide the card once linked), toggles (daily check-in reminder with time picker → ST-202 API; teen questions `teenQuestionsEnabled`; cycle tracking), profile & triggers editor (reuses onboarding components), Export, Delete.
2. Export: gathers all user collections client-side into one JSON file (schema-versioned), shares via the system sheet; works for large histories (streamed/chunked reads, tested with 500+ docs).
3. Delete: two-step confirm (type "DELETE" or long-hold), calls auth `deleteUser` → `cleanupOnDelete` wipes server data; local state clears to the Welcome screen. Re-auth-required errors handled with a clear message.
4. Email-link flow tested end-to-end against the auth emulator: anonymous → linked account keeps the same uid and all data.
5. Footnote: "Your data belongs to you. Export or delete it anytime."

---

## Deferred (Phase 2+ — do not build yet)

Parent/child family linking & FCM push · appointments manager · labs tracking · full doctor-report PDF · menstrual cycle logging screens (flag exists) · standalone mood/wellness tracker beyond the check-in mood row · infusion-specific reminder chains beyond fridge-out.
