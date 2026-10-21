import { describe, expect, it } from "vitest";
import {
  feetToMeters,
  metersToFeet,
  awgOrKcmilToMm2,
  fahrenheitToCelsius,
  celsiusToFahrenheit,
} from "@/lib/calculations/units";

describe("length conversions", () => {
  it("converts feet to meters", () => {
    expect(feetToMeters(100)).toBeCloseTo(30.48, 4);
  });

  it("converts meters to feet", () => {
    expect(metersToFeet(30.48)).toBeCloseTo(100, 4);
  });

  it("round-trips feet -> meters -> feet", () => {
    expect(metersToFeet(feetToMeters(250))).toBeCloseTo(250, 6);
  });
});

describe("awgOrKcmilToMm2", () => {
  it("resolves known sizes", () => {
    expect(awgOrKcmilToMm2("12")).toBeCloseTo(3.31, 2);
    expect(awgOrKcmilToMm2("4/0")).toBeCloseTo(107.2, 1);
  });

  it("returns null for unknown sizes", () => {
    expect(awgOrKcmilToMm2("not-a-size")).toBeNull();
  });
});

describe("temperature conversions", () => {
  it("converts Fahrenheit to Celsius", () => {
    expect(fahrenheitToCelsius(86)).toBeCloseTo(30, 4);
  });

  it("converts Celsius to Fahrenheit", () => {
    expect(celsiusToFahrenheit(30)).toBeCloseTo(86, 4);
  });
});
