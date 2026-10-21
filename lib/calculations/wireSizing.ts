import { necAmpacityTable, necAmbientTempCorrection, type TempRating } from "@/lib/data/necAmpacity";
import { iecAmpacityTable } from "@/lib/data/iecAmpacity";
import {
  iecAmbientTempCorrection,
  type NecInstallationMethod,
  type IecInstallationMethod,
} from "@/lib/data/deratingFactors";
import {
  findManufacturerAmpacityForSize,
  type ManufacturerCableSpec,
} from "@/lib/data/manufacturerCables";
import { calculateDeratingFactors, type DeratingFactors } from "@/lib/calculations/derating";
import {
  calculateNecVoltageDrop,
  calculateIecVoltageDrop,
  type ConductorMaterial,
  type Phase,
} from "@/lib/calculations/voltageDrop";
import { ohmsPerKmToOhmsPer1000Ft } from "@/lib/calculations/units";

export interface NecWireSizingInput {
  standard: "NEC";
  voltage: number;
  currentAmps: number;
  lengthFt: number;
  phase: Phase;
  material: ConductorMaterial;
  powerFactor?: number;
  tempRating: TempRating;
  ambientTempBand?: keyof (typeof necAmbientTempCorrection)[TempRating];
  numConductors?: number;
  installationMethod?: NecInstallationMethod;
  maxVoltageDropPercent?: number;
  manufacturerDataset?: ManufacturerCableSpec[];
}

export interface IecWireSizingInput {
  standard: "IEC";
  voltage: number;
  currentAmps: number;
  lengthM: number;
  phase: Phase;
  material: ConductorMaterial;
  powerFactor?: number;
  insulation: keyof typeof iecAmbientTempCorrection;
  ambientTempBand?: keyof (typeof iecAmbientTempCorrection)["pvc"];
  numCircuits?: number;
  installationMethod?: IecInstallationMethod;
  maxVoltageDropPercent?: number;
  manufacturerDataset?: ManufacturerCableSpec[];
}

export type WireSizingInput = NecWireSizingInput | IecWireSizingInput;

export interface WireSizingResult {
  recommendedSize: string | null;
  standard: "NEC" | "IEC";
  material: ConductorMaterial;
  baseAmpacity: number;
  deratingFactors: DeratingFactors;
  ampacityAfterDerating: number;
  voltageDropVolts: number;
  voltageDropPercent: number;
  meetsAmpacity: boolean;
  meetsVoltageDrop: boolean;
  ampacitySource: string;
  voltageDropSource: string;
  deratingSources: string[];
  warnings: string[];
}

const DEFAULT_MAX_VOLTAGE_DROP_PERCENT = 3;

export function recommendWireSize(input: WireSizingInput): WireSizingResult {
  if (input.standard === "NEC") {
    return recommendNecWireSize(input);
  }
  return recommendIecWireSize(input);
}

function recommendNecWireSize(input: NecWireSizingInput): WireSizingResult {
  const maxVoltageDropPercent =
    input.maxVoltageDropPercent ?? DEFAULT_MAX_VOLTAGE_DROP_PERCENT;
  const deratingFactors = calculateDeratingFactors({
    standard: "NEC",
    tempRating: input.tempRating,
    ambientTempBand: input.ambientTempBand,
    numConductors: input.numConductors,
    installationMethod: input.installationMethod,
  });

  let lastEvaluated: WireSizingResult | null = null;

  for (const row of necAmpacityTable) {
    const materialTable = input.material === "copper" ? row.copper : row.aluminum;
    if (!materialTable) continue; // e.g. no aluminum conductor below 12 AWG

    const manufacturerEntry = input.manufacturerDataset
      ? findManufacturerAmpacityForSize(input.manufacturerDataset, {
          standard: "NEC",
          size: row.size,
          material: input.material,
        })
      : undefined;

    const baseAmpacity = manufacturerEntry?.ampacity ?? materialTable[input.tempRating];
    const ampacitySource = manufacturerEntry
      ? `${manufacturerEntry.manufacturer} ${manufacturerEntry.partNumber} (${manufacturerEntry.source})`
      : "NEC Table 310.16 / 310.15(B)(16)";

    const ampacityAfterDerating = baseAmpacity * deratingFactors.combined;

    const vd = calculateNecVoltageDrop({
      standard: "NEC",
      wireSize: row.size,
      material: input.material,
      lengthFt: input.lengthFt,
      currentAmps: input.currentAmps,
      voltage: input.voltage,
      phase: input.phase,
      powerFactor: input.powerFactor,
      resistanceOverrideOhmsPer1000Ft: manufacturerEntry?.resistanceOhmsPerKm
        ? ohmsPerKmToOhmsPer1000Ft(manufacturerEntry.resistanceOhmsPerKm)
        : undefined,
    });

    const meetsAmpacity = ampacityAfterDerating >= input.currentAmps;
    const meetsVoltageDrop = vd.voltageDropPercent <= maxVoltageDropPercent;

    const candidate: WireSizingResult = {
      recommendedSize: row.size,
      standard: "NEC",
      material: input.material,
      baseAmpacity,
      deratingFactors,
      ampacityAfterDerating,
      voltageDropVolts: vd.voltageDropVolts,
      voltageDropPercent: vd.voltageDropPercent,
      meetsAmpacity,
      meetsVoltageDrop,
      ampacitySource,
      voltageDropSource: manufacturerEntry
        ? `${manufacturerEntry.manufacturer} ${manufacturerEntry.partNumber} (${manufacturerEntry.source})`
        : "NEC Chapter 9, Table 8 (DC resistance)",
      deratingSources: deratingFactors.citations,
      warnings: [],
    };

    lastEvaluated = candidate;

    if (meetsAmpacity && meetsVoltageDrop) {
      return candidate;
    }
  }

  if (!lastEvaluated) {
    throw new Error(
      `No NEC ampacity table entries available for material "${input.material}"`
    );
  }

  return {
    ...lastEvaluated,
    warnings: [
      "No conductor size in the table satisfies both ampacity and voltage-drop targets; returning the largest size evaluated.",
    ],
  };
}

function recommendIecWireSize(input: IecWireSizingInput): WireSizingResult {
  const maxVoltageDropPercent =
    input.maxVoltageDropPercent ?? DEFAULT_MAX_VOLTAGE_DROP_PERCENT;
  const deratingFactors = calculateDeratingFactors({
    standard: "IEC",
    insulation: input.insulation,
    ambientTempBand: input.ambientTempBand,
    numCircuits: input.numCircuits,
    installationMethod: input.installationMethod,
  });

  let lastEvaluated: WireSizingResult | null = null;

  for (const row of iecAmpacityTable) {
    const size = String(row.crossSectionMm2);

    const manufacturerEntry = input.manufacturerDataset
      ? findManufacturerAmpacityForSize(input.manufacturerDataset, {
          standard: "IEC",
          size,
          material: input.material,
        })
      : undefined;

    const baseAmpacity = manufacturerEntry?.ampacity ?? row[input.material];
    const ampacitySource = manufacturerEntry
      ? `${manufacturerEntry.manufacturer} ${manufacturerEntry.partNumber} (${manufacturerEntry.source})`
      : "IEC 60364-5-52 Table B.52.2 (Method C)";

    const ampacityAfterDerating = baseAmpacity * deratingFactors.combined;

    const vd = calculateIecVoltageDrop({
      standard: "IEC",
      crossSectionMm2: row.crossSectionMm2,
      material: input.material,
      lengthM: input.lengthM,
      currentAmps: input.currentAmps,
      voltage: input.voltage,
      phase: input.phase,
      powerFactor: input.powerFactor,
      resistanceOverrideOhmsPerKm: manufacturerEntry?.resistanceOhmsPerKm,
    });

    const meetsAmpacity = ampacityAfterDerating >= input.currentAmps;
    const meetsVoltageDrop = vd.voltageDropPercent <= maxVoltageDropPercent;

    const candidate: WireSizingResult = {
      recommendedSize: size,
      standard: "IEC",
      material: input.material,
      baseAmpacity,
      deratingFactors,
      ampacityAfterDerating,
      voltageDropVolts: vd.voltageDropVolts,
      voltageDropPercent: vd.voltageDropPercent,
      meetsAmpacity,
      meetsVoltageDrop,
      ampacitySource,
      voltageDropSource: manufacturerEntry
        ? `${manufacturerEntry.manufacturer} ${manufacturerEntry.partNumber} (${manufacturerEntry.source})`
        : "IEC 60364-5-52 conductor resistivity",
      deratingSources: deratingFactors.citations,
      warnings: [],
    };

    lastEvaluated = candidate;

    if (meetsAmpacity && meetsVoltageDrop) {
      return candidate;
    }
  }

  if (!lastEvaluated) {
    throw new Error(
      `No IEC ampacity table entries available for material "${input.material}"`
    );
  }

  return {
    ...lastEvaluated,
    warnings: [
      "No conductor size in the table satisfies both ampacity and voltage-drop targets; returning the largest size evaluated.",
    ],
  };
}
