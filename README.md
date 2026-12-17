# QuestLog — RPG Habit Tracker

A gamified habit tracker built with React Native / Expo. Create your own quests, complete them to earn XP and attribute points, level up your character, and keep a journal of every quest you complete.

**Subject:** an RPG habit tracker: real-life habits become quests, completing them grants XP and attribute points.  
**Course:** React Native — Chris CHEVALIER  
**Web version:** https://nchanti33.github.io/rn-projet-ouazib-chantin-miloudi/

## Team & part owners

| Member          | GitHub                                                    | Part owned                        |
|-----------------|-----------------------------------------------------------|-----------------------------------|
| Djamel Ouazib   | [@djamel-ouazib](https://github.com/djamel-ouazib)        | A · Catalogue (+ D · Custom quests) |
| Youcef Miloudi  | [@Miloudi-Youssef](https://github.com/Miloudi-Youssef)    | B · Navigation & account · Login / Register |
| Noah Chantin    | [@Nchanti33](https://github.com/Nchanti33)                | C · Shared data (Quest Journal) · Firebase Auth |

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

## Navigation — screens and URLs

On the web, the URL follows the navigation: every screen below opens directly from its address.

| Screen                  | File                              | URL                    | Navigator      |
|-------------------------|-----------------------------------|------------------------|----------------|
| Quest Board (catalogue) | `src/app/(tabs)/index.tsx`        | `/`                    | Tab            |
| Quest Journal           | `src/app/(tabs)/journal.tsx`      | `/journal`             | Tab            |
| Ranking                 | `src/app/(tabs)/leaderboard.tsx`  | `/leaderboard`         | Tab            |
| Profile                 | `src/app/(tabs)/profile.tsx`      | `/profile`             | Tab            |
| Quest detail            | `src/app/habits/[id].tsx`         | `/habits/<id>`         | Stack (sheet)  |
| New quest               | `src/app/habits/new.tsx`          | `/habits/new`          | Stack          |
| Edit quest              | `src/app/habits/edit/[id].tsx`    | `/habits/edit/<id>`    | Stack (modal)  |
| Sign in                 | `src/app/auth/login.tsx`          | `/auth/login`          | Stack (modal)  |
| Register                | `src/app/auth/register.tsx`       | `/auth/register`       | Stack (modal)  |
| Reminder settings       | `src/app/settings.tsx`            | `/settings`            | Stack          |
| Onboarding              | `src/app/onboarding.tsx`          | `/onboarding`          | Stack          |
| Not found               | `src/app/+not-found.tsx`          | any unknown URL        | Stack          |

Typical path: Onboarding → Quest Board → Quest detail → Complete → Journal. The quest pages (`/habits/...`) need a signed-in user, since the quests are stored in Firestore.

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

### `favorites` schema (Part A)

Document id: generated by Firestore.

| Field           | Type     | Description                                   |
|-----------------|----------|-----------------------------------------------|
| `userId`        | string   | Firebase Auth uid of the owner                |
| `habitId`       | string   | Id of the favorite quest                      |
| `habitName`     | string   | Name of the quest                             |
| `habitCategory` | string   | `strength`, `cardio`, `flexibility`, …        |
| `xpReward`      | number   | XP the quest grants                           |
| `note`          | string?  | Optional note written by the user             |
| `addedAt`       | string   | ISO 8601 date                                 |

### `profiles` schema (Part B)

Document id: the user's Firebase Auth uid (one profile per account).

| Field       | Type    | Description                                                        |
|-------------|---------|--------------------------------------------------------------------|
| `username`  | string  | Display name, shown on the Profile and the Ranking                 |
| `totalXp`   | number  | Total XP; the level is computed from it (500 XP per level)         |
| `stats`     | map     | `{ strength, stamina, flexibility, mind, intelligence }` (numbers) |
| `bio`       | string? | Optional bio, editable from the Profile tab                        |
| `createdAt` | string  | ISO 8601 date                                                      |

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

### `customHabits` schema (Part D)

Document id: generated by Firestore.

| Field         | Type    | Description                                                         |
|---------------|---------|---------------------------------------------------------------------|
| `userId`      | string  | Firebase Auth uid of the owner                                      |
| `name`        | string  | Name of the quest                                                   |
| `description` | string  | Description of the quest                                            |
| `category`    | string  | `strength`, `cardio`, `flexibility`, `mindfulness`, `learning`, `lifestyle` |
| `difficulty`  | string  | `easy`, `medium` or `hard`                                          |
| `xpReward`    | number  | XP granted: 50 / 100 / 200 depending on the difficulty              |
| `duration`    | number? | Optional duration in minutes                                        |
| `createdAt`   | string  | ISO 8601 date                                                       |
| `updatedAt`   | string  | ISO 8601 date of the last edit                                      |

The stat gains are not stored: they are computed from the category and the difficulty.

### Security — each user only sees their own data

`favorites`, `completions` and `customHabits` follow the same rule: a user only reads and writes the documents whose `userId` is their own uid. Example with `completions`:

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
3. `npx expo start`, then press `w` for the web, or scan the QR code with Expo Go

Nothing else is needed: the Firebase configuration of our project is already in [`.env`](.env). It is the Firebase **web** config, which is public by design (it ships in the web bundle anyway). The data is protected by the Firestore rules, not by these keys.

Reminders use native notifications: they work in Expo Go or a development build, not on the web.

### Deploying the web version (GitHub Pages)

The web app is exported as a static single-page app and published on the `gh-pages` branch:

```bash
npm run deploy
```

- `predeploy` runs `expo export -p web` (output in `dist/`), then copies `index.html` to `404.html`: GitHub Pages serves that file for unknown paths, so a deep link such as `/habits/new` or a page refresh still loads the app, and Expo Router shows the right screen.
- `deploy` runs [`scripts/deploy-web.sh`](scripts/deploy-web.sh): it force-pushes the content of `dist/` as the only commit of the `gh-pages` branch. It adds a `.nojekyll` file, because Expo's generated folders start with `_` (`_expo/`), which Jekyll would drop, and it keeps `dist/assets/node_modules/` (images and icon fonts), which the `gh-pages` npm package leaves out.
- The site lives under the repo name, so `app.json` sets `experiments.baseUrl` to `/rn-projet-ouazib-chantin-miloudi`: every script and asset URL gets that prefix.
- One-time setup: in the repo's **Settings → Pages**, choose *Deploy from a branch*, branch `gh-pages`, folder `/ (root)`. In Firebase Console → Authentication → Settings → **Authorized domains**, add `nchanti33.github.io` so sign-in works on the deployed site.

### Using your own Firebase project (optional)
1. Replace the values in `.env` with your project's config (the variable names are listed in [`.env.example`](.env.example))
2. Enable **Email/Password** auth in Firebase Console → Authentication → Sign-in method
3. Create a Firestore database in production mode
4. Publish the rules from [`firestore.rules`](firestore.rules)

---

## Features

### Screenshots

| Screen        | Web                                             |
|---------------|-------------------------------------------------|
| Quest Board   | ![](docs/screenshots/board-web.png)             |
| New Quest     | ![](docs/screenshots/new-quest-web.png)         |
| Quest Journal | ![](docs/screenshots/journal-web.png)           |
| Profile       | ![](docs/screenshots/profile-web.png)           |
| Leaderboard   | ![](docs/screenshots/leaderboard-web.png)       |

### Onboarding
- Shown on the first launch, before any account is needed. The answers are saved on the device.
- The user picks the attribute to improve first (Strength, Stamina, Flexibility, Mind or Intelligence) and gets a hero class (Warrior, Ranger, Monk, Sage, Scholar).
- A practice quest shows the reward (+50 XP, +1 point) and a preview of the progress chart. It is written to the journal once the user has an account.
- The user picks a daily goal (1–3 quests a day) and can turn on a **reminder**, choosing its time and days right there.

### Part A — Quest Board & Favorites (CRUD)

![Quest Board](docs/screenshots/board-web.png)

- The Quest Board lists all your quests. Quests that train the attribute chosen during onboarding appear first (e.g. Strength quests bubble up for a Warrior).
- Each card shows the category tag, the quest name, a short description, and its XP reward (e.g. *100 squats — +200 XP*).
- Filter by category (Strength, Cardio, Flexibility, Mindfulness, Learning, Lifestyle), by favorites (heart icon), or search by name.
- Tap a quest to open its detail in a bottom sheet. Long descriptions are truncated to one line — tap to expand in a popup.
- Toggle the heart icon to add/remove from favorites, and write a note on a favorite from the Profile tab.
- Completing a quest opens an animated celebration (confetti, XP count-up, stat bars, haptic vibration).

### Part B — Profile (CRUD)

![Profile](docs/screenshots/profile-web.png)

- Register / sign in with Firebase Auth (email + password). Login and register screens are part of this section.
- The Profile tab shows the user's avatar (initial letter), username, email, current level badge (e.g. **LVL 1**), total XP, and an XP progress bar toward the next level (500 XP per level).
- **Character Stats** section displays five attribute bars — Strength, Stamina, Flexibility, Mind, Intelligence — updated in real time as quests are completed.
- **Quest Journal** summary shows the total quests completed, today's count vs. the daily goal (e.g. *2/1*), and the last quest completed with its XP.
- **Bio** is editable inline and saved to the `profiles` Firestore collection.
- **Saved Quests** lists the user's favorites with their notes.
- Settings (gear icon) leads to reminder configuration. Sign out button is also accessible from the profile header.
- Delete account clears the Firestore profile.

### Part C — Quest Journal (shared Context + SectionList + CRUD C)

![Quest Journal](docs/screenshots/journal-web.png)

**Shared state — `CompletionsContext`** (`src/contexts/completions-context.tsx`)
- Holds the signed-in user's completions and is used by **three screens**: the quest detail (`habits/[id]`, creates a completion), the Journal tab (reads, edits, deletes) and the Profile tab (quest count, today's count, last quest).
- It resets when the user signs in, signs out or switches account, so a user never sees another user's data.

**Grouped screen — `SectionList`** (`src/app/(tabs)/journal.tsx`)
- The header shows three live counters: total quests completed, quests done today, and total XP earned.
- A **Stat Progress chart** sits above the list, filterable by stat (All, STR, STA, FLX, MND, INT) and by period (Day / Week / Month). Each stat is a colored line so the user can track their growth over time.
- Below the chart, completions are grouped into *Today / Yesterday / This Week / Earlier*, each section showing its total XP.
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

![New Quest](docs/screenshots/new-quest-web.png)

- **Create**: the "+ New" button on the Quest Board lets you start from a blank quest, pick one of 12+ built-in **templates** (at least two per attribute, those that train your chosen attribute first), or browse the **Wger exercise API**. Each template card shows its category icon, XP reward, stat gain, and estimated duration.
  - Built-in templates include: *100 squats, 50 push-ups, Morning run, Full-body stretch, Meditate, Read 20 pages, Drink 2 L of water, No screens before bed, Take the stairs, Jump rope, Yoga session, Write 3 gratitudes* — covering all six categories.
  - Picking a template pre-fills the creation form; everything stays editable before saving.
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

![Leaderboard](docs/screenshots/leaderboard-web.png)

The **Ranking** tab (`src/app/(tabs)/leaderboard.tsx`) lists the top 50 heroes ordered by XP (`orderBy('totalXp', 'desc')`), with their level and all five stat scores (STR, STA, FLX, MND, INT). The top 3 players get a trophy medal, and your own row is highlighted in orange so you always know your rank at a glance (e.g. *You are #4 of 11*). It refreshes on focus and with pull-to-refresh.

### Reminders

The **Settings** screen (and the onboarding) schedule a local notification at the chosen time, on the chosen days (`src/services/notification-service.ts`). The settings are kept on the device, since each phone schedules its own notifications. A "Send a test" button checks that notifications work. On the web, reminders are not available.

---

## Bonuses

- **Native phone APIs**: scheduled local notifications for quest reminders (`expo-notifications`) and haptic feedback when a quest is completed (`expo-haptics`).
- **Polished animations**: spring animations with Reanimated v4, confetti and an animated celebration screen, bottom sheet for the quest detail, XP count-up.
- **Cache**: the Wger exercise list is fetched once and kept for the rest of the session (`src/services/exercise-service.ts`). Onboarding answers and reminder settings are stored on the device with AsyncStorage.

---

## AI usage

We used AI tools (ChatGPT, Claude) for two purposes:

- **Help with debugging**: understanding error messages (Firebase, Firestore rules, TypeScript, Expo Router), finding the cause of a bug and checking our fixes.
- **Learning**: explaining React Native, Expo Router and Firebase concepts we did not know yet (Context, `SectionList`, `useFocusEffect`, Firestore rules), and how to apply them to our project.

Every member understands the code of the whole application and can explain it.
