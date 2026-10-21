import { exportReportPdf, type ReportSection } from "@/lib/pdf/reportPdfExport";
import type { ConductorWeightResult } from "@/lib/calculations/copperWeight";

export interface CopperWeightPdfInput {
  standard: "NEC" | "IEC";
  size: string;
  numCores: number;
  length: number;
  lengthUnit: "ft" | "m";
  material: "copper" | "aluminum";
  weightUnit: "kg" | "lb";
}

export interface ExportCopperWeightPdfParams {
  result: ConductorWeightResult;
  input: CopperWeightPdfInput;
}

export function exportCopperWeightPdf({ result, input }: ExportCopperWeightPdfParams): void {
  const sections: ReportSection[] = [
    {
      title: "Input Parameters",
      lines: [
        { label: "Standard", value: input.standard },
        {
          label: "Conductor size",
          value: input.standard === "NEC" ? `${input.size} AWG/kcmil` : `${input.size} mm²`,
        },
        { label: "Number of cores", value: String(input.numCores) },
        { label: "Length", value: `${input.length} ${input.lengthUnit}` },
        {
          label: "Conductor material",
          value: input.material === "copper" ? "Copper" : "Aluminum",
        },
      ],
    },
    {
      title: "Results",
      lines: [
        { label: "Cross-section", value: `${result.crossSectionMm2.toFixed(2)} mm²` },
        { label: "Density", value: `${result.densityGPerCm3} g/cm³` },
        {
          label: "Total weight",
          value:
            input.weightUnit === "kg"
              ? `${result.weightKg.toFixed(3)} kg`
              : `${result.weightLb.toFixed(3)} lb`,
        },
        { label: "Weight (kg)", value: result.weightKg.toFixed(3) },
        { label: "Weight (lb)", value: result.weightLb.toFixed(3) },
      ],
    },
    {
      title: "Reference",
      lines: [
        {
          label: "Density source",
          value: "Standard copper (8.96 g/cm³) / aluminum (2.70 g/cm³) densities",
        },
        ...(input.standard === "NEC"
          ? [
              {
                label: "Cross-section source",
                value: "AWG/kcmil to mm² conversion table",
              },
            ]
          : []),
      ],
    },
  ];

  exportReportPdf({
    reportTitle: "Copper/Aluminum Conductor Weight Report",
    sections,
    filenamePrefix: "copper-weight-report",
  });
}
