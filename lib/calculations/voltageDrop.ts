import { necConductorResistance } from "@/lib/data/necAmpacity";
import { iecResistivity } from "@/lib/data/iecAmpacity";
import { metersToFeet } from "@/lib/calculations/units";

export type Phase = "single" | "three";
export type ConductorMaterial = "copper" | "aluminum";

export interface NecVoltageDropInput {
  standard: "NEC";
  wireSize: string; // AWG or kcmil, e.g. "10"
  material: ConductorMaterial;
  lengthFt: number;
  currentAmps: number;
  voltage: number;
  phase: Phase;
  /** cos(theta) of the load, 0 < powerFactor <= 1. Defaults to 1 (resistive). */
  powerFactor?: number;
  /** Overrides the table resistance (ohms/1000ft), e.g. from a manufacturer datasheet. */
  resistanceOverrideOhmsPer1000Ft?: number;
}

export interface IecVoltageDropInput {
  standard: "IEC";
  crossSectionMm2: number;
  material: ConductorMaterial;
  lengthM: number;
  currentAmps: number;
  voltage: number;
  phase: Phase;
  /** cos(theta) of the load, 0 < powerFactor <= 1. Defaults to 1 (resistive). */
  powerFactor?: number;
  /** Overrides the resistivity-derived resistance, e.g. from a manufacturer datasheet (ohms/km). */
  resistanceOverrideOhmsPerKm?: number;
}

export type VoltageDropInput = NecVoltageDropInput | IecVoltageDropInput;

export interface VoltageDropResult {
  voltageDropVolts: number;
  voltageDropPercent: number;
}

const PHASE_MULTIPLIER: Record<Phase, number> = {
  single: 2,
  three: Math.sqrt(3),
};

/**
 * NEC-style voltage drop using DC resistance per NEC Chapter 9 Table 8
 * (ohms per 1000 ft), one-way length in feet.
 *
 * Note: this applies `powerFactor` as a multiplier on resistance only
 * (Vd = multiplier * I * R * lengthFt * powerFactor). It does not account
 * for conductor reactance, so it will slightly understate drop for loads
 * with a low power factor on long runs of large conductors. For precise
 * reactance-inclusive results, supply `resistanceOverrideOhmsPer1000Ft`
 * from a manufacturer AC impedance datasheet.
 */
export function calculateNecVoltageDrop(
  input: NecVoltageDropInput
): VoltageDropResult {
  const resistancePerThousandFt =
    input.resistanceOverrideOhmsPer1000Ft ??
    necConductorResistance[input.wireSize]?.[input.material];
  if (resistancePerThousandFt === undefined) {
    throw new Error(`Unknown NEC wire size: ${input.wireSize}`);
  }

  const powerFactor = input.powerFactor ?? 1;
  const resistanceOhms = (resistancePerThousandFt / 1000) * input.lengthFt;
  const voltageDropVolts =
    PHASE_MULTIPLIER[input.phase] * input.currentAmps * resistanceOhms * powerFactor;
  const voltageDropPercent = (voltageDropVolts / input.voltage) * 100;

  return { voltageDropVolts, voltageDropPercent };
}

/**
 * IEC-style voltage drop using conductor resistivity (ohm·mm²/m) and
 * one-way length in meters. See the NEC function's note on `powerFactor`
 * and reactance — the same resistance-only approximation applies here.
 */
export function calculateIecVoltageDrop(
  input: IecVoltageDropInput
): VoltageDropResult {
  const powerFactor = input.powerFactor ?? 1;
  const resistanceOhms = input.resistanceOverrideOhmsPerKm
    ? (input.resistanceOverrideOhmsPerKm / 1000) * input.lengthM
    : (iecResistivity[input.material] * input.lengthM) / input.crossSectionMm2;
  const voltageDropVolts =
    PHASE_MULTIPLIER[input.phase] * input.currentAmps * resistanceOhms * powerFactor;
  const voltageDropPercent = (voltageDropVolts / input.voltage) * 100;

  return { voltageDropVolts, voltageDropPercent };
}

export function calculateVoltageDrop(input: VoltageDropInput): VoltageDropResult {
  if (input.standard === "NEC") {
    return calculateNecVoltageDrop(input);
  }
  return calculateIecVoltageDrop(input);
}

/** Convenience: run the NEC calculation using a length given in meters. */
export function calculateNecVoltageDropFromMeters(
  input: Omit<NecVoltageDropInput, "lengthFt"> & { lengthM: number }
): VoltageDropResult {
  const { lengthM, ...rest } = input;
  return calculateNecVoltageDrop({ ...rest, lengthFt: metersToFeet(lengthM) });
}
