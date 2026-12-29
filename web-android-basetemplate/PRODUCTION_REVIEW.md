# Production Refactor Summary

## What changed

### Visual system
- Reworked the central design tokens into a modern navy / blue / teal glass system.
- Added adaptive light, dark and system theme behavior.
- Added `GlassSurface` for reusable translucent surfaces.
- Redesigned web shell: floating glass header, glass sidebar, profile menu, dark-mode control, ambient background accents and cleaner footer.
- Redesigned mobile tabs to use the same theme language.
- Redesigned login into a responsive professional glass experience.
- Updated React Native Paper colors so existing forms, dialogs, tables, chips and inputs automatically inherit the new visual language.
- Updated shared table sizing/radii through existing token architecture rather than duplicating styles screen-by-screen.

### Security and routing
- Added centralized role/path policy in `config/navigation.ts`.
- Applied the same access policy to mobile and web navigation.
- Removed the unused public `(auth)/create` user-creation route; protected `(app)/create-user` remains.
- Made root and auth routes session-aware.
- Centralized token/user persistence in `SessionService`.
- Improved Axios interceptor with bearer injection, multipart handling, 30-second timeout, single-flight refresh, retry-once protection and session invalidation after failed refresh.
- 403 responses no longer incorrectly behave like authentication failures.

### Reliability / cleanup
- Removed duplicate `app/global.css`.
- API base URL is now driven by `EXPO_PUBLIC_API_URL` with local fallback.
- `.env.example` added and local `.env` ignored from source control.
- Added `typecheck` and `web:export` npm scripts.
- Fixed original TypeScript errors in match log editing/export.
- Added missing match-log update operation while retaining local/websocket behavior.
- Fixed nullable player export handling.

## Validation

`tsc --noEmit` passes with zero errors after the refactor.

The uploaded ZIP contained platform-specific `node_modules` with missing executable/native optional packages (`eslint` permissions and LightningCSS Linux binding). For that reason the final delivery intentionally does not include `node_modules`. Run `npm ci` on the target machine/CI before lint/export/build.

## Production deployment recommendations

1. Set `EXPO_PUBLIC_API_URL` to an HTTPS API endpoint.
2. Keep secrets out of `EXPO_PUBLIC_*`; Expo public env variables are bundled into the client.
3. For stronger native token-at-rest protection, migrate the `SessionService` adapter to `expo-secure-store`. For web, prefer backend-issued Secure/HttpOnly/SameSite cookies when backend changes are possible.
4. Disable cleartext Android traffic for release builds once all endpoints use HTTPS.
5. Run `npm ci`, `npm run typecheck`, `npm run lint`, and `npm run web:export` in CI before EAS build/deployment.

## UI refinement pass — September 2026

This pass keeps the existing functional flows unchanged and focuses on global visual consistency:

- Replaced connected management filter segments with reusable separated pill filters across shared headers.
- Normalized chips/badges through `components/ui/AppChip.tsx` so tables, cards, tournament details and draw screens share consistent sizing, radius, typography and borders in light/dark mode.
- Reworked the expandable header search so its collapsed/expanded state stays vertically aligned with the primary action on all management screens.
- Redesigned the account-information dialog with an identity header, structured information rows and cleaner responsive spacing.
- Redesigned the shared confirmation/notification dialog; destructive confirmations now use clear error semantics and consistent button hierarchy on Teams, Tournaments, Officials, Matches and Users.
- Simplified the web application header to logo + divider + “Water Polo Management”.
- Added a defined outer border/background to the signed-in user control in the top-right header.
- TypeScript validation: `tsc --noEmit` passes after this refinement.
