import { exportReportPdf, type ReportSection } from "@/lib/pdf/reportPdfExport";
import type { WireSizingResult } from "@/lib/calculations/wireSizing";

export interface WireSizingPdfInput {
  standard: "NEC" | "IEC";
  current: number;
  voltage: number;
  length: number;
  lengthUnit: "ft" | "m";
  phase: "single" | "three";
  material: "copper" | "aluminum";
  installationMethod?: string;
  ambientTemp?: number;
  ambientTempUnit?: "C" | "F";
  maxVoltageDropPercent: number;
}

export interface ExportWireSizingPdfParams {
  result: WireSizingResult;
  explanation: string;
  input: WireSizingPdfInput;
}

export function exportWireSizingPdf({
  result,
  explanation,
  input,
}: ExportWireSizingPdfParams): void {
  const sections: ReportSection[] = [
    {
      title: "Input Parameters",
      lines: [
        { label: "Standard", value: input.standard },
        { label: "Load current", value: `${input.current} A` },
        { label: "Voltage", value: `${input.voltage} V` },
        { label: "Length", value: `${input.length} ${input.lengthUnit}` },
        { label: "Phase", value: input.phase === "single" ? "Single-phase" : "Three-phase" },
        {
          label: "Conductor material",
          value: input.material === "copper" ? "Copper" : "Aluminum",
        },
        ...(input.installationMethod
          ? [{ label: "Installation method", value: input.installationMethod }]
          : []),
        ...(input.ambientTemp !== undefined
          ? [
              {
                label: "Ambient temperature",
                value: `${input.ambientTemp}°${input.ambientTempUnit ?? "C"}`,
              },
            ]
          : []),
        { label: "Max voltage drop target", value: `${input.maxVoltageDropPercent}%` },
      ],
    },
    {
      title: "Results",
      lines: [
        {
          label: "Recommended wire size",
          value:
            result.standard === "NEC"
              ? `${result.recommendedSize} AWG/kcmil`
              : `${result.recommendedSize} mm²`,
        },
        { label: "Base ampacity", value: `${result.baseAmpacity} A (${result.ampacitySource})` },
        {
          label: "Derating factor",
          value: `${result.deratingFactors.combined.toFixed(3)} (ambient ${result.deratingFactors.ambient}, grouping ${result.deratingFactors.grouping}, installation ${result.deratingFactors.installationMethod})`,
        },
        {
          label: "Ampacity after derating",
          value: `${result.ampacityAfterDerating.toFixed(1)} A`,
        },
        {
          label: "Voltage drop",
          value: `${result.voltageDropPercent.toFixed(2)}% (${result.voltageDropVolts.toFixed(2)} V)`,
        },
        { label: "Meets ampacity requirement", value: result.meetsAmpacity ? "Yes" : "No" },
        { label: "Meets voltage-drop target", value: result.meetsVoltageDrop ? "Yes" : "No" },
      ],
    },
    {
      title: "Code References",
      lines: [
        { label: "Ampacity", value: result.ampacitySource },
        { label: "Voltage drop", value: result.voltageDropSource },
        ...(result.deratingSources.length > 0
          ? [{ label: "Derating", value: result.deratingSources.join("; ") }]
          : []),
        ...(result.warnings.length > 0
          ? [{ label: "Warnings", value: result.warnings.join(" ") }]
          : []),
      ],
    },
  ];

  exportReportPdf({
    reportTitle: "Wire Sizing & Ampacity Report",
    sections,
    explanation,
    filenamePrefix: "wire-sizing-report",
  });
}
