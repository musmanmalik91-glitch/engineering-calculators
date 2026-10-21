"use client";

import { usePreferences } from "@/lib/context/PreferencesContext";

export function PreferencesToggle() {
  const { unitSystem, toggleUnitSystem, standard, toggleStandard } =
    usePreferences();

  return (
    <div className="flex items-center gap-3 text-sm">
      <button
        type="button"
        onClick={toggleUnitSystem}
        className="rounded-md border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
      >
        {unitSystem === "metric" ? "Metric" : "Imperial"}
      </button>
      <button
        type="button"
        onClick={toggleStandard}
        className="rounded-md border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
      >
        {standard}
      </button>
    </div>
  );
}
