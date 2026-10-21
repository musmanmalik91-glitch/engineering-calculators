// Manufacturer cable datasheets. These can override generic NEC/IEC table
// ampacity values when a specific product's rated ampacity is known.
//
// To add a new manufacturer dataset (e.g. Pakistan Cables, Fast Cables,
// Leader), provide an array of `ManufacturerCableSpec` entries — one per
// cable size/material/insulation combination — citing the datasheet as
// `source`. `awgOrMm2` should match the generic table's size key exactly
// ("10", "4/0", etc. for NEC; "16", "25", etc. for IEC) so the wire-sizing
// lookup can find it. `standard` says which generic table this entry can
// override; use "both" only if the same ampacity is valid for either table
// (rare — usually keep NEC and IEC entries separate).

export type ManufacturerStandard = "NEC" | "IEC" | "both";

export interface ManufacturerCableSpec {
  manufacturer: string;
  partNumber: string;
  source: string; // datasheet title/URL for traceability
  standard: ManufacturerStandard;
  conductorMaterial: "copper" | "aluminum";
  awgOrMm2: string;
  insulation: string;
  tempRatingC: 60 | 70 | 75 | 90 | 105;
  ampacity: number;
  outerDiameterMm?: number;
  resistanceOhmsPerKm?: number; // AC/DC resistance at rated temp, for voltage-drop overrides
}

export const manufacturerCableSpecs: ManufacturerCableSpec[] = [
  {
    manufacturer: "Southwire",
    partNumber: "SIMpull THHN 12 AWG",
    source: "Southwire THHN/THWN-2 Technical Data Sheet",
    standard: "NEC",
    conductorMaterial: "copper",
    awgOrMm2: "12",
    insulation: "THHN/THWN-2",
    tempRatingC: 90,
    ampacity: 30,
    outerDiameterMm: 3.0,
  },
  {
    manufacturer: "Southwire",
    partNumber: "SIMpull THHN 10 AWG",
    source: "Southwire THHN/THWN-2 Technical Data Sheet",
    standard: "NEC",
    conductorMaterial: "copper",
    awgOrMm2: "10",
    insulation: "THHN/THWN-2",
    tempRatingC: 90,
    ampacity: 40,
    outerDiameterMm: 3.7,
  },
];

export function findManufacturerCable(
  dataset: ManufacturerCableSpec[],
  manufacturer: string,
  partNumber: string
): ManufacturerCableSpec | undefined {
  return dataset.find(
    (c) => c.manufacturer === manufacturer && c.partNumber === partNumber
  );
}

/**
 * Finds a manufacturer entry that can override the generic ampacity table
 * for a given standard/size/material. When multiple entries match (e.g.
 * several manufacturers for the same size), the first match in the dataset
 * wins — order the dataset by preference.
 */
export function findManufacturerAmpacityForSize(
  dataset: ManufacturerCableSpec[],
  params: {
    standard: "NEC" | "IEC";
    size: string;
    material: "copper" | "aluminum";
  }
): ManufacturerCableSpec | undefined {
  return dataset.find(
    (c) =>
      (c.standard === params.standard || c.standard === "both") &&
      c.awgOrMm2 === params.size &&
      c.conductorMaterial === params.material
  );
}
