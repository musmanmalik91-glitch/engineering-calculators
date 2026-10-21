import { describe, expect, it } from "vitest";
import { pickTemperatureBand } from "@/lib/calculations/temperatureBands";
import { necAmbientTempCorrection } from "@/lib/data/necAmpacity";

const bands75 = necAmbientTempCorrection[75];

describe("pickTemperatureBand", () => {
  it("picks the exact band containing the value", () => {
    expect(pickTemperatureBand(43, bands75)).toBe("41-45");
  });

  it("picks the band at its lower boundary", () => {
    expect(pickTemperatureBand(41, bands75)).toBe("41-45");
  });

  it("picks the band at its upper boundary", () => {
    expect(pickTemperatureBand(45, bands75)).toBe("41-45");
  });

  it("clamps to the lowest band when below the tabulated range", () => {
    expect(pickTemperatureBand(-10, bands75)).toBe("10-15");
  });

  it("clamps to the highest band when above the tabulated range", () => {
    expect(pickTemperatureBand(100, bands75)).toBe("56-60");
  });
});
