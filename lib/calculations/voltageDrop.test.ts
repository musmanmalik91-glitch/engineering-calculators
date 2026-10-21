import { describe, expect, it } from "vitest";
import {
  calculateNecVoltageDrop,
  calculateIecVoltageDrop,
  calculateVoltageDrop,
} from "@/lib/calculations/voltageDrop";

describe("calculateNecVoltageDrop", () => {
  it("computes single-phase voltage drop for 10 AWG copper", () => {
    const result = calculateNecVoltageDrop({
      standard: "NEC",
      wireSize: "10",
      material: "copper",
      lengthFt: 100,
      currentAmps: 20,
      voltage: 120,
      phase: "single",
    });

    // R = 1.21 ohm/1000ft * 100ft = 0.121 ohm
    // Vd = 2 * 20 * 0.121 = 4.84 V
    expect(result.voltageDropVolts).toBeCloseTo(4.84, 2);
    expect(result.voltageDropPercent).toBeCloseTo((4.84 / 120) * 100, 2);
  });

  it("computes three-phase voltage drop using sqrt(3) multiplier", () => {
    const result = calculateNecVoltageDrop({
      standard: "NEC",
      wireSize: "4",
      material: "copper",
      lengthFt: 200,
      currentAmps: 50,
      voltage: 480,
      phase: "three",
    });

    const resistanceOhms = (0.308 / 1000) * 200;
    const expectedVd = Math.sqrt(3) * 50 * resistanceOhms;
    expect(result.voltageDropVolts).toBeCloseTo(expectedVd, 4);
  });

  it("throws for an unknown wire size", () => {
    expect(() =>
      calculateNecVoltageDrop({
        standard: "NEC",
        wireSize: "999",
        material: "copper",
        lengthFt: 100,
        currentAmps: 20,
        voltage: 120,
        phase: "single",
      })
    ).toThrow();
  });
});

describe("calculateIecVoltageDrop", () => {
  it("computes single-phase voltage drop for 4mm2 copper", () => {
    const result = calculateIecVoltageDrop({
      standard: "IEC",
      crossSectionMm2: 4,
      material: "copper",
      lengthM: 30,
      currentAmps: 16,
      voltage: 230,
      phase: "single",
    });

    const resistanceOhms = (0.017241 * 30) / 4;
    const expectedVd = 2 * 16 * resistanceOhms;
    expect(result.voltageDropVolts).toBeCloseTo(expectedVd, 4);
    expect(result.voltageDropPercent).toBeCloseTo((expectedVd / 230) * 100, 4);
  });
});

describe("calculateVoltageDrop dispatcher", () => {
  it("routes to the NEC calculation", () => {
    const result = calculateVoltageDrop({
      standard: "NEC",
      wireSize: "10",
      material: "copper",
      lengthFt: 100,
      currentAmps: 20,
      voltage: 120,
      phase: "single",
    });
    expect(result.voltageDropVolts).toBeCloseTo(4.84, 2);
  });

  it("routes to the IEC calculation", () => {
    const result = calculateVoltageDrop({
      standard: "IEC",
      crossSectionMm2: 4,
      material: "copper",
      lengthM: 30,
      currentAmps: 16,
      voltage: 230,
      phase: "single",
    });
    expect(result.voltageDropVolts).toBeGreaterThan(0);
  });
});
