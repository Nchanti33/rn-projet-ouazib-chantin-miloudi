# QuestLog — RPG Habit Tracker

A gamified habit tracker built with React Native / Expo. Create your own quests, complete them to earn XP and attribute points, level up your character, and keep a journal of every quest you complete.

**Team:** Ouazib · Chantin · Miloudi  
**Course:** React Native — Chris CHEVALIER

---

## Stack

- **React Native 0.88 / Expo SDK 58 / React 19**
- **Expo Router** — file-based navigation (Stack + Tabs + dynamic routes)
- **Firebase** — Auth (email/password) + Firestore (4 collections)
- **Wger API** — public exercise database, used as quest templates
- **expo-notifications** — scheduled quest reminders (phone only)
- **AsyncStorage** — onboarding answers and reminder settings, kept on the device
- **react-native-reanimated v4** — spring animations
- **react-native-svg** — stat progress chart
- **expo-linear-gradient**, **expo-haptics**, **@react-native-community/datetimepicker**
- **@expo/vector-icons** (Ionicons)

---

## Architecture — MVC

```
src/
├── app/           # Screens only — no fetch, no Firebase
│   ├── _layout.tsx          # Root Stack + Providers
│   ├── onboarding.tsx       # First-launch onboarding
│   ├── settings.tsx         # Quest reminder settings
│   ├── (tabs)/
│   │   ├── _layout.tsx      # Tab navigator
│   │   ├── index.tsx        # Quest Board (Part A)
│   │   ├── journal.tsx      # Quest Journal — SectionList (Part C)
│   │   ├── leaderboard.tsx  # Ranking of all heroes by XP
│   │   └── profile.tsx      # Profile (Part B)
│   ├── habits/
│   │   ├── [id].tsx         # Quest detail (bottom sheet)
│   │   ├── new.tsx          # Create a quest (blank or from a template)
│   │   └── edit/[id].tsx    # Edit one of your quests
│   └── auth/
│       ├── login.tsx
│       └── register.tsx
├── models/        # Types + pure functions (no side effects)
├── services/      # All Firebase / device storage / notification calls
├── hooks/         # State management per feature
├── contexts/      # Shared state (Auth, Completions, Custom habits, Favorites, Onboarding)
├── data/          # Static content (categories, quest templates, onboarding texts)
├── lib/           # Firebase init, navigation and haptics helpers
└── components/    # Reusable UI
```

---

## Public API — Wger

[Wger](https://wger.de/api/v2/) is a free exercise database, no key needed. Its exercises are offered as **quest templates** on the "New quest" screen, under *From the exercise library*.

- **Service** (`src/services/exercise-service.ts`): `fetch('https://wger.de/api/v2/exerciseinfo/?language=2&limit=40')`, checks `response.ok` (throws otherwise), types the JSON as `WgerListResponse`, caches the list for the session.
- **Model** (`src/models/exercise.ts`): typed API response and pure conversion `toExerciseTemplate`: English name, description without HTML, category (cardio or strength), difficulty from the equipment and number of muscles worked.
- **Hook** (`src/hooks/use-exercise-templates.ts`): loading, error (with retry) and empty states, shown in the picker.

Picking an exercise pre-fills the creation form: everything stays editable, and the quest is saved in `customHabits`.

---

## Firebase Collections

| Collection    | Purpose                   | CRUD Part |
|---------------|---------------------------|-----------|
| `favorites`    | User's saved quests (with a note) | A |
| `profiles`     | Username, XP, stats, bio          | B |
| `completions`  | Quest completion journal          | C |
| `customHabits` | Quests created by the user        | D |

The full rules are in [`firestore.rules`](firestore.rules). Paste them in Firebase Console → Firestore Database → Rules and publish: pushing the file does not deploy them.

### `completions` schema (Part C)

| Field           | Type     | Description                                   |
|-----------------|----------|-----------------------------------------------|
| `userId`        | string   | Firebase Auth uid of the owner                |
| `username`      | string   | Display name at completion time               |
| `habitId`       | string   | Id of the completed quest                     |
| `habitName`     | string   | Name of the quest                             |
| `habitCategory` | string   | `strength`, `cardio`, `flexibility`, …        |
| `xpEarned`      | number   | XP granted by this completion                 |
| `statGains`     | map?     | Stat points granted (`{ strength: 6, … }`)    |
| `completedAt`   | string   | ISO 8601 date                                 |
| `note`          | string?  | Optional journal note written by the user     |

Each user only reads and writes their own completions:

```
match /completions/{id} {
  allow read, update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
  allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
}
```

The leaderboard reads every profile, so signed-in users can read `profiles` (only the owner can write). That's why the email is **not** stored in the profile: it comes from Firebase Auth, so other players can't read it. Old profiles lose their `email` field the next time their owner loads them.

```
match /profiles/{uid} {
  allow read: if request.auth != null;
  allow write: if request.auth != null && request.auth.uid == uid;
}
```

---

## Setup

1. Clone the repo
2. `npm install`
3. Copy `.env.example` to `.env` and fill in your Firebase credentials
4. `npx expo start`

Reminders use native notifications: they work in Expo Go or a development build, not on the web.

### Firebase setup
- Enable **Email/Password** auth in Firebase Console → Authentication → Sign-in method
- Create Firestore database in production mode
- Publish the rules from [`firestore.rules`](firestore.rules)

---

## Features

### Onboarding
- Shown on the first launch, before any account is needed. The answers are saved on the device.
- The user picks the attribute to improve first (Strength, Stamina, Flexibility, Mind or Intelligence) and gets a hero class (Warrior, Ranger, Monk, Sage, Scholar).
- A practice quest shows the reward (+50 XP, +1 point) and a preview of the progress chart. It is written to the journal once the user has an account.
- The user picks a daily goal (1–3 quests a day) and can turn on a **reminder**, choosing its time and days right there.

### Part A — Quest Board & Favorites (CRUD)
- The Quest Board lists the quests you created. Those that train the attribute chosen in the onboarding come first.
- Tap a quest to open its detail in a bottom sheet. It doesn't scroll or resize: everything fits, and a long description is cut to one line. Tap it to read the whole text in a popup.
- Toggle the heart icon to add/remove from favorites, and write a note on a favorite from the Profile tab.
- Filter by category, by favorites, or search by name.
- Completing a quest opens an animated celebration (confetti, XP, stat bars, vibration).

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

### Part D — Custom quests (CRUD, `customHabits` collection)
- **Create**: the "New" button starts from a blank quest, from one of 17 built-in **templates** (at least two per attribute, those that train your chosen attribute first), or from an exercise of the **Wger API**. Each card shows its XP and stat points.
- **Read**: the Quest Board and the detail screen read the user's own quests.
- **Update / Delete**: from the "⋯" menu of the detail screen (owner only).

### Character stats & quest rewards

**Stats** (`src/models/stats.ts`): every hero has five attributes — **Strength, Stamina, Flexibility, Mind, Intelligence** — stored in `profiles.stats` and shown as bars on the Profile tab.

**Rewards depend on the quest** (`src/models/rewards.ts`, pure functions):
- **XP** comes from the difficulty chosen when creating the quest: 50 / 100 / 200.
- **Stat gains**: each category trains one stat, and the quest size sets the points (easy +1, medium +2, hard +3).


| Category    | Stat         |
|-------------|--------------|
| Strength    | Strength     |
| Cardio      | Stamina      |
| Flexibility | Flexibility  |
| Mindfulness | Mind         |
| Learning    | Intelligence |
| Lifestyle   | — (XP only)  |

- The gains are shown on the quest detail screen and saved on the completion, so deleting a completion removes exactly the XP and stats it gave (never below 0, atomic `increment`).
- The Journal tab shows a **progress chart** of the stat points earned over time.
- Profiles and completions from before the stats rework are converted when read: the old Endurance and Agility points count as Stamina.

### Leaderboard

The **Ranking** tab (`src/app/(tabs)/leaderboard.tsx`) lists the top 50 heroes ordered by XP (`orderBy('totalXp', 'desc')`), with their level and stats. The top 3 get a medal and your own row is highlighted. It refreshes on focus and with pull-to-refresh.

### Reminders

The **Settings** screen (and the onboarding) schedule a local notification at the chosen time, on the chosen days (`src/services/notification-service.ts`). The settings are kept on the device, since each phone schedules its own notifications. A "Send a test" button checks that notifications work. On the web, reminders are not available.
