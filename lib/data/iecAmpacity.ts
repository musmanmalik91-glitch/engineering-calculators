// IEC 60364-5-52 Table B.52.2 — Current-carrying capacities for
// PVC-insulated copper/aluminum cables, Method C (clipped direct), 30°C
// ambient, in amperes. Cross-sections in mm².

export type IecConductorMaterial = "copper" | "aluminum";

export interface IecAmpacityRow {
  crossSectionMm2: number;
  copper: number;
  aluminum: number;
}

export const iecAmpacityTable: IecAmpacityRow[] = [
  { crossSectionMm2: 1.5, copper: 19.5, aluminum: 15 },
  { crossSectionMm2: 2.5, copper: 27, aluminum: 20.5 },
  { crossSectionMm2: 4, copper: 36, aluminum: 28 },
  { crossSectionMm2: 6, copper: 46, aluminum: 36 },
  { crossSectionMm2: 10, copper: 63, aluminum: 49 },
  { crossSectionMm2: 16, copper: 85, aluminum: 66 },
  { crossSectionMm2: 25, copper: 112, aluminum: 83 },
  { crossSectionMm2: 35, copper: 138, aluminum: 103 },
  { crossSectionMm2: 50, copper: 168, aluminum: 125 },
  { crossSectionMm2: 70, copper: 213, aluminum: 160 },
  { crossSectionMm2: 95, copper: 258, aluminum: 195 },
  { crossSectionMm2: 120, copper: 299, aluminum: 226 },
  { crossSectionMm2: 150, copper: 344, aluminum: 261 },
  { crossSectionMm2: 185, copper: 392, aluminum: 298 },
  { crossSectionMm2: 240, copper: 461, aluminum: 352 },
  { crossSectionMm2: 300, copper: 530, aluminum: 406 },
];

export function getIecAmpacity(
  crossSectionMm2: number,
  material: IecConductorMaterial
): number | null {
  const row = iecAmpacityTable.find((r) => r.crossSectionMm2 === crossSectionMm2);
  if (!row) return null;
  return row[material];
}

// IEC 60364-5-52 — resistivity of conductor materials, ohm·mm²/m at 20°C.
export const iecResistivity: Record<IecConductorMaterial, number> = {
  copper: 0.017241,
  aluminum: 0.028264,
};
