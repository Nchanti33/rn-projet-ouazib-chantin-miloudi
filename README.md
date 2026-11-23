# QuestLog — RPG Habit Tracker

A gamified habit tracker built with React Native / Expo. Complete daily habits to earn XP, level up your character, and compete on the leaderboard.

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
│   │   ├── leaderboard.tsx  # Scores (Part C)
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
| `completions` | Quest completion log      | C         |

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

### Part C — Leaderboard (shared context + SectionList)
- Lists all quest completions grouped by date (Today / Yesterday / This Week / Earlier)
- Uses CompletionsContext shared across profile + leaderboard screens
- Refreshes automatically every time the tab gains focus (useFocusEffect)
- Completing a quest from the detail screen updates both the leaderboard and profile XP in real time
