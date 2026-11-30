# Data and Integration Reference

## Current System Status

Janjaruka does not include a backend API or network data service. There are no REST endpoints, GraphQL schemas, authentication tokens, or remote databases in the repository.

Application content is bundled in local JSON files and read into React Native components at build time.

## Bylaw Library

### File

`data/nairobiBylaws.json`

### Shape

The file is an object keyed by a display identifier:

```json
{
  "Parking Fees": {
    "title": "Parking fees and controlled parking",
    "source": "Nairobi City County Transport Act, 2020",
    "url": "https://example.county.go.ke/source.pdf",
    "rules": [
      "Pay the applicable fee in a designated parking zone.",
      "Observe signs and marked bays."
    ]
  }
}
```

| Field | Type | Description |
|---|---|---|
| key | `string` | Display/service identifier |
| `title` | `string` | Human-readable subject |
| `source` | `string` | Source name or authority |
| `url` | `string` | Official external source or county page |
| `rules` | `string[]` | Practical summary of requirements |

`CategoriesScreen.js` merges this file with a second inline library. Inline entries take part of the rendering namespace first, followed by JSON entries.

## Quest Data

### File

`data/bylawQuestsData.json`

### Top-Level Shape

```json
{
  "dailyChallenge": {},
  "questCategories": [],
  "quizzes": []
}
```

### Category

```json
{
  "id": "trading",
  "name": "Small-Scale Trading",
  "questTitle": "Trading Quest",
  "icon": "storefront-outline",
  "badgeIcon": "pricetag-outline",
  "badge": "Fair Trade Champion"
}
```

### Quiz

```json
{
  "id": "trading-01",
  "category_id": "trading",
  "scenario_text": "Scenario text",
  "options": ["A", "B", "C", "D"],
  "correct_index": 0,
  "explanation": "Why the answer is correct",
  "related_bylaw_id": "trading"
}
```

## Quest Progress Storage

`useQuestProgress` uses a local storage key:

```text
bylaw_quest_progress_v1
```

Stored payload:

```json
{
  "completedQuizIds": ["trading-01"],
  "badges": ["trading"],
  "streak": 1,
  "lastDailyDate": "2026-11-30"
}
```

When `@react-native-async-storage/async-storage` is available, data is persisted through AsyncStorage. Otherwise, progress is held in an in-memory map for the current app process.

Install the optional dependency using:

```bash
npx expo install @react-native-async-storage/async-storage
```

## External URLs

The app opens official documents and county pages with `Linking.openURL`. It does not proxy or validate those resources at runtime.

The `MenuScreen` also opens web portals and constructs telephone URLs with:

```text
Linking.openURL("tel:<number>")
```

Call and portal availability are determined by the device and target service.

## Authentication

The current authentication UI is client-only. It does not:

- create an account
- verify credentials with a server
- issue a session or token
- persist a signed-in identity

`DEV_BYPASS` in `screens/Intro.js` and `screens/LandingScreen.js` controls development navigation behavior. It should be disabled and replaced by an implemented authentication service before account functionality is advertised.

## Planned APIs

No API contract is implemented in this repository. A future backend would need separate, documented endpoints for authentication, county selection, bylaw search, source revision history, notifications, favourites, reports, and progress synchronization.
