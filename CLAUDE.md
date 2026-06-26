# Studymo Mobile — Claude Context

## Companion Repos

This mobile app is part of a three-repo monorepo-style setup. All three live at `/Users/larrysimiyu/Desktop/coding/`.

| Repo | Path | Purpose |
|---|---|---|
| `studymo-web` | `/Users/larrysimiyu/Desktop/coding/studymo-web` | Next.js 14 web app (App Router) — source of truth for UI logic, API calls, and feature implementation |
| `studymo-api` | `/Users/larrysimiyu/Desktop/coding/studymo-api` | Fastify + Prisma + PostgreSQL backend — all endpoints already built |
| `studymo-mobile` | `/Users/larrysimiyu/Desktop/coding/studymo-mobile` | This repo — React Native (Expo) mobile app |

**When implementing any feature, always read the web repo first.** Most logic is already written there and just needs to be ported to React Native patterns.

---

## Code Style

- **Keep files small and easy to read.** If a file is getting long, extract pure functions and sub-components into their own files.
- **Pure functions belong in `src/utils/`.** Any function that doesn't depend on React or RN APIs (parsers, formatters, calculators) goes there — not inline in a component file. This makes them independently testable.
- **Sub-components** that are only used by one screen can live in a sibling file (e.g. `MultipleChoiceOptions.tsx` next to `QuizTab.tsx`) rather than bloating the parent.
- No function should be duplicated across files. If two screens need the same logic, it goes in `src/utils/`.

---

## Core Principle: Port, Don't Rewrite

The web app (`studymo-web`) is feature-complete. The mobile app's job is to translate that logic into React Native — not reinvent it.

- **API calls** — same endpoints, same request/response shapes. Check `studymo-web/src/lib/api/` or similar for how the web calls each endpoint, then replicate in `src/services/`.
- **Business logic** — quiz scoring, study plan generation, weak topic tracking, streak logic — all lives in the web already. Read the web component/hook before writing anything.
- **Data models** — all types mirror `studymo-api/prisma/schema.prisma`. Define shared TS types in `src/types/` once and reuse everywhere.

---

## Architecture

### Tech Stack
- **Framework**: React Native 0.76 + Expo 52
- **Language**: TypeScript (strict)
- **Navigation**: React Navigation 6 (native stack + bottom tabs)
- **Auth**: `@react-native-firebase/auth` — Firebase ID tokens sent as `Authorization: Bearer <token>` on every API request
- **Subscriptions**: RevenueCat (`react-native-purchases`) — mirrors Stripe plans on web
- **Storage**: AsyncStorage for onboarding state
- **Audio**: `expo-av` for podcast playback
- **Notifications**: `expo-notifications` for study timer / reminders

### Theme
All design tokens live in `src/theme/index.ts`. **Always import from theme — never hardcode colors or spacing.**

Brand color: `#FF6500` (orange) — matches web exactly.

Key tokens:
- `colors.backgroundPrimary` — `#0E0E17`
- `colors.backgroundSecondary` — `#181922`
- `colors.backgroundInput` — `#1E2028`
- `colors.brand` — `#FF6500`
- `colors.textPrimary` — `#F0F0F8`
- `colors.textSecondary` — `#92949E`
- `colors.textTertiary` — `#52526A`
- `colors.border` — `#1E2028`
- `colors.borderMd` — `#2A2D3A`

### Reusable Components
Build components in `src/components/` and reuse aggressively. Do not duplicate styling inline. Key components already built:
- `AppButton` — primary / secondary / outline variants
- `AppText` — h1 / h2 / h3 / body / caption / label variants

As features are built, extract shared UI into components: `Card`, `Input`, `Badge`, `EmptyState`, `ScreenHeader`, `LoadingSpinner`, etc.

### Navigation Structure
```
RootNavigator
├── OnboardingScreen  (shown first on fresh install — auth is the last step inside)
├── AuthStack         (fallback only if onboarding done but user signed out)
│   ├── WelcomeScreen
│   ├── SignInScreen
│   └── SignUpScreen
└── AppTabs
    ├── Home
    ├── Notes
    ├── Study
    ├── Tutor
    └── Profile
```

### API Layer
- Base client: `src/services/api.ts` — attaches Firebase Bearer token automatically
- Add resource-specific service files as features are built: `src/services/documents.ts`, `src/services/notes.ts`, etc.
- Mirror the web's API call patterns exactly

### SSE / Streaming
The AI tutor and assistant use Server-Sent Events for streaming responses. React Native's `fetch` supports streaming — see the web's tutor implementation for the SSE parsing pattern and replicate it.

---

## App Config Notes
- `app.json` still has boilerplate values — update `name`, `slug`, `bundleIdentifier`, notification color (`#FF6500`) before first TestFlight build
- Firebase config files (`GoogleService-Info.plist`, `google-services.json`) must be present at root before native build

---

## Task List

### Phase 0 — Foundation (done)
- [x] Theme aligned with web (brand color, backgrounds, text, borders)
- [x] AppButton with brand color primary variant
- [x] AppTabs with all 5 tabs (Home, Notes, Study, Tutor, Profile)
- [x] RootNavigator flow: onboarding-first, auth as last onboarding step
- [x] Firebase auth service + `useAuth` hook
- [x] RevenueCat service + `useSubscription` hook
- [x] API service with Firebase Bearer token auth
- [x] Notifications service

### Phase 1 — Onboarding Flow
- [x] Fix `app.json`: name → "StudyMo", slug → "studymo", bundle ID → `com.studymo.app`, notification color → `#FF6500`
- [x] Step 1: Grade level (single select)
- [x] Step 2: Current GPA — +/− buttons (conditional: HS/undergrad only)
- [x] Step 3: Goal GPA — +/− buttons with delta (conditional: HS/undergrad only)
- [x] Step 4: Subjects — multi-select chips + custom input
- [x] Step 5: Learning style (single select)
- [x] Step 6: Struggles — multi-select grouped by category
- [x] Step 7: Main goal (single select)
- [x] Step 8: Auth — Google sign-in + Apple sign-in (iOS only, last step)
- [x] After auth: POST `/profile/sync` with collected onboarding data, clear AsyncStorage staging data
- [x] Mark `@onboarding_complete` in AsyncStorage, navigate to AppTabs
- [ ] Set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` in `.env` before native build

### Phase 2 — Notes / Documents (core loop)
> Reference: `studymo-web/src/app/(app)/documents/` and related components

- [x] `src/types/index.ts` — Document, Note, Tag, Folder, Flashcard, Quiz, Podcast types
- [x] `src/services/documents.ts` — all document, note, flashcard, quiz, tag, podcast API calls
- [x] `src/services/api.ts` — added `postForm` for multipart file uploads
- [x] `src/navigation/NotesStack.tsx` — NotesList → DocumentDetail stack
- [x] NotesScreen: document list, search, tag filter chips, processing state polling, upload FAB
- [x] UploadSheet: PDF/audio (`expo-document-picker`), YouTube URL, blank note
- [x] DocumentDetailScreen: header, processing/failed banners, tab bar (Note | Flashcards | Quiz | Podcast)
- [x] NoteTab: renders AI-generated HTML note with `react-native-render-html`
- [x] Note editing — `@10play/tentap-editor` (TipTap WebView bridge), 2s debounced auto-save, dark theme matched to app
- [ ] Note sharing: generate public share token, share sheet

### Phase 3 — Flashcards
> Reference: `studymo-web/src/app/(app)/documents/[id]/flashcards/`

- [x] FlashcardsTab component inside DocumentDetailScreen
- [x] Fetch flashcards for document on mount
- [x] Empty state with Generate button (blocking call)
- [x] 3D card flip animation (rotateY with perspective, front/back faces)
- [x] Slide animation between cards (left/right directional)
- [x] Progress bar (X of N) + prev/next nav buttons
- [x] Center button: Reveal Answer → Next Card → Start Over (last card)

### Phase 4 — Quizzes
> Reference: `studymo-web/src/app/(app)/documents/[id]/quiz/`

- [x] QuizTab component inside DocumentDetailScreen
- [x] Empty state: question type selector (MC / Short Answer / T/F, defaults MC+SA) + Generate button
- [x] Start screen: title, question count, Start Quiz button
- [x] One question at a time with progress bar (X / N)
- [x] Multiple choice: option list, highlight correct/wrong on select, lock interaction
- [x] True/False: two side-by-side buttons with same reveal behavior
- [x] Short answer: TextInput → Submit → reveals expected answer
- [x] Explanation shown in reveal box after answering
- [x] Skip button (no answer) / Next button (answered) / See Results (last question)
- [x] Results screen: score fraction, percentage, motivational message, Retake Quiz
- [x] Submit attempt to API on quiz completion (non-blocking)

### Phase 5 — Practice Exams
> Reference: `studymo-web/src/app/(app)/practice-exams/`

- [x] `src/services/practiceExams.ts`
- [x] Create exam: select documents, question types, duration (10/25/45/60 min)
- [x] Timed exam screen with countdown, auto-save progress every 30s
- [x] Submit + results screen with per-question AI feedback (grade short answers via API)
- [x] Exam list with long-press to delete

### Phase 6 — AI Tutor
> Reference: `studymo-web/src/app/(app)/tutor/` — SSE streaming pattern lives here

- [x] `src/services/tutor.ts` — REST API + ReadableStream SSE (same pattern as web)
- [x] `src/navigation/TutorStack.tsx` — sessions list → chat stack
- [x] TutorScreen: sessions list, last message preview, long-press to delete, empty state
- [x] TutorChatScreen: streaming chat UI, creates session lazily on first send
- [x] User bubbles (right, brand orange) + assistant bubbles (left, with avatar)
- [x] Real-time streaming via `response.body.getReader()` + `TextDecoder` + SSE line buffer
- [x] Markdown rendered as HTML via `marked` + `react-native-render-html`
- [x] Typing indicator (3 dots) while streaming before first delta arrives
- [x] Note context picker modal — select up to 15 notes, badge on header icon
- [x] Mode toggle shelved (matches web — always creates with mode: 'tutor')

### Phase 7 — Podcasts
> Reference: `studymo-web/src/app/(app)/documents/[id]/podcast/`

- [x] PodcastTab component inside DocumentDetailScreen
- [x] Empty state with Generate button; list view with + Generate when podcasts exist
- [x] 2-step generate modal: length (5/10/15 min) → voice (6 options with descriptions)
- [x] Status cards: generating (amber spinner), failed (red), complete (player)
- [x] Polling every 3s while any podcast is generating
- [x] PodcastPlayer (expo-av): play/pause, tap-to-seek bar, ±15s skip, 5 speed options (0.75–2x)
- [x] Audio session config (playsInSilentModeIOS)

### Phase 8 — Study Plans
> Reference: `studymo-web/src/app/(app)/study-plans/`

- [x] `src/services/studyPlans.ts`
- [x] Study plan list screen with long-press to delete
- [x] Create plan: title, test date (DateTimePicker), select documents → AI generates schedule
- [x] Plan detail: progress bar, day-by-day schedule, mark days complete/incomplete
- [x] Topic pills displayed per day

### Phase 9 — Tasks + Study Timer
> Reference: `studymo-web/src/app/(app)/tasks/` and timer component

- [x] `src/services/tasks.ts` + `studySessionsService`
- [x] Task list screen: create with title + due date, complete toggle, long-press to delete
- [x] Pomodoro timer screen (25 min work / 5 min break)
- [x] Session starts via API on first press, ends/saves on completion
- [x] StudyStack navigation: Hub → Practice Exams, Study Plans, Tasks, Timer

### Phase 10 — Analytics + Home
> Reference: `studymo-web/src/app/(app)/analytics/`

- [x] `src/services/analytics.ts` — getOverview + ping
- [x] HomeScreen updated: real streak, document count, avg quiz score, total hours studied
- [x] Activity ping on mount to maintain streak

### Phase 11 — Profile + Subscription
- [x] ProfileScreen: account info (name, email, avatar initial)
- [x] Academic info section (grade, GPA, goal GPA, main goal)
- [x] Subscription status card (plan, renewal date, trial info)
- [x] Sign out with confirmation dialog

### Phase 12 — Icons (done)
- [x] Install `lucide-react-native` + `react-native-svg`, add svg plugin to `app.json`
- [x] AppTabs: Lucide tab icons (Home, FileText, Zap, Sparkles, User)
- [x] `NavHeader` component with ArrowLeft / X from lucide — used by all stack screens
- [x] Replace all `←`, `→`, `›`, `⌕`, `+` text/emoji buttons across every screen
- [x] StudyHubScreen + HomeScreen: icon wrappers with brand-subtle background

### Phase 13 — RevenueCat properly wired
- [ ] Call `Purchases.logIn(user.uid)` immediately after Firebase sign-in (in `useAuth` or RootNavigator)
- [ ] Call `Purchases.logOut()` on sign-out
- [ ] Fetch real offerings in `PaywallSheet` via `Purchases.getOfferings()` — do not hardcode $9/mo
- [ ] Add "Restore Purchases" button to PaywallSheet and ProfileScreen
- [ ] Wire `useSubscription` hook to gate premium features (exam generation, podcast generation, etc.)

### Phase 14 — Permissions
- [ ] Mic access: call `Audio.requestPermissionsAsync()` in `UploadSheet` before starting a recording; show friendly explanation dialog first; handle denied state gracefully (show settings link)
- [ ] Camera access (if camera capture is added): `Camera.requestCameraPermissionsAsync()` with same pattern
- [ ] Add `NSMicrophoneUsageDescription` to `app.json` > `ios.infoPlist`

### Phase 15 — Stripe ↔ RevenueCat cross-platform sync
- [ ] Confirm the API backend sets the RevenueCat `appUserId` to the Firebase UID for web Stripe subscribers (check `studymo-api`)
- [ ] After `Purchases.logIn(user.uid)`, verify entitlements sync automatically for users who subscribed on web
- [ ] Test flow: subscribe on web via Stripe → open mobile app → subscription should be active without repurchase

### Phase 16 — Polish + Production
- [ ] Sentry crash reporting (`@sentry/react-native`)
- [ ] Offline graceful degradation (no-network error states)
- [ ] Deep linking setup
- [ ] App Store / Play Store metadata, screenshots
- [ ] TestFlight beta + production release
