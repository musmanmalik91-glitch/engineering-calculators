// Pure unit-conversion helpers. No UI, no I/O.

const MM2_PER_AWG_KCMIL: Record<string, number> = {
  "14": 2.08,
  "12": 3.31,
  "10": 5.26,
  "8": 8.37,
  "6": 13.3,
  "4": 21.2,
  "3": 26.7,
  "2": 33.6,
  "1": 42.4,
  "1/0": 53.5,
  "2/0": 67.4,
  "3/0": 85.0,
  "4/0": 107.2,
  "250": 126.7,
  "300": 152.0,
  "350": 177.3,
  "400": 202.7,
  "500": 253.4,
};

export function feetToMeters(feet: number): number {
  return feet * 0.3048;
}

export function metersToFeet(meters: number): number {
  return meters / 0.3048;
}

export function ohmsPerKmToOhmsPer1000Ft(ohmsPerKm: number): number {
  return ohmsPerKm * 0.3048;
}

export function awgOrKcmilToMm2(size: string): number | null {
  return MM2_PER_AWG_KCMIL[size] ?? null;
}

export function fahrenheitToCelsius(f: number): number {
  return ((f - 32) * 5) / 9;
}

export function celsiusToFahrenheit(c: number): number {
  return (c * 9) / 5 + 32;
}

const KG_PER_LB = 0.45359237;

export function kgToLb(kg: number): number {
  return kg / KG_PER_LB;
}

export function lbToKg(lb: number): number {
  return lb * KG_PER_LB;
}
