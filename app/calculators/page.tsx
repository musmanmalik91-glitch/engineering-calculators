import Link from "next/link";
import type { Metadata } from "next";
import { allCalculators } from "@/lib/calculators/registry";

export const metadata: Metadata = {
  title: "All Calculators",
  description:
    "Every electrical engineering calculator on this site: wire sizing, ampacity, voltage drop, motor sizing, and conductor weight — NEC and IEC, metric and imperial.",
  openGraph: {
    title: "All Calculators | Engineering Calculators",
    description:
      "Every electrical engineering calculator on this site: wire sizing, ampacity, voltage drop, motor sizing, and conductor weight — NEC and IEC, metric and imperial.",
    url: "/calculators",
    siteName: "Engineering Calculators",
    type: "website",
  },
};

export default function CalculatorsIndexPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Calculators</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Electrical engineering calculators covering wire sizing, ampacity, voltage drop, motor
        sizing, and conductor weight. Every calculator supports both NEC and IEC conventions,
        with a metric/imperial unit toggle.
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {allCalculators.map((calc) => (
          <li key={calc.href}>
            <Link
              href={calc.href}
              className="block h-full rounded-lg border border-slate-200 p-4 hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600"
            >
              <div className="font-medium">{calc.title}</div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {calc.description}
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
        Looking for background on a specific code? See the{" "}
        <Link href="/standards/nec" className="underline hover:text-slate-900 dark:hover:text-slate-100">
          NEC wire size calculator guide
        </Link>{" "}
        or the{" "}
        <Link href="/standards/iec" className="underline hover:text-slate-900 dark:hover:text-slate-100">
          IEC cable sizing calculator guide
        </Link>
        .
      </div>
    </div>
  );
}
