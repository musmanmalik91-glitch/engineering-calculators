import { awgOrKcmilToMm2, kgToLb } from "@/lib/calculations/units";

export type ConductorWeightMaterial = "copper" | "aluminum";

// Standard conductor material densities, grams per cubic centimeter.
export const conductorDensityGPerCm3: Record<ConductorWeightMaterial, number> = {
  copper: 8.96,
  aluminum: 2.7,
};

export interface ConductorWeightInput {
  crossSectionMm2: number;
  lengthM: number;
  numCores: number;
  material: ConductorWeightMaterial;
}

export interface ConductorWeightResult {
  weightKg: number;
  weightLb: number;
  crossSectionMm2: number;
  densityGPerCm3: number;
}

/**
 * Resolves a nominal conductor size to its cross-sectional area in mm².
 * NEC sizes are AWG/kcmil designators (e.g. "10", "4/0"); IEC sizes are
 * already a cross-section in mm² (e.g. "16", "25").
 */
export function resolveCrossSectionMm2(standard: "NEC" | "IEC", size: string): number {
  if (standard === "IEC") {
    const value = Number(size);
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error(`Invalid IEC cross-section: ${size}`);
    }
    return value;
  }

  const mm2 = awgOrKcmilToMm2(size);
  if (mm2 === null) {
    throw new Error(`Unknown NEC wire size: ${size}`);
  }
  return mm2;
}

/**
 * Conductor weight from cross-section, length, and core count:
 * volume (cm³) = crossSectionMm2 * lengthM (1 mm² * 1 m = 1 cm³),
 * mass (g) = volume * density, mass (kg) = mass (g) / 1000.
 */
export function calculateConductorWeight(
  input: ConductorWeightInput
): ConductorWeightResult {
  if (input.crossSectionMm2 <= 0) {
    throw new Error("Cross-section must be greater than zero.");
  }
  if (input.lengthM <= 0) {
    throw new Error("Length must be greater than zero.");
  }
  if (input.numCores <= 0 || !Number.isInteger(input.numCores)) {
    throw new Error("Number of cores must be a positive integer.");
  }

  const densityGPerCm3 = conductorDensityGPerCm3[input.material];
  const weightKg =
    (input.numCores * input.crossSectionMm2 * input.lengthM * densityGPerCm3) / 1000;

  return {
    weightKg,
    weightLb: kgToLb(weightKg),
    crossSectionMm2: input.crossSectionMm2,
    densityGPerCm3,
  };
}
