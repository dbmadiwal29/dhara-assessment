# Solution

## Source of truth

This document describes the motor-insurance implementation as it exists in the repository. The active source files are authoritative for architecture, behavior, configuration, and validation.

- Backend app: [server/src/app.ts](./server/src/app.ts)
- Backend startup: [server/src/index.ts](./server/src/index.ts)
- Motor insurance quote service: [server/src/services/motorInsuranceService.ts](./server/src/services/motorInsuranceService.ts)
- Motor insurance quote types: [server/src/interfaces/motorInsurance.ts](./server/src/interfaces/motorInsurance.ts)

## Implemented architecture

The repository is a strict-TypeScript two-package application:

- `client/`: React 18 and Vite. The frontend currently renders a blank page.
- `server/`: Express and TypeScript. It validates quote requests, calculates premiums, exposes health and quote routes, applies security middleware, and can serve the built frontend in production.

In production, Express listens on port `3001` by default and serves `client/dist` from the same origin. The frontend must be built before the production server is started.

## Data contract

### Motor insurance quote request

```ts
interface MotorInsuranceQuoteRequest {
  vehicleModel: string;
  vehicleYear: number;
  driverAge: number;
  coverageType: "comprehensive" | "third-party";
  isNewCustomer?: boolean;
}
```

The request is validated directly by [server/src/services/motorInsuranceService.ts](./server/src/services/motorInsuranceService.ts).

### Motor insurance quote response

```json
{
  "amount": 1234.56,
  "currency": "AUD"
}
```

## Request flow

1. A client sends `POST /api/motor-insurance/quote` with a JSON quote request.
2. Vite proxies `/api` to Express during development; Express handles the same-origin route directly in production.
3. [server/src/app.ts](./server/src/app.ts) passes the request body to [server/src/services/motorInsuranceService.ts](./server/src/services/motorInsuranceService.ts).
4. The service validates the input and calculates the illustrative annual premium.
5. The route returns the amount and `AUD` currency.

## Validation rules

The quote request must contain:

- `vehicleModel`: a non-empty string.
- `vehicleYear`: an integer from `1900` through the current year.
- `driverAge`: an integer from `16` through `100`.
- `coverageType`: exactly `comprehensive` or `third-party`.
- `isNewCustomer`: optional; when provided, must be a boolean.

Invalid requests return HTTP `400` with a `Motor insurance service` validation error code and message.

## Business rules

The calculated premium starts with a base premium of `500 AUD`:

- Vehicle model:
  - `1.5` when the model contains `sport` or `performance`, case-insensitively.
  - `1.2` when the model contains `suv` as a whole word.
  - `1.0` for all other models.
- Vehicle age:
  - `1 + min(current year - vehicle year, 15) × 0.02`.
  - The adjustment is capped at `30%`.
- Driver age:
  - `1.25` for drivers under `25`.
  - `1.15` for drivers aged `70` or older.
  - `1.0` for drivers from `25` through `69`.
- Coverage:
  - `1.5` for comprehensive cover.
  - `1.0` for third-party cover.
- New-customer discount:
  - `0.9` when `isNewCustomer` is `true`.
  - `1.0` when `isNewCustomer` is `false` or omitted.

The final premium, after applying all factors, is rounded to two decimal places.

## Frontend behavior

The frontend is intentionally minimal:

- [client/src/App.tsx](./client/src/App.tsx) renders a blank page.
- No motor-insurance quote form or quote-result UI is currently implemented.

## Backend behavior

### Routes

| Method | Path                         | Behavior                                                                   |
| ------ | ---------------------------- | -------------------------------------------------------------------------- |
| `GET`  | `/health`                    | Returns `{ "status": "ok" }` with HTTP `200`.                              |
| `POST` | `/api/motor-insurance/quote` | Validates quote details and returns an illustrative annual premium in AUD. |

The production server serves `client/dist/index.html` for non-API routes. Routes beginning with `/api/` are handled by the API and its error middleware.

### Middleware and security

The server:

- Disables the `X-Powered-By` header.
- Adds Helmet security headers.
- Parses JSON requests with a `16kb` limit.
- Applies an API rate limit of `100` requests per `60` seconds by default.
- Supports `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX` environment overrides.

## Error handling

The backend uses `MotorInsuranceServiceError` for invalid quote requests:

- `statusCode`: HTTP status.
- `code`: machine-readable error code.
- `message`: human-readable explanation.

Invalid quote inputs return HTTP `400` with `code: "INVALID_QUOTE_REQUEST"`.

The global Express error handler logs the actual error and returns the generic response below for uncategorized failures:

```json
{
  "code": "INTERNAL_SERVER_ERROR",
  "message": "Something went wrong. Please try again later."
}
```

