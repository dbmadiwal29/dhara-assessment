import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  MotorInsuranceServiceError,
  calculateMotorInsurancePremium,
} from "./services/motorInsuranceService.js";
import type { AppOptions } from "./interfaces/app.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(currentDir, "../../client/dist");

export function createApp({
  serveClient = process.env.NODE_ENV === "production",
}: AppOptions = {}) {
  const app = express();
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(express.json({ limit: "16kb" }));

  app.use(
    "/api",
    rateLimit({
      windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
      limit: Number(process.env.RATE_LIMIT_MAX) || 100,
      standardHeaders: "draft-7",
      legacyHeaders: false,
    }),
  );

  // Health check
  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "ok" });
  });

  // Motor insurance quote route
  app.post(
    "/api/motor-insurance/quote",
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const amount = calculateMotorInsurancePremium(_req.body);
        return res.status(200).json({ amount, currency: "AUD" });
      } catch (error: unknown) {
        return next(error);
      }
    },
  );

  // Serve React frontend in production
  if (serveClient) {
    app.use(express.static(clientDist));

    app.get("*", (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith("/api/")) {
        return next();
      }

      res.sendFile(path.join(clientDist, "index.html"));
    });
  }

  // Global error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    // Log the actual error for server-side debugging
    if (err instanceof MotorInsuranceServiceError) {
      console.error("Motor insurance service error:", {
        name: err.name,
        code: err.code,
        statusCode: err.statusCode,
        message: err.message,
        stack: err.stack,
      });
      return res.status(err.statusCode).json({
        code: err.code,
        message: err.message,
      });
    } else {
      console.error("Unhandled server error:", err);
    }

    // Return a generic error response to the frontend
    return res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "Something went wrong. Please try again later.",
    });
  });

  return app;
}
