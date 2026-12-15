type MotorInsurance = {
  policyNumber: string;
  vehicleRegistration: string;
  coverageType: string;
  provider: string;
};

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseMotorInsurances(payload: unknown): MotorInsurance[] {
  if (!Array.isArray(payload)) {
    throw new ApiError(
      "The server returned an unexpected response. Expected a list of policies.",
    );
  }

  return payload.map((policy, policyIndex) => {
    if (
      !isRecord(policy) ||
      typeof policy.policyNumber !== "string" ||
      !policy.policyNumber.trim() ||
      typeof policy.vehicleRegistration !== "string" ||
      !policy.vehicleRegistration.trim() ||
      typeof policy.coverageType !== "string" ||
      !policy.coverageType.trim() ||
      typeof policy.provider !== "string" ||
      !policy.provider.trim()
    ) {
      throw new ApiError(`Invalid motor insurance data at position ${policyIndex + 1}.`);
    }

    return {
      policyNumber: policy.policyNumber.trim(),
      vehicleRegistration: policy.vehicleRegistration.trim(),
      coverageType: policy.coverageType.trim(),
      provider: policy.provider.trim(),
    };
  });
}

export async function fetchMotorInsurances(
  signal?: AbortSignal,
): Promise<MotorInsurance[]> {
  let response: Response;

  try {
    response = await fetch("/api/motor-insurance", {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Could not connect to the application server. Please try again.",
    );
  }

  if (!response.ok) {
    let message = `The motor insurance service is currently unavailable. Please try again later.`;
    try {
      const body: { message?: string } = await response.json();
      if (body.message) message = body.message;
    } catch {
      // Use the HTTP status message when no JSON error body is available.
    }
    throw new ApiError(message);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("The application server returned invalid JSON.");
  }

  return parseMotorInsurances(payload);
}
