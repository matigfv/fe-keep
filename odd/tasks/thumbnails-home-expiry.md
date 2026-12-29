# Thumbnails, home screen and document expiry

**Objective:** make Keep do something with the stored files.
**Scope:** fe-keep and api-keep, branches `feat/thumbnails-home-expiry` / `feat/thumbnails-expiry`. No push, no Pi changes. PWA rejected.
**Route:** direct inline.

## Tasks
- [x] T1 PDF thumbnails: `GET /v1/folders/{id}/thumbnail` (first page, cached, deleted on purge) and card preview
- [x] T2 Home: recent files above the root folders
- [x] T3 Document expiry date, reminder and "expiring soon" on home

## Checks
fe: tsc, eslint, vitest. api: `./gradlew test checkstyleMain checkstyleTest`.

Evidence: fe tsc, eslint, vitest 188/188; api gradlew test + checkstyle. Not run against a real backend or database. Expiry warnings are in-app only (no push or email).
