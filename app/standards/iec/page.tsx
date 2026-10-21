import Link from "next/link";
import type { Metadata } from "next";

const title = "IEC Cable Sizing Calculator";
const description =
  "Free IEC cable sizing calculator: size conductors using IEC 60364-5-52 current-carrying capacity tables, ambient temperature and grouping derating, installation method, and voltage drop.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/standards/iec" },
  openGraph: {
    title,
    description,
    url: "/standards/iec",
    type: "article",
    siteName: "Engineering Calculators",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function IecStandardPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">IEC Cable Sizing Calculator</h1>
      <p className="mt-4 text-slate-700 dark:text-slate-300">
        Cable sizing under IEC 60364 (the Low-Voltage Electrical Installations series) works from
        a design current, a base current-carrying capacity table, and a set of derating factors
        for how the cable is actually installed. This page summarizes the key references and
        links to the calculators that apply them.
      </p>

      <h2 className="mt-8 text-lg font-semibold">
        Current-carrying capacity: IEC 60364-5-52 Table B.52.2
      </h2>
      <p className="mt-2 text-slate-700 dark:text-slate-300">
        IEC 60364-5-52 tabulates current-carrying capacity by cross-sectional area (mm²),
        conductor material, insulation type, and reference installation method. Method C (clipped
        direct) is a common baseline; other reference methods (A — enclosed in wall, B — enclosed
        conduit, D — buried) carry different capacities for the same cross-section. That base
        capacity is then corrected for:
      </p>
      <ul className="mt-2 list-inside list-disc space-y-1 text-slate-700 dark:text-slate-300">
        <li>
          <strong>Ambient temperature</strong> — Table B.52.14 correction factors, which differ
          for PVC (70°C) vs. XLPE/EPR (90°C) insulation.
        </li>
        <li>
          <strong>Grouping</strong> — Table B.52.17 factors for multiple circuits or cables
          bunched together.
        </li>
        <li>
          <strong>Installation method</strong> — the reference method itself (A/B/C/D) changes
          the base capacity before any further derating.
        </li>
      </ul>

      <h2 className="mt-8 text-lg font-semibold">Voltage drop</h2>
      <p className="mt-2 text-slate-700 dark:text-slate-300">
        IEC guidance (and most national wiring regulations derived from it) typically targets a
        voltage drop of around 3–5% from the origin of the installation to the load, calculated
        from conductor resistivity, run length, and load current.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Motor circuits</h2>
      <p className="mt-2 text-slate-700 dark:text-slate-300">
        Unlike NEC, IEC doesn&apos;t tabulate a motor&apos;s full-load current directly — it&apos;s
        calculated from rated power (kW), voltage, assumed power factor, and efficiency, per IEC
        60034-30-1 motor rating practice. Starting current, breaker, and thermal overload relay
        sizing then follow typical motor-starter coordination practice (IEC 60947-4-1), which is
        usually finalized against the specific breaker/contactor/overload combination&apos;s
        manufacturer coordination tables.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          href="/calculators/wire-sizing-ampacity"
          className="block rounded-lg border border-slate-300 bg-slate-50 p-4 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
        >
          <div className="font-medium">Wire Sizing &amp; Ampacity Calculator</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Recommend a conductor size, check derated ampacity, and verify voltage drop — NEC or
            IEC.
          </div>
        </Link>
        <Link
          href="/calculators/motor-sizing"
          className="block rounded-lg border border-slate-300 bg-slate-50 p-4 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
        >
          <div className="font-medium">Motor Sizing Calculator</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            FLC, starting current, breaker/overload size, and minimum wire size per IEC 60034
            equivalents.
          </div>
        </Link>
        <Link
          href="/calculators/ampacity"
          className="block rounded-lg border border-slate-200 p-4 hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600"
        >
          <div className="font-medium">Conductor Ampacity</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Look up allowable ampacity from IEC 60364-5-52 Table B.52.2.
          </div>
        </Link>
        <Link
          href="/calculators/copper-weight-calculator"
          className="block rounded-lg border border-slate-200 p-4 hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600"
        >
          <div className="font-medium">Copper/Aluminum Weight Calculator</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Estimate conductor weight from mm² size, cores, and length.
          </div>
        </Link>
      </div>

      <p className="mt-10 text-xs text-slate-500 dark:text-slate-400">
        This page is a reference summary, not a substitute for the current edition of IEC 60364
        and any national wiring regulations derived from it. Verify all values before use in a
        stamped or permitted design.
      </p>
    </div>
  );
}
