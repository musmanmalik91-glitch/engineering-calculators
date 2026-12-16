"use client";

import { useMemo, useState } from "react";
import { usePreferences } from "@/lib/context/PreferencesContext";
import {
  calculateNecVoltageDrop,
  calculateIecVoltageDrop,
  type ConductorMaterial,
  type Phase,
} from "@/lib/calculations/voltageDrop";
import { necAmpacityTable } from "@/lib/data/necAmpacity";
import { iecAmpacityTable } from "@/lib/data/iecAmpacity";

export function VoltageDropCalculator() {
  const { standard, unitSystem } = usePreferences();

  const [necSize, setNecSize] = useState("10");
  const [iecSize, setIecSize] = useState(4);
  const [material, setMaterial] = useState<ConductorMaterial>("copper");
  // 100 ft (NEC) / 30 m (IEC) - a sensible one-way run length for either
  // standard, not an unconverted raw number shared across units.
  const [length, setLength] = useState(() => (standard === "NEC" ? 100 : 30));
  const [current, setCurrent] = useState(20);
  const [voltage, setVoltage] = useState(120);
  const [phase, setPhase] = useState<Phase>("single");

  const lengthUnitLabel = standard === "NEC" ? "ft" : "m";

  const result = useMemo(() => {
    try {
      if (standard === "NEC") {
        return calculateNecVoltageDrop({
          standard: "NEC",
          wireSize: necSize,
          material,
          lengthFt: length,
          currentAmps: current,
          voltage,
          phase,
        });
      }
      return calculateIecVoltageDrop({
        standard: "IEC",
        crossSectionMm2: iecSize,
        material,
        lengthM: length,
        currentAmps: current,
        voltage,
        phase,
      });
    } catch {
      return null;
    }
  }, [standard, necSize, iecSize, material, length, current, voltage, phase]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {standard === "NEC" ? (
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
            onChange={(e) => setMaterial(e.target.value as ConductorMaterial)}
            className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="copper">Copper</option>
            <option value="aluminum">Aluminum</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          One-way length ({lengthUnitLabel})
          <input
            type="number"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Load current (A)
          <input
            type="number"
            value={current}
            onChange={(e) => setCurrent(Number(e.target.value))}
            className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          System voltage (V)
          <input
            type="number"
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
            className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Phase
          <select
            value={phase}
            onChange={(e) => setPhase(e.target.value as Phase)}
            className="rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="single">Single-phase</option>
            <option value="three">Three-phase</option>
          </select>
        </label>
      </div>

      <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
        {result ? (
          <>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Voltage drop ({standard}, {unitSystem})
            </div>
            <div className="mt-1 text-xl font-semibold">
              {result.voltageDropVolts.toFixed(2)} V (
              {result.voltageDropPercent.toFixed(2)}%)
            </div>
          </>
        ) : (
          <div className="text-sm text-red-600">
            Unable to calculate for the selected inputs.
          </div>
        )}
      </div>
    </div>
  );
}
