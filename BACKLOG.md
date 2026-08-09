# Remission — Backlog for Agent Implementation

Companion docs: [ARCHITECTURE.md](ARCHITECTURE.md) (read first — module layout, data model, decisions) · [design/mockups.html](design/mockups.html) (Screen NN references) · [PLAN.md](PLAN.md).

## How to use this backlog

- **One story = one agent session = one PR.** Stories are scoped to be completable without context from other in-flight stories.
- **Dependencies are hard ordering** — do not start a story until its deps are merged. Stories with no shared deps can run in parallel across agents.
- Every story's **Definition of Done** includes: TypeScript compiles clean, new logic in `src/lib`/`insights` has unit tests, UI matches the referenced mockup screen (palette from `theme/tokens.ts`, both light and dark), no direct Firestore imports outside `data/repos`, and no scope creep into other stories' feature folders.
- The mockups are the visual contract. Where a mockup and this doc disagree, this doc wins for data, the mockup wins for layout.

## Milestone overview & dependency graph

Build order: **M0 → M1 → (M2 ∥ M4) → M3 → M5.** M1 is the smallest shippable core (log a day, see it on the calendar). M4 has almost no dependencies and is good parallel work for a second agent during M2.

```mermaid
graph TD
  subgraph M0 Foundation
    ST001[ST-001 Firebase setup]
    ST002[ST-002 Theme tokens]
    ST003[ST-003 Nav shell]
    ST004[ST-004 Anonymous auth]
    ST005[ST-005 Data layer + rules]
    ST006[ST-006 Shared components]
  end
  subgraph M1 Core loop
    ST101[ST-101/102/103 Onboarding]
    ST111[ST-111 Check-in wizard]
    ST112[ST-112 Pain + body map]
    ST113[ST-113 Draw mode]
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
  end
  subgraph M5 Hardening
    ST501[ST-501 Offline]
    ST502[ST-502 Rules tests]
    ST503[ST-503 Accessibility]
    ST504[ST-504 Export/delete]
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
  ST005 --> ST501
  ST005 --> ST502
```

---

## M0 — Foundation (everything else depends on this)

### ST-001 · Firebase project & client init
**Deps:** none. **Files:** `src/data/firebase.ts`, `app.config.ts`, `firebase.json`.
Create `remission-dev` Firebase project config; init modular JS SDK (app, auth, firestore, storage); auto-connect to emulators when `__DEV__`; document emulator startup in README.
**Done when:** app boots in Expo Go with Firebase initialized against emulators; no secrets in bundle.

### ST-002 · Theme tokens & dark mode
**Deps:** none. **Files:** `src/theme/`.
Port the palette and type scale from mockups v9 (`design/mockups.html` `<style>` block: `--a-*` light tokens and `.ph.dark .scr` dark tokens) into `tokens.ts`; `useTheme()` hook keyed off system color scheme; semantic severity colors exported as `severity.good|maybe|flare`.
**Done when:** a demo screen renders tokens in both themes; no hex literals outside `theme/`.

### ST-003 · Navigation shell
**Deps:** ST-002. **Files:** `src/app/`.
Four bottom tabs — Home · Track · Calendar · More (Screen 03 tab bar; **not five**, Insights was removed in v8) — each with a placeholder screen; full-screen modal route `CheckInModal` wired but empty; onboarding stack conditionally shown when no profile flag (stub for now).
**Done when:** tabs + modal navigate on device in Expo Go, both themes.

### ST-004 · Anonymous auth
**Deps:** ST-001. **Files:** `src/app/providers/AuthProvider.tsx`.
Sign in anonymously on first launch; persist with AsyncStorage; expose `useAuth()`. Account-upgrade (email link) is **out of scope** — stub the settings entry point only.
**Done when:** relaunching the app keeps the same UID.

### ST-005 · Data layer & security rules v1
**Deps:** ST-004. **Files:** `src/data/models/`, `src/data/repos/`, `firestore.rules`.
Zod schemas + TS types for `profile`, `checkIns`, `mealLogs`, `medications` (+subcollections), `aiSummaries` exactly as ARCHITECTURE §4; repo per collection (get/list-by-date-range/create/update); owner-only rules deployed to emulator.
**Done when:** repo round-trip tests pass against the emulator; rules reject cross-uid access.

### ST-006 · Shared component kit
**Deps:** ST-003. **Files:** `src/components/`.
Build the primitives every screen reuses, matching mockup CSS: `Chip`/`ChipRow` (multi/single select), `Card`, `Pill`, `Seg` (segmented control), `Slider010`, `SwitchRow`, `Stepper`, `TextField`, `ScreenHeader` (title on its own full-width line under a back/step row — the v9 no-wrap fix), `FootNote`.
**Done when:** a storybook-style gallery screen shows all primitives in both themes.

---

## M1 — Core loop (smallest shippable app: log a day → see it on the calendar)

### ST-101 · Onboarding: About you — *Screen 01*
**Deps:** ST-005, ST-006.
Age stepper, gender chips; selecting female reveals the cycle-tracking opt-in card; age 11–18 reveals the Teen Wellness opt-in card (copy per Screen 01). Writes nothing yet — wizard state only.

### ST-102 · Onboarding: Diagnosis, treatment & food triggers — *Screen 02*
**Deps:** ST-101.
Diagnosis/treatment chips; food-trigger multi-select with "＋ Add your own" free-text; stores triggers lowercase.

### ST-103 · Onboarding persistence & routing
**Deps:** ST-102.
Save profile via repo (`isTeen`, `cycleTrackingEnabled` derived here); set `onboardingComplete`; RootNavigator routes past onboarding when profile exists.
**Done when:** fresh install → onboarding → main tabs; relaunch skips onboarding.

### ST-111 · Check-in wizard scaffold — *Screens 05–09 frame*
**Deps:** ST-101 (needs profile flags), ST-006.
Five-step wizard in `CheckInModal`: step header ("Daily check-in · N of 5", back), draft state in AsyncStorage (survives app kill — ARCHITECTURE §7 mitigation), step components stubbed. Step 4 renders only when `profile.isTeen && optedIn` — with it hidden the flow shows "N of 4"; keep numbering dynamic.

### ST-112 · Step 1: Pain, fatigue & body map (tap) — *Screen 05*
**Deps:** ST-111.
0–10 sliders for pain/fatigue; the SVG figure from Screen 05 (port paths from mockups — colon outline + coiled small intestine version, v10) with tappable zones (stomach, small intestine, colon, lower-left/right) storing `bodyMap.zones`; combined "What's it like?" chip row (pain descriptors + bloating/gas/joint pain/headache in one row, per v9).

### ST-113 · Step 1: Draw/shade mode
**Deps:** ST-112.
"✎ Draw mode" toggle: finger-drawn freeform region over the figure (PanResponder → smoothed path, sage fill at ~25% opacity per mockup), serialized into `bodyMap.drawnRegion`; Clear affordance. Keep tap zones working alongside.

### ST-114 · Step 2: Bathroom & stool — *Screen 06*
**Deps:** ST-111.
Bristol 7-type selector (port the organic SVG icons; selection ring color = that type's severity: 4 sage, 1–2/5–6 gold-brown, 7 brick red), frequency + urgency word-scales, blood/mucus switch (danger color), "What's happening?" chips incl. tenesmus option.

### ST-115 · Step 3: Other symptoms — *Screen 07*
**Deps:** ST-111.
Fever/nausea/meds-taken switch rows; appetite seg; the full v7 chip list (joint pain/swelling, skin rashes, eye irritation, extreme tiredness, weight loss, not wanting to eat, low fever, bad breath…) + **Other → free-text field**.

### ST-116 · Step 5: Wrap-up, save & dayStatus — *Screen 09*
**Deps:** ST-111 (steps 2–3 not required to merge first — wizard saves whatever steps produced).
Water stepper, optional weight/food/notes card, disclaimer footnote; on save: build `checkIns` doc, compute `dayStatus` in `src/lib/dayStatus.ts` (**unit-tested**: rules in ARCHITECTURE §6), write via repo, clear draft.

### ST-117 · Flare entry point
**Deps:** ST-116.
Home's brick-red "I'm Having a Flare" button opens the same wizard with `isFlare=true` (skips nothing; flag affects `dayStatus` and copy accents only). Track tab gets the neutral "Daily check-in" entry.

### ST-121 · Home dashboard — *Screen 03*
**Deps:** ST-116.
Greeting + date + streak (`src/lib/streak.ts`, unit-tested); status banner from today's `dayStatus`; stat tiles (pain/bathroom/mood-placeholder) from today's check-in; sleep/water/energy line; meds + appointment card stubbed with placeholders until M2; three quick-link cards (AI summary, Breathing, Recipes) navigating to stubs; flare button (ST-117).

### ST-131 · Calendar month view — *Screen 17 top half*
**Deps:** ST-116.
Month grid, dots colored by each day's `dayStatus`, today ring, day-tap → detail card (status pill + that day's summary line); legend chips. Insights section below is ST-302 — leave a placeholder.

**🏁 M1 exit criteria:** fresh install → onboard → complete a check-in (incl. flare path) → Home reflects today → Calendar shows colored history. Demoable end-to-end.

---

## M2 — Medications & food (second daily-use pillar)

### ST-201 · Medication CRUD — *Screen 12*
**Deps:** ST-005, ST-006 (parallel with M1 UI stories).
List + add/edit (name, type, dose, schedule times, injectable `nextSite`); adherence % header stubbed at "—" until ST-203.

### ST-202 · Local reminders
**Deps:** ST-201. **Files:** `src/lib/notifications.ts`.
Schedule/cancel local notifications from `schedule.times`; editable per-dose reminder time chip ("Reminder Fri 6:00 pm ✎"); injectable prep chips (fridge out 30 min, ice pack, sharps) as additional offset notifications derived from `type`.

### ST-203 · Mark as taken & adherence
**Deps:** ST-201.
"Mark as taken" writes `doses/{id}.takenAt`, clears that reminder; adherence % over trailing 30 days; "2 of 2 taken ✓" row states per Screen 12.

### ST-204 · Post-dose log — injectable — *Screen 13*
**Deps:** ST-201.
Full form: site grid (7 options), pain-at-site slider, reactions chips + Other free-text, duration, photo upload to Storage (`users/{uid}/postDose/`); prompted after Mark-as-taken for injectables; skippable.

### ST-205 · Post-dose log — oral — *Screen 14*
**Deps:** ST-201.
Lighter form: 6 boxes + full-width Other box + free-text, onset seg, overall seg, Skip/Save.

### ST-211 · Meal log — *Screen 11*
**Deps:** ST-005, ST-006.
Meal-type chips, free-text field, portion seg, time picker, water toggle, notes; Cancel/Save; today's entries listed beneath, grouped by date.

### ST-212 · Trigger alerts
**Deps:** ST-211, ST-103 (profile triggers). **Files:** `src/lib/matchTriggers.ts` (unit-tested).
As free-text changes, match against `profile.foodTriggers`; amber (gold-brown) heads-up card with the non-causal copy from Screen 11; matches stored on the doc.

### ST-221 · Bathroom trends — *Screen 10*
**Deps:** ST-114 data existing (reads `checkIns.stool` + frequency).
Weekly bar chart (above-usual days in gold-brown), "Log visit now" → opens check-in step 2 directly, today's entries list.

### ST-231 · Teen Wellness step — *Screen 08*
**Deps:** ST-111, ST-103.
Step 4 of check-in, only for teen accounts: attended-school switch, missed-classes 0–6 seg, homework impact, school-stress slider, family/friends segs, extracurriculars text, sleep slider. "Teen Wellness" badge (never echo the age).

---

## M3 — Insights & AI (needs weeks of data shape settled; build after M1/M2)

### ST-301 · Pattern engine
**Deps:** ST-116 (checkIn shape final). **Files:** `src/features/insights/engine.ts` — pure TS, heavily unit-tested with fixture data.
Counted 1-day-lag correlations per ARCHITECTURE §6: sleep→pain, sleep→stool(6–7), stress→bathroom frequency. Returns typed `Insight[]` with numerator/denominator; template library renders the fixed strings ("…higher in **7 of 9** entries"). Minimum-data thresholds (no insight under n=5) so early users see an empty state, not noise.

### ST-302 · Calendar insights section — *Screen 17 bottom half*
**Deps:** ST-301, ST-131.
"Your patterns" cards under the month view: sleep→symptoms sparkline card, sleep→stool chip card, suggested-doctor-question card (from a fixed question bank keyed to insight type), persistent disclaimer footnote.

### ST-311 · Cloud Functions workspace
**Deps:** ST-001.
`functions/` TS workspace, emulator wiring, deploy scripts, Secret Manager plumbing for `CLAUDE_API_KEY`, `cleanupOnDelete` stub.

### ST-312 · `generateAiSummary` function
**Deps:** ST-311, ST-301 (engine runs server-side too — share via a small package or duplicate with shared fixtures).
Callable: auth-derived uid only; inputs rangeStart/rangeEnd/sections[]; reads logs, builds structured facts (counts, adherence %, flare episodes), sends **only structured facts** to Claude (model: latest Sonnet; system prompt forbids diagnosis/treatment-change/causal phrasing); writes `aiSummaries` doc with `disclaimerShown: true`; returns preview text. Unit-test the prompt-input builder; integration-test with a mocked Claude client.

### ST-313 · AI summary UI — *Screen 04*
**Deps:** ST-312, ST-121 (quick-link).
Range chips, include-section multi-select (patient controls exactly what's shared — default: bathroom/blood/pain/adherence ON, food/sleep/mood OFF), preview card, disclaimer, Share (share sheet) + "Export as PDF instead" via `expo-print`.

---

## M4 — Wellness content (near-zero deps; ideal parallel track for a second agent during M2)

### ST-401 · Breathing exercises — *Screen 15*
**Deps:** ST-003, ST-006 only. No backend.
Three techniques (Square 4-4-4-4, Bee, 4-7-8) as data; animated pacing circle (Reanimated scale loop matching phase timings, respects reduce-motion); phase label + round counter; footer copy exactly: "A moment to pause, reset, and breathe."

### ST-402 · Recipes — *Screen 16*
**Deps:** ST-003, ST-006 only. No backend.
`recipes.json` with the ten v8 recipes (2 meat, 2 vegan, 2 vegetarian, 2 drinks, 1 snack, 1 dessert), category filter chips, list cards, detail view (ingredients/steps — write the full content, mockup shows summaries), care-team footnote.

---

## M5 — Hardening (schedule before any public/TestFlight release)

### ST-501 · Offline durability
**Deps:** stable M1/M2. Execute the ARCHITECTURE §7 decision: dev-client + `@react-native-firebase/firestore`, or JS-SDK outbox in the repo layer. Acceptance: airplane-mode check-in survives force-kill and syncs on reconnect.

### ST-502 · Rules audit & emulator tests
**Deps:** ST-005. Rules unit tests (cross-uid denial, schema guards, Storage paths) wired into CI.

### ST-503 · Accessibility pass
**Deps:** M1 complete. VoiceOver/TalkBack labels on all controls (body map zones especially), dynamic type up to XL without clipping, contrast check of severity colors in both themes, reduce-motion respected.

### ST-504 · Data export & delete
**Deps:** ST-005, ST-311. Settings: export my data (JSON share) client-side; delete account → auth delete → `cleanupOnDelete` wipes Firestore + Storage.

---

## Deferred (Phase 2+ — do not build yet)

Parent/child family linking & FCM push · account upgrade UI (email link) · menstrual cycle logging screens (flag exists from onboarding) · appointments manager · labs tracking · full doctor-report PDF · Mood/wellness standalone tracker · infusion-specific reminder chains beyond the basic type-aware chips.
