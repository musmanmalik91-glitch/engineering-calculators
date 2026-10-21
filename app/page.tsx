import Link from "next/link";
import { calculators } from "@/lib/calculators/registry";

export default function Home() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Calculators</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Electrical engineering calculators. Toggle units and standard above.
      </p>

      <div className="mt-6 grid gap-4">
        <Link
          href="/calculators/wire-sizing-ampacity"
          className="block rounded-lg border border-slate-300 bg-slate-50 p-4 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
        >
          <div className="font-medium">Wire Sizing &amp; Ampacity (combined)</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Recommend a conductor size, check derated ampacity, and verify voltage drop in one
            flow — with a plain-language explanation and PDF export.
          </div>
        </Link>

        <Link
          href="/calculators/copper-weight-calculator"
          className="block rounded-lg border border-slate-300 bg-slate-50 p-4 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
        >
          <div className="font-medium">Copper/Aluminum Weight Calculator</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Calculate conductor weight in kg or lb from size, core count, and length.
          </div>
        </Link>

        <Link
          href="/calculators/motor-sizing"
          className="block rounded-lg border border-slate-300 bg-slate-50 p-4 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
        >
          <div className="font-medium">Motor Sizing</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Full-load current, starting current, breaker/overload size, and minimum wire size for
            a motor branch circuit (NEC Table 430 or IEC 60034 equivalents).
          </div>
        </Link>
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {calculators.map((calc) => (
          <li key={calc.slug}>
            <Link
              href={`/calculators/${calc.slug}`}
              className="block rounded-lg border border-slate-200 p-4 hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600"
            >
              <div className="font-medium">{calc.title}</div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {calc.description}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
