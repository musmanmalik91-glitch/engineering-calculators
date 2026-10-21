import { describe, expect, it } from "vitest";
import {
  calculateConductorWeight,
  resolveCrossSectionMm2,
  conductorDensityGPerCm3,
} from "@/lib/calculations/copperWeight";

describe("resolveCrossSectionMm2", () => {
  it("resolves an IEC mm2 size directly", () => {
    expect(resolveCrossSectionMm2("IEC", "16")).toBe(16);
  });

  it("resolves a NEC AWG/kcmil size via the conversion table", () => {
    expect(resolveCrossSectionMm2("NEC", "10")).toBeCloseTo(5.26, 2);
  });

  it("throws for an unknown NEC size", () => {
    expect(() => resolveCrossSectionMm2("NEC", "not-a-size")).toThrow();
  });

  it("throws for a non-numeric or non-positive IEC size", () => {
    expect(() => resolveCrossSectionMm2("IEC", "abc")).toThrow();
    expect(() => resolveCrossSectionMm2("IEC", "-5")).toThrow();
  });
});

describe("calculateConductorWeight", () => {
  it("computes copper weight for a single core", () => {
    const result = calculateConductorWeight({
      crossSectionMm2: 16,
      lengthM: 50,
      numCores: 1,
      material: "copper",
    });

    // volume = 16 * 50 = 800 cm3; mass = 800 * 8.96 = 7168 g = 7.168 kg
    expect(result.weightKg).toBeCloseTo(7.168, 4);
    expect(result.weightLb).toBeCloseTo(result.weightKg * 2.20462, 2);
    expect(result.densityGPerCm3).toBe(conductorDensityGPerCm3.copper);
  });

  it("scales linearly with number of cores", () => {
    const singleCore = calculateConductorWeight({
      crossSectionMm2: 16,
      lengthM: 50,
      numCores: 1,
      material: "copper",
    });
    const threeCore = calculateConductorWeight({
      crossSectionMm2: 16,
      lengthM: 50,
      numCores: 3,
      material: "copper",
    });

    expect(threeCore.weightKg).toBeCloseTo(singleCore.weightKg * 3, 6);
  });

  it("computes aluminum weight using the lower density", () => {
    const result = calculateConductorWeight({
      crossSectionMm2: 16,
      lengthM: 50,
      numCores: 1,
      material: "aluminum",
    });

    // volume = 800 cm3; mass = 800 * 2.70 = 2160 g = 2.16 kg
    expect(result.weightKg).toBeCloseTo(2.16, 4);
  });

  it("throws for non-positive cross-section, length, or core count", () => {
    expect(() =>
      calculateConductorWeight({
        crossSectionMm2: 0,
        lengthM: 50,
        numCores: 1,
        material: "copper",
      })
    ).toThrow();
    expect(() =>
      calculateConductorWeight({
        crossSectionMm2: 16,
        lengthM: 0,
        numCores: 1,
        material: "copper",
      })
    ).toThrow();
    expect(() =>
      calculateConductorWeight({
        crossSectionMm2: 16,
        lengthM: 50,
        numCores: 0,
        material: "copper",
      })
    ).toThrow();
  });
});
