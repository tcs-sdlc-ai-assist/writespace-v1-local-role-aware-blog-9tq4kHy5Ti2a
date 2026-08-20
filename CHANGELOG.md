# Changelog

All notable changes to WriteSpace are documented in this file.

## [1.0.0] - 2026-08-20

Initial release of the browser-local WriteSpace blogging demo.

### Added

- Public landing page with feature highlights, local post previews, and responsive navigation.
- Local account registration and login flows.
- Permanent demo Admin account using `admin` / `admin`.
- Password-free browser session records.
- Role-based navigation and client-side route guards for User and Admin experiences.
- Blog listing, reading, writing, editing, and deletion workflows.
- Post ownership controls that allow Users to manage their own posts and Admins to manage all posts.
- Admin dashboard with account and post statistics, quick actions, recent posts, and content management.
- User management for creating local User or Admin accounts and deleting eligible accounts.
- Protection against deleting the permanent Admin or the currently signed-in account.
- Responsive Tailwind CSS layouts, accessible labels, keyboard focus styles, semantic regions, and role-specific avatars.
- Deterministic synthetic fixture posts and a fixture account.
- Optional `VITE_REFERENCE_DATE` build-time configuration for deterministic fixture dates.
- Capacity limits of 10 local accounts and 100 local posts.
- Empty, loading, validation, not-found, and storage-failure states.
- React Testing Library and Vitest coverage for routing, authentication, permissions, storage, formatting, pages, and shared components.
- Vite production build and preview scripts.
- Vercel SPA rewrite artifact in `vercel.json` for direct navigation to client-side routes.
- Deployment documentation covering local validation, CI gates, static hosting, SPA fallback, and persistence boundaries.

### Local Storage

WriteSpace stores all mutable demo data in the current browser under these keys:

- `writespace_posts`: JSON array of post records.
- `writespace_users`: JSON array of local account records.
- `writespace_session`: password-free current session record.
- `writespace_seed_version`: fixture seed version marker.

Post records use the following schema:

- `id`: unique non-empty string.
- `title`: non-empty string.
- `content`: non-empty plain-text string.
- `createdAt`: canonical ISO 8601 timestamp.
- `authorId`: non-empty account identifier.
- `authorName`: non-empty display name.
- `authorRole`: `admin` or `user`.

Local account records use the following schema:

- `id`: unique non-empty string.
- `displayName`: non-empty string.
- `username`: unique non-empty username, compared case-insensitively.
- `password`: non-empty plain-text demo password.
- `role`: `admin` or `user`.
- `createdAt`: canonical ISO 8601 timestamp.

Session records use the following password-free schema:

- `userId`: non-empty account identifier.
- `username`: non-empty username.
- `displayName`: non-empty display name.
- `role`: `admin` or `user`.

### Resilience

- Safely handles unavailable, restricted, malformed, or unreadable browser storage.
- Validates and normalizes records read from local storage.
- Filters malformed records, duplicate post IDs, duplicate account IDs, and duplicate usernames.
- Rejects invalid or over-capacity collection writes without replacing existing data.
- Reports local persistence failures without incorrectly updating visible collections.
- Rolls back account creation when session persistence fails.
- Seeds fixtures once without replacing pre-existing post or account collections.
- Preserves posts and accounts when a session is cleared.
- Uses UUID-backed identifiers for newly created accounts and posts.
- Redirects unauthorized edit, delete, and Admin actions to an allowed route.

### Testing and Build

- Added Vite 5 with the React plugin for development and production builds.
- Added Vitest with a JSDOM environment.
- Added React Testing Library, `user-event`, and `jest-dom` assertions.
- Added deterministic UUID support for tests.
- Added Tailwind CSS and Autoprefixer build configuration.
- Added the following validation commands:
  - `npm test -- --run`
  - `npm run build`
  - `npm run preview`

### Security Limitations

- WriteSpace is a static, client-side demonstration and has no backend, database, or server-side authentication.
- Accounts, roles, posts, and sessions are stored only in browser `localStorage`.
- Demo passwords are stored as plain text and must not be used for real credentials.
- Client-side route guards, ownership checks, and Admin roles are user-interface controls, not security boundaries.
- Local data does not synchronize across browsers or devices.
- Clearing browser site data removes locally created accounts, sessions, and posts.
- Browser storage restrictions or quota failures can prevent persistence.
- Vite `VITE_*` values are embedded in public client assets and must not contain secrets.

### User Stories

- SCRUM-28368
- SCRUM-28369
- SCRUM-28370