# StudyMo Mobile — Codebase Reference

## Overview

React Native (Expo 52) mobile app for StudyMo. Mirrors the feature set of `studymo-web`. All API endpoints come from `studymo-api`.

**Companion repos:**
- `studymo-web` — Next.js 14 web app, source of truth for API call patterns and business logic
- `studymo-api` — Fastify + Prisma + PostgreSQL backend

---

## Tech Stack

| Concern | Library |
|---|---|
| Framework | React Native 0.76 + Expo 52 |
| Language | TypeScript (strict) |
| Navigation | React Navigation 6 — native stack + bottom tabs |
| Auth | `@react-native-firebase/auth` |
| Sign-in | `@react-native-google-signin/google-signin` + `expo-apple-authentication` |
| Subscriptions | `react-native-purchases` (RevenueCat) |
| Storage | `@react-native-async-storage/async-storage` |
| Rich text editor | `@10play/tentap-editor` (TipTap WebView bridge) |
| HTML rendering | `react-native-render-html` |
| Markdown → HTML | `marked` |
| Audio | `expo-av` |
| Camera | `expo-camera` |
| Notifications | `expo-notifications` |
| File picker | `expo-document-picker` |
| Date picker | `@react-native-community/datetimepicker` |

---

## Directory Structure

```
src/
  components/         Shared UI components
    AppButton.tsx     Primary / secondary / outline button
    AppText.tsx       h1 / h2 / h3 / body / caption / label text variants
    PaywallSheet.tsx  RevenueCat paywall bottom sheet

  hooks/
    useAuth.ts        Firebase auth state — { user, loading }
    useSubscription.ts RevenueCat subscription state

  navigation/
    RootNavigator.tsx  Top-level routing (onboarding → auth → tabs)
    AuthStack.tsx      WelcomeScreen → SignIn / SignUp (fallback)
    AppTabs.tsx        Bottom tab bar (Home, Notes, Study, Tutor, Profile)
    NotesStack.tsx     NotesList → DocumentDetail
    TutorStack.tsx     TutorSessions → TutorChat
    StudyStack.tsx     StudyHub → PracticeExams/StudyPlans/Tasks/Timer

  screens/
    onboarding/        8-step onboarding flow (auth is last step)
    auth/              WelcomeScreen, SignInScreen, SignUpScreen
    home/              HomeScreen — streak + stats + quick actions
    notes/             NotesScreen, DocumentDetailScreen, tab components
    study/             StudyHubScreen + all study feature screens
    tutor/             TutorScreen (sessions list) + TutorChatScreen
    profile/           ProfileScreen
    paywall/           PaywallScreen

  services/
    api.ts             Base fetch client — attaches Firebase Bearer token
    firebase.ts        Firebase app init + getIdToken()
    documents.ts       documentsService, notesService, flashcardsService, quizzesService, tagsService, podcastsService
    tutor.ts           tutorService (REST) + streamTutorChat (SSE)
    practiceExams.ts   practiceExamsService
    studyPlans.ts      studyPlansService
    tasks.ts           tasksService + studySessionsService
    analytics.ts       analyticsService + billingService + profileService
    notifications.ts   Push notification setup
    revenuecat.ts      RevenueCat init + purchase helpers

  theme/
    index.ts           All design tokens — colors, spacing, fontSize, borderRadius

  types/
    index.ts           All shared TypeScript interfaces
```

---

## Navigation Flow

```
RootNavigator
├── OnboardingScreen     shown on fresh install — auth is the LAST step inside
├── AuthStack            fallback only (onboarding done, user signed out)
│   ├── WelcomeScreen
│   ├── SignInScreen
│   └── SignUpScreen
└── AppTabs
    ├── Home             HomeScreen
    ├── Notes            NotesStack
    │   ├── NotesList
    │   └── DocumentDetail  (tabs: Note | Flashcards | Quiz | Podcast)
    ├── Study            StudyStack
    │   ├── StudyHub
    │   ├── PracticeExams / PracticeExamTake / PracticeExamResults
    │   ├── StudyPlans / StudyPlanDetail
    │   ├── Tasks
    │   └── Timer
    ├── Tutor            TutorStack
    │   ├── TutorSessions
    │   └── TutorChat
    └── Profile          ProfileScreen
```

---

## Auth Flow

1. `useAuth` (Firebase) exposes `{ user, loading }`.
2. `RootNavigator` reads `onboarding_complete` from AsyncStorage and `user` from `useAuth`.
3. First launch → `OnboardingScreen`. Last onboarding step is Google/Apple sign-in.
4. After sign-in: `POST /profile/sync` → mark `@onboarding_complete` → navigate to `AppTabs`.
5. Every API call in `src/services/api.ts` calls `getIdToken()` and attaches `Authorization: Bearer <token>`.

### Google Sign-In
```ts
GoogleSignin.configure({ webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID });
const { data } = await GoogleSignin.signIn();
const credential = auth.GoogleAuthProvider.credential(data.idToken);
await auth().signInWithCredential(credential);
```

### Apple Sign-In (iOS only)
Uses `expo-apple-authentication` + SHA256 nonce via `expo-crypto`. Only rendered on `Platform.OS === 'ios'`.

---

## API Service (`src/services/api.ts`)

```ts
api.get<T>(path)
api.post<T>(path, body)
api.put<T>(path, body)
api.patch<T>(path, body)
api.delete<T>(path)
api.postForm<T>(path, formData)   // multipart — omits Content-Type so fetch sets boundary
```

Base URL: `process.env.EXPO_PUBLIC_API_URL` (defaults to `http://localhost:3000`).

All methods return `{ data: T | null, error: string | null }`.

---

## Notes / Documents

### NotesScreen
- Fetches all documents, polls any `status === 'processing'` every 3s.
- Search filters by title. Tag chips filter by `tag.id`.
- FAB opens `UploadSheet`.

### UploadSheet
Handles 3 upload types:
- **PDF / Audio** — `expo-document-picker` → `documentsService.uploadFile(formData)`
- **YouTube URL** — `documentsService.uploadVideo({ videoUrl })`
- **Blank note** — `notesService.createBlank({ title })`

### DocumentDetailScreen
Tabs: `Note | Flashcards | Quiz | Podcast`. Polls document status every 3s while `processing`. Shows processing banner (brand) or failed banner (red).

### NoteTab
- Uses `@10play/tentap-editor` (TipTap WebView bridge) for rich text editing.
- Dark theme override matches app colors. Custom CSS applied via `editor.injectCSS()` once `isReady`.
- `onChange` callback → 2s debounce → `editor.getHTML()` → `notesService.update(id, html)`.
- Shows "Saving…" / "Failed to save" indicator.

### FlashcardsTab
- 3D card flip: `rotateY` interpolation with `backfaceVisibility: 'hidden'`.
- Slide between cards: translateX animation with directional slide-out/slide-in.
- Generate button calls `flashcardsService.generate(documentId)` (blocking).

### QuizTab
- Empty state: question type chips (MC / Short Answer / T/F) → Generate.
- One question at a time with progress bar.
- MC and T/F: reveal correct/wrong on tap, lock interaction.
- Short answer: TextInput → Submit → reveal expected answer.
- Results: score %, motivational message, Retake.
- Submit attempt fire-and-forget: `quizzesService.submitAttempt(id, pct, answers)`.

### PodcastTab
- Empty state or list with + Generate button.
- 2-step modal: length (5/10/15 min) → voice (6 options).
- Status cards: generating (amber), failed (red), complete (player).
- Polls every 3s while any podcast is `generating`.
- `PodcastPlayer`: `expo-av`, play/pause, tap-to-seek, ±15s skip, 5 speed options (0.75–2×).

---

## AI Tutor

### TutorScreen
- Lists sessions with last message preview and creation date.
- Long-press to delete with confirmation.

### TutorChatScreen
- Session created lazily on first message send.
- SSE streaming via `streamTutorChat()`:
  ```ts
  const reader = response.body.getReader();
  // TextDecoder + line buffer, parse `data: { delta, done }` events
  ```
- Assistant markdown rendered as HTML via `marked` + `react-native-render-html`.
- Typing indicator (3 pulsing dots) shown before first delta arrives.
- Note context picker: select up to 15 notes, updates session via `PATCH /tutor/{id}/notes`.

---

## Study Features

### StudyHubScreen
Entry point for all study tools — 4 cards linking to Practice Exams, Study Plans, Tasks, Timer.

### PracticeExamsScreen
- Lists exams, create modal: title + question types + duration + document picker.
- Calls `practiceExamsService.create({ title, documentIds, questionTypes, durationMinutes })`.

### PracticeExamTakeScreen
- Restores saved progress via `practiceExamsService.getProgress(id)` on load.
- Countdown timer (estimatedMinutes from exam content). Auto-submits at 0.
- One question at a time (MC / T/F / short answer). Auto-saves every 30s.
- On submit: grades short answers in parallel via `practiceExamsService.gradeAnswer()`, then navigates to Results.

### PracticeExamResultsScreen
- Score card + per-question breakdown with correct/partial/wrong badges.
- Shows AI feedback for short answers.

### StudyPlansScreen
- Lists plans, create modal: title + test date (DateTimePicker) + document picker.
- Calls `studyPlansService.create({ title, testDate, documentIds })`.

### StudyPlanDetailScreen
- Day-by-day list with progress bar.
- Topic pills parsed from JSON `day.topics`.
- Mark days complete/incomplete via `studyPlansService.completeDay/incompleteDay`.

### TasksScreen
- Task list with complete toggle and long-press to delete.
- Create modal: title + optional due date (DateTimePicker).
- Filter: show all / hide completed.

### TimerScreen
- Pomodoro: 25 min work / 5 min break (hardcoded).
- Study session created via API on first Start press.
- Tracks rounds completed and total elapsed minutes.
- Session ended and saved via `studySessionsService.end()`.

---

## Profile

### ProfileScreen
- Account card: avatar initial, display name, email.
- Academic info: grade level, GPA, goal GPA, main goal (from `GET /profile`).
- Subscription card: plan, renewal date, trial info (from `GET /billing/status`).
- Sign out with confirmation → `auth().signOut()`.

---

## HomeScreen
- Pings `POST /activity/ping` on mount to maintain streak.
- Fetches `GET /analytics/overview` for streak, document count, avg quiz score, total study time.
- Quick action cards navigate to Notes, Study, and Tutor tabs.

---

## Theme (`src/theme/index.ts`)

```ts
colors.backgroundPrimary    '#0E0E17'
colors.backgroundSecondary  '#181922'
colors.backgroundInput      '#1E2028'
colors.brand                '#FF6500'
colors.brandSubtle          'rgba(255,101,0,0.12)'
colors.brandBorder          'rgba(255,101,0,0.35)'
colors.textPrimary          '#F0F0F8'
colors.textSecondary        '#92949E'
colors.textTertiary         '#52526A'
colors.border               '#1E2028'
colors.borderMd             '#2A2D3A'
colors.success              '#22C55E'
colors.error                '#EF4444'
colors.warning              '#F59E0B'

spacing: { xs:4, sm:8, md:16, lg:24, xl:32, xxl:48 }
fontSize: { xs:12, sm:14, md:16, lg:20, xl:24, xxl:32 }
borderRadius: { sm:8, md:12, lg:16, xl:24, full:9999 }
```

**Always import from theme. Never hardcode colors or spacing.**

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Yes (prod) | Backend base URL. Defaults to `http://localhost:3000` |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Yes | Google OAuth web client ID from Firebase console |

---

## Known Gaps vs Web

These features exist on the web but are simplified or missing on mobile:

- **Practice Exams** — web shows all questions at once scrollably (grouped by section). Mobile is one-at-a-time. Web auto-saves on every 2s debounce; mobile every 30s interval. Web fetches previous attempt history on load.
- **Study Plans** — web has interactive calendar view + selected-day detail panel. Mobile is flat scrollable list only.
- **Tasks** — web groups tasks by tag with color headers and supports tag filtering. Mobile has no tag support. Web has edit task; mobile only has create + delete.
- **Timer** — web is a global floating panel (persists across navigation) with timeblock mode and task attachment. Mobile is a screen-local Pomodoro only.
- **Profile** — no edit profile form. No Stripe billing portal link.
- **Note sharing** — share token generation not yet implemented.
