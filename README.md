# QuestLog — RPG Habit Tracker

A gamified habit tracker built with React Native / Expo. Complete daily habits to earn XP, level up your character, and keep a journal of every quest you complete.

**Team:** Ouazib · Chantin · Miloudi  
**Course:** React Native — Chris CHEVALIER

---

## Stack

- **React Native 0.88 / Expo SDK 58 / React 19**
- **Expo Router** — file-based navigation (Stack + Tabs + dynamic routes)
- **Firebase** — Auth (email/password) + Firestore (3 collections)
- **Wger API** — exercise data as habit source
- **expo-linear-gradient** — card & hero gradients
- **react-native-reanimated v4** — spring animations
- **@expo/vector-icons** (Ionicons)

---

## Architecture — MVC

```
src/
├── app/           # Screens only — no fetch, no Firebase
│   ├── _layout.tsx          # Root Stack + Providers
│   ├── (tabs)/
│   │   ├── _layout.tsx      # Tab navigator
│   │   ├── index.tsx        # Quest Board (Part A)
│   │   ├── journal.tsx      # Quest Journal — SectionList (Part C)
│   │   └── profile.tsx      # Profile (Part B)
│   ├── habits/[id].tsx      # Quest detail (dynamic route)
│   └── auth/
│       ├── login.tsx
│       └── register.tsx
├── models/        # Types + pure functions (no side effects)
├── services/      # All Firebase / API calls
├── hooks/         # State management per feature
├── contexts/      # Shared state (Auth, Completions)
└── components/    # Reusable UI
```

---

## Firebase Collections

| Collection    | Purpose                   | CRUD Part |
|---------------|---------------------------|-----------|
| `favorites`   | User's saved quests       | A         |
| `profiles`    | XP, level, bio per user   | B         |
| `completions` | Quest completion journal  | C         |

### `completions` schema (Part C)

| Field           | Type     | Description                                   |
|-----------------|----------|-----------------------------------------------|
| `userId`        | string   | Firebase Auth uid of the owner                |
| `username`      | string   | Display name at completion time               |
| `habitId`       | string   | Id of the completed quest (Wger exercise)     |
| `habitName`     | string   | Name of the quest                             |
| `habitCategory` | string   | `strength`, `cardio`, `flexibility`, …        |
| `xpEarned`      | number   | XP granted by this completion                 |
| `completedAt`   | string   | ISO 8601 date                                 |
| `note`          | string?  | Optional journal note written by the user     |

Recommended Firestore rule so each user only reads and writes their own completions:

```
match /completions/{id} {
  allow read, update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
  allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
}
```

---

## Setup

1. Clone the repo
2. `npm install`
3. Copy `.env.example` to `.env` and fill in your Firebase credentials
4. `npx expo start`

### Firebase setup
- Enable **Email/Password** auth in Firebase Console → Authentication → Sign-in method
- Create Firestore database in production mode

---

## Features

### Part A — Favorites (CRUD)
- Browse habits from the Wger exercise API
- Tap a habit card to open the detail screen
- Toggle the heart icon to add/remove from favorites
- Filter by category or search by name

### Part B — Profile (CRUD)
- Register / sign in with Firebase Auth
- Profile shows avatar, current level, XP progress bar
- Edit bio saved to Firestore profiles collection
- Delete account clears Firestore profile

### Part C — Quest Journal (shared Context + SectionList + CRUD C)

**Shared state — `CompletionsContext`** (`src/contexts/completions-context.tsx`)
- Holds the signed-in user's completions and is used by **three screens**: the quest detail (`habits/[id]`, creates a completion), the Journal tab (reads, edits, deletes) and the Profile tab (quest count, today's count, last quest).
- It resets when the user signs in, signs out or switches account, so a user never sees another user's data.

**Grouped screen — `SectionList`** (`src/app/(tabs)/journal.tsx`)
- Completions are grouped into *Today / Yesterday / This Week / Earlier*, each section showing its total XP.
- The grouping logic lives in the **model** (`groupCompletionsByDate` in `src/models/completion.ts`), a pure function. The screen only renders what the `useQuestLog` hook returns.
- Loading, error (with retry), empty list and guest states are handled. Pull-to-refresh is supported.

**CRUD C — `completions` collection** (`src/services/completion-service.ts`)
- **Create**: "Complete Quest" on a quest detail screen logs a completion and grants its XP.
- **Read**: the Journal lists only the current user's completions (`where('userId', '==', uid)`). Sorting is done client-side in the model, so no composite Firestore index is needed.
- **Update**: tap an entry to write or edit a journal note ("How did this quest go?").
- **Delete**: tap an entry, then trash and confirm. The completion is deleted and its XP is removed from the profile (never below 0).

**Why `useFocusEffect`** (`src/hooks/use-quest-log.ts` and `src/app/(tabs)/profile.tsx`)
- With tabs, screens are **not unmounted** when you leave them, so a `useEffect(..., [])` would run only once and the Journal would show stale data.
- `useFocusEffect` runs each time the tab **gains focus**. We use it to re-fetch completions (and the profile XP) from Firestore, so a quest completed on the detail screen, or on another device (web vs phone), appears as soon as you come back to the tab.
- The callback is wrapped in `useCallback` so it only runs on focus, not on every render. The refresh keeps the current list on screen (no full-screen loader) and shows only the pull-to-refresh indicator.
