import { describe, expect, it } from "vitest";
import { recommendMotorSizing } from "@/lib/calculations/motorSizing";

describe("recommendMotorSizing (NEC)", () => {
  it("looks up three-phase FLC from NEC Table 430.250 and sizes protection/wire accordingly", () => {
    const result = recommendMotorSizing({
      standard: "NEC",
      hp: 10,
      voltage: 460,
      phase: "three",
      serviceFactor: 1.15,
      material: "copper",
      tempRating: 75,
      lengthFt: 50,
    });

    expect(result.flcAmps).toBe(14);
    expect(result.flcSource).toBe("NEC Table 430.250");

    // starting current default multiplier is 6x
    expect(result.startingCurrentAmps).toBeCloseTo(84, 6);
    expect(result.startingCurrentMultiplier).toBe(6);

    // inverse-time breaker default: 250% of 14A = 35A -> next standard size is 35A
    expect(result.breakerBasisPercent).toBe(250);
    expect(result.breakerAmps).toBe(35);

    // service factor 1.15 -> 125% overload
    expect(result.overloadBasisPercent).toBe(125);
    expect(result.overloadAmps).toBeCloseTo(17.5, 6);

    // wire sizing is driven off 125% of FLC = 17.5A
    expect(result.wireSizing.standard).toBe("NEC");
    expect(result.wireSizing.meetsAmpacity).toBe(true);
  });

  it("uses 115% overload for a service factor below 1.15", () => {
    const result = recommendMotorSizing({
      standard: "NEC",
      hp: 10,
      voltage: 460,
      phase: "three",
      serviceFactor: 1.0,
      material: "copper",
      tempRating: 75,
      lengthFt: 50,
    });

    expect(result.overloadBasisPercent).toBe(115);
    expect(result.overloadAmps).toBeCloseTo(14 * 1.15, 6);
  });

  it("looks up single-phase FLC from NEC Table 430.248", () => {
    const result = recommendMotorSizing({
      standard: "NEC",
      hp: 1,
      voltage: 230,
      phase: "single",
      serviceFactor: 1.15,
      material: "copper",
      tempRating: 75,
      lengthFt: 25,
    });

    expect(result.flcAmps).toBe(8);
    expect(result.flcSource).toBe("NEC Table 430.248");
  });

  it("selects a different breaker size for instantaneous-trip breakers", () => {
    const result = recommendMotorSizing({
      standard: "NEC",
      hp: 10,
      voltage: 460,
      phase: "three",
      serviceFactor: 1.15,
      material: "copper",
      tempRating: 75,
      lengthFt: 50,
      protectionType: "instantaneous_trip_breaker",
    });

    // 800% of 14A = 112A -> next standard size is 125A
    expect(result.breakerBasisPercent).toBe(800);
    expect(result.breakerAmps).toBe(125);
    expect(result.breakerSource).toContain("Instantaneous-trip breaker");
  });

  it("throws for an HP/voltage combination not in the table", () => {
    expect(() =>
      recommendMotorSizing({
        standard: "NEC",
        hp: 10,
        voltage: 999,
        phase: "three",
        serviceFactor: 1.15,
        material: "copper",
        tempRating: 75,
        lengthFt: 50,
      })
    ).toThrow();
  });
});

describe("recommendMotorSizing (IEC)", () => {
  it("calculates FLC from power, voltage, power factor, and efficiency", () => {
    const result = recommendMotorSizing({
      standard: "IEC",
      kw: 7.5,
      voltage: 400,
      phase: "three",
      serviceFactor: 1.0,
      material: "copper",
      insulation: "pvc",
      lengthM: 20,
    });

    // FLC = 7500 / (sqrt(3) * 400 * 0.85 * 0.9)
    const expectedFlc = 7500 / (Math.sqrt(3) * 400 * 0.85 * 0.9);
    expect(result.flcAmps).toBeCloseTo(expectedFlc, 4);
    expect(result.flcSource).toContain("IEC 60034-30-1");
  });

  it("applies a 7x starting-current multiplier by default", () => {
    const result = recommendMotorSizing({
      standard: "IEC",
      kw: 7.5,
      voltage: 400,
      phase: "three",
      serviceFactor: 1.0,
      material: "copper",
      insulation: "pvc",
      lengthM: 20,
    });

    expect(result.startingCurrentMultiplier).toBe(7);
    expect(result.startingCurrentAmps).toBeCloseTo(result.flcAmps * 7, 6);
  });

  it("uses a higher overload percentage when a service factor above 1 is given", () => {
    const unity = recommendMotorSizing({
      standard: "IEC",
      kw: 7.5,
      voltage: 400,
      phase: "three",
      serviceFactor: 1.0,
      material: "copper",
      insulation: "pvc",
      lengthM: 20,
    });
    const withMargin = recommendMotorSizing({
      standard: "IEC",
      kw: 7.5,
      voltage: 400,
      phase: "three",
      serviceFactor: 1.15,
      material: "copper",
      insulation: "pvc",
      lengthM: 20,
    });

    expect(unity.overloadBasisPercent).toBe(105);
    expect(withMargin.overloadBasisPercent).toBe(110);
  });

  it("produces a valid IEC wire-sizing recommendation", () => {
    const result = recommendMotorSizing({
      standard: "IEC",
      kw: 7.5,
      voltage: 400,
      phase: "three",
      serviceFactor: 1.0,
      material: "copper",
      insulation: "pvc",
      lengthM: 20,
    });

    expect(result.wireSizing.standard).toBe("IEC");
    expect(result.wireSizing.meetsAmpacity).toBe(true);
    expect(result.wireSizing.meetsVoltageDrop).toBe(true);
  });

  it("allows overriding power factor and efficiency assumptions", () => {
    const defaultAssumptions = recommendMotorSizing({
      standard: "IEC",
      kw: 7.5,
      voltage: 400,
      phase: "three",
      serviceFactor: 1.0,
      material: "copper",
      insulation: "pvc",
      lengthM: 20,
    });
    const customAssumptions = recommendMotorSizing({
      standard: "IEC",
      kw: 7.5,
      voltage: 400,
      phase: "three",
      serviceFactor: 1.0,
      material: "copper",
      insulation: "pvc",
      lengthM: 20,
      powerFactor: 0.9,
      efficiency: 0.95,
    });

    expect(customAssumptions.flcAmps).toBeLessThan(defaultAssumptions.flcAmps);
  });
});
