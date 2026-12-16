"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type UnitSystem = "metric" | "imperial";
export type Standard = "NEC" | "IEC";

export const UNIT_SYSTEM_KEY = "calc-site:unit-system";
export const STANDARD_KEY = "calc-site:standard";

interface PreferencesContextValue {
  unitSystem: UnitSystem;
  setUnitSystem: (value: UnitSystem) => void;
  toggleUnitSystem: () => void;
  standard: Standard;
  setStandard: (value: Standard) => void;
  toggleStandard: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(
  undefined
);

export function readStorage<T extends string>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return (value as T) ?? fallback;
  } catch {
    return fallback;
  }
}

// Fixed default for all visitors, regardless of locale/region: Metric + IEC.
// There is no locale/region detection here or anywhere else in the app - this
// was previously just hardcoded to "imperial"/"NEC" by default.
export const DEFAULT_UNIT_SYSTEM: UnitSystem = "metric";
export const DEFAULT_STANDARD: Standard = "IEC";

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [unitSystem, setUnitSystemState] = useState<UnitSystem>(DEFAULT_UNIT_SYSTEM);
  const [standard, setStandardState] = useState<Standard>(DEFAULT_STANDARD);

  // Reads persisted preferences after mount so the server-rendered markup
  // (which has no access to localStorage) matches the client's first paint.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setUnitSystemState(readStorage<UnitSystem>(UNIT_SYSTEM_KEY, DEFAULT_UNIT_SYSTEM));
    setStandardState(readStorage<Standard>(STANDARD_KEY, DEFAULT_STANDARD));
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const setUnitSystem = useCallback((value: UnitSystem) => {
    setUnitSystemState(value);
    try {
      window.localStorage.setItem(UNIT_SYSTEM_KEY, value);
    } catch {
      // localStorage unavailable (e.g. private mode) — ignore
    }
  }, []);

  const setStandard = useCallback((value: Standard) => {
    setStandardState(value);
    try {
      window.localStorage.setItem(STANDARD_KEY, value);
    } catch {
      // localStorage unavailable (e.g. private mode) — ignore
    }
  }, []);

  const toggleUnitSystem = useCallback(() => {
    setUnitSystem(unitSystem === "metric" ? "imperial" : "metric");
  }, [unitSystem, setUnitSystem]);

  const toggleStandard = useCallback(() => {
    setStandard(standard === "NEC" ? "IEC" : "NEC");
  }, [standard, setStandard]);

  const value = useMemo(
    () => ({
      unitSystem,
      setUnitSystem,
      toggleUnitSystem,
      standard,
      setStandard,
      toggleStandard,
    }),
    [unitSystem, setUnitSystem, toggleUnitSystem, standard, setStandard, toggleStandard]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return ctx;
}
