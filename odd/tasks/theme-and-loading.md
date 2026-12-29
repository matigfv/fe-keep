# Theme transition and loading states

Objective: port the fe-movements dark mode reveal effect and stop the "No data" flash while loading.
Route: direct inline (small, understood edits). Checks: tsc, lint, existing tests.

- [x] T1 Theme toggle with view-transition reveal (ThemeProvider, index.css, App tokens)
- [x] T2 Spinner while workspace/tree/list queries load

Evidence: tsc and eslint clean, vitest 182/182. Not checked visually.

- [x] T3 Fix critique findings (load errors, touch actions, narrow layout, trash copy, keyboard menu, upload button, locale, polish)
Evidence: tsc, eslint, vitest 182/182. Not checked visually.

- [x] T4 Fix settings crash on null members (test first) and visual redesign (cards, sidebar, header, mobile)
Evidence: RED then GREEN on settings test; tsc, eslint, vitest 183/183; checked in browser desktop and 375px.

- [x] T5 Critique follow-up: two-line names, mobile header search, 44px touch controls, theme follows system, tinted icons, mobile title row, sort menu, footer to Help, header drawer removed
Evidence: tsc, eslint, vitest 183/183; checked in browser at 375px and 1280px.
