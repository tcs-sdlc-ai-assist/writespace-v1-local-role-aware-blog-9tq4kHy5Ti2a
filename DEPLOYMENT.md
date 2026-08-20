# WriteSpace Deployment Guide

WriteSpace is a client-side React single-page application built with Vite. It uses browser `localStorage` for demo accounts, sessions, and posts. It has no backend services, database, server-side authentication, or runtime secrets.

## Prerequisites

- Node.js 18 or later
- npm
- A static host that supports SPA fallback or rewrite rules

## Local Validation

Install dependencies:

```sh
npm install
```

Run the test suite:

```sh
npm test -- --run
```

Create a production build:

```sh
npm run build
```

The build output is written to `dist/`.

Preview the production build locally:

```sh
npm run preview
```

Vite prints the local preview URL. Open it in a browser and validate direct navigation to application routes such as:

- `/`
- `/login`
- `/register`
- `/blogs`
- `/blog/:id`
- `/write`
- `/edit/:id`
- `/admin`
- `/users`

Protected routes require a valid browser-local session. The permanent demo Admin credentials are `admin` / `admin`.

The preview server is for local validation only and is not a production server.

## Environment Variables

The application requires no runtime environment variables, secrets, API credentials, or service configuration.

An optional build-time reference date can be configured:

```sh
VITE_REFERENCE_DATE=2026-08-20 npm run build
```

`VITE_REFERENCE_DATE` must use the ISO `YYYY-MM-DD` format. It controls deterministic fixture dates. If it is absent or invalid, the application uses its built-in reference date.

Vite substitutes `VITE_*` values during the build. They are included in public client assets and must never contain secrets. Changing a build-time value requires rebuilding and redeploying the application.

## Vercel Deployment

The repository includes `vercel.json`:

```json
{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}
```

This rewrite sends every requested path to `index.html`. React Router then resolves the route in the browser. It is required for direct navigation and page refreshes on SPA routes such as `/blogs`, `/blog/:id`, and `/admin`.

Recommended Vercel project settings:

- Framework preset: Vite
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: repository root
- Runtime environment variables: none required

The rewrite does not bypass client-side route guards. Authentication and authorization in this demo are browser-local UI controls and are not a server security boundary.

## Manual Static-Host Deployment

To deploy to another static host:

1. Install dependencies with `npm install`.
2. Run `npm test -- --run`.
3. Run `npm run build`.
4. Upload the contents of `dist/` to the host's public web root.
5. Configure the host to serve `index.html` for all paths that do not match a static asset.
6. Ensure HTTPS is enabled.
7. Do not configure backend services or runtime secrets for this application.

Equivalent SPA fallback examples include:

- Netlify: add `/* /index.html 200` to a `_redirects` file.
- Apache: rewrite non-file and non-directory requests to `/index.html`.
- Nginx: use `try_files $uri $uri/ /index.html;`.
- Cloud storage/CDN hosting: configure the error or fallback document as `index.html`, while preserving successful static asset responses.

A host without SPA fallback may load `/` successfully but return a 404 when a user refreshes or directly opens a nested route.

The production build assumes deployment at the origin root. A subdirectory deployment requires matching Vite base-path and React Router basename changes, which are outside this guide's deployment procedure.

## Persistence and Service Boundaries

WriteSpace has no backend API, database, file storage service, identity provider, or synchronization service.

All mutable demo data is stored in the current browser's `localStorage`:

- Accounts and plain-text demo credentials
- Password-free session data
- Posts
- Fixture seed version

Consequences:

- Data does not synchronize across browsers or devices.
- Clearing site data removes locally created content and accounts.
- Redeploying static assets does not migrate or centrally remove browser-local data.
- Browser storage restrictions or quota failures can prevent persistence.
- Client-side Admin roles and protected routes are demonstration features, not production security controls.
- Real credentials and sensitive content must not be used.

## CI Build and Test Gates

CI must run against a clean checkout and fail the deployment when any required gate fails.

A minimal pipeline is:

```sh
npm install
npm test -- --run
npm run build
```

For deterministic dependency installation, use `npm ci` when a committed `package-lock.json` is available:

```sh
npm ci
npm test -- --run
npm run build
```

Required gates:

1. Dependency installation completes successfully.
2. The Vitest suite passes without skipped deployment-critical failures.
3. The Vite production build completes successfully.
4. The `dist/` directory is produced as the deployment artifact.
5. Deployment runs only after all preceding gates succeed.

CI must not inject secrets into `VITE_*` variables. Any optional `VITE_REFERENCE_DATE` value is public build-time configuration and should be pinned consistently when deterministic fixture dates are required.

A deployment job should publish only the generated `dist/` artifact and the host-specific routing configuration needed for SPA fallback.

## Scope Limitation: No Deployment Verification

Deployment verification is prohibited in this scope.

Do not perform or claim:

- A live Vercel or other hosting deployment
- Production URL, DNS, TLS, or CDN verification
- Live smoke tests or route checks against a deployed environment
- Browser-storage validation on a production origin
- Rollback, observability, uptime, or performance verification
- Confirmation that host-specific settings were applied successfully

This guide documents local validation, required CI gates, artifact creation, and expected host configuration only. Deployment execution and post-deployment verification require separate authorization and acceptance criteria.