# Solution

## Source of truth

This document describes the application as implemented in the repository. The active implementation is authoritative for architecture, behavior, configuration, and validation. The source files listed below are the source of truth; duplicate files whose names contain `copy` are not imported and must not be used as entry points.

- Frontend entry points: [client/src/main.tsx](./client/src/main.tsx) and [client/src/App.tsx](./client/src/App.tsx)
- Frontend API and validation: [client/src/api.ts](./client/src/api.ts)
- Frontend grouping and sorting: [client/src/groupBooks.ts](./client/src/groupBooks.ts)
- Frontend types: [client/src/interfaces.ts](./client/src/interfaces.ts)
- Backend app: [server/src/app.ts](./server/src/app.ts)
- Backend startup: [server/src/index.ts](./server/src/index.ts)
- Backend upstream integration: [server/src/services/bookService.ts](./server/src/services/bookService.ts)
- Backend types: [server/src/interfaces/owner.ts](./server/src/interfaces/owner.ts)

## Implemented architecture

The repository is a strict-TypeScript two-package application:

- `client/`: React 18, Vite, browser UI, and client-side payload validation.
- `server/`: Express, TypeScript, upstream API proxy, runtime response validation, security middleware, and optional production static hosting.
- The browser uses same-origin `/api/books` requests.
- In development, Vite listens on port `5173` and proxies `/api` and `/health` to Express on port `3001`.
- In production, Express listens on port `3001` by default and serves `client/dist` from the same origin.

Express is the only server process in production. The frontend must be built before it is started.

## Data contract

### Owner

```ts
interface Owner {
  name: string;
  age: number;
  books: Book[];
}
```

### Book

```ts
interface Book {
  name: string;
  type: "Hardcover" | "Paperback" | "Ebook" | "None";
}
```

The backend server also defines the mirrored contract in [server/src/interfaces/owner.ts](./server/src/interfaces/owner.ts).

The upstream and browser response shapes are not trusted implicitly:

- Backend validation checks the complete owner array, owner names, integer non-negative ages, book arrays, book names, and enum book types.
- Frontend validation independently rejects a non-array payload and invalid owner or book fields.
- The frontend trims valid owner and book names and trims valid book types before rendering.

## Request flow

1. React mounts and [client/src/App.tsx](./client/src/App.tsx) starts `fetchOwners()`.
2. [client/src/api.ts](./client/src/api.ts) sends `GET /api/books` with `Accept: application/json`.
3. Vite proxies the request in development, or Express handles it directly in production.
4. [server/src/app.ts](./server/src/app.ts) routes the request to [server/src/services/bookService.ts](./server/src/services/bookService.ts).
5. The backend reads `BOOKS_API_URL` and `UPSTREAM_TIMEOUT_MS`, calls the upstream API with an abort timeout, and validates its JSON response.
6. Express returns the validated `Owner[]` JSON payload to the browser.
7. [client/src/groupBooks.ts](./client/src/groupBooks.ts) separates owners into adults and children and applies the optional Hardcover filter.
8. React renders two groups, loading/error states, a Hardcover toggle, and a refresh action.

## Business rules

The implemented rules are:

- Owners aged 18 or older belong in the adults group.
- Owners younger than 18 belong in the children group.
- The default view includes every book type.
- `Hardcover` filtering is case-insensitive after trimming; `Hardcover`, `hardcover`, and other casing variants match.
- Book names are sorted alphabetically with:
  - base-sensitive comparison, so differences in letter case do not affect ordering;
  - numeric-aware comparison, so numbered titles sort naturally;
  - locale-aware behavior provided by `localeCompare`.
- Duplicate titles are retained because duplicate records can identify books owned by different owners.
- The UI associates each displayed title with its owner through the `title` attribute.

## Frontend behavior

[client/src/App.tsx](./client/src/App.tsx) owns:

- Initial loading;
- Abortable data loading and refresh;
- API error display;
- Retry behavior;
- Adult/children grouping;
- All/Hardcover filtering;
- Reset of the filter to `all` after a successful refresh.

A loading or failed refresh never leaves stale loading state after the active request is aborted. Request controllers are aborted during refresh and component unmount.

The UI includes:

- A responsive two-column-to-single-column layout;
- Separate empty states for each age group;
- Accessible loading and error announcements;
- A visually pressed state for the Hardcover filter;
- Keyboard-visible focus styles;
- Mobile layout behavior below `600px`.

## Backend behavior

### Routes

| Method | Path | Behavior |
|---|---|---|
| `GET` | `/health` | Returns `{ "status": "ok" }` with HTTP 200 |
| `GET` | `/api/books` | Returns validated owner/book data |

Any other route is served as `client/dist/index.html` only in production, except routes beginning with `/api/`.

### Middleware and security

The server:

- Disables the `X-Powered-By` header;
- Adds Helmet security headers;
- Parses JSON requests with a `16kb` limit;
- Applies a default API rate limit of 100 requests per 60 seconds to `/api`;
- Supports `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX` environment overrides.

### Upstream handling

[server/src/services/bookService.ts](./server/src/services/bookService.ts):

- Requires `BOOKS_API_URL`;
- Uses `UPSTREAM_TIMEOUT_MS`, defaulting to `30000` milliseconds;
- Calls the upstream API with `Accept: application/json`;
- Rejects an unsuccessful HTTP response;
- Rejects an empty upstream body;
- Rejects invalid JSON;
- Rejects an invalid owner/book structure;
- Clears the timeout in every completion path.

## Error handling

### Missing backend configuration

If `BOOKS_API_URL` is missing, `/api/books` returns HTTP `503`:

```json
{
  "error": "API_NOT_CONFIGURED",
  "message": "Set BOOKS_API_URL in server/.env."
}
```

### Backend service failures

The backend uses `BookServiceError` classifications for configuration, upstream HTTP, timeout, empty, JSON, and payload-format failures.

The global Express error handler logs the actual error and returns the generic response:

```json
{
  "code": "INTERNAL_SERVER_ERROR",
  "message": "Something went wrong. Please try again later."
}
```

This is the route-level response shape for uncategorized failures. `BookServiceError` values carry `code`, `statusCode`, and `message` internally and are logged with that context.

### Browser failures

The browser converts:

- Network failures into a connection error;
- Aborts into an `AbortError`;
- HTTP errors into the server's `message` when available;
- Invalid JSON into an invalid-JSON error;
- Invalid payload structures into descriptive `ApiError` messages.

## Configuration

Create [server/.env](./server/.env) from [server/.env.example](./server/.env.example).

| Variable | Purpose | Default |
|---|---|---|
| `BOOKS_API_URL` | Existing upstream owner/book API URL | Required |
| `UPSTREAM_TIMEOUT_MS` | Upstream fetch timeout | `30000` |
| `PORT` | Express listen port | `3001` |
| `NODE_ENV` | Set to `production` to serve `client/dist` | Development unless set |
| `RATE_LIMIT_WINDOW_MS` | API rate-limit window | `60000` |
| `RATE_LIMIT_MAX` | Maximum API requests per window | `100` |

The example file currently uses `UPSTREAM_TIMEOUT_MS=10000`, while the service code defaults to `30000` only when no valid override is provided.

## Setup and commands

Install dependencies at the repository root and in each package:

```powershell
npm install
npm install --prefix server
npm install --prefix client
```

Configure the server:

```powershell
Copy-Item server\.env.example server\.env
```

Set `BOOKS_API_URL` to the real upstream owner/book API.

### Development

Use two terminals:

```powershell
npm run dev:server
npm run dev:client
```

- Frontend: `http://localhost:5173`
- Backend and health route: `http://localhost:3001`
- API: `http://localhost:3001/api/books`

Vite proxying keeps the frontend request as same-origin `/api/books`.

### Production

```powershell
npm run build
npm start
```

- Frontend: `http://localhost:3001`
- Health route: `http://localhost:3001/health`
- API: `http://localhost:3001/api/books`

The build creates `server/dist` and `client/dist`.

## Validation

The repository has no test runner, test script, or lint script. The available repository-wide validation is:

```powershell
npm run build
```

This runs:

```powershell
npm run build:server
npm run build:client
```

There are no duplicate implementation or copy files in the active import graph. Files named `* copy.ts` or `* copy.tsx` must remain outside the active application entry points.
