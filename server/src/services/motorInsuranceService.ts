import type { MotorInsuranceQuoteRequest } from "../interfaces/motorInsurance.js";

export class MotorInsuranceServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string,
  ) {
    super(message);
    this.name = "MotorInsuranceServiceError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseQuoteRequest(value: unknown): MotorInsuranceQuoteRequest {
  if (
    !isRecord(value) ||
    typeof value.vehicleModel !== "string" ||
    !value.vehicleModel.trim() ||
    typeof value.vehicleYear !== "number" ||
    !Number.isInteger(value.vehicleYear) ||
    typeof value.driverAge !== "number" ||
    !Number.isInteger(value.driverAge) ||
    (value.coverageType !== "comprehensive" &&
      value.coverageType !== "third-party") ||
    ("isNewCustomer" in value && typeof value.isNewCustomer !== "boolean")
  ) {
    throw new MotorInsuranceServiceError(
      "Provide a vehicle model, vehicle year, driver age, and valid coverage type.",
      400,
      "INVALID_QUOTE_REQUEST",
    );
  }

  return {
    vehicleModel: value.vehicleModel.trim(),
    vehicleYear: value.vehicleYear,
    driverAge: value.driverAge,
    coverageType: value.coverageType,
    isNewCustomer: value.isNewCustomer === true,
  };
}

export function calculateMotorInsurancePremium(
  input: MotorInsuranceQuoteRequest,
  currentYear = new Date().getFullYear(),
): { amount: number; currency: string } {
  const request = parseQuoteRequest(input);

  if (
    request.vehicleYear < 1900 ||
    request.vehicleYear > currentYear ||
    request.driverAge < 16 ||
    request.driverAge > 100
  ) {
    throw new MotorInsuranceServiceError(
      "Vehicle year or driver age is outside the supported range.",
      400,
      "INVALID_QUOTE_REQUEST",
    );
  }

  const model = request.vehicleModel.toLowerCase();
  const modelFactor = /sport|performance/.test(model)
    ? 1.5
    : /\bsuv\b/.test(model)
      ? 1.2
      : 1;
  const vehicleAgeFactor =
    1 + Math.min(currentYear - request.vehicleYear, 15) * 0.02;
  const driverAgeFactor =
    request.driverAge < 25 ? 1.25 : request.driverAge >= 70 ? 1.15 : 1;
  const coverageFactor = request.coverageType === "comprehensive" ? 1.5 : 1;

  const amount =
    Math.round(
      500 *
        modelFactor *
        vehicleAgeFactor *
        driverAgeFactor *
        coverageFactor *
        (request.isNewCustomer ? 0.9 : 1) *
        100,
    ) / 100;

  return { amount, currency: "AUD" };
}
