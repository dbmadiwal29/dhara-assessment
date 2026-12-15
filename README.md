# Owners and Books Application – Implementation Summary

## 1. Application overview

The application consists of two separate projects:

- **Frontend:** React, TypeScript and Vite.
- **Backend:** Node.js, Express and TypeScript.
- **API integration:** Express communicates with the existing Books API and provides data to the React frontend through `/api/books`.
- **Data processing:** Books are grouped by owner age:
  - Adults: 18 years and above.
  - Children: Below 18 years.
- **Sorting:** Books are sorted alphabetically within each group.
- **Filtering:** Users can view all books or Hardcover books only.
- **Error handling:** Handles API failures, invalid responses, timeouts and retry attempts.
- **Security:** Uses Helmet security headers and rate limiting.
- **Validation:** Validates API response data at runtime before processing it.

## 2. Project structure

```text
dhara-assessment/
├── client/                 # React + TypeScript + Vite
│   ├── src/
│   │   ├── api.ts          # Calls local /api/books
│   │   ├── App.tsx
│   │   ├── groupBooks.ts
│   │   ├── main.tsx
│   │   ├── styles.css
│   │   └── interfaces.ts
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/                 # Express proxy
│   ├── src/
│   │   ├── interfaces/
│   │       ├── app.ts
│   │       ├── owner.ts
│   │   ├── services/
│   │       ├── bookService.ts
│   │   ├── app.ts
│   │   └── index.ts
│   └── .env.example
├── package.json
└── README.md
```

## 3. Running in development

The frontend and backend run independently during development.

### Step 1 – Install dependencies

From the project root:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### Step 2 – Configure environment variables

In `server/.env`:

```env
NODE_ENV=development
BOOKS_API_URL=your_existing_books_api_url
UPSTREAM_TIMEOUT_MS=10000
```

### Step 3 – Start the backend

```bash
npm run dev:server
```

### Step 4 – Start the frontend

Open another terminal at the project root:

```bash
npm run dev:client
```

Access the frontend using the Vite development URL, usually:

`http://localhost:5173`

Vite proxies API requests to Express.

## 4. Running in production

In production, Express serves both the frontend and backend. Vite does not need to run separately.

### Step 1 – Configure environment variables

In `server/.env`:

```env
NODE_ENV=production
BOOKS_API_URL=your_existing_books_api_url
UPSTREAM_TIMEOUT_MS=10000
```

### Step 2 – Build both applications

From the project root:

```bash
npm run build
```

This executes:

- `npm run build:server` – compiles the Express backend.
- `npm run build:client` – builds the React frontend into `client/dist`.

### Step 3 – Start the application

```bash
npm start
```

Express starts and serves the compiled React frontend automatically.

Access the application using the Express server URL, for example:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3000/api/books`
- Health check: `http://localhost:3000/health`

The actual port depends on the server configuration.

## 5. Root `package.json` scripts

The root `package.json` contains the following commands:

```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "dev:server": "npm run dev --prefix server",
    "dev:client": "npm run dev --prefix client",
    "build:server": "npm run build --prefix server",
    "build:client": "npm run build --prefix client",
    "build": "npm run build:server && npm run build:client",
    "start:server": "npm start --prefix server",
    "start:client": "npm start --prefix client",
    "start": "npm run start --prefix server"
  }
}
```

## 6. Quick reference

| Task                         | Command                |
| ---------------------------- | ---------------------- |
| Start backend development    | `npm run dev:server`   |
| Start frontend development   | `npm run dev:client`   |
| Build backend                | `npm run build:server` |
| Build frontend               | `npm run build:client` |
| Build entire application     | `npm run build`        |
| Start server                 | `npm start:server`     |
| Start client                 | `npm start:client`     |
| Start production application | `npm start`            |

## 7. Important configuration notes

- Ensure `dotenv` is installed in the server project and loaded in `server/src/index.ts` before accessing environment variables:

  ```ts
  import "dotenv/config";
  ```

- Keep `.env` out of Git. Add a `server/.env.example` file with placeholder values so other developers know which variables are required.
- Ensure the Express production configuration serves the frontend build from `client/dist`.
- Ensure the server's TypeScript build outputs to `server/dist`, separately from the frontend build.

## 8. Production workflow at a glance

1. Run `npm run build` from the project root.
2. The server is compiled into `server/dist`.
3. The frontend is built into `client/dist`.
4. Run `npm start`.
5. Express serves the API and the compiled React frontend from the same server.

**In short:** Development requires two terminals to run the frontend and backend separately. Production requires one build command followed by one start command, with Express serving the entire application.
