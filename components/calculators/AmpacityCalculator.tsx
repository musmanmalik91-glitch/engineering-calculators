"use client";

import { useMemo, useState } from "react";
import { usePreferences } from "@/lib/context/PreferencesContext";
import { calculateAmpacity } from "@/lib/calculations/ampacity";
import {
  necAmpacityTable,
  necAmbientTempCorrection,
  type ConductorMaterial,
  type TempRating,
} from "@/lib/data/necAmpacity";
import { iecAmpacityTable, type IecConductorMaterial } from "@/lib/data/iecAmpacity";

type AmbientBand = keyof (typeof necAmbientTempCorrection)[TempRating];

export function AmpacityCalculator() {
  const { standard } = usePreferences();

  const [necSize, setNecSize] = useState("10");
  const [iecSize, setIecSize] = useState(4);
  const [material, setMaterial] = useState<ConductorMaterial | IecConductorMaterial>(
    "copper"
  );
  const [tempRating, setTempRating] = useState<TempRating>(75);
  const [ambientBand, setAmbientBand] = useState<AmbientBand | "">("");

  const result = useMemo(() => {
    try {
      if (standard === "NEC") {
        return calculateAmpacity({
          standard: "NEC",
          size: necSize,
          material: material as ConductorMaterial,
          tempRating,
          ambientTempBand: ambientBand || undefined,
        });
      }
      return calculateAmpacity({
        standard: "IEC",
        crossSectionMm2: iecSize,
        material: material as IecConductorMaterial,
      });
    } catch {
      return null;
    }
  }, [standard, necSize, iecSize, material, tempRating, ambientBand]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {standard === "NEC" ? (
          <>
            <label className="flex flex-col gap-1 text-sm">
              Wire size (AWG/kcmil)
              <select
                value={necSize}
                onChange={(e) => setNecSize(e.target.value)}
                className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
              >
                {necAmpacityTable.map((row) => (
                  <option key={row.size} value={row.size}>
                    {row.size} AWG/kcmil
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm">
              Temperature rating
              <select
                value={tempRating}
                onChange={(e) => setTempRating(Number(e.target.value) as TempRating)}
                className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value={60}>60°C</option>
                <option value={75}>75°C</option>
                <option value={90}>90°C</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm">
              Ambient temperature band (optional)
              <select
                value={ambientBand}
                onChange={(e) => setAmbientBand(e.target.value as AmbientBand | "")}
                className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">None (30°C baseline)</option>
                {Object.keys(necAmbientTempCorrection[tempRating]).map((band) => (
                  <option key={band} value={band}>
                    {band}°C
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <label className="flex flex-col gap-1 text-sm">
            Cross-section (mm²)
            <select
              value={iecSize}
              onChange={(e) => setIecSize(Number(e.target.value))}
              className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
            >
              {iecAmpacityTable.map((row) => (
                <option key={row.crossSectionMm2} value={row.crossSectionMm2}>
                  {row.crossSectionMm2} mm²
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex flex-col gap-1 text-sm">
          Conductor material
          <select
            value={material}
            onChange={(e) =>
              setMaterial(e.target.value as ConductorMaterial | IecConductorMaterial)
            }
            className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="copper">Copper</option>
            <option value="aluminum">Aluminum</option>
          </select>
        </label>
      </div>

      <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
        {result ? (
          <>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Allowable ampacity ({standard})
            </div>
            <div className="mt-1 text-xl font-semibold">
              {result.correctedAmpacity.toFixed(1)} A
            </div>
            {result.correctionFactor !== 1 && (
              <div className="mt-1 text-xs text-slate-500">
                Base {result.baseAmpacity} A × correction factor{" "}
                {result.correctionFactor}
              </div>
            )}
          </>
        ) : (
          <div className="text-sm text-red-600">
            No table entry for the selected combination.
          </div>
        )}
      </div>
    </div>
  );
}
