import { notFound } from "next/navigation";
import { calculators, getCalculatorMeta } from "@/lib/calculators/registry";
import { VoltageDropCalculator } from "@/components/calculators/VoltageDropCalculator";
import { AmpacityCalculator } from "@/components/calculators/AmpacityCalculator";

const CALCULATOR_COMPONENTS: Record<string, React.ComponentType> = {
  "voltage-drop": VoltageDropCalculator,
  ampacity: AmpacityCalculator,
};

export function generateStaticParams() {
  return calculators.map((c) => ({ slug: c.slug }));
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = getCalculatorMeta(slug);
  const Calculator = CALCULATOR_COMPONENTS[slug];

  if (!meta || !Calculator) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold">{meta.title}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">{meta.description}</p>
      <div className="mt-8">
        <Calculator />
      </div>
    </div>
  );
}
