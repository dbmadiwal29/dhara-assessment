export interface MotorInsuranceQuoteRequest {
  vehicleModel: string;
  vehicleYear: number;
  driverAge: number;
  coverageType: "comprehensive" | "third-party";
  isNewCustomer?: boolean;
}
