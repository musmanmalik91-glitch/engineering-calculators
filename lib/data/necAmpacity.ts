// NEC Table 310.16 — Allowable ampacities of insulated conductors, 0-2000V,
// up to 3 current-carrying conductors in raceway/cable, 30°C ambient.
// Ampacity values in amperes.

export type ConductorMaterial = "copper" | "aluminum";
export type TempRating = 60 | 75 | 90;

export interface AmpacityRow {
  size: string; // AWG or kcmil, e.g. "12", "1/0", "250"
  copper: Record<TempRating, number>;
  aluminum: Record<TempRating, number> | null; // no aluminum below 12 AWG
}

export const necAmpacityTable: AmpacityRow[] = [
  { size: "14", copper: { 60: 15, 75: 20, 90: 25 }, aluminum: null },
  { size: "12", copper: { 60: 20, 75: 25, 90: 30 }, aluminum: { 60: 15, 75: 20, 90: 25 } },
  { size: "10", copper: { 60: 30, 75: 35, 90: 40 }, aluminum: { 60: 25, 75: 30, 90: 35 } },
  { size: "8", copper: { 60: 40, 75: 50, 90: 55 }, aluminum: { 60: 30, 75: 40, 90: 45 } },
  { size: "6", copper: { 60: 55, 75: 65, 90: 75 }, aluminum: { 60: 40, 75: 50, 90: 55 } },
  { size: "4", copper: { 60: 70, 75: 85, 90: 95 }, aluminum: { 60: 55, 75: 65, 90: 75 } },
  { size: "3", copper: { 60: 85, 75: 100, 90: 110 }, aluminum: { 60: 65, 75: 75, 90: 85 } },
  { size: "2", copper: { 60: 95, 75: 115, 90: 130 }, aluminum: { 60: 75, 75: 90, 90: 100 } },
  { size: "1", copper: { 60: 110, 75: 130, 90: 150 }, aluminum: { 60: 85, 75: 100, 90: 115 } },
  { size: "1/0", copper: { 60: 125, 75: 150, 90: 170 }, aluminum: { 60: 100, 75: 120, 90: 135 } },
  { size: "2/0", copper: { 60: 145, 75: 175, 90: 195 }, aluminum: { 60: 115, 75: 135, 90: 150 } },
  { size: "3/0", copper: { 60: 165, 75: 200, 90: 225 }, aluminum: { 60: 130, 75: 155, 90: 175 } },
  { size: "4/0", copper: { 60: 195, 75: 230, 90: 260 }, aluminum: { 60: 150, 75: 180, 90: 205 } },
  { size: "250", copper: { 60: 215, 75: 255, 90: 290 }, aluminum: { 60: 170, 75: 205, 90: 230 } },
  { size: "300", copper: { 60: 240, 75: 285, 90: 320 }, aluminum: { 60: 190, 75: 230, 90: 260 } },
  { size: "350", copper: { 60: 260, 75: 310, 90: 350 }, aluminum: { 60: 210, 75: 250, 90: 280 } },
  { size: "400", copper: { 60: 280, 75: 335, 90: 380 }, aluminum: { 60: 225, 75: 270, 90: 305 } },
  { size: "500", copper: { 60: 320, 75: 380, 90: 430 }, aluminum: { 60: 260, 75: 310, 90: 350 } },
];

export function getNecAmpacity(
  size: string,
  material: ConductorMaterial,
  tempRating: TempRating
): number | null {
  const row = necAmpacityTable.find((r) => r.size === size);
  if (!row) return null;
  const table = material === "copper" ? row.copper : row.aluminum;
  return table ? table[tempRating] : null;
}

// NEC Table 310.15(B)(1) — ambient temperature correction factors.
export const necAmbientTempCorrection: Record<TempRating, Record<string, number>> = {
  60: {
    "10-15": 1.29,
    "16-20": 1.22,
    "21-25": 1.15,
    "26-30": 1.08,
    "31-35": 1.0,
    "36-40": 0.91,
    "41-45": 0.82,
    "46-50": 0.71,
    "51-55": 0.58,
    "56-60": 0.41,
  },
  75: {
    "10-15": 1.2,
    "16-20": 1.15,
    "21-25": 1.11,
    "26-30": 1.05,
    "31-35": 1.0,
    "36-40": 0.94,
    "41-45": 0.88,
    "46-50": 0.82,
    "51-55": 0.75,
    "56-60": 0.67,
  },
  90: {
    "10-15": 1.15,
    "16-20": 1.12,
    "21-25": 1.08,
    "26-30": 1.04,
    "31-35": 1.0,
    "36-40": 0.96,
    "41-45": 0.91,
    "46-50": 0.87,
    "51-55": 0.82,
    "56-60": 0.76,
  },
};

// Conductor resistance/reactance per NEC Chapter 9, Table 8 (DC resistance,
// uncoated copper and aluminum, ohms per 1000 ft at 75°C).
export const necConductorResistance: Record<
  string,
  { copper: number; aluminum: number }
> = {
  "14": { copper: 3.07, aluminum: 5.06 },
  "12": { copper: 1.93, aluminum: 3.18 },
  "10": { copper: 1.21, aluminum: 2.0 },
  "8": { copper: 0.764, aluminum: 1.26 },
  "6": { copper: 0.491, aluminum: 0.808 },
  "4": { copper: 0.308, aluminum: 0.508 },
  "3": { copper: 0.245, aluminum: 0.403 },
  "2": { copper: 0.194, aluminum: 0.319 },
  "1": { copper: 0.154, aluminum: 0.253 },
  "1/0": { copper: 0.122, aluminum: 0.201 },
  "2/0": { copper: 0.0967, aluminum: 0.159 },
  "3/0": { copper: 0.0766, aluminum: 0.126 },
  "4/0": { copper: 0.0608, aluminum: 0.1 },
  "250": { copper: 0.0515, aluminum: 0.0847 },
  "300": { copper: 0.0429, aluminum: 0.0707 },
  "350": { copper: 0.0367, aluminum: 0.0605 },
  "400": { copper: 0.0321, aluminum: 0.053 },
  "500": { copper: 0.0258, aluminum: 0.0424 },
};
