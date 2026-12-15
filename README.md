# 502 Card Game – You vs Bot (React Native + Expo + Firebase)

Single-player mobile app: you play the 502 card game against an AI opponent (**Bot**).
Completed games are stored in **Firebase Cloud Firestore** and shown on the Game History screen.

## Run it
```bash
npm install
cp .env.example .env      # then fill in your Firebase values (see below)
npx expo start            # scan the QR code with Expo Go, or press a / i / w
```
Other scripts: `npm test` (engine + bot tests), `npm run typecheck`,
`python3 scripts/generate_sounds.py` (regenerates the sound effects in `assets/sounds`).

## Firebase setup (required for game history)
1. Firebase console → create a project → **Build → Firestore Database → Create database**.
2. Project settings → *Your apps* → add a **Web app** → copy the config values into `.env`
   (`EXPO_PUBLIC_FIREBASE_API_KEY`, `..._PROJECT_ID`, etc.). Restart `npx expo start -c` after editing `.env`.
3. Firestore → **Rules** (simple rules for a coursework app with no login):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /games/{gameId} {
         allow read, create, update: if true;
       }
     }
   }
   ```
   (Open rules are fine for an assignment demo; add authentication before publishing a real app.)
4. Each finished game is saved as `games/{uniqueId}` with: `username`, `playerScore`, `aiScore`,
   `result` ("Won"/"Lost"), `rounds`, `completedAt` (server-independent timestamp). History is read with
   `orderBy('completedAt','desc')`, so newest games come first. No composite index is needed.

Without a `.env`, the app still runs; the Results and History screens show a clear
"Firebase is not configured" message with a retry button instead of crashing or faking data.

## Rules implemented
See **RULES.md** – the exact rule set, its sources, and the few points marked `[ASSUMED]`. All rules live in one place (`src/engine`); the UI and Bot both call the same `applyAction()` function, so neither can break the rules.

## Project structure
```
App.tsx                     navigation + theme/sound header buttons
src/engine/                 pure game logic: deck, rules, penalties, scoring, rounds (+ tests)
src/ai/bot.ts               Bot – scores every legal move (strategy guide heuristics)
src/hooks/useGame.ts        game state + automatic bot turns
src/services/               firebase.ts, historyService.ts (Firestore), preferences.ts (AsyncStorage), sound.ts
src/context/                PreferencesContext (theme + sound, persisted)
src/components/             PlayingCard, CardBack, PlayerBar, TableCenter, dialogs, buttons…
src/screens/                Home, Profile, Game, History, Results
```

## Team Members

Haifa Yousaf 23i-3072  
Amna Shahzad 23i-3073 
Haifa Yousaf 23i-3072  
Amna Shahzad 23i-3073
