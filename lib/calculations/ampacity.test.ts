import { describe, expect, it } from "vitest";
import { calculateAmpacity } from "@/lib/calculations/ampacity";

describe("calculateAmpacity (NEC)", () => {
  it("returns base ampacity with no correction when ambientTempBand is omitted", () => {
    const result = calculateAmpacity({
      standard: "NEC",
      size: "10",
      material: "copper",
      tempRating: 75,
    });
    expect(result.baseAmpacity).toBe(35);
    expect(result.correctionFactor).toBe(1);
    expect(result.correctedAmpacity).toBe(35);
  });

  it("applies ambient temperature correction factor", () => {
    const result = calculateAmpacity({
      standard: "NEC",
      size: "10",
      material: "copper",
      tempRating: 75,
      ambientTempBand: "41-45",
    });
    expect(result.baseAmpacity).toBe(35);
    expect(result.correctionFactor).toBe(0.88);
    expect(result.correctedAmpacity).toBeCloseTo(30.8, 4);
  });

  it("throws for an unknown size/material combination", () => {
    expect(() =>
      calculateAmpacity({
        standard: "NEC",
        size: "14",
        material: "aluminum",
        tempRating: 75,
      })
    ).toThrow();
  });
});

describe("calculateAmpacity (IEC)", () => {
  it("returns base ampacity for a known cross-section", () => {
    const result = calculateAmpacity({
      standard: "IEC",
      crossSectionMm2: 16,
      material: "copper",
    });
    expect(result.baseAmpacity).toBe(85);
    expect(result.correctedAmpacity).toBe(85);
  });

  it("throws for an unknown cross-section", () => {
    expect(() =>
      calculateAmpacity({ standard: "IEC", crossSectionMm2: 999, material: "copper" })
    ).toThrow();
  });
});
