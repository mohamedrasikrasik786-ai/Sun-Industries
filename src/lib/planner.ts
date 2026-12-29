/**
 * The window you can size and open on the home page (sections/Planner.astro).
 * Pure: the page draws the first one at build time, the browser the rest.
 */
export interface PlanType {
  /** How it moves: panels slide, leaves swing, louvres tilt, or nothing does. */
  opens: "slide" | "swing" | "tilt" | "fixed";
  parts: number;
  door?: boolean;
  /** [smallest, largest, first shown] in feet */
  width: [number, number, number];
  height: [number, number, number];
}

/** Keys match the types in products.json. Sizes are ordinary house sizes to start from, not limits of what we make. */
export const PLAN_TYPES: Record<string, PlanType> = {
  "Sliding window (2 track)": { opens: "slide", parts: 2, width: [2, 8, 5], height: [2, 6, 4] },
  "Sliding window (3 track)": { opens: "slide", parts: 3, width: [4, 8, 7], height: [2, 6, 4] },
  "Casement window": { opens: "swing", parts: 2, width: [2, 6, 4], height: [2, 6, 4.5] },
  "Fixed window": { opens: "fixed", parts: 1, width: [1, 8, 4], height: [1, 6, 4] },
  Ventilator: { opens: "tilt", parts: 4, width: [1, 4, 2], height: [1, 3, 1.5] },
  "Sliding door": { opens: "slide", parts: 2, door: true, width: [4, 8, 6], height: [6, 8, 7] },
  "French door": { opens: "swing", parts: 2, door: true, width: [3, 6, 5], height: [6, 8, 7] },
  "Casement door": { opens: "swing", parts: 1, door: true, width: [2, 4, 3], height: [6, 8, 7] },
};

const OVERLAP = 5; // sliding panels lap over each other, in % of the opening

export function drawPlan(type: string): string {
  const { opens, parts, door } = PLAN_TYPES[type];
  const pane = (style: string, inner = "", extra = "") => `<span class="plan-pane ${extra}" style="${style}"><i></i>${inner}</span>`;
  const list = [...Array(parts).keys()];
  if (opens === "slide") {
    const w = (100 + OVERLAP * (parts - 1)) / parts;
    const step = ((w - OVERLAP) / w) * 100; // one panel along, in % of a panel
    return list.map((i) => pane(`left:${i * (w - OVERLAP)}%;width:${w}%;z-index:${i};--to:${-i * step}%`, i ? "<b></b>" : "", "slides")).join("");
  }
  if (opens === "swing") {
    const w = 100 / parts;
    const bars = type === "French door" ? "<u></u><u></u><u></u>" : door ? "<s></s>" : "";
    return list
      .map((i) => {
        const left = parts === 1 || i === 0;
        return pane(`left:${i * w}%;width:${w}%;transform-origin:${left ? 0 : 100}% 50%;--to:${left ? -62 : 62}deg`, `${bars}<b style="${left ? "right" : "left"}:-7px"></b>`, "swings");
      })
      .join("");
  }
  if (opens === "tilt") return list.map((i) => pane(`left:0;width:100%;top:${(i * 100) / parts}%;height:${100 / parts}%`, "", "tilts")).join("");
  return pane("left:0;width:100%");
}

export const planMessage = (type: string, width: number, height: number) => `${type}, ${width} ft wide x ${height} ft high`;
