# Architecture

## Overview

Janjaruka is a client-side Expo application. It has no application backend in the current repository: navigation, authentication UI, bylaw data, quiz data, and progress state run in the JavaScript bundle or optional local storage.

## Runtime Stack

- Expo SDK 56
- React Native 0.85.3
- React 19.2.3
- React Navigation native stack
- React Native Animated API
- Local JSON resources
- Optional AsyncStorage adapter

## Entry Point

```text
index.js
  -> registerRootComponent(App)
App.js
  -> SafeAreaProvider
  -> NavigationContainer
  -> NativeStackNavigator
```

The stack is declared in `App.js` and contains:

| Route | Screen component | Purpose |
|---|---|---|
| `Landing` | `IntroScreen` | Landing, onboarding, auth UI, brief introduction |
| `Locale` | `LocaleScreen` | County search and selection |
| `Categories` | `CategoriesScreen` | Civic categories and bylaw services |
| `Menu` | `MenuScreen` | Utilities and account-like menu views |

The stack hides headers and uses native-stack transitions configured by each route.

## Screen Responsibilities

### `screens/Intro.js`

Manages three internal phases:

- `landing`
- `auth`
- `brief`

It owns form fields, password visibility, sign-up mode, terms agreement, animation values, and in-app navigation guards. `DEV_BYPASS` controls whether the auth form performs real local validation.

### `screens/LocaleScreen.js`

Maintains county search text and the selected county. It exposes 47 counties, displays previous locations until search is active, and normalizes text for accents and punctuation before filtering.

### `screens/CategoriesScreen.js`

Maintains search, selected category/service, bylaw detail, quest overlay, and utility menu state. It combines inline summaries with entries from `nairobiBylaws.json`, and opens official source URLs through `Linking`.

### `screens/ByLawQuestsScreen.js`

Provides a quest hub, daily challenge, category quizzes, answer feedback, and results. It is rendered inside the category screen and receives callbacks for closing and opening related bylaw content.

### `screens/useQuestProgress.js`

Stores:

- completed quiz identifiers
- earned category badges
- daily streak
- last completed daily date

It dynamically loads AsyncStorage if present and falls back to an in-memory `Map`.

### `screens/MenuScreen.js`

Provides notifications, profile UI, favourites, emergency contacts, payment links, terms, reporting UI, and links back into the main civic interface.

## Navigation Flow

```mermaid
flowchart TD
    A[Landing] --> B[Get Started]
    B --> C[Authentication UI]
    C --> D[Brief Introduction]
    D --> E[Locale Selection]
    E --> F[Categories]
    F --> G[Bylaw Detail]
    F --> H[Bylaw Quests]
    F --> I[Menu]
```

Android hardware back behavior is handled inside relevant screens using `BackHandler`.

## State Model

State is primarily local component state (`useState`) and refs for imperative Animated API values. There is no Redux, Zustand, Context, or server session store in the current implementation.

- Search and selections are component-local.
- Quest progress uses a dedicated hook.
- Navigation state is owned by React Navigation.
- External civic data is imported statically from JSON files.

## Data Model

### Bylaw entries

`nairobiBylaws.json` is keyed by display name. Each entry contains:

```text
{
  title: string,
  source: string,
  url: string,
  rules: string[]
}
```

### Quest entries

`bylawQuestsData.json` contains:

```text
dailyChallenge
questCategories[]
quizzes[]
```

Each quiz includes an identifier, category identifier, scenario, answer options, correct answer index, explanation, and related bylaw identifier.

## Persistence Behavior

Quest progress is saved under the key `bylaw_quest_progress_v1` when AsyncStorage is available. The stored shape is:

```json
{
  "completedQuizIds": [],
  "badges": [],
  "streak": 0,
  "lastDailyDate": null
}
```

Badges are recomputed from the current quiz category data rather than trusted from storage alone.

## External Integrations

The app currently performs external actions through:

- `Linking.openURL` for official sources and websites
- `Linking.openURL(tel:)` for emergency and service calls
- React Native navigation for in-app screens

There is no REST API client, GraphQL client, authentication SDK, analytics SDK, or remote database in this repository.

## Assets and Styling

- Images and logos are stored in `assets/`.
- Screens generally use `StyleSheet.create`.
- The primary visual palette is navy `#003055`, yellow `#FFD649`, pale neutral `#F8FAFC`, and slate/teal accents.
- SVG support is enabled by `react-native-svg-transformer` in `metroconfig.js`.
