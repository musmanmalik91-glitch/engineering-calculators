"use client";

import { useMemo, useState } from "react";
import { usePreferences } from "@/lib/context/PreferencesContext";
import {
  calculateConductorWeight,
  resolveCrossSectionMm2,
  type ConductorWeightMaterial,
} from "@/lib/calculations/copperWeight";
import { feetToMeters } from "@/lib/calculations/units";
import { necAmpacityTable } from "@/lib/data/necAmpacity";
import { iecAmpacityTable } from "@/lib/data/iecAmpacity";
import { exportCopperWeightPdf } from "@/lib/pdf/copperWeightPdfExport";

const inputClass =
  "rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900";
const labelClass = "flex flex-col gap-1 text-sm";

export function CopperWeightCalculator() {
  const { standard, toggleStandard, unitSystem, toggleUnitSystem } = usePreferences();

  const [necSize, setNecSize] = useState("10");
  const [iecSize, setIecSize] = useState("4");
  const [material, setMaterial] = useState<ConductorWeightMaterial>("copper");
  const [numCores, setNumCores] = useState(1);
  // 50 ft (imperial) / 15 m (metric) - a sensible run length for either
  // unit system, not an unconverted raw number shared across units.
  const [length, setLength] = useState(() => (unitSystem === "imperial" ? 50 : 15));

  const size = standard === "NEC" ? necSize : iecSize;
  const lengthUnit = unitSystem === "metric" ? "m" : "ft";
  const weightUnit = unitSystem === "metric" ? "kg" : "lb";

  const { result, error } = useMemo(() => {
    try {
      const lengthM = unitSystem === "metric" ? length : feetToMeters(length);
      const crossSectionMm2 = resolveCrossSectionMm2(standard, size);
      return {
        result: calculateConductorWeight({
          crossSectionMm2,
          lengthM,
          numCores,
          material,
        }),
        error: null,
      };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Calculation failed.",
      };
    }
  }, [standard, size, unitSystem, length, numCores, material]);

  const handleExportPdf = () => {
    if (!result) return;
    exportCopperWeightPdf({
      result,
      input: {
        standard,
        size,
        numCores,
        length,
        lengthUnit,
        material,
        weightUnit,
      },
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button
          type="button"
          onClick={toggleStandard}
          className="rounded-md border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
        >
          Standard: {standard}
        </button>
        <button
          type="button"
          onClick={toggleUnitSystem}
          className="rounded-md border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
        >
          Units: {unitSystem === "metric" ? "Metric" : "Imperial"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {standard === "NEC" ? (
          <label className={labelClass}>
            Conductor size (AWG/kcmil)
            <select
              value={necSize}
              onChange={(e) => setNecSize(e.target.value)}
              className={inputClass}
            >
              {necAmpacityTable.map((row) => (
                <option key={row.size} value={row.size}>
                  {row.size} AWG/kcmil
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className={labelClass}>
            Conductor size (mm²)
            <select
              value={iecSize}
              onChange={(e) => setIecSize(e.target.value)}
              className={inputClass}
            >
              {iecAmpacityTable.map((row) => (
                <option key={row.crossSectionMm2} value={row.crossSectionMm2}>
                  {row.crossSectionMm2} mm²
                </option>
              ))}
            </select>
          </label>
        )}

        <label className={labelClass}>
          Conductor material
          <select
            value={material}
            onChange={(e) => setMaterial(e.target.value as ConductorWeightMaterial)}
            className={inputClass}
          >
            <option value="copper">Copper</option>
            <option value="aluminum">Aluminum</option>
          </select>
        </label>

        <label className={labelClass}>
          Number of cores
          <input
            type="number"
            min={1}
            step={1}
            value={numCores}
            onChange={(e) => setNumCores(Number(e.target.value))}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Length ({lengthUnit})
          <input
            type="number"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className={inputClass}
          />
        </label>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 p-5 dark:border-slate-800">
            <div className="text-sm text-slate-600 dark:text-slate-400">Total weight</div>
            <div className="mt-1 text-3xl font-bold">
              {weightUnit === "kg" ? result.weightKg.toFixed(3) : result.weightLb.toFixed(3)}{" "}
              {weightUnit}
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">In kilograms</dt>
                <dd className="font-medium">{result.weightKg.toFixed(3)} kg</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">In pounds</dt>
                <dd className="font-medium">{result.weightLb.toFixed(3)} lb</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Cross-section</dt>
                <dd className="font-medium">{result.crossSectionMm2.toFixed(2)} mm²</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Density used</dt>
                <dd className="font-medium">{result.densityGPerCm3} g/cm³</dd>
              </div>
            </dl>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleExportPdf}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
            >
              Export as PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
