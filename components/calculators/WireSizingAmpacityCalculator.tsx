"use client";

import { useMemo, useState } from "react";
import { usePreferences } from "@/lib/context/PreferencesContext";
import { recommendWireSize, type WireSizingResult } from "@/lib/calculations/wireSizing";
import { explainWireSizingResult } from "@/lib/calculations/explain";
import { pickTemperatureBand } from "@/lib/calculations/temperatureBands";
import { feetToMeters, metersToFeet, fahrenheitToCelsius } from "@/lib/calculations/units";
import { necAmbientTempCorrection, type TempRating } from "@/lib/data/necAmpacity";
import { iecAmbientTempCorrection } from "@/lib/data/deratingFactors";
import type { ConductorMaterial, Phase } from "@/lib/calculations/voltageDrop";
import type { NecInstallationMethod, IecInstallationMethod } from "@/lib/data/deratingFactors";
import { exportWireSizingPdf } from "@/lib/pdf/wireSizingPdfExport";

const NEC_INSTALLATION_METHODS: { value: NecInstallationMethod; label: string }[] = [
  { value: "conduit", label: "In raceway/conduit" },
  { value: "free_air", label: "Free air" },
  { value: "direct_buried", label: "Direct buried" },
];

const IEC_INSTALLATION_METHODS: { value: IecInstallationMethod; label: string }[] = [
  { value: "method_a_enclosed_in_wall", label: "Method A — enclosed in wall" },
  { value: "method_b_enclosed_conduit", label: "Method B — enclosed conduit" },
  { value: "method_c_clipped_direct", label: "Method C — clipped direct" },
  { value: "method_d_buried", label: "Method D — buried" },
];

const inputClass =
  "rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900";
const labelClass = "flex flex-col gap-1 text-sm";

export function WireSizingAmpacityCalculator() {
  const { standard, toggleStandard, unitSystem, toggleUnitSystem } = usePreferences();

  const [material, setMaterial] = useState<ConductorMaterial>("copper");
  const [tempRating, setTempRating] = useState<TempRating>(75);
  const [insulation, setInsulation] = useState<keyof typeof iecAmbientTempCorrection>("pvc");
  const [current, setCurrent] = useState(20);
  const [voltage, setVoltage] = useState(120);
  // 50 ft (imperial) / 15 m (metric) - a sensible one-way run length for
  // either unit system, not an unconverted raw number shared across units.
  const [length, setLength] = useState(() => (unitSystem === "imperial" ? 50 : 15));
  const [phase, setPhase] = useState<Phase>("single");
  const [installationMethodNec, setInstallationMethodNec] =
    useState<NecInstallationMethod>("conduit");
  const [installationMethodIec, setInstallationMethodIec] =
    useState<IecInstallationMethod>("method_c_clipped_direct");
  const [ambientTemp, setAmbientTemp] = useState<string>("");
  const [numGrouped, setNumGrouped] = useState<string>("");
  const [maxVoltageDropPercent, setMaxVoltageDropPercent] = useState(3);
  const [showExplain, setShowExplain] = useState(false);

  const lengthUnit = unitSystem === "metric" ? "m" : "ft";
  const ambientUnit = unitSystem === "metric" ? "C" : "F";

  const { result, error } = useMemo((): {
    result: WireSizingResult | null;
    error: string | null;
  } => {
    try {
      const lengthFt = unitSystem === "imperial" ? length : metersToFeet(length);
      const lengthM = unitSystem === "metric" ? length : feetToMeters(length);

      const ambientTempNum = ambientTemp.trim() === "" ? undefined : Number(ambientTemp);
      const ambientC =
        ambientTempNum === undefined
          ? undefined
          : unitSystem === "metric"
            ? ambientTempNum
            : fahrenheitToCelsius(ambientTempNum);

      const numGroupedNum = numGrouped.trim() === "" ? undefined : Number(numGrouped);

      if (standard === "NEC") {
        const ambientTempBand = ambientC !== undefined
          ? (pickTemperatureBand(ambientC, necAmbientTempCorrection[tempRating]) as keyof (typeof necAmbientTempCorrection)[TempRating])
          : undefined;

        return {
          result: recommendWireSize({
            standard: "NEC",
            voltage,
            currentAmps: current,
            lengthFt,
            phase,
            material,
            tempRating,
            ambientTempBand,
            numConductors: numGroupedNum,
            installationMethod: installationMethodNec,
            maxVoltageDropPercent,
          }),
          error: null,
        };
      }

      const ambientTempBand = ambientC !== undefined
        ? (pickTemperatureBand(ambientC, iecAmbientTempCorrection[insulation]) as keyof (typeof iecAmbientTempCorrection)["pvc"])
        : undefined;

      return {
        result: recommendWireSize({
          standard: "IEC",
          voltage,
          currentAmps: current,
          lengthM,
          phase,
          material,
          insulation,
          ambientTempBand,
          numCircuits: numGroupedNum,
          installationMethod: installationMethodIec,
          maxVoltageDropPercent,
        }),
        error: null,
      };
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : "Calculation failed." };
    }
  }, [
    standard,
    unitSystem,
    material,
    tempRating,
    insulation,
    current,
    voltage,
    length,
    phase,
    installationMethodNec,
    installationMethodIec,
    ambientTemp,
    numGrouped,
    maxVoltageDropPercent,
  ]);

  const explanation = useMemo(() => {
    if (!result) return "";
    return explainWireSizingResult(result, {
      current,
      voltage,
      length,
      lengthUnit,
      phase,
      maxVoltageDropPercent,
    });
  }, [result, current, voltage, length, lengthUnit, phase, maxVoltageDropPercent]);

  const handleExportPdf = () => {
    if (!result) return;
    exportWireSizingPdf({
      result,
      explanation,
      input: {
        standard,
        current,
        voltage,
        length,
        lengthUnit,
        phase,
        material,
        installationMethod:
          standard === "NEC"
            ? NEC_INSTALLATION_METHODS.find((m) => m.value === installationMethodNec)?.label
            : IEC_INSTALLATION_METHODS.find((m) => m.value === installationMethodIec)?.label,
        ambientTemp: ambientTemp.trim() === "" ? undefined : Number(ambientTemp),
        ambientTempUnit: ambientUnit,
        maxVoltageDropPercent,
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
        <label className={labelClass}>
          Load current (A)
          <input
            type="number"
            value={current}
            onChange={(e) => setCurrent(Number(e.target.value))}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Voltage (V)
          <input
            type="number"
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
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

        <label className={labelClass}>
          Phase
          <select
            value={phase}
            onChange={(e) => setPhase(e.target.value as Phase)}
            className={inputClass}
          >
            <option value="single">Single-phase</option>
            <option value="three">Three-phase</option>
          </select>
        </label>

        <label className={labelClass}>
          Conductor material
          <select
            value={material}
            onChange={(e) => setMaterial(e.target.value as ConductorMaterial)}
            className={inputClass}
          >
            <option value="copper">Copper</option>
            <option value="aluminum">Aluminum</option>
          </select>
        </label>

        {standard === "NEC" ? (
          <label className={labelClass}>
            Insulation temperature rating
            <select
              value={tempRating}
              onChange={(e) => setTempRating(Number(e.target.value) as TempRating)}
              className={inputClass}
            >
              <option value={60}>60°C</option>
              <option value={75}>75°C</option>
              <option value={90}>90°C</option>
            </select>
          </label>
        ) : (
          <label className={labelClass}>
            Insulation type
            <select
              value={insulation}
              onChange={(e) => setInsulation(e.target.value as keyof typeof iecAmbientTempCorrection)}
              className={inputClass}
            >
              <option value="pvc">PVC (70°C)</option>
              <option value="xlpe">XLPE/EPR (90°C)</option>
            </select>
          </label>
        )}

        <label className={labelClass}>
          Installation method
          {standard === "NEC" ? (
            <select
              value={installationMethodNec}
              onChange={(e) => setInstallationMethodNec(e.target.value as NecInstallationMethod)}
              className={inputClass}
            >
              {NEC_INSTALLATION_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={installationMethodIec}
              onChange={(e) => setInstallationMethodIec(e.target.value as IecInstallationMethod)}
              className={inputClass}
            >
              {IEC_INSTALLATION_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className={labelClass}>
          Ambient temperature (°{ambientUnit}, optional)
          <input
            type="number"
            value={ambientTemp}
            onChange={(e) => setAmbientTemp(e.target.value)}
            placeholder="30"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Grouped conductors/circuits (optional)
          <input
            type="number"
            value={numGrouped}
            onChange={(e) => setNumGrouped(e.target.value)}
            placeholder="3"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Max voltage drop (%)
          <input
            type="number"
            value={maxVoltageDropPercent}
            onChange={(e) => setMaxVoltageDropPercent(Number(e.target.value))}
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
          <div
            className={`rounded-lg border p-5 ${
              result.meetsAmpacity && result.meetsVoltageDrop
                ? "border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-950"
                : "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950"
            }`}
          >
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Recommended wire size
            </div>
            <div className="mt-1 text-3xl font-bold">
              {result.standard === "NEC"
                ? `${result.recommendedSize} AWG/kcmil`
                : `${result.recommendedSize} mm²`}
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Ampacity after derating</dt>
                <dd className="font-medium">
                  {result.ampacityAfterDerating.toFixed(1)} A{" "}
                  <span className="text-slate-500">
                    (base {result.baseAmpacity} A × {result.deratingFactors.combined.toFixed(2)})
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Voltage drop</dt>
                <dd className="font-medium">
                  {result.voltageDropPercent.toFixed(2)}% ({result.voltageDropVolts.toFixed(2)} V)
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Meets ampacity</dt>
                <dd className="font-medium">{result.meetsAmpacity ? "Yes" : "No"}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Meets voltage-drop target</dt>
                <dd className="font-medium">{result.meetsVoltageDrop ? "Yes" : "No"}</dd>
              </div>
            </dl>

            {result.warnings.length > 0 && (
              <div className="mt-4 text-sm text-amber-700 dark:text-amber-300">
                {result.warnings.join(" ")}
              </div>
            )}

            <div className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <div>Ampacity source: {result.ampacitySource}</div>
              <div>Voltage-drop source: {result.voltageDropSource}</div>
              {result.deratingSources.length > 0 && (
                <div>Derating references: {result.deratingSources.join(", ")}</div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowExplain((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium"
              aria-expanded={showExplain}
            >
              Explain this result
              <span aria-hidden="true">{showExplain ? "−" : "+"}</span>
            </button>
            {showExplain && (
              <div className="border-t border-slate-200 px-4 py-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                {explanation}
              </div>
            )}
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
