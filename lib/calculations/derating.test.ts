import { describe, expect, it } from "vitest";
import { calculateDeratingFactors } from "@/lib/calculations/derating";

describe("calculateDeratingFactors (NEC)", () => {
  it("defaults to no derating when no factors are given", () => {
    const result = calculateDeratingFactors({ standard: "NEC", tempRating: 75 });
    expect(result.ambient).toBe(1);
    expect(result.grouping).toBe(1);
    expect(result.installationMethod).toBe(1);
    expect(result.combined).toBe(1);
    expect(result.citations).toEqual([]);
  });

  it("applies ambient temperature correction", () => {
    const result = calculateDeratingFactors({
      standard: "NEC",
      tempRating: 75,
      ambientTempBand: "41-45",
    });
    expect(result.ambient).toBe(0.88);
    expect(result.citations).toContain("NEC Table 310.15(B)(1)");
  });

  it("applies grouping factor for more than 3 conductors", () => {
    const result = calculateDeratingFactors({
      standard: "NEC",
      tempRating: 75,
      numConductors: 7,
    });
    expect(result.grouping).toBe(0.7);
    expect(result.citations).toContain("NEC Table 310.15(C)(1)");
  });

  it("combines ambient, grouping, and installation method factors multiplicatively", () => {
    const result = calculateDeratingFactors({
      standard: "NEC",
      tempRating: 75,
      ambientTempBand: "41-45",
      numConductors: 7,
      installationMethod: "free_air",
    });
    expect(result.combined).toBeCloseTo(0.88 * 0.7 * 1.2, 6);
  });
});

describe("calculateDeratingFactors (IEC)", () => {
  it("defaults to no derating when no factors are given", () => {
    const result = calculateDeratingFactors({ standard: "IEC", insulation: "pvc" });
    expect(result.combined).toBe(1);
  });

  it("applies ambient temperature correction for PVC insulation", () => {
    const result = calculateDeratingFactors({
      standard: "IEC",
      insulation: "pvc",
      ambientTempBand: "36-40",
    });
    expect(result.ambient).toBe(0.87);
    expect(result.citations).toContain("IEC 60364-5-52 Table B.52.14");
  });

  it("applies grouping factor for multiple circuits", () => {
    const result = calculateDeratingFactors({
      standard: "IEC",
      insulation: "pvc",
      numCircuits: 4,
    });
    expect(result.grouping).toBe(0.65);
  });

  it("applies installation method factor", () => {
    const result = calculateDeratingFactors({
      standard: "IEC",
      insulation: "pvc",
      installationMethod: "method_a_enclosed_in_wall",
    });
    expect(result.installationMethod).toBe(0.85);
  });
});
