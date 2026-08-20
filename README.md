# WriteSpace

WriteSpace is a static, browser-local blogging demonstration built with React and Vite. It supports local account registration, role-based navigation, post creation and management, and an Admin dashboard without a backend, database, or external service.

All mutable data is stored in the current browser using `localStorage`.

> **Demo-only warning**
>
> WriteSpace is not a production authentication or publishing system. Passwords are stored as plain text in browser storage. Client-side roles and route guards are user-interface controls, not security boundaries. Do not enter real credentials, sensitive information, or confidential content.

## Features

- Public landing page with feature highlights and local post previews.
- Local account registration and login.
- Permanent demo Admin account using `admin` / `admin`.
- Password-free browser session records.
- User and Admin role-based navigation.
- Client-side protected routes.
- Blog listing and full post reading.
- Plain-text post creation and editing.
- Ownership-based post controls:
  - Users can manage their own posts.
  - Admins can manage all posts.
- Post deletion with confirmation.
- Admin dashboard with:
  - Account and post statistics.
  - Quick actions.
  - Recent post management.
- User management with:
  - Local User and Admin account creation.
  - Account deletion controls.
  - Protection for the permanent Admin.
  - Protection for the currently signed-in account.
- Deterministic synthetic fixtures.
- Responsive Tailwind CSS layouts.
- Accessible labels, semantic regions, focus states, and role-specific avatars.
- Defensive validation for malformed or unavailable browser storage.
- Capacity limits of:
  - 10 local accounts, excluding the permanent built-in Admin.
  - 100 local posts.
- Empty, loading, validation, not-found, and storage-failure states.
- Automated tests with Vitest and React Testing Library.
- Static-host deployment support with SPA fallback configuration.

## Demo Admin

Use the permanent local Admin credentials:

- Username: `admin`
- Password: `admin`

The permanent Admin is built into the application and is not stored in `writespace_users`. It cannot be deleted.

## Tech Stack

- JavaScript and JSX
- React 18
- React DOM 18
- React Router DOM 6
- Vite 5
- Tailwind CSS 3
- PostCSS
- Autoprefixer
- PropTypes
- Vitest
- JSDOM
- React Testing Library
- Testing Library `user-event`
- Testing Library `jest-dom`

## Prerequisites

- Node.js 18 or later
- npm
- A modern browser with JavaScript and `localStorage` support

No backend, database, API credentials, runtime secrets, or external service configuration is required.

## Installation

Install dependencies from the repository root:

```sh
npm install
```

If a committed `package-lock.json` is available, CI environments may use:

```sh
npm ci
```

## Development

Start the Vite development server:

```sh
npm run dev
```

Open the local URL printed by Vite.

Changes to source files are reflected through Vite development updates.

## Testing

Run the test suite in watch mode:

```sh
npm test
```

Run the complete suite once:

```sh
npm test -- --run
```

Tests cover routing, authentication, role and ownership permissions, storage validation, formatting, pages, forms, and shared components.

No tests make external network requests.

## Production Build

Create a production build:

```sh
npm run build
```

The generated static application is written to `dist/`.

## Production Preview

Preview the generated build locally:

```sh
npm run preview
```

Vite prints the preview URL.

The preview server is intended only for local build validation. It is not a production server and does not verify a live deployment.

## Optional Reference Date

WriteSpace supports an optional public build-time reference date for deterministic synthetic fixture timestamps:

```sh
VITE_REFERENCE_DATE=2026-08-20 npm run build
```

The value must use the ISO `YYYY-MM-DD` format.

If the variable is absent or invalid, WriteSpace uses:

```text
2026-08-20
```

The application requires no secrets. Vite embeds every `VITE_*` value into public client assets, so sensitive values must never be assigned to these variables.

See `.env.example` for the supported configuration.

## Route Map

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page, features, and local post previews |
| `/login` | Public | Local account login |
| `/register` | Public | Local User account registration |
| `/blogs` | Authenticated | Browse all local posts |
| `/blog/:id` | Authenticated | Read a local post |
| `/write` | Authenticated | Create a local post |
| `/edit/:id` | Owner or Admin | Edit an eligible local post |
| `/admin` | Admin | View dashboard statistics and manage recent posts |
| `/users` | Admin | Create and delete eligible local accounts |

Additional routing behavior:

- Guests opening protected routes are redirected to `/login`.
- Non-Admin users opening Admin-only routes are redirected to `/blogs`.
- Authenticated users opening `/login` or `/register` are redirected to their role home.
- Unknown guest routes are redirected to `/`.
- Unknown User routes are redirected to `/blogs`.
- Unknown Admin routes are redirected to `/admin`.
- Unauthorized edit, delete, and Admin actions are redirected to an allowed route.

These checks run only in the browser and do not provide server-side authorization.

## Browser Storage

WriteSpace stores mutable demo data under four `localStorage` keys:

| Key | Value |
| --- | --- |
| `writespace_posts` | JSON array of post records |
| `writespace_users` | JSON array of local account records |
| `writespace_session` | Password-free current session record |
| `writespace_seed_version` | Synthetic fixture version marker |

### Post Schema

```json
{
  "id": "unique-non-empty-string",
  "title": "non-empty-string",
  "content": "non-empty-plain-text-string",
  "createdAt": "2026-08-20T12:00:00.000Z",
  "authorId": "account-identifier",
  "authorName": "display-name",
  "authorRole": "user"
}
```

Post fields:

- `id`: Unique non-empty string.
- `title`: Non-empty string.
- `content`: Non-empty plain-text string.
- `createdAt`: Canonical ISO 8601 timestamp.
- `authorId`: Non-empty account identifier.
- `authorName`: Non-empty author display name.
- `authorRole`: `admin` or `user`.

### Local Account Schema

```json
{
  "id": "unique-non-empty-string",
  "displayName": "Demo Writer",
  "username": "demo_writer",
  "password": "demo-only-password",
  "role": "user",
  "createdAt": "2026-08-20T12:00:00.000Z"
}
```

Account fields:

- `id`: Unique non-empty string.
- `displayName`: Non-empty display name.
- `username`: Unique non-empty username, compared case-insensitively.
- `password`: Non-empty plain-text demo password.
- `role`: `admin` or `user`.
- `createdAt`: Canonical ISO 8601 timestamp.

The username `admin` is reserved for the permanent Admin.

### Session Schema

```json
{
  "userId": "account-identifier",
  "username": "demo_writer",
  "displayName": "Demo Writer",
  "role": "user"
}
```

Session fields:

- `userId`: Non-empty account identifier.
- `username`: Non-empty username.
- `displayName`: Non-empty display name.
- `role`: `admin` or `user`.

Passwords are never included in session records.

## Storage Validation and Resilience

WriteSpace defensively handles browser storage by:

- Returning safe fallbacks when `localStorage` is unavailable or restricted.
- Catching storage read, write, and removal failures.
- Rejecting malformed JSON.
- Validating and normalizing stored records.
- Filtering invalid posts and accounts.
- Filtering duplicate post IDs.
- Filtering duplicate account IDs.
- Filtering duplicate usernames case-insensitively.
- Rejecting invalid or over-capacity collection writes.
- Avoiding visible collection updates when persistence fails.
- Rolling back account creation if session persistence fails.
- Preserving posts and accounts when only a session is cleared.
- Using UUID-backed identifiers for newly created accounts and posts.
- Seeding fixtures without replacing pre-existing collection values.

Browser storage may still fail because of browser policy, private browsing restrictions, disabled storage, or quota limits.

## Synthetic Fixtures

On the first storage read, WriteSpace initializes deterministic synthetic data when the corresponding collections do not already exist.

The initial fixtures include:

- One synthetic local User account:
  - Username: `synthetic_demo_user`
  - Password: `demo-only-password`
- Three synthetic posts:
  - `Welcome to WriteSpace`
  - `A Quiet Place for Local Notes`
  - `Ideas Worth Revisiting`
- One fixture seed marker with version `1`.

Fixture content is fictional and must not be interpreted as real user content.

Fixture timestamps are derived from `VITE_REFERENCE_DATE` or the built-in reference date. Once seeded, later application loads do not replace existing collections.

## Resetting Local Data

### Full Reset

To remove all local accounts, posts, and sessions and restore fixtures on the next application read:

1. Open the browser developer tools for the WriteSpace origin.
2. Open the Application or Storage panel.
3. Remove:
   - `writespace_posts`
   - `writespace_users`
   - `writespace_session`
   - `writespace_seed_version`
4. Reload the application.

Alternatively, clear all site data for the local or deployed origin.

A full reset permanently removes locally created content for that browser origin.

### Sign Out Without Deleting Content

Use the account menu and select **Logout**.

Logging out removes only `writespace_session`. Posts and local accounts remain available in browser storage.

### Keep Empty Collections

If the fixture marker remains current and the post or account collection is saved as an empty array, WriteSpace preserves the empty collection and does not recreate fixtures.

Removing only `writespace_seed_version` does not overwrite an existing post or account collection.

## PII Inventory

The application’s PII inventory contains exactly these fields:

| Field | Storage locations | Purpose |
| --- | --- | --- |
| `displayName` | Local account, session, and post author metadata | Displays the account or post author name |
| `username` | Local account and session | Identifies a local account during login and navigation |

Do not enter real personal data. Use fictional demo values only.

## Privacy Constraints

- All mutable data remains in the current browser origin.
- No application data is intentionally sent to a server.
- No analytics, telemetry, advertising, identity provider, or synchronization service is included.
- Data does not synchronize across browsers, profiles, devices, or origins.
- Clearing site data removes local accounts, posts, sessions, and fixture state.
- Redeploying static assets does not migrate or centrally delete browser-local data.
- Browser extensions, shared devices, local users, and anyone with developer-tools access may be able to inspect stored data.
- Local account passwords are stored as plain text.
- Posts are stored as plain text.
- Client-side Admin roles can be modified by anyone able to alter browser storage.
- Real credentials, personal information, secrets, and confidential writing must not be used.

## Accessibility Constraints

WriteSpace includes:

- Semantic landmarks and regions.
- Associated form labels.
- Accessible button and link names.
- Keyboard-visible focus styles.
- Keyboard-operable navigation and account menus.
- Escape-key support for closing the authenticated account menu.
- `aria-expanded`, `aria-controls`, and menu semantics where appropriate.
- Accessible validation and storage error messages.
- Role-distinct avatars with text alternatives.
- Non-color role and status cues.
- Responsive layouts for smaller screens.
- Reduced-motion handling for the decorative landing-page animation.
- Plain-text post rendering that preserves line breaks and wraps long content.

Known constraints:

- Native confirmation dialogs are used for destructive actions.
- Accessibility depends on browser, operating-system, and assistive-technology behavior.
- The project does not claim formal WCAG conformance or certification.
- No production assistive-technology audit is included in this repository.

## Project Structure

```text
writespace-local-blog/
├── .env.example
├── .gitignore
├── CHANGELOG.md
├── DEPLOYMENT.md
├── README.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
├── vite.config.js
├── vitest.config.js
└── src/
    ├── App.jsx
    ├── App.test.jsx
    ├── constants.js
    ├── index.css
    ├── main.jsx
    ├── components/
    │   ├── Avatar.jsx
    │   ├── BlogCard.jsx
    │   ├── Navbar.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── PublicNavbar.jsx
    │   ├── StatCard.jsx
    │   ├── UserRow.jsx
    │   └── *.test.jsx
    ├── pages/
    │   ├── AdminDashboard.jsx
    │   ├── Home.jsx
    │   ├── LandingPage.jsx
    │   ├── LoginPage.jsx
    │   ├── ReadBlog.jsx
    │   ├── RegisterPage.jsx
    │   ├── UserManagement.jsx
    │   ├── WriteBlog.jsx
    │   └── *.test.jsx
    ├── test/
    │   └── setup.js
    └── utils/
        ├── auth.js
        ├── auth.test.js
        ├── format.js
        ├── format.test.js
        ├── storage.js
        └── storage.test.js
```

## Static Deployment

WriteSpace builds to static files and requires a host that supports SPA fallback.

Production deployment should:

1. Install dependencies.
2. Run the complete test suite.
3. Create the Vite production build.
4. Publish the contents of `dist/`.
5. Rewrite unknown non-asset paths to `index.html`.
6. Serve the application over HTTPS.

The included `vercel.json` configures a Vercel SPA rewrite:

```json
{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}
```

Other static hosts must provide equivalent fallback behavior. Without it, direct navigation or refreshes on routes such as `/blogs`, `/blog/:id`, and `/admin` may return a host-level 404.

The production build assumes deployment at the origin root.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for:

- Local validation steps.
- CI build and test gates.
- Vercel configuration.
- Manual static-host guidance.
- Persistence boundaries.
- Deployment scope limitations.

No live deployment or production verification is included or claimed.

## Recommended CI Gates

A deployment pipeline should fail if any command fails:

```sh
npm install
npm test -- --run
npm run build
```

When a lockfile is committed, use:

```sh
npm ci
npm test -- --run
npm run build
```

Only the generated `dist/` artifact and required host routing configuration should be published.

## User Stories

- SCRUM-28368
- SCRUM-28370
- SCRUM-28369

## License

**Private and Proprietary**

Copyright © 2026. All rights reserved.

This software and its source code are private, confidential, and proprietary. No permission is granted to use, copy, modify, merge, publish, distribute, sublicense, sell, reverse engineer, or create derivative works from this software except under an explicit written agreement with the copyright owner.

Possession of or access to this repository does not grant an open-source license or any other intellectual-property rights. Unauthorized use or disclosure is prohibited.