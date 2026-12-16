"use client";

import { useMemo, useState } from "react";
import { usePreferences } from "@/lib/context/PreferencesContext";
import { recommendMotorSizing, type MotorSizingResult } from "@/lib/calculations/motorSizing";
import { feetToMeters, metersToFeet } from "@/lib/calculations/units";
import {
  necThreePhaseFlc,
  necSinglePhaseFlc,
  necThreePhaseVoltages,
  necSinglePhaseVoltages,
} from "@/lib/data/motorFlc";
import { necProtectionLabels, type NecProtectionType } from "@/lib/data/motorProtection";
import { iecAmbientTempCorrection } from "@/lib/data/deratingFactors";
import type { TempRating } from "@/lib/data/necAmpacity";
import type { ConductorMaterial, Phase } from "@/lib/calculations/voltageDrop";

const PROTECTION_TYPES: NecProtectionType[] = [
  "inverse_time_breaker",
  "instantaneous_trip_breaker",
  "dual_element_fuse",
  "non_time_delay_fuse",
];

const inputClass =
  "rounded border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900";
const labelClass = "flex flex-col gap-1 text-sm";

function formatHp(hp: number): string {
  if (hp === 1 / 6) return "1/6";
  if (hp === 1 / 4) return "1/4";
  if (hp === 1 / 3) return "1/3";
  return String(hp);
}

export function MotorSizingCalculator() {
  const { standard, toggleStandard, unitSystem, toggleUnitSystem } = usePreferences();

  const [hp, setHp] = useState(10);
  const [kw, setKw] = useState(5.5);
  const [phase, setPhase] = useState<Phase>("three");
  const [necVoltage, setNecVoltage] = useState(460);
  const [iecVoltage, setIecVoltage] = useState(400);
  const [serviceFactor, setServiceFactor] = useState(1.15);
  const [protectionType, setProtectionType] = useState<NecProtectionType>(
    "inverse_time_breaker"
  );
  const [powerFactor, setPowerFactor] = useState(0.85);
  const [efficiency, setEfficiency] = useState(0.9);
  const [material, setMaterial] = useState<ConductorMaterial>("copper");
  const [tempRating, setTempRating] = useState<TempRating>(75);
  const [insulation, setInsulation] = useState<keyof typeof iecAmbientTempCorrection>("pvc");
  // 50 ft (imperial) / 15 m (metric) - a sensible conductor length for
  // either unit system, not an unconverted raw number shared across units.
  const [length, setLength] = useState(() => (unitSystem === "imperial" ? 50 : 15));

  const lengthUnit = unitSystem === "metric" ? "m" : "ft";

  const hpOptions = useMemo(() => {
    const table = phase === "three" ? necThreePhaseFlc : necSinglePhaseFlc;
    return table.map((row) => row.hp);
  }, [phase]);

  const voltageOptions = phase === "three" ? necThreePhaseVoltages : necSinglePhaseVoltages;

  const { result, error } = useMemo((): {
    result: MotorSizingResult | null;
    error: string | null;
  } => {
    try {
      const lengthFt = unitSystem === "imperial" ? length : metersToFeet(length);
      const lengthM = unitSystem === "metric" ? length : feetToMeters(length);

      if (standard === "NEC") {
        return {
          result: recommendMotorSizing({
            standard: "NEC",
            hp,
            voltage: necVoltage,
            phase,
            serviceFactor,
            protectionType,
            material,
            tempRating,
            lengthFt,
          }),
          error: null,
        };
      }

      return {
        result: recommendMotorSizing({
          standard: "IEC",
          kw,
          voltage: iecVoltage,
          phase,
          serviceFactor,
          powerFactor,
          efficiency,
          material,
          insulation,
          lengthM,
        }),
        error: null,
      };
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : "Calculation failed." };
    }
  }, [
    standard,
    hp,
    kw,
    necVoltage,
    iecVoltage,
    phase,
    serviceFactor,
    protectionType,
    powerFactor,
    efficiency,
    material,
    tempRating,
    insulation,
    unitSystem,
    length,
  ]);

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
          Phase
          <select
            value={phase}
            onChange={(e) => {
              const nextPhase = e.target.value as Phase;
              setPhase(nextPhase);
              const nextTable = nextPhase === "three" ? necThreePhaseFlc : necSinglePhaseFlc;
              const nextVoltages =
                nextPhase === "three" ? necThreePhaseVoltages : necSinglePhaseVoltages;
              setHp(nextTable[0].hp);
              setNecVoltage(nextVoltages[0]);
            }}
            className={inputClass}
          >
            <option value="single">Single-phase</option>
            <option value="three">Three-phase</option>
          </select>
        </label>

        {standard === "NEC" ? (
          <>
            <label className={labelClass}>
              Motor rating (HP)
              <select
                value={hp}
                onChange={(e) => setHp(Number(e.target.value))}
                className={inputClass}
              >
                {hpOptions.map((value) => (
                  <option key={value} value={value}>
                    {formatHp(value)} HP
                  </option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              Voltage
              <select
                value={necVoltage}
                onChange={(e) => setNecVoltage(Number(e.target.value))}
                className={inputClass}
              >
                {voltageOptions.map((v) => (
                  <option key={v} value={v}>
                    {v} V
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <>
            <label className={labelClass}>
              Motor rating (kW)
              <input
                type="number"
                value={kw}
                onChange={(e) => setKw(Number(e.target.value))}
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Voltage (V)
              <input
                type="number"
                value={iecVoltage}
                onChange={(e) => setIecVoltage(Number(e.target.value))}
                className={inputClass}
              />
            </label>
          </>
        )}

        <label className={labelClass}>
          Service factor
          <input
            type="number"
            step={0.05}
            value={serviceFactor}
            onChange={(e) => setServiceFactor(Number(e.target.value))}
            className={inputClass}
          />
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

        <label className={labelClass}>
          Conductor length ({lengthUnit})
          <input
            type="number"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className={inputClass}
          />
        </label>

        {standard === "NEC" ? (
          <>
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

            <label className={labelClass}>
              Branch-circuit protection type
              <select
                value={protectionType}
                onChange={(e) => setProtectionType(e.target.value as NecProtectionType)}
                className={inputClass}
              >
                {PROTECTION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {necProtectionLabels[type]}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <>
            <label className={labelClass}>
              Insulation type
              <select
                value={insulation}
                onChange={(e) =>
                  setInsulation(e.target.value as keyof typeof iecAmbientTempCorrection)
                }
                className={inputClass}
              >
                <option value="pvc">PVC (70°C)</option>
                <option value="xlpe">XLPE/EPR (90°C)</option>
              </select>
            </label>

            <label className={labelClass}>
              Assumed power factor
              <input
                type="number"
                step={0.01}
                min={0.1}
                max={1}
                value={powerFactor}
                onChange={(e) => setPowerFactor(Number(e.target.value))}
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Assumed efficiency
              <input
                type="number"
                step={0.01}
                min={0.1}
                max={1}
                value={efficiency}
                onChange={(e) => setEfficiency(Number(e.target.value))}
                className={inputClass}
              />
            </label>
          </>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-sm text-slate-600 dark:text-slate-400">
                Full-load current (FLC)
              </div>
              <div className="mt-1 text-2xl font-bold">{result.flcAmps.toFixed(1)} A</div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Source: {result.flcSource}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-sm text-slate-600 dark:text-slate-400">Starting current</div>
              <div className="mt-1 text-2xl font-bold">
                {result.startingCurrentAmps.toFixed(1)} A
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {result.startingCurrentSource}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-sm text-slate-600 dark:text-slate-400">
                Recommended breaker
              </div>
              <div className="mt-1 text-2xl font-bold">{result.breakerAmps} A</div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Basis: {result.breakerBasisPercent}% of FLC — {result.breakerSource}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-sm text-slate-600 dark:text-slate-400">
                Recommended overload setting
              </div>
              <div className="mt-1 text-2xl font-bold">
                {result.overloadAmps.toFixed(1)} A
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Basis: {result.overloadBasisPercent}% of FLC — {result.overloadSource}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Minimum branch-circuit wire size
            </div>
            <div className="mt-1 text-2xl font-bold">
              {result.wireSizing.standard === "NEC"
                ? `${result.wireSizing.recommendedSize} AWG/kcmil`
                : `${result.wireSizing.recommendedSize} mm²`}
            </div>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Ampacity after derating</dt>
                <dd className="font-medium">
                  {result.wireSizing.ampacityAfterDerating.toFixed(1)} A
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Voltage drop</dt>
                <dd className="font-medium">
                  {result.wireSizing.voltageDropPercent.toFixed(2)}%
                </dd>
              </div>
            </dl>
            <div className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Sized at 125% of FLC per NEC 430.22 (and the equivalent conservative margin applied
              for IEC). Ampacity source: {result.wireSizing.ampacitySource}
            </div>
          </div>

          {result.warnings.length > 0 && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
              {result.warnings.join(" ")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
