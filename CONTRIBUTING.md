# Contributing Guide

## Development Principles

- Keep changes focused and reviewable.
- Preserve the existing Expo SDK 56 and React Native dependency compatibility.
- Prefer functional components and Hooks.
- Use `StyleSheet.create` for reusable styles.
- Keep bundled data in JSON unless a feature requires a backend.
- Never present local summaries as authoritative legal text.
- Validate navigation and UI behavior on Android and web when native behavior differs.

## Before Making Changes

1. Read `AGENTS.md` and the exact Expo SDK 56 documentation linked there.
2. Review `ARCHITECTURE.md` for the current state model.
3. Confirm package compatibility with:

    ```bash
    npx expo install --check
    npx expo-doctor
    ```

4. Create a focused branch:

    ```bash
    git checkout -b feature/<short-name>
    ```

    Recommended branch prefixes include `feature`, `fix`, `docs`, `refactor`, and `test`.

## Local Workflow

Install dependencies and start Metro:

```bash
npm install
npm start
```

Run a target while developing:

```bash
npm run android
npm run ios
npm run web
```

Clear the cache after dependency or transformer changes:

```bash
npx expo start --clear
```

## Code Organization

- Register routes in `App.js`.
- Keep screen logic in `screens/`.
- Keep static civic content in `data/`.
- Keep reusable state logic in a hook or a dedicated utility module.
- Keep asset files in `assets/`.
- Use descriptive camel-case variables and PascalCase component names.

## Adding Bylaw Content

For a new entry in `data/nairobiBylaws.json`:

1. Verify the official source and URL.
2. Record the exact source name and effective document.
3. Distinguish a summary from a quotation.
4. Keep rules concise and practical.
5. Test the entry through the category/detail UI.

    Do not copy large portions of legislation into the app bundle when a source link is sufficient.

## Adding a Quest

For `data/bylawQuestsData.json`:

1. Add or update the category in `questCategories`.
2. Give every quiz a unique `id`.
3. Set `category_id` to a valid category identifier.
4. Set `correct_index` as a zero-based answer position.
5. Set `related_bylaw_id` when a directly relevant bylaw detail exists.
6. Verify category badge completion by completing all quizzes in that category.

## Authentication Changes

Authentication is currently UI-only. Before replacing the development bypass:

- Define validation and error behavior.
- Establish a secure backend or supported authentication provider.
- Never store passwords in local storage or JSON.
- Remove or explicitly document development bypasses.
- Protect navigation routes according to signed-in state.

## Testing Checklist

At minimum, test:

- Landing animation and get-started flow
- Sign-up/sign-in UI and validation state
- County search and normalized county names
- County selection and category navigation
- Bylaw detail content and official source links
- Quest daily/category flows and answer feedback
- Badge and streak calculations
- Back-button and overlay-close behavior
- Android and iOS safe areas
- Web layout and external-link behavior

## Quality Checks

Run JavaScript syntax checks when available:

```bash
node --check App.js
node --check index.js
node --check screens/Intro.js
```

For dependency and Expo configuration validation:

```bash
npx expo-doctor
npx expo install --check
npx expo config --type public
```

There is currently no configured unit-test or end-to-end-test command. Do not claim test coverage that the repository does not provide.

## Commit Messages

Use a concise Conventional Commits style:

```text
feat: add Nairobi waste category
fix: prevent duplicate quest completion
docs: update installation guide
refactor: isolate county search normalization
chore: update Expo-compatible dependency
```

## Pull Requests

Include:

- Problem statement
- Implementation summary
- Screens or flows affected
- Target platforms tested
- External content or URLs added
- Screenshots or recordings for UI changes
- Known limitations or follow-up work

## Safety

Do not commit secrets, passwords, private API keys, personal data, or generated native signing credentials.
