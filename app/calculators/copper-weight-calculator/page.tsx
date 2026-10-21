import { CopperWeightCalculator } from "@/components/calculators/CopperWeightCalculator";

export const metadata = {
  title: "Copper/Aluminum Weight Calculator",
  description:
    "Calculate conductor weight in kg or lb from size, core count, and length using standard material densities.",
};

export default function CopperWeightCalculatorPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Copper/Aluminum Weight Calculator</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Estimate conductor weight from size, number of cores, and length using standard
        copper/aluminum densities.
      </p>
      <div className="mt-8">
        <CopperWeightCalculator />
      </div>
    </div>
  );
}
