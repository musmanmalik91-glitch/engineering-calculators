export interface CalculatorMeta {
  slug: string;
  title: string;
  description: string;
}

export const calculators: CalculatorMeta[] = [
  {
    slug: "voltage-drop",
    title: "Voltage Drop",
    description:
      "Calculate conductor voltage drop (NEC resistance tables or IEC resistivity).",
  },
  {
    slug: "ampacity",
    title: "Conductor Ampacity",
    description:
      "Look up allowable ampacity with NEC ambient-temperature correction or IEC tables.",
  },
];

export function getCalculatorMeta(slug: string): CalculatorMeta | undefined {
  return calculators.find((c) => c.slug === slug);
}

export interface CalculatorListing {
  href: string;
  title: string;
  description: string;
}

// Every calculator in the app, including the ones with their own dedicated
// route (not driven by the [slug] dispatcher above). Used by the
// /calculators index and the homepage so both stay in sync automatically.
export const allCalculators: CalculatorListing[] = [
  {
    href: "/calculators/wire-sizing-ampacity",
    title: "Wire Sizing & Ampacity",
    description:
      "Recommend a conductor size, check derated ampacity, and verify voltage drop in one flow — with a plain-language explanation and PDF export.",
  },
  {
    href: "/calculators/motor-sizing",
    title: "Motor Sizing",
    description:
      "Full-load current, starting current, breaker/overload size, and minimum wire size for a motor branch circuit (NEC Table 430 or IEC 60034 equivalents).",
  },
  {
    href: "/calculators/copper-weight-calculator",
    title: "Copper/Aluminum Weight Calculator",
    description: "Calculate conductor weight in kg or lb from size, core count, and length.",
  },
  ...calculators.map((c) => ({
    href: `/calculators/${c.slug}`,
    title: c.title,
    description: c.description,
  })),
];
