# QMobile

Mobile application built with React Native and Expo, using TypeScript and a feature-based architecture.

## Requirements

- Node.js 22.13.0 or newer
- npm 10 or newer
- Expo Go for local device testing, or Android Studio/Xcode for native builds

## Getting started

```bash
cp .env.example .env
npm install
npm run start
```

Use `EXPO_PUBLIC_API_URL` to point the app to the boiler-elearning backend. For local development use `http://localhost:9000` on web/iOS simulator, `http://10.0.2.2:9000` on Android emulator, or the machine's LAN IP on a physical device. For production use `https://qconnect.sitqordova.id`.

Auth uses the same backend contract as the Next.js app: `POST /v1/user/login`, `POST /v1/user/refresh_token`, `GET /v2/user/me`, and `POST /v1/user/logout`.

## Scripts

| Command             | Description                         |
| ------------------- | ----------------------------------- |
| `npm run start`     | Start Metro/Expo development server |
| `npm run android`   | Open the app on Android             |
| `npm run ios`       | Open the app on iOS                 |
| `npm run web`       | Open the app on web                 |
| `npm run typecheck` | Run TypeScript checks               |
| `npm run lint`      | Run ESLint                          |
| `npm run format`    | Format files with Prettier          |
| `npm test`          | Run Jest tests                      |

## Project structure

```text
src/
  app/        Expo Router routes, layouts, and route guards only
  core/       Configuration, providers, theme, HTTP client, errors, and constants
  features/   Business domains grouped by feature
  shared/     Reusable components, hooks, types, and utilities
assets/       Images, fonts, icons, and other static resources
```

Each feature can contain `api`, `components`, `hooks`, `screens`, `types`, and feature-specific state. Shared code should only depend inward toward `core` or reusable `shared` modules; feature modules should not import from other features unless the dependency is intentional.

## Environment

Copy `.env.example` to `.env` and update values as needed. Only variables prefixed with `EXPO_PUBLIC_` are exposed to the application bundle; never put private secrets in these variables.
