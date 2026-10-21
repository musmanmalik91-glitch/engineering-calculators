import { WireSizingAmpacityCalculator } from "@/components/calculators/WireSizingAmpacityCalculator";

export const metadata = {
  title: "Wire Sizing & Ampacity Calculator",
  description:
    "Combined wire sizing and ampacity check against NEC/IEC tables with derating and PDF export.",
};

export default function WireSizingAmpacityPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Wire Sizing &amp; Ampacity</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Recommend a conductor size, check ampacity after derating, and verify voltage drop
        against NEC or IEC tables in one flow.
      </p>
      <div className="mt-8">
        <WireSizingAmpacityCalculator />
      </div>
    </div>
  );
}
