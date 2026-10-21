import Link from "next/link";
import type { Metadata } from "next";

const title = "NEC Wire Size Calculator";
const description =
  "Free NEC wire size calculator: find the correct conductor size using NEC Table 430.250, Table 310.16/310.15(B)(16) ampacity, and voltage drop — with ambient temperature, grouping, and installation-method derating.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/standards/nec" },
  openGraph: {
    title,
    description,
    url: "/standards/nec",
    type: "article",
    siteName: "Engineering Calculators",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function NecStandardPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">NEC Wire Size Calculator</h1>
      <p className="mt-4 text-slate-700 dark:text-slate-300">
        Sizing a conductor under the National Electrical Code (NEC) means satisfying three
        separate checks at once: the conductor&apos;s allowable ampacity after derating, the
        voltage drop over its run length, and — for motor circuits — the branch-circuit
        protection and overload settings sized off the motor&apos;s full-load current. This page
        is a quick reference for how those checks work and links to the calculators that run
        them.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Ampacity: NEC Table 310.16 / 310.15(B)(16)</h2>
      <p className="mt-2 text-slate-700 dark:text-slate-300">
        NEC Table 310.16 (renumbered 310.15(B)(16) in recent code cycles) lists the allowable
        ampacity of insulated copper and aluminum conductors at a 30°C ambient, for up to three
        current-carrying conductors in a raceway or cable, by insulation temperature rating (60°C,
        75°C, or 90°C). That base ampacity is then corrected for:
      </p>
      <ul className="mt-2 list-inside list-disc space-y-1 text-slate-700 dark:text-slate-300">
        <li>
          <strong>Ambient temperature</strong> — NEC Table 310.15(B)(1) correction factors, used
          when the ambient is above or below 30°C.
        </li>
        <li>
          <strong>Conductor grouping</strong> — NEC Table 310.15(C)(1) adjustment factors when
          more than three current-carrying conductors share a raceway or cable.
        </li>
        <li>
          <strong>Installation method</strong> — conduit/raceway vs. free air vs. direct burial
          changes which base ampacity applies.
        </li>
      </ul>

      <h2 className="mt-8 text-lg font-semibold">Voltage drop</h2>
      <p className="mt-2 text-slate-700 dark:text-slate-300">
        NEC doesn&apos;t mandate a specific voltage-drop limit for most installations, but the
        commonly cited design targets (informational notes to NEC 210.19(A) and 215.2(A)) are 3%
        for a branch circuit or feeder alone, and 5% combined. Voltage drop is calculated from
        conductor resistance (NEC Chapter 9, Table 8), run length, and load current.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Motor circuits: NEC Table 430</h2>
      <p className="mt-2 text-slate-700 dark:text-slate-300">
        Motor branch circuits are sized differently than general-purpose circuits. Full-load
        current (FLC) comes from the NEC Table 430.250 (three-phase) or Table 430.248
        (single-phase) code tables — not the motor&apos;s nameplate current. Branch-circuit
        conductors are then sized at 125% of FLC (NEC 430.22), short-circuit protection
        (breaker or fuse) is selected from NEC Table 430.52 as a percentage of FLC, and overload
        protection is set per NEC 430.32(A)(1) at 115% or 125% of FLC depending on the
        motor&apos;s service factor.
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
            FLC, starting current, breaker/overload size, and minimum wire size per NEC Table
            430.
          </div>
        </Link>
        <Link
          href="/calculators/ampacity"
          className="block rounded-lg border border-slate-200 p-4 hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600"
        >
          <div className="font-medium">Conductor Ampacity</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Look up allowable ampacity with NEC ambient-temperature correction.
          </div>
        </Link>
        <Link
          href="/calculators/copper-weight-calculator"
          className="block rounded-lg border border-slate-200 p-4 hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600"
        >
          <div className="font-medium">Copper/Aluminum Weight Calculator</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Estimate conductor weight from AWG/kcmil size, cores, and length.
          </div>
        </Link>
      </div>

      <p className="mt-10 text-xs text-slate-500 dark:text-slate-400">
        This page is a reference summary, not a substitute for the current edition of the NEC and
        any local amendments. Verify all values before use in a stamped or permitted design.
      </p>
    </div>
  );
}
