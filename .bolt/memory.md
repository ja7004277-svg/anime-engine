# Project memory

## Product intent & audience

- Expo-based mobile app (targeting Android distribution via APK).
- Now also targets web/PWA distribution for installable offline use.
- User communicates in Arabic; building for Arabic-speaking end users.

## Brand personality & voice

- Assistant communicates in Arabic (formal, direct tone).
- Explanations are step-oriented and practical.

## Visual design & UX direction

- Offline fallback screen is in Arabic.
- App is installable to home screen as a standalone PWA.
- No broader design system, palette, or typography details inferred yet.

## Decisions, constraints & rationale

- Framework: Expo (React Native), with web/PWA output enabled.
- PWA files added: `manifest.json`, service worker, offline fallback page, SW registration in app.
- Service worker caches pages, images, and CSS/JS assets; app loads from cache when offline.
- App must be opened once online to prime the cache before offline use.
- Install path: browser menu → "Add to Home screen".
- App was previously reported as functionally ready but not yet built or published.
- No APK or download link exists yet; requires Expo EAS Build.
- Bolt does not produce a ready APK link inline; project download + external EAS build required.
- Referenced Bolt support doc for Android builds: `https://support.bolt.new/integrations/expo#build-for-android`.

## Open questions & assumptions

- App name, iOS targeting, and store vs. direct APK distribution still unclear.
- No EAS project ID, credentials, or build profile details confirmed yet.
- Cache versioning/invalidation strategy for service worker not detailed.
- Design system, screens, and full feature set not yet described in memory.