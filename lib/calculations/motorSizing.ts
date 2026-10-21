import {
  getNecThreePhaseFlc,
  getNecSinglePhaseFlc,
} from "@/lib/data/motorFlc";
import {
  necMotorProtectionPercent,
  necProtectionLabels,
  getNextNecBreakerSize,
  getNecOverloadPercent,
  getNextIecBreakerSize,
  getIecOverloadPercent,
  type NecProtectionType,
} from "@/lib/data/motorProtection";
import { iecAmbientTempCorrection, type NecInstallationMethod, type IecInstallationMethod } from "@/lib/data/deratingFactors";
import { necAmbientTempCorrection, type TempRating } from "@/lib/data/necAmpacity";
import {
  recommendWireSize,
  type WireSizingResult,
} from "@/lib/calculations/wireSizing";
import type { ConductorMaterial, Phase } from "@/lib/calculations/voltageDrop";

// NEC 430.22: branch-circuit conductors for a single continuous-duty motor
// must have an ampacity of at least 125% of FLC.
const NEC_CONDUCTOR_SIZING_MARGIN = 1.25;
// Applied here for IEC as a conservative design-current margin consistent
// with the same continuous-duty practice; not a literal IEC 60364 clause.
const IEC_CONDUCTOR_SIZING_MARGIN = 1.25;

const DEFAULT_NEC_STARTING_MULTIPLIER = 6;
const DEFAULT_IEC_STARTING_MULTIPLIER = 7;
const DEFAULT_IEC_POWER_FACTOR = 0.85;
const DEFAULT_IEC_EFFICIENCY = 0.9;

export interface NecMotorSizingInput {
  standard: "NEC";
  hp: number;
  voltage: number;
  phase: Phase;
  serviceFactor: number;
  protectionType?: NecProtectionType;
  startingCurrentMultiplier?: number;
  material: ConductorMaterial;
  tempRating: TempRating;
  lengthFt: number;
  ambientTempBand?: keyof (typeof necAmbientTempCorrection)[TempRating];
  numConductors?: number;
  installationMethod?: NecInstallationMethod;
  maxVoltageDropPercent?: number;
}

export interface IecMotorSizingInput {
  standard: "IEC";
  kw: number;
  voltage: number;
  phase: Phase;
  serviceFactor: number;
  powerFactor?: number;
  efficiency?: number;
  startingCurrentMultiplier?: number;
  material: ConductorMaterial;
  insulation: keyof typeof iecAmbientTempCorrection;
  lengthM: number;
  ambientTempBand?: keyof (typeof iecAmbientTempCorrection)["pvc"];
  numCircuits?: number;
  installationMethod?: IecInstallationMethod;
  maxVoltageDropPercent?: number;
}

export type MotorSizingInput = NecMotorSizingInput | IecMotorSizingInput;

export interface MotorSizingResult {
  standard: "NEC" | "IEC";
  flcAmps: number;
  flcSource: string;
  startingCurrentAmps: number;
  startingCurrentMultiplier: number;
  startingCurrentSource: string;
  breakerAmps: number;
  breakerBasisPercent: number;
  breakerSource: string;
  overloadAmps: number;
  overloadBasisPercent: number;
  overloadSource: string;
  wireSizing: WireSizingResult;
  warnings: string[];
}

export function recommendMotorSizing(input: MotorSizingInput): MotorSizingResult {
  if (input.standard === "NEC") {
    return recommendNecMotorSizing(input);
  }
  return recommendIecMotorSizing(input);
}

function recommendNecMotorSizing(input: NecMotorSizingInput): MotorSizingResult {
  const flcAmps =
    input.phase === "three"
      ? getNecThreePhaseFlc(input.hp, input.voltage)
      : getNecSinglePhaseFlc(input.hp, input.voltage);

  if (flcAmps === null) {
    throw new Error(
      `No NEC FLC table entry for ${input.hp} HP at ${input.voltage}V (${input.phase}-phase)`
    );
  }

  const flcSource = input.phase === "three" ? "NEC Table 430.250" : "NEC Table 430.248";

  const startingCurrentMultiplier =
    input.startingCurrentMultiplier ?? DEFAULT_NEC_STARTING_MULTIPLIER;
  const startingCurrentAmps = flcAmps * startingCurrentMultiplier;
  const startingCurrentSource =
    "Approximated at 6x FLC, typical of NEMA Design B locked-rotor current (NEC Table 430.251(B) " +
    "values vary by motor code letter — verify against the actual nameplate code letter).";

  const protectionType = input.protectionType ?? "inverse_time_breaker";
  const breakerBasisPercent = necMotorProtectionPercent[protectionType];
  const breakerAmps = getNextNecBreakerSize(flcAmps * (breakerBasisPercent / 100));
  const breakerSource = `NEC Table 430.52 — ${necProtectionLabels[protectionType]}`;

  const overloadBasisPercent = getNecOverloadPercent(input.serviceFactor);
  const overloadAmps = flcAmps * (overloadBasisPercent / 100);
  const overloadSource = "NEC 430.32(A)(1)";

  const wireSizing = recommendWireSize({
    standard: "NEC",
    voltage: input.voltage,
    currentAmps: flcAmps * NEC_CONDUCTOR_SIZING_MARGIN,
    lengthFt: input.lengthFt,
    phase: input.phase,
    material: input.material,
    tempRating: input.tempRating,
    ambientTempBand: input.ambientTempBand,
    numConductors: input.numConductors,
    installationMethod: input.installationMethod,
    maxVoltageDropPercent: input.maxVoltageDropPercent,
  });

  return {
    standard: "NEC",
    flcAmps,
    flcSource,
    startingCurrentAmps,
    startingCurrentMultiplier,
    startingCurrentSource,
    breakerAmps,
    breakerBasisPercent,
    breakerSource,
    overloadAmps,
    overloadBasisPercent,
    overloadSource,
    wireSizing,
    warnings: wireSizing.warnings,
  };
}

function recommendIecMotorSizing(input: IecMotorSizingInput): MotorSizingResult {
  const powerFactor = input.powerFactor ?? DEFAULT_IEC_POWER_FACTOR;
  const efficiency = input.efficiency ?? DEFAULT_IEC_EFFICIENCY;
  const powerWatts = input.kw * 1000;

  const flcAmps =
    input.phase === "three"
      ? powerWatts / (Math.sqrt(3) * input.voltage * powerFactor * efficiency)
      : powerWatts / (input.voltage * powerFactor * efficiency);

  const flcSource =
    `Calculated from rated power, voltage, assumed power factor (${powerFactor}) and ` +
    `efficiency (${efficiency}) consistent with IEC 60034-30-1 motor rating practice — IEC does ` +
    "not tabulate FLC the way NEC Table 430.250 does; verify against the motor's nameplate current.";

  const startingCurrentMultiplier =
    input.startingCurrentMultiplier ?? DEFAULT_IEC_STARTING_MULTIPLIER;
  const startingCurrentAmps = flcAmps * startingCurrentMultiplier;
  const startingCurrentSource =
    "Approximated at 7x FLC, a typical starting-current ratio (Ist/In) for standard IEC induction " +
    "motors (IEC 60034-12 starting classes vary — verify against the manufacturer datasheet).";

  const breakerBasisPercent = 250;
  const breakerAmps = getNextIecBreakerSize(flcAmps * (breakerBasisPercent / 100));
  const breakerSource =
    "Typical motor circuit-breaker sizing practice — verify against the specific breaker/contactor/" +
    "overload combination's IEC 60947-4-1 Type 2 coordination table.";

  const overloadBasisPercent = getIecOverloadPercent(input.serviceFactor);
  const overloadAmps = flcAmps * (overloadBasisPercent / 100);
  const overloadSource =
    "Typical thermal overload relay setting practice (IEC 60947-4-1) — set within the relay's own " +
    "adjustment range around FLC.";

  const wireSizing = recommendWireSize({
    standard: "IEC",
    voltage: input.voltage,
    currentAmps: flcAmps * IEC_CONDUCTOR_SIZING_MARGIN,
    lengthM: input.lengthM,
    phase: input.phase,
    material: input.material,
    insulation: input.insulation,
    ambientTempBand: input.ambientTempBand,
    numCircuits: input.numCircuits,
    installationMethod: input.installationMethod,
    maxVoltageDropPercent: input.maxVoltageDropPercent,
  });

  return {
    standard: "IEC",
    flcAmps,
    flcSource,
    startingCurrentAmps,
    startingCurrentMultiplier,
    startingCurrentSource,
    breakerAmps,
    breakerBasisPercent,
    breakerSource,
    overloadAmps,
    overloadBasisPercent,
    overloadSource,
    wireSizing,
    warnings: wireSizing.warnings,
  };
}
