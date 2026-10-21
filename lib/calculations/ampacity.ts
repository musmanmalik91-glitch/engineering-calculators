import {
  getNecAmpacity,
  necAmbientTempCorrection,
  type ConductorMaterial,
  type TempRating,
} from "@/lib/data/necAmpacity";
import { getIecAmpacity, type IecConductorMaterial } from "@/lib/data/iecAmpacity";

export interface NecAmpacityInput {
  standard: "NEC";
  size: string;
  material: ConductorMaterial;
  tempRating: TempRating;
  ambientTempBand?: keyof (typeof necAmbientTempCorrection)[TempRating];
}

export interface IecAmpacityInput {
  standard: "IEC";
  crossSectionMm2: number;
  material: IecConductorMaterial;
}

export type AmpacityInput = NecAmpacityInput | IecAmpacityInput;

export interface AmpacityResult {
  baseAmpacity: number;
  correctionFactor: number;
  correctedAmpacity: number;
}

export function calculateAmpacity(input: AmpacityInput): AmpacityResult {
  if (input.standard === "NEC") {
    const baseAmpacity = getNecAmpacity(input.size, input.material, input.tempRating);
    if (baseAmpacity === null) {
      throw new Error(
        `No NEC ampacity entry for size ${input.size} (${input.material}, ${input.tempRating}C)`
      );
    }
    const correctionFactor = input.ambientTempBand
      ? necAmbientTempCorrection[input.tempRating][input.ambientTempBand]
      : 1;
    return {
      baseAmpacity,
      correctionFactor,
      correctedAmpacity: baseAmpacity * correctionFactor,
    };
  }

  const baseAmpacity = getIecAmpacity(input.crossSectionMm2, input.material);
  if (baseAmpacity === null) {
    throw new Error(
      `No IEC ampacity entry for ${input.crossSectionMm2}mm2 (${input.material})`
    );
  }
  return { baseAmpacity, correctionFactor: 1, correctedAmpacity: baseAmpacity };
}
