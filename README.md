# Portland Insurance

Portland Insurance is a fictional Australian general insurer offering home, motor, and commercial insurance. This repository is a small technical demo for Portland: it currently implements a motor insurance premium quote API. It does not currently calculate home or commercial insurance quotes, and the frontend intentionally renders a blank page.

The quote formula is illustrative only. It is not an official Portland product, underwriting rule, or insurance price.

## Current functionality

- `POST /api/motor-insurance/quote` validates quote details and returns an illustrative annual premium in AUD.
- `GET /health` reports whether the Express server is running.
- Express uses Helmet security headers, a 16 KB JSON request limit, and rate limiting on `/api`.
- In production, Express can serve the built frontend from the same origin.

## Technology

- **Frontend:** React, TypeScript, and Vite.
- **Backend:** Node.js, Express, and TypeScript.
- **Validation:** Quote input is validated in the backend before calculation.

## Project structure

```text
dhara-assessment/
├── client/                         # React + TypeScript + Vite frontend
│   └── src/
│       ├── App.tsx                 # Currently renders a blank page
│       ├── api.ts                  # Browser API client
│       ├── interfaces.ts           # Frontend data types
│       └── main.tsx                # Frontend entry point
├── server/                         # Express API
│   ├── src/
│   │   ├── app.ts                  # Routes and middleware
│   │   ├── index.ts                # Server startup
│   │   ├── interfaces/
│   │   └── services/
│   │       └── motorInsuranceService.ts
│   └── .env.example
└── package.json                    # Root development/build scripts
```

## Motor quote API

Send a JSON request to `POST /api/motor-insurance/quote`:

```json
{
  "vehicleModel": "Toyota Corolla",
  "vehicleYear": 2022,
  "driverAge": 32,
  "coverageType": "comprehensive",
  "isNewCustomer": true
}
```

`vehicleModel` must be a non-empty string. `vehicleYear` must be an integer from 1900 through the current year, `driverAge` must be an integer from 16 through 100, and `coverageType` must be either `comprehensive` or `third-party`.

Successful responses have this shape:

```json
{
  "amount": 1234.56,
  "currency": "AUD"
}
```

The amount is calculated from a base premium of AUD 500 multiplied by these factors:

- **Vehicle model:** `1.5` if the model contains `sport` or `performance` (case-insensitive); otherwise `1.2` if it contains `suv` as a whole word; otherwise `1.0`.
- **Vehicle age:** `1 + min(current year - vehicle year, 15) × 0.02`, capping the age adjustment at 30%.
- **Driver age:** `1.25` for drivers under 25; `1.15` for drivers aged 70 or older; otherwise `1.0`.
- **Coverage:** `1.5` for comprehensive; `1.0` for third-party.

The final premium is rounded to two decimal places. The current service does not apply a customer-status discount. Invalid requests return HTTP 400 with a `code` and `message`.

## Development

Use Node.js 20 or later. Install dependencies from the repository root and in each package:

```powershell
npm install
npm install --prefix server
npm install --prefix client
```

Copy the example server configuration:

```powershell
cp server\.env.example server\.env
```

Start the backend and frontend in separate terminals:

```powershell
npm run dev:server
npm run dev:client
```

The Vite development server runs at `http://localhost:5173` and proxies `/api` and `/health` to Express at `http://localhost:3001`. The frontend currently renders blank; use the API endpoint directly to request a quote.

## Build and production

Build both packages from the repository root:

```powershell
npm run build
```

This runs the server and client builds. To serve the built frontend from Express, set `NODE_ENV=production` in `server/.env`, then start the server:

```powershell
npm start
```

The server listens on port `3001` by default. Override it with `PORT` in `server/.env`.

## Useful commands

| Task                          | Command                         |
| ----------------------------- | ------------------------------- |
| Start backend in development  | `npm run dev:server`            |
| Start frontend in development | `npm run dev:client`            |
| Build backend                 | `npm run build:server`          |
| Build frontend                | `npm run build:client`          |
| Build both packages           | `npm run build`                 |
| Run server tests              | `npm test --prefix server`      |
| Audit server dependencies     | `npm run audit --prefix server` |
| Start production server       | `npm start`                     |
