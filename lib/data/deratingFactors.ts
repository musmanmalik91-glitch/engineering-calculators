// Derating factors for ampacity: ambient temperature, conductor grouping,
// and installation method. Values are the standard "textbook" factors
// commonly published alongside NEC 310.15 and IEC 60364-5-52; verify against
// the current code edition for stamped/permit work.

// --- NEC 310.15(C)(1) Table — adjustment factors for more than 3
// current-carrying conductors in a single raceway or cable. ---
export const necGroupingFactor: { maxConductors: number; factor: number }[] = [
  { maxConductors: 3, factor: 1.0 },
  { maxConductors: 6, factor: 0.8 },
  { maxConductors: 9, factor: 0.7 },
  { maxConductors: 20, factor: 0.5 },
  { maxConductors: 30, factor: 0.45 },
  { maxConductors: 40, factor: 0.4 },
  { maxConductors: Infinity, factor: 0.35 },
];

export function getNecGroupingFactor(numConductors: number): number {
  const row = necGroupingFactor.find((r) => numConductors <= r.maxConductors);
  return row ? row.factor : 0.35;
}

// --- IEC 60364-5-52 Table B.52.17 — grouping factors for multiple
// circuits/cables bunched together (single layer, touching). ---
export const iecGroupingFactor: { maxCircuits: number; factor: number }[] = [
  { maxCircuits: 1, factor: 1.0 },
  { maxCircuits: 2, factor: 0.8 },
  { maxCircuits: 3, factor: 0.7 },
  { maxCircuits: 4, factor: 0.65 },
  { maxCircuits: 6, factor: 0.57 },
  { maxCircuits: 9, factor: 0.5 },
  { maxCircuits: 16, factor: 0.41 },
  { maxCircuits: Infinity, factor: 0.38 },
];

export function getIecGroupingFactor(numCircuits: number): number {
  const row = iecGroupingFactor.find((r) => numCircuits <= r.maxCircuits);
  return row ? row.factor : 0.38;
}

// --- IEC 60364-5-52 Table B.52.14 — ambient air temperature correction
// factors for PVC-insulated (70°C) and XLPE/EPR-insulated (90°C) cables. ---
export const iecAmbientTempCorrection: Record<"pvc" | "xlpe", Record<string, number>> = {
  pvc: {
    "10-15": 1.17,
    "16-20": 1.12,
    "21-25": 1.06,
    "26-30": 1.0,
    "31-35": 0.94,
    "36-40": 0.87,
    "41-45": 0.79,
    "46-50": 0.71,
    "51-55": 0.61,
  },
  xlpe: {
    "10-15": 1.12,
    "16-20": 1.08,
    "21-25": 1.04,
    "26-30": 1.0,
    "31-35": 0.96,
    "36-40": 0.91,
    "41-45": 0.87,
    "46-50": 0.82,
    "51-55": 0.76,
  },
};

export function getIecAmbientFactor(
  insulation: "pvc" | "xlpe",
  band: keyof (typeof iecAmbientTempCorrection)["pvc"]
): number {
  return iecAmbientTempCorrection[insulation][band];
}

// --- Installation method factors, relative to each standard's table
// baseline (NEC Table 310.16 = conductors in raceway/cable; IEC Table
// B.52.2 = Method C, clipped direct). These are simplified multipliers for
// common installation scenarios, not a substitute for selecting the correct
// ampacity table/column for stamped designs. ---
export type NecInstallationMethod = "conduit" | "free_air" | "direct_buried";
export type IecInstallationMethod =
  | "method_a_enclosed_in_wall"
  | "method_b_enclosed_conduit"
  | "method_c_clipped_direct"
  | "method_d_buried";

export const necInstallationMethodFactor: Record<NecInstallationMethod, number> = {
  conduit: 1.0,
  free_air: 1.2,
  direct_buried: 0.9,
};

export const iecInstallationMethodFactor: Record<IecInstallationMethod, number> = {
  method_a_enclosed_in_wall: 0.85,
  method_b_enclosed_conduit: 0.95,
  method_c_clipped_direct: 1.0,
  method_d_buried: 0.9,
};

export function getNecInstallationMethodFactor(method: NecInstallationMethod): number {
  return necInstallationMethodFactor[method];
}

export function getIecInstallationMethodFactor(method: IecInstallationMethod): number {
  return iecInstallationMethodFactor[method];
}
