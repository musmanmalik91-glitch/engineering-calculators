import type { WireSizingResult } from "@/lib/calculations/wireSizing";

export interface ExplainParams {
  current: number;
  voltage: number;
  length: number;
  lengthUnit: "ft" | "m";
  phase: "single" | "three";
  maxVoltageDropPercent: number;
}

/** Renders a wire-sizing result as plain-language prose for a non-expert reader. */
export function explainWireSizingResult(
  result: WireSizingResult,
  params: ExplainParams
): string {
  const sizeLabel =
    result.standard === "NEC"
      ? `${result.recommendedSize} AWG/kcmil`
      : `${result.recommendedSize} mm²`;
  const materialLabel = result.material === "copper" ? "copper" : "aluminum";
  const phaseLabel = params.phase === "single" ? "single-phase" : "three-phase";

  const sentences: string[] = [];

  sentences.push(
    `For a ${params.current}A, ${phaseLabel} load at ${params.voltage}V over a ${params.length}${params.lengthUnit} run, we recommend a ${sizeLabel} ${materialLabel} conductor.`
  );

  if (result.deratingFactors.combined !== 1) {
    sentences.push(
      `This size has a base ampacity of ${result.baseAmpacity}A (${result.ampacitySource}), reduced to ${result.ampacityAfterDerating.toFixed(
        1
      )}A after applying a combined derating factor of ${result.deratingFactors.combined.toFixed(
        2
      )} (${result.deratingSources.join(", ")}).`
    );
  } else {
    sentences.push(
      `This size has an ampacity of ${result.ampacityAfterDerating.toFixed(1)}A (${result.ampacitySource}), with no derating applied.`
    );
  }

  sentences.push(
    `The resulting voltage drop is ${result.voltageDropPercent.toFixed(2)}% (${result.voltageDropVolts.toFixed(
      2
    )}V), which is ${result.meetsVoltageDrop ? "within" : "above"} the ${params.maxVoltageDropPercent}% target (source: ${result.voltageDropSource}).`
  );

  if (result.warnings.length > 0) {
    sentences.push(`Note: ${result.warnings.join(" ")}`);
  } else if (result.meetsAmpacity && result.meetsVoltageDrop) {
    sentences.push(
      "This conductor satisfies both the ampacity and voltage-drop requirements for the inputs provided."
    );
  } else if (!result.meetsAmpacity) {
    sentences.push(
      "This conductor's derated ampacity is still below the load current — consider a larger size, less derating (e.g. fewer grouped conductors), or splitting the load."
    );
  }

  return sentences.join(" ");
}
