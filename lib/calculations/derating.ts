import { necAmbientTempCorrection, type TempRating } from "@/lib/data/necAmpacity";
import {
  getNecGroupingFactor,
  getIecGroupingFactor,
  getIecAmbientFactor,
  getNecInstallationMethodFactor,
  getIecInstallationMethodFactor,
  type NecInstallationMethod,
  type IecInstallationMethod,
  iecAmbientTempCorrection,
} from "@/lib/data/deratingFactors";

export interface NecDeratingInput {
  standard: "NEC";
  tempRating: TempRating;
  ambientTempBand?: keyof (typeof necAmbientTempCorrection)[TempRating];
  numConductors?: number; // current-carrying conductors in the same raceway/cable
  installationMethod?: NecInstallationMethod;
}

export interface IecDeratingInput {
  standard: "IEC";
  insulation: keyof typeof iecAmbientTempCorrection;
  ambientTempBand?: keyof (typeof iecAmbientTempCorrection)["pvc"];
  numCircuits?: number; // grouped circuits/cables bunched together
  installationMethod?: IecInstallationMethod;
}

export type DeratingInput = NecDeratingInput | IecDeratingInput;

export interface DeratingFactors {
  ambient: number;
  grouping: number;
  installationMethod: number;
  combined: number;
  citations: string[];
}

export function calculateDeratingFactors(input: DeratingInput): DeratingFactors {
  if (input.standard === "NEC") {
    const citations: string[] = [];

    const ambient = input.ambientTempBand
      ? necAmbientTempCorrection[input.tempRating][input.ambientTempBand]
      : 1;
    if (input.ambientTempBand) citations.push("NEC Table 310.15(B)(1)");

    const grouping = input.numConductors
      ? getNecGroupingFactor(input.numConductors)
      : 1;
    if (input.numConductors) citations.push("NEC Table 310.15(C)(1)");

    const installationMethod = input.installationMethod
      ? getNecInstallationMethodFactor(input.installationMethod)
      : 1;
    if (input.installationMethod) citations.push("NEC 310.10 installation method");

    return {
      ambient,
      grouping,
      installationMethod,
      combined: ambient * grouping * installationMethod,
      citations,
    };
  }

  const citations: string[] = [];

  const ambient = input.ambientTempBand
    ? getIecAmbientFactor(input.insulation, input.ambientTempBand)
    : 1;
  if (input.ambientTempBand) citations.push("IEC 60364-5-52 Table B.52.14");

  const grouping = input.numCircuits ? getIecGroupingFactor(input.numCircuits) : 1;
  if (input.numCircuits) citations.push("IEC 60364-5-52 Table B.52.17");

  const installationMethod = input.installationMethod
    ? getIecInstallationMethodFactor(input.installationMethod)
    : 1;
  if (input.installationMethod) citations.push("IEC 60364-5-52 Table B.52.1");

  return {
    ambient,
    grouping,
    installationMethod,
    combined: ambient * grouping * installationMethod,
    citations,
  };
}
