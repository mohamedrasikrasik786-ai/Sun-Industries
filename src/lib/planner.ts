/** The types you can size and open on the home page (sections/Planner.astro). */
export interface PlanType {
  /** How it moves: panels slide, leaves swing, louvres tilt, or nothing does. */
  opens: "slide" | "swing" | "tilt" | "fixed";
  door?: boolean;
  /** [smallest, largest, first shown] in feet */
  width: [number, number, number];
  height: [number, number, number];
}

/** Keys match the types in products.json and scripts/joinery.ts. Sizes are ordinary house sizes to start from, not limits of what we make. */
export const PLAN_TYPES: Record<string, PlanType> = {
  "Sliding window (2 track)": { opens: "slide", width: [2, 8, 5], height: [2, 6, 4] },
  "Sliding window (3 track)": { opens: "slide", width: [4, 8, 7], height: [2, 6, 4] },
  "Casement window": { opens: "swing", width: [2, 6, 4], height: [2, 6, 4.5] },
  "Fixed window": { opens: "fixed", width: [1, 8, 4], height: [1, 6, 4] },
  Ventilator: { opens: "tilt", width: [1, 4, 2], height: [1, 3, 1.5] },
  "Sliding door": { opens: "slide", door: true, width: [4, 8, 6], height: [6, 8, 7] },
  "French door": { opens: "swing", door: true, width: [3, 6, 5], height: [6, 8, 7] },
  "Casement door": { opens: "swing", door: true, width: [2, 4, 3], height: [6, 8, 7] },
};

/**
 * Where the frame is drawn on a stage of this size, in pixels. Each type keeps
 * one scale, set by its largest size, so a wider window looks wider. Leaves swing
 * towards you and rise past the frame, so those types get more room above.
 */
export function planBox(type: string, width: number, height: number, stage: { width: number; height: number }) {
  const { opens, door, width: [, maxW], height: [, maxH] } = PLAN_TYPES[type];
  const lift = opens === "swing" ? 0.13 : 0;
  const [left, right] = stage.width < 600 ? [22, 66] : [96, 96]; // the height is written on the right
  const [above, below] = [50, door ? stage.height * 0.13 : 34];
  const ft = Math.min((stage.width - left - right) / maxW, (stage.height - above - below) / (maxH * (1 + lift)), 120);
  const [w, h] = [width * ft, height * ft];
  const free = stage.height - above - below - h * (1 + lift);
  return { x: left + (stage.width - left - right - w) / 2, y: door ? stage.height - below - h : above + h * lift + free / 2, width: w, height: h, lift: h * lift };
}

export const planMessage = (type: string, width: number, height: number) => `${type}, ${width} ft wide x ${height} ft high`;
