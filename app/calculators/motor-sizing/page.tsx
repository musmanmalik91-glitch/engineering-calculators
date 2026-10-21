import { MotorSizingCalculator } from "@/components/calculators/MotorSizingCalculator";

export const metadata = {
  title: "Motor Sizing Calculator",
  description:
    "Motor full-load current, starting current, breaker/overload sizing, and minimum wire size per NEC Table 430 or IEC 60034 equivalents.",
};

export default function MotorSizingPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Motor Sizing</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Full-load current, starting current, recommended breaker/overload size, and minimum wire
        size for a single motor branch circuit, per NEC Table 430 or IEC 60034 equivalents.
      </p>
      <div className="mt-8">
        <MotorSizingCalculator />
      </div>
    </div>
  );
}
