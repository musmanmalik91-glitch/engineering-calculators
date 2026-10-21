import { describe, expect, it } from "vitest";
import { explainWireSizingResult } from "@/lib/calculations/explain";
import { recommendWireSize } from "@/lib/calculations/wireSizing";

describe("explainWireSizingResult", () => {
  it("describes a passing result in plain language", () => {
    const result = recommendWireSize({
      standard: "NEC",
      voltage: 120,
      currentAmps: 20,
      lengthFt: 50,
      phase: "single",
      material: "copper",
      tempRating: 75,
    });

    const text = explainWireSizingResult(result, {
      current: 20,
      voltage: 120,
      length: 50,
      lengthUnit: "ft",
      phase: "single",
      maxVoltageDropPercent: 3,
    });

    expect(text).toContain("20A");
    expect(text).toContain("120V");
    expect(text).toContain("50ft");
    expect(text).toContain(`${result.recommendedSize} AWG/kcmil`);
    expect(text).toContain("satisfies both the ampacity and voltage-drop requirements");
  });

  it("mentions derating when a combined factor was applied", () => {
    const result = recommendWireSize({
      standard: "NEC",
      voltage: 120,
      currentAmps: 24,
      lengthFt: 20,
      phase: "single",
      material: "copper",
      tempRating: 75,
      ambientTempBand: "41-45",
      numConductors: 7,
    });

    const text = explainWireSizingResult(result, {
      current: 24,
      voltage: 120,
      length: 20,
      lengthUnit: "ft",
      phase: "single",
      maxVoltageDropPercent: 3,
    });

    expect(text).toContain("derating factor");
    expect(text).toContain("NEC Table 310.15");
  });

  it("flags when the recommendation does not meet ampacity", () => {
    const result = recommendWireSize({
      standard: "NEC",
      voltage: 480,
      currentAmps: 10000,
      lengthFt: 10,
      phase: "three",
      material: "copper",
      tempRating: 90,
    });

    const text = explainWireSizingResult(result, {
      current: 10000,
      voltage: 480,
      length: 10,
      lengthUnit: "ft",
      phase: "three",
      maxVoltageDropPercent: 3,
    });

    expect(text).toContain("No conductor size in the table satisfies");
  });
});
