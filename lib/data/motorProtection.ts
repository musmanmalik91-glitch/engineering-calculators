// Motor branch-circuit protection reference data.
//
// NEC: Table 430.52 gives the maximum rating/setting of motor
// branch-circuit short-circuit protection as a percentage of FLC; Table
// 240.6(A) gives standard overcurrent device ampere ratings; 430.32(A)(1)
// sets overload protection at 125% of FLC for motors with a marked service
// factor of 1.15+ (or 40°C-rise or less), 115% otherwise.
//
// IEC has no single clause that plays the same role — motor starter
// (contactor + thermal overload relay) and circuit-breaker coordination is
// selected per IEC 60947-4-1 "Type 2" coordination tables, usually from the
// manufacturer's own tables for the specific breaker/contactor/overload
// combination. The percentages below are common design-practice defaults,
// not a literal code citation; always verify against the selected
// manufacturer's coordination tables.

export type NecProtectionType =
  | "non_time_delay_fuse"
  | "dual_element_fuse"
  | "instantaneous_trip_breaker"
  | "inverse_time_breaker";

export const necMotorProtectionPercent: Record<NecProtectionType, number> = {
  non_time_delay_fuse: 300,
  dual_element_fuse: 175,
  instantaneous_trip_breaker: 800,
  inverse_time_breaker: 250,
};

export const necProtectionLabels: Record<NecProtectionType, string> = {
  non_time_delay_fuse: "Non-time delay fuse (300% FLC)",
  dual_element_fuse: "Dual-element (time-delay) fuse (175% FLC)",
  instantaneous_trip_breaker: "Instantaneous-trip breaker (800% FLC)",
  inverse_time_breaker: "Inverse-time breaker (250% FLC)",
};

// NEC Table 240.6(A) — standard ampere ratings for fuses and inverse-time breakers.
export const necStandardBreakerSizes: number[] = [
  15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300,
  350, 400, 450, 500, 600, 700, 800, 1000, 1200, 1600, 2000,
];

export function getNextNecBreakerSize(amps: number): number {
  const match = necStandardBreakerSizes.find((size) => size >= amps);
  return match ?? necStandardBreakerSizes[necStandardBreakerSizes.length - 1];
}

/** NEC 430.32(A)(1): 125% of FLC for a service factor >= 1.15, else 115%. */
export function getNecOverloadPercent(serviceFactor: number): number {
  return serviceFactor >= 1.15 ? 125 : 115;
}

// Common IEC/IEC 60947-2 preferred circuit-breaker frame ratings.
export const iecStandardBreakerSizes: number[] = [
  16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250,
  1600,
];

export function getNextIecBreakerSize(amps: number): number {
  const match = iecStandardBreakerSizes.find((size) => size >= amps);
  return match ?? iecStandardBreakerSizes[iecStandardBreakerSizes.length - 1];
}

/**
 * Typical thermal overload relay setting as a percentage of FLC: close to
 * FLC for standard-duty motors, with a little extra margin when a service
 * factor above 1.0 is specified. Not a fixed IEC clause — check the
 * overload relay's own adjustment range.
 */
export function getIecOverloadPercent(serviceFactor: number): number {
  return serviceFactor > 1 ? 110 : 105;
}
