import { describe, expect, it } from "vitest";
import { recommendWireSize } from "@/lib/calculations/wireSizing";
import type { ManufacturerCableSpec } from "@/lib/data/manufacturerCables";

describe("recommendWireSize (NEC)", () => {
  it("picks the smallest conductor that satisfies ampacity and voltage drop", () => {
    const result = recommendWireSize({
      standard: "NEC",
      voltage: 120,
      currentAmps: 20,
      lengthFt: 50,
      phase: "single",
      material: "copper",
      tempRating: 75,
    });

    // 12 AWG satisfies ampacity (25A >= 20A) but its voltage drop at 50ft
    // is 3.22% (> 3% default max), so 10 AWG (2.02%) is required instead.
    expect(result.meetsAmpacity).toBe(true);
    expect(result.meetsVoltageDrop).toBe(true);
    expect(result.recommendedSize).toBe("10");
    expect(result.ampacitySource).toBe("NEC Table 310.16 / 310.15(B)(16)");
    expect(result.warnings).toEqual([]);
  });

  it("steps up a size when ambient and grouping derating reduce ampacity below the load", () => {
    const baseline = recommendWireSize({
      standard: "NEC",
      voltage: 120,
      currentAmps: 24,
      lengthFt: 20,
      phase: "single",
      material: "copper",
      tempRating: 75,
    });

    const derated = recommendWireSize({
      standard: "NEC",
      voltage: 120,
      currentAmps: 24,
      lengthFt: 20,
      phase: "single",
      material: "copper",
      tempRating: 75,
      ambientTempBand: "41-45", // 0.88 factor
      numConductors: 7, // 0.7 factor
    });

    expect(derated.deratingFactors.combined).toBeCloseTo(0.88 * 0.7, 6);
    expect(derated.deratingSources.length).toBeGreaterThan(0);
    // Heavier derating should never choose a smaller physical conductor —
    // AWG numbers run the opposite direction (smaller number = larger wire).
    expect(Number(derated.recommendedSize)).toBeLessThanOrEqual(
      Number(baseline.recommendedSize)
    );
  });

  it("flags when the load exceeds the largest tabulated conductor", () => {
    const result = recommendWireSize({
      standard: "NEC",
      voltage: 480,
      currentAmps: 10000,
      lengthFt: 10,
      phase: "three",
      material: "copper",
      tempRating: 90,
    });

    expect(result.meetsAmpacity).toBe(false);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("uses a manufacturer dataset entry to override the generic table", () => {
    const manufacturerDataset: ManufacturerCableSpec[] = [
      {
        manufacturer: "Acme",
        partNumber: "Acme-THHN-10",
        source: "Acme THHN Datasheet Rev 3",
        standard: "NEC",
        conductorMaterial: "copper",
        awgOrMm2: "10",
        insulation: "THHN",
        tempRatingC: 90,
        ampacity: 999, // deliberately implausible so the override is unmistakable
      },
    ];

    // At 50A, 14/12 AWG fail ampacity on the generic table (20A/25A), and
    // 10 AWG only reaches 999A via the manufacturer override — so picking
    // "10" here proves the override, not just the generic table, was used.
    const result = recommendWireSize({
      standard: "NEC",
      voltage: 120,
      currentAmps: 50,
      lengthFt: 10,
      phase: "single",
      material: "copper",
      tempRating: 75,
      manufacturerDataset,
    });

    expect(result.recommendedSize).toBe("10");
    expect(result.baseAmpacity).toBe(999);
    expect(result.ampacitySource).toContain("Acme");
    expect(result.meetsAmpacity).toBe(true);
    expect(result.meetsVoltageDrop).toBe(true);
  });
});

describe("recommendWireSize (IEC)", () => {
  it("picks the smallest cross-section that satisfies ampacity and voltage drop", () => {
    const result = recommendWireSize({
      standard: "IEC",
      voltage: 230,
      currentAmps: 16,
      lengthM: 15,
      phase: "single",
      material: "copper",
      insulation: "pvc",
    });

    // 1.5mm2 already satisfies both ampacity (19.5A >= 16A) and voltage
    // drop (2.40% at 15m), so it's the correct (smallest) recommendation.
    expect(result.meetsAmpacity).toBe(true);
    expect(result.meetsVoltageDrop).toBe(true);
    expect(result.recommendedSize).toBe("1.5");
    expect(result.ampacitySource).toContain("IEC 60364-5-52");
  });

  it("applies power factor to voltage drop", () => {
    const unityPf = recommendWireSize({
      standard: "IEC",
      voltage: 230,
      currentAmps: 16,
      lengthM: 15,
      phase: "single",
      material: "copper",
      insulation: "pvc",
      powerFactor: 1,
    });

    const lowPf = recommendWireSize({
      standard: "IEC",
      voltage: 230,
      currentAmps: 16,
      lengthM: 15,
      phase: "single",
      material: "copper",
      insulation: "pvc",
      powerFactor: 0.8,
    });

    expect(lowPf.voltageDropVolts).toBeLessThan(unityPf.voltageDropVolts);
  });
});
