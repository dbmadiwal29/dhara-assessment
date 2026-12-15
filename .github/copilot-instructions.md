# Copilot Instructions

## Project layout and runtime model

This is a two-package full-stack TypeScript application:

- `client/` is a React 18 + Vite frontend. The browser calls the same-origin endpoint `/api/books`; Vite proxies `/api` and `/health` to Express at `localhost:3001` during development.
- `server/` is an Express + TypeScript backend. It exposes `/health` and `/api/books`, validates the upstream response, and in production serves `client/dist` as the same web origin.
- The root `package.json` is the orchestration package. Individual package scripts live in `client/package.json` and `server/package.json`.

The active frontend entry points are `client/src/main.tsx` and `client/src/App.tsx`. Files named `* copy.ts` or `* copy.tsx` under `client/src/` are not imported and should not be treated as entry points.

## Environment and startup

Create `server/.env` from `server/.env.example` before starting the backend. Supported settings include:

- `BOOKS_API_URL`: upstream owner/book API.
- `UPSTREAM_TIMEOUT_MS`: upstream fetch timeout.
- `PORT`: Express port; defaults to `3001`.
- `NODE_ENV=production` enables serving `client/dist`.
- `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX` override the API rate limiter defaults.

Development normally uses two terminals:

```powershell
npm run dev:server
npm run dev:client
```

The Vite URL is `http://localhost:5173`; the Express server is `http://localhost:3001`.

Production build and start:

```powershell
npm run build
npm start
```

The default production URL is `http://localhost:3001`, with `/api/books` and `/health` on the same origin.

## Build and validation commands

Run from the repository root:

- `npm run build` - build server and client.
- `npm run build:server` - run `tsc` for `server/`; output goes to `server/dist`.
- `npm run build:client` - run `tsc -b && vite build` for `client/`; output goes to `client/dist`.
- `npm run dev:server` - watch and run the Express TypeScript source.
- `npm run dev:client` - run the Vite dev server.
- `npm start` or `npm run start:server` - run the compiled Express server.
- `npm run preview --prefix client` - preview the built frontend.

There is currently no test runner, test script, or lint script in any `package.json`. Therefore there is no single-test command and no repository lint command to invoke. Use `npm run build` as the available compile/build validation.

## Backend data flow

`server/src/index.ts` loads environment variables and starts `createApp()`. `server/src/app.ts` owns Express middleware, routes, static production hosting, and the global error handler.

The `/api/books` route delegates to `server/src/services/bookService.ts`:

1. Read `BOOKS_API_URL` and `UPSTREAM_TIMEOUT_MS` from the server environment.
2. Fetch the upstream API with an abort timeout.
3. Parse and validate the complete owner list.
4. Return `Owner[]` or throw a classified `BookServiceError`.

Keep route-level failures mapped through the global error handler. Preserve the existing JSON error shape:

- service/classification fields such as `code`, `statusCode`, and `message` on server-side errors
- generic `INTERNAL_SERVER_ERROR` for uncategorized failures
- a 503 configuration response for a missing `BOOKS_API_URL`

Type imports in server source use NodeNext/ESM `.js` suffixes (for example `./app.js`) even though the source files are `.ts`.

## Frontend data flow

`App.tsx` owns loading, error, refresh, and filter state. `api.ts`:

- fetches `/api/books`
- provides abort support
- parses and validates owner/book fields
- converts network, JSON, and HTTP failures into `ApiError`

`groupAndSortBooks()` in `groupBooks.ts` is the shared grouping/filtering implementation. It:

- places owners aged 18+ in `adults` and owners below 18 in `children`
- filters by case-insensitive `Hardcover` type before sorting
- sorts titles alphabetically with a base-sensitive, numeric-aware comparison
- retains duplicate book titles because ownership may differ

Update the shared types in `client/src/interfaces.ts` when changing the response shape. The server also has a separate mirrored set of owner/book types in `server/src/interfaces/owner.ts`, including the `BookTypes` enum.

## Repository conventions

- Use strict TypeScript in both packages.
- Keep upstream response validation in the backend service and browser payload validation in `client/src/api.ts`.
- In Express source, use NodeNext-compatible relative imports with `.js` extensions.
- Development requests should remain same-origin (`/api/books`) rather than embedding the upstream URL in the client.
- Frontend state and UI filtering belong in React/`groupBooks.ts`; do not duplicate grouping rules in the API or server unless the API contract genuinely requires it.
- In production, Express is the only server process: build `client/dist` before `npm start`.
