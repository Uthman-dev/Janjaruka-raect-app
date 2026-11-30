# Installation Guide

This guide describes how to install and run Janjaruka locally with Expo SDK 56.

## Prerequisites

Install the following before running the project:

- Node.js 20.19.x or later
- npm 10 or later
- Git
- Expo Go on a physical device, or Android Studio and/or Xcode for emulator testing

Expo SDK 56 targets React Native 0.85 and React 19.2.3. Use the pinned dependency versions in `package.json` rather than installing package versions independently.

## 1. Clone the Repository

```bash
git clone <repository-url>
cd Janjaruka-raect-app
```

## 2. Install Dependencies

```bash
npm install
```

If Expo reports incompatible native package versions, validate them with:

```bash
npx expo install --check
```

Use `npx expo install --fix` only after reviewing the proposed version changes.

## 3. Start the Development Server

```bash
npm start
```

The Metro bundler and Expo CLI will open in the terminal. Choose:

| Target | Command |
|---|---|
| Android | `npm run android` or press `a` |
| iOS | `npm run ios` or press `i` |
| Web | `npm run web` or press `w` |
| Expo Go | Scan the displayed QR code |

## Platform Notes

### Android

- Android SDK and emulator/device setup are required for emulator runs.
- The package identifier is `com.janjaruka.app`.
- For a LAN connection, the device and development computer must be able to reach each other.

### iOS

- iOS simulator testing requires macOS and Xcode.
- The bundle identifier is `com.janjaruka.app`.
- Physical-device testing also requires a compatible Expo Go or native build setup.

### Web

```bash
npm run web
```

The web build uses React Native Web and is useful for UI validation but may not reproduce every native navigation or permission behavior.

## Optional Quest Persistence

Quest progress supports AsyncStorage dynamically. For persistent progress across app sessions, install the compatible package:

```bash
npx expo install @react-native-async-storage/async-storage
```

Without this package, the hook uses a process-memory fallback and progress is lost when the app restarts.

## Cache and Dependency Recovery

Clear the Expo/Metro cache:

```bash
npx expo start --clear
```

Reset JavaScript dependencies:

```bash
rm -rf node_modules package-lock.json
npm install
```

Before running web or native builds after major dependency changes, inspect Expo's compatibility report:

```bash
npx expo-doctor
npx expo install --check
```

## Configuration

The Expo configuration is in `app.json`. It defines:

- Application name and slug
- Icon and adaptive icon
- Portrait orientation
- Android package identifier
- iOS bundle identifier
- Web favicon
- Expo Font plugin

The Metro transformer is configured in `metroconfig.js` to support SVG imports.

## Common Problems

### Metro cannot resolve an asset

Check that the import path is relative to the source file and that the asset exists in `assets/`.

### Navigation or native package mismatch

Run:

```bash
npx expo install --check
npx expo-doctor
```

Do not mix arbitrary React Native package versions with the Expo SDK 56 versions declared in `package.json`.

### Web-only features do not work in Expo Go

Use `npm run web` for browser testing. Native-only APIs and external-link behavior should also be validated on Android or iOS.

## Reference Documentation

- [Expo SDK 56](https://docs.expo.dev/versions/v56.0.0/)
- [Expo CLI](https://docs.expo.dev/more/expo-cli.md)
- [React Navigation](https://reactnavigation.org/docs/getting-started)
