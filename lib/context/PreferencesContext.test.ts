import { describe, expect, it } from "vitest";
import {
  DEFAULT_UNIT_SYSTEM,
  DEFAULT_STANDARD,
  UNIT_SYSTEM_KEY,
  STANDARD_KEY,
  readStorage,
  type UnitSystem,
  type Standard,
} from "@/lib/context/PreferencesContext";

describe("preferences defaults", () => {
  it("defaults to Metric + IEC for all visitors, not locale-based", () => {
    expect(DEFAULT_UNIT_SYSTEM).toBe("metric");
    expect(DEFAULT_STANDARD).toBe("IEC");
  });
});

describe("readStorage", () => {
  it("falls back to the fixed default when nothing is saved (server-side, no window)", () => {
    // Mirrors SSR: no `window`, so it must return the fixed default rather
    // than throwing or guessing from locale.
    expect(readStorage<UnitSystem>(UNIT_SYSTEM_KEY, DEFAULT_UNIT_SYSTEM)).toBe(
      "metric"
    );
    expect(readStorage<Standard>(STANDARD_KEY, DEFAULT_STANDARD)).toBe("IEC");
  });

  it("returns the fixed default when localStorage has nothing saved", () => {
    expect(readStorage<UnitSystem>("no-such-key", DEFAULT_UNIT_SYSTEM)).toBe(
      "metric"
    );
  });

  it("still prefers a saved choice over the default (a visitor's toggle sticks)", () => {
    const originalWindow = globalThis.window;
    const store: Record<string, string> = { [UNIT_SYSTEM_KEY]: "imperial" };
    // @ts-expect-error - minimal window/localStorage stub for this test only
    globalThis.window = {
      localStorage: {
        getItem: (key: string) => store[key] ?? null,
      },
    };
    try {
      expect(readStorage<UnitSystem>(UNIT_SYSTEM_KEY, DEFAULT_UNIT_SYSTEM)).toBe(
        "imperial"
      );
    } finally {
      globalThis.window = originalWindow;
    }
  });
});
