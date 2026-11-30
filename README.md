# Janjaruka

Janjaruka is an Expo and React Native mobile application for discovering practical civic information, Kenyan county bylaws, and everyday compliance guidance. The current implementation is optimized around Nairobi County and includes interactive bylaw quests.

> Janjaruka provides educational summaries, not legal advice. Always verify important decisions against the official legislation or the relevant county authority.

## Highlights

- Animated onboarding and sign-in/sign-up interface
- Searchable list of all 47 Kenyan counties
- Nairobi-focused civic bylaw library with official source links
- Category-based bylaw browsing and keyword search
- Interactive quizzes, completed-quiz tracking, streaks, and badges
- Emergency contacts, bill-payment links, favourites, notifications, and service menus
- Android, iOS, and web targets through Expo

## Technology

| Area | Technology |
|---|---|
| Framework | Expo SDK 56, React Native 0.85.3 |
| UI | React 19.2.3, React Native components, Animated API |
| Navigation | React Navigation 7 native stack |
| Icons | Expo Vector Icons and React Native Vector Icons |
| Data | Local JSON files |
| Persistence | Optional AsyncStorage adapter with an in-memory fallback |
| Web support | React Native Web 0.21.2 |

The pinned dependency versions are recorded in `package.json`.

## Getting Started

### Requirements

- Node.js 20.19.x or newer
- npm
- Expo Go or an Android/iOS development environment
- Expo SDK 56-compatible tooling

### Installation

```bash
npm install
npm start
```

Use the Expo CLI prompt to open the app:

- Press `a` for Android
- Press `i` for iOS
- Press `w` for web
- Scan the QR code with Expo Go

Additional setup details are available in [INSTALLATION.md](./INSTALLATION.md).

## Project Structure

```text
.
├── App.js                         # Root stack navigator
├── index.js                       # Expo root component registration
├── app.json                       # Expo application configuration
├── metroconfig.js                 # Metro and SVG transformer configuration
├── assets/                        # Icons and image assets
├── data/
│   ├── nairobiBylaws.json         # Nairobi bylaw summaries and source links
│   └── bylawQuestsData.json       # Quiz categories and scenarios
└── screens/
    ├── Intro.js                    # Landing, authentication, and introduction phases
    ├── LocaleScreen.js             # County selection and county search
    ├── CategoriesScreen.js         # Civic categories, bylaw detail, and menu
    ├── ByLawQuestsScreen.js        # Quiz hub and quest sessions
    ├── useQuestProgress.js         # Local quest progress hook
    └── MenuScreen.js               # Notifications, profile, and utility services
```

## Application Flow

```text
Landing
  -> Get Started
  -> Sign in or sign up
  -> Brief introduction
  -> County selection
  -> Categories and services
       -> Bylaw details and official sources
       -> ByLaw quests
       -> User and utility menu
```

The app currently does not perform real account authentication or persist account credentials. `DEV_BYPASS` in the introduction flow allows local UI navigation without server-backed validation.

## Data and Persistence

- `nairobiBylaws.json` contains 26 Nairobi-focused bylaw entries.
- `bylawQuestsData.json` contains three quest categories and a set of quizzes.
- Quest completion, category badges, and daily streaks are stored through `useQuestProgress`.
- AsyncStorage is detected dynamically but is not declared in `package.json`; if unavailable, progress remains in memory for the current JavaScript session.

## Scripts

```bash
npm start       # Start Expo development server
npm run android # Start and open Android
npm run ios     # Start and open iOS
npm run web     # Start web target
```

## Documentation

- [Installation Guide](./INSTALLATION.md)
- [Architecture](./ARCHITECTURE.md)
- [Data and Integration Reference](./API_DOCUMENTATION.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Expo SDK 56 reference](https://docs.expo.dev/versions/v56.0.0/) — authoritative SDK documentation

## License

This project is subject to the repository's MIT license. Consult `LICENSE` for details.