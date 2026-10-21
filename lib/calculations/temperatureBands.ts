/**
 * Maps a continuous ambient temperature (°C) onto one of the discrete
 * "lo-hi" band keys used by the NEC/IEC ambient correction tables (e.g.
 * "31-35"). Values outside the tabulated range clamp to the nearest edge
 * band rather than returning no correction, since derating tables don't
 * extrapolate gracefully.
 */
export function pickTemperatureBand(
  ambientC: number,
  bands: Record<string, number>
): string {
  const parsed = Object.keys(bands).map((key) => {
    const [lo, hi] = key.split("-").map(Number);
    return { key, lo, hi };
  });

  const exact = parsed.find((b) => ambientC >= b.lo && ambientC <= b.hi);
  if (exact) return exact.key;

  const highest = parsed.reduce((a, b) => (b.hi > a.hi ? b : a));
  const lowest = parsed.reduce((a, b) => (b.lo < a.lo ? b : a));

  return ambientC > highest.hi ? highest.key : lowest.key;
}
