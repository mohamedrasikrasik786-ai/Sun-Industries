/**
 * Rough price of a set of openings at the published rate. Pure, so the page
 * (at build time) and the calculator (in the browser) share the same sums.
 */
export const UNITS = {
  ft: { label: "Feet", perFoot: 1 },
  in: { label: "Inches", perFoot: 12 },
  mm: { label: "mm", perFoot: 304.8 },
} as const;
export type Unit = keyof typeof UNITS;

export interface Opening {
  width: number;
  height: number;
  count: number;
}

/** Wider or taller than this is nearly always the wrong unit (48 inches typed as 48 feet). */
export const MAX_SIDE_FT = 20;

export const toFeet = (value: number, unit: Unit) => value / UNITS[unit].perFoot;

export function isComplete({ width, height, count }: Opening) {
  return width > 0 && height > 0 && Number.isInteger(count) && count > 0;
}

export function isTooLarge({ width, height }: Opening, unit: Unit) {
  return Math.max(toFeet(width, unit), toFeet(height, unit)) > MAX_SIDE_FT;
}

export function areaSqFt(openings: Opening[], unit: Unit) {
  return openings
    .filter(isComplete)
    .reduce((sum, o) => sum + toFeet(o.width, unit) * toFeet(o.height, unit) * o.count, 0);
}

/** Rounded to ₹10: it is an estimate, and should look like one. */
export const roughPrice = (area: number, rate: number) => Math.round((area * rate) / 10) * 10;

export const formatRupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const formatArea = (n: number) => `${n.toLocaleString("en-IN", { maximumFractionDigits: 1 })} sq ft`;

/** "2 of 4 x 4 ft, 1 of 3 x 7 ft": how the sizes are written in a message. */
export function describe(openings: Opening[], unit: Unit) {
  return openings.filter(isComplete).map((o) => `${o.count} of ${o.width} x ${o.height} ${unit}`).join(", ");
}
