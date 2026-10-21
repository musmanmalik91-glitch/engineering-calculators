// NEC Table 430.250 — full-load current (FLC), three-phase AC induction
// motors, at standard NEMA voltages. NEC Table 430.248 — FLC for
// single-phase AC motors. Values in amperes. These code tables (not motor
// nameplate current) are what NEC requires branch-circuit conductor,
// breaker, and overload sizing to be based on. Verify against the current
// NEC edition before use in a stamped design.

export interface ThreePhaseFlcRow {
  hp: number;
  voltages: Partial<Record<200 | 208 | 230 | 460 | 575, number>>;
}

export const necThreePhaseFlc: ThreePhaseFlcRow[] = [
  { hp: 0.5, voltages: { 200: 2.5, 208: 2.4, 230: 2.2, 460: 1.1, 575: 0.9 } },
  { hp: 0.75, voltages: { 200: 3.7, 208: 3.5, 230: 3.2, 460: 1.6, 575: 1.3 } },
  { hp: 1, voltages: { 200: 4.8, 208: 4.6, 230: 4.2, 460: 2.1, 575: 1.7 } },
  { hp: 1.5, voltages: { 200: 6.9, 208: 6.6, 230: 6.0, 460: 3.0, 575: 2.4 } },
  { hp: 2, voltages: { 200: 7.8, 208: 7.5, 230: 6.8, 460: 3.4, 575: 2.7 } },
  { hp: 3, voltages: { 200: 11.0, 208: 10.6, 230: 9.6, 460: 4.8, 575: 3.9 } },
  { hp: 5, voltages: { 200: 17.5, 208: 16.7, 230: 15.2, 460: 7.6, 575: 6.1 } },
  { hp: 7.5, voltages: { 200: 25.3, 208: 24.2, 230: 22, 460: 11, 575: 9 } },
  { hp: 10, voltages: { 200: 32.2, 208: 30.8, 230: 28, 460: 14, 575: 11 } },
  { hp: 15, voltages: { 200: 48.3, 208: 46.2, 230: 42, 460: 21, 575: 17 } },
  { hp: 20, voltages: { 200: 62.1, 208: 59.4, 230: 54, 460: 27, 575: 22 } },
  { hp: 25, voltages: { 200: 78.2, 208: 74.8, 230: 68, 460: 34, 575: 27 } },
  { hp: 30, voltages: { 200: 92, 208: 88, 230: 80, 460: 40, 575: 32 } },
  { hp: 40, voltages: { 200: 120, 208: 114, 230: 104, 460: 52, 575: 41 } },
  { hp: 50, voltages: { 200: 150, 208: 143, 230: 130, 460: 65, 575: 52 } },
  { hp: 60, voltages: { 200: 177, 208: 169, 230: 154, 460: 77, 575: 62 } },
  { hp: 75, voltages: { 200: 221, 208: 211, 230: 192, 460: 96, 575: 77 } },
  { hp: 100, voltages: { 200: 285, 208: 273, 230: 248, 460: 124, 575: 99 } },
  { hp: 125, voltages: { 200: 359, 208: 343, 230: 312, 460: 156, 575: 125 } },
  { hp: 150, voltages: { 200: 414, 208: 396, 230: 360, 460: 180, 575: 144 } },
  { hp: 200, voltages: { 200: 552, 208: 528, 230: 480, 460: 240, 575: 192 } },
];

export interface SinglePhaseFlcRow {
  hp: number;
  voltages: Partial<Record<115 | 230, number>>;
}

export const necSinglePhaseFlc: SinglePhaseFlcRow[] = [
  { hp: 1 / 6, voltages: { 115: 4.4, 230: 2.2 } },
  { hp: 1 / 4, voltages: { 115: 5.8, 230: 2.9 } },
  { hp: 1 / 3, voltages: { 115: 7.2, 230: 3.6 } },
  { hp: 0.5, voltages: { 115: 9.8, 230: 4.9 } },
  { hp: 0.75, voltages: { 115: 13.8, 230: 6.9 } },
  { hp: 1, voltages: { 115: 16, 230: 8 } },
  { hp: 1.5, voltages: { 115: 20, 230: 10 } },
  { hp: 2, voltages: { 115: 24, 230: 12 } },
  { hp: 3, voltages: { 115: 34, 230: 17 } },
  { hp: 5, voltages: { 115: 56, 230: 28 } },
  { hp: 7.5, voltages: { 230: 40 } },
  { hp: 10, voltages: { 230: 50 } },
];

export function getNecThreePhaseFlc(hp: number, voltage: number): number | null {
  const row = necThreePhaseFlc.find((r) => r.hp === hp);
  if (!row) return null;
  return (row.voltages as Record<number, number>)[voltage] ?? null;
}

export function getNecSinglePhaseFlc(hp: number, voltage: number): number | null {
  const row = necSinglePhaseFlc.find((r) => r.hp === hp);
  if (!row) return null;
  return (row.voltages as Record<number, number>)[voltage] ?? null;
}

export const necThreePhaseVoltages = [200, 208, 230, 460, 575] as const;
export const necSinglePhaseVoltages = [115, 230] as const;
