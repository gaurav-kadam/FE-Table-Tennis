# Table Tennis Management System

Cross-platform Expo Router application for Android, iOS and Web.

## Run locally

1. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`.
2. Run `npm ci`.
3. Run `npm start`, `npm run android`, `npm run ios`, or `npm run web`.

## Quality checks

- `npm run typecheck` — TypeScript validation.
- `npm run lint` — Expo ESLint rules.
- `npm run web:export` — production web export.

## Architecture

- `app/` — Expo Router route groups and platform layouts.
- `components/` — reusable domain and UI components.
- `config/navigation.ts` — centralized route/role policy.
- `context/` — authentication and loader composition.
- `services/api/` — Axios instance and request/response interceptors.
- `services/auth/` — authentication + session persistence abstraction.
- `theme/` — design tokens, Paper theme and shared table/form styles.
- `hooks/`, `stores/`, `utils/`, `constants/` — feature-neutral helpers.

## Security notes

The app now has centralized route authorization, one-flight token refresh, automatic bearer injection, FormData handling, session invalidation on failed refresh, and a 30s API timeout. API URLs are environment driven.

For a public production deployment, use HTTPS. For highest token-at-rest security on native builds, replace the `SessionService` storage adapter with `expo-secure-store`; for web, the strongest pattern is backend-issued Secure/HttpOnly/SameSite cookies. Those changes require backend/deployment coordination and are intentionally not forced here because this refactor preserves your current token contract.

## Packaging

Do not commit or share `node_modules`, `.expo`, `dist`, or build artifacts. The delivered ZIP intentionally excludes them; `npm ci` recreates dependencies from `package-lock.json`.
