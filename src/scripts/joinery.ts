/**
 * Our doors and windows as real joinery, for the walk (showroom.ts) and for
 * single pieces on the wall, in any type and size (studio.ts).
 *
 * Everything is built the way the workshop builds it: a uPVC profile about 60mm
 * deep, cut at 45 degrees and welded at the corners, sashes that overlap the
 * frame, beads and rubber holding the glass, hinges and handles. The French
 * doors, the casement, the tall casement, the louvred ventilator and the
 * stained glass door follow the client's own photos in assets/gallery.
 *
 * Units are metres. x runs right from the middle, y up from the lower edge and
 * z out of the wall towards you.
 */
export type Mat = number[]; // 4 x 4, column by column
export type Model = "french" | "casement" | "sliding" | "tall" | "louvre" | "door";
type Rect = [number, number, number, number]; // left, bottom, right, top
type Point = [number, number, number]; // inset from the edge, height off the wall, radius of the corner there
interface Step { d: [number, number]; z: [number, number]; n: [number[], number[]] }

export const KIND = { wall: 0, floor: 1, ceiling: 2, pvc: 3, rubber: 4, clear: 5, room: 6, frost: 7, facade: 8, daylight: 9, stained: 10, lintel: 11, jamb: 12, foil: 13, panel: 14, metal: 15, blade: 16, mesh: 17 };
export const FLOATS = 10; // place 3, uv 2, normal 3, kind, shade

export interface Part {
  solid: number[];
  glass: number[];
  /** Which part carries this one: a handle rides on its sash. */
  on?: number;
  /** Where it is when the piece is `open` (0 to 1). */
  move?: (open: number) => Mat;
}
export interface Piece { size: [number, number]; opening: Rect; parts: Part[] }

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const times = (a: Mat, b: Mat): Mat => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((sum, k) => sum + a[k * 4 + (i % 4)] * b[(i >> 2) * 4 + k], 0));
/** A turn of `angle` about an axis through `at`. */
function turn(axis: 0 | 1 | 2, at: number[], angle: number): Mat {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const [i, j] = [(axis + 1) % 3, (axis + 2) % 3];
  m[i * 4 + i] = m[j * 4 + j] = c;
  m[i * 4 + j] = s;
  m[j * 4 + i] = -s;
  for (let r = 0; r < 3; r++) m[12 + r] = at[r] - (m[r] * at[0] + m[4 + r] * at[1] + m[8 + r] * at[2]);
  return m;
}
const shift = (x: number): Mat => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 0, 0, 1];

type Vertex = [number[], number[], number[], number?];
function quad(out: number[], kind: number, a: Vertex, b: Vertex, c: Vertex, d: Vertex) {
  for (const [p, uv, n, shade = 1] of [a, b, c, a, c, d]) out.push(p[0], p[1], p[2], uv[0], uv[1], n[0], n[1], n[2], kind, shade);
}

/** The outline of a profile as short straight steps, its corners rounded the way extruded plastic is. */
function outline(points: Point[]): Step[] {
  const path: { p: number[]; n: number[] }[][] = [];
  const dir = (a: Point, b: Point) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  let from: number[] = points[0];
  for (let i = 1; i < points.length; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const into = dir(a, b);
    const n = [-into[1], into[0]];
    const r = c ? b[2] : 0;
    const end = [b[0] - into[0] * r, b[1] - into[1] * r];
    path.push([{ p: from, n }, { p: end, n }]);
    from = end;
    if (r) {
      const away = dir(b, c);
      const m = [-away[1], away[0]];
      const stop = [b[0] + away[0] * r, b[1] + away[1] * r];
      const arc = Array.from({ length: 5 }, (_, k) => {
        const t = k / 4;
        const [u, v, w] = [(1 - t) * (1 - t), 2 * t * (1 - t), t * t];
        const nn = [n[0] * (1 - t) + m[0] * t, n[1] * (1 - t) + m[1] * t];
        const l = Math.hypot(nn[0], nn[1]) || 1;
        return { p: [0, 1].map((j) => end[j] * u + b[j] * v + stop[j] * w), n: [nn[0] / l, nn[1] / l] };
      });
      for (let k = 0; k < 4; k++) path.push([arc[k], arc[k + 1]]);
      from = stop;
    }
  }
  return path.map(([a, b]) => ({ d: [a.p[0], b.p[0]], z: [a.p[1], b.p[1]], n: [a.n, b.n] }));
}

/** Four lengths of profile, mitred and welded into a frame. `floor` leaves out the sill, as on our doors. */
function ring(out: number[], [x0, y0, x1, y1]: Rect, steps: Step[], kind: number, shade = [1, 1], floor = false) {
  const inward = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  const corner = (k: number, d: number) => [k === 0 || k === 3 ? x0 + d : x1 - d, k < 2 ? (floor ? 0 : y0 + d) : y1 - d];
  steps.forEach((s, i) => {
    const dark = [i, i + 1].map((k) => shade[0] + (shade[1] - shade[0]) * (k / steps.length));
    for (let k = floor ? 1 : 0; k < 4; k++) {
      const [e, f] = [k, (k + 1) % 4];
      const v = (c: number, w: 0 | 1): Vertex => {
        const p = corner(c, s.d[w]);
        const o = corner(c === e ? f : e, s.d[w]);
        const length = Math.hypot(p[0] - o[0], p[1] - o[1]);
        const n = s.n[w];
        return [[p[0], p[1], s.z[w]], c === e ? [0, length] : [length, 0], [inward[k][0] * n[0], inward[k][1] * n[0], n[1]], dark[w]];
      };
      quad(out, kind, v(e, 0), v(f, 0), v(f, 1), v(e, 1));
    }
  });
}

/** A straight length of profile between two panes. `points` run across it. */
function bar(out: number[], upright: boolean, at: number, from: number, to: number, points: Point[], kind = KIND.pvc) {
  for (const s of outline(points)) {
    const v = (w: 0 | 1, along: number): Vertex => {
      const [across, n] = [at + s.d[w], s.n[w]];
      return [upright ? [across, along, s.z[w]] : [along, across, s.z[w]], [9, 9], upright ? [n[0], 0, n[1]] : [0, n[0], n[1]]];
    };
    quad(out, kind, v(0, from), v(0, to), v(1, to), v(1, from));
  }
}

/** A rounded plate or rod standing on the face at `z`: handles, hinge caps, keyholes. */
function pill(out: number[], cx: number, cy: number, w: number, h: number, r: number, z0: number, z1: number, soft: number, kind = KIND.pvc) {
  const steps = outline([[0, z0, 0], [0, z1, soft], [r * 0.98, z1, 0]]);
  const N = 7;
  const rim: { c: number[]; dir: number[] }[] = [];
  for (let q = 0; q < 4; q++)
    for (let i = 0; i < N; i++) {
      const a = ((q + i / (N - 1)) * Math.PI) / 2;
      rim.push({ c: [cx + (q === 0 || q === 3 ? 1 : -1) * (w / 2 - r), cy + (q < 2 ? 1 : -1) * (h / 2 - r)], dir: [Math.cos(a), Math.sin(a)] });
    }
  const at = ({ c, dir }: (typeof rim)[0], s: Step, k: 0 | 1): Vertex => [[c[0] + dir[0] * (r - s.d[k]), c[1] + dir[1] * (r - s.d[k]), s.z[k]], [9, 9], [-dir[0] * s.n[k][0], -dir[1] * s.n[k][0], s.n[k][1]]];
  const last = steps.at(-1)!;
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % rim.length];
    for (const s of steps) quad(out, kind, at(a, s, 0), at(b, s, 0), at(b, s, 1), at(a, s, 1));
    const mid: Vertex = [[cx, cy, z1], [9, 9], [0, 0, 1]];
    quad(out, kind, at(a, last, 1), at(b, last, 1), mid, mid);
  });
}
/** An upright round pin: a hinge. */
function pin(out: number[], x: number, y0: number, y1: number, z: number, r: number, kind = KIND.pvc) {
  const N = 14;
  for (let i = 0; i < N; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / N) * 2 * Math.PI);
    const v = (t: number, y: number): Vertex => [[x + Math.cos(t) * r, y, z + Math.sin(t) * r], [9, 9], [Math.cos(t), 0, Math.sin(t)]];
    quad(out, kind, v(a, y0), v(b, y0), v(b, y1), v(a, y1));
    for (const [y, n] of [[y0, -1], [y1, 1]]) quad(out, kind, [[x, y, z], [9, 9], [0, n, 0]], [v(a, y)[0], [9, 9], [0, n, 0]], [v(b, y)[0], [9, 9], [0, n, 0]], [[x, y, z], [9, 9], [0, n, 0]]);
  }
}
function block(out: number[], [x0, y0, x1, y1]: Rect, z0: number, z1: number, kind: number, faces = kind) {
  const c = (x: number, y: number, z: number, n: number[], u = 0.5, v = 0.5): Vertex => [[x, y, z], [u, v], n];
  for (const [z, n] of [[z0, -1], [z1, 1]]) quad(out, faces, c(x0, y1, z, [0, 0, n], 0, 0), c(x1, y1, z, [0, 0, n], 1, 0), c(x1, y0, z, [0, 0, n], 1, 1), c(x0, y0, z, [0, 0, n], 0, 1));
  for (const [y, n] of [[y0, -1], [y1, 1]]) quad(out, kind, c(x0, y, z0, [0, n, 0]), c(x1, y, z0, [0, n, 0]), c(x1, y, z1, [0, n, 0]), c(x0, y, z1, [0, n, 0]));
  for (const [x, n] of [[x0, -1], [x1, 1]]) quad(out, kind, c(x, y0, z0, [n, 0, 0]), c(x, y1, z0, [n, 0, 0]), c(x, y1, z1, [n, 0, 0]), c(x, y0, z1, [n, 0, 0]));
}

/* ---- the parts a window is made of ---- */
type Fill = "clear" | "frost" | "stained" | "panel" | "white" | "mesh";
/** `grid` is one pane with slim bars laid over it, so many across and so many down. */
type Tree = Fill | { grid: [number, number] } | { rows: [number, Tree][]; bar?: number } | { cols: [number, Tree][]; bar?: number };
const FRAME = 0.06; // how far the frame stands off the wall
const SASH: [number, number] = [0.01, 0.079]; // back and front of a sash
const blank = (more: Partial<Part> = {}): Part => ({ solid: [], glass: [], ...more });
const inset = ([a, b, c, d]: Rect, by: number): Rect => [a + by, b + by, c - by, d - by];

function frame(part: Part, rect: Rect, face: number, { floor = false, kind = KIND.pvc, depth = FRAME } = {}) {
  ring(part.solid, rect, outline([[0, 0, 0], [0, depth, 0.005], [face, depth, 0.003], [face, 0.014, 0]]), kind, [1, 1], floor);
  ring(part.solid, inset(rect, face), outline([[0, 0.014, 0], [0.016, 0.014, 0.002], [0.016, 0, 0]]), kind, [0.6, 0.5], floor);
  ring(part.solid, inset(rect, face + 0.004), outline([[0, 0.014, 0], [0, 0.019, 0.002], [0.006, 0.019, 0.002], [0.006, 0.014, 0]]), KIND.rubber, [1, 1], floor);
}

/** Glass in its beads: rubber against the pane on both sides. */
function pane(part: Part, rect: Rect, fill: Fill, [back, front]: [number, number]) {
  const mid = (back + front) / 2;
  for (const s of [1, -1]) {
    const face = s > 0 ? front : back;
    const flat = mid + s * 0.012;
    const lay = (points: Point[]) => outline(points.map(([d, z, r]) => [d, z * s, r] as Point)).map((step) => ({ ...step, z: step.z.map((z) => z * s) as [number, number], n: step.n.map((n) => [n[0], n[1] * s]) as Step["n"] }));
    ring(part.solid, inset(rect, -0.0005), lay([[0, face * s - 0.0015, 0], [0.005, face * s - 0.0015, 0.0025], [0.0155, flat * s + 0.0065, 0.002], [0.0155, flat * s, 0]]), KIND.pvc, [1, 0.72]);
    ring(part.solid, inset(rect, 0.015), lay([[0, flat * s + 0.0045, 0], [0.0045, flat * s + 0.004, 0.0015], [0.005, flat * s, 0]]), KIND.rubber);
    const [x0, y0, x1, y1] = inset(rect, 0.016);
    const v = (x: number, y: number, a: number, b: number): Vertex => [[x, y, flat], [a, b], [0, 0, s]];
    const kind = { clear: KIND.clear, frost: KIND.frost, stained: KIND.stained, panel: KIND.panel, white: KIND.pvc, mesh: KIND.mesh }[fill];
    if (s > 0 || fill !== "stained") {
      const at = fill === "white" ? () => [9, 9] : (a: number, b: number) => [a, b]; // no weld line on a plain panel
      const c = (x: number, y: number, a: number, b: number): Vertex => [v(x, y, a, b)[0], at(a, b), [0, 0, s]];
      quad(fill === "clear" || fill === "frost" || fill === "mesh" ? part.glass : part.solid, kind, c(x0, y1, 0, 0), c(x1, y1, 1, 0), c(x1, y0, 1, 1), c(x0, y0, 0, 1));
    }
  }
}

/** Fills a sash with bars and panes, dividing it by shares. */
function divide(part: Part, rect: Rect, tree: Tree, depth: [number, number], width = 0.07) {
  if (typeof tree === "string") return pane(part, rect, tree, depth);
  if ("grid" in tree) {
    pane(part, rect, "clear", depth);
    const [x0, y0, x1, y1] = inset(rect, 0.012);
    const mid = (depth[0] + depth[1]) / 2;
    tree.grid.forEach((n, i) => {
      for (let k = 1; k < n; k++)
        for (const s of [1, -1]) {
          const [a, b] = [mid + s * 0.0118, mid + s * (i ? 0.0245 : 0.025)];
          const across: Point[] = [[-0.014, a, 0], [-0.0085, b, 0.002], [0.0085, b, 0.002], [0.014, a, 0]];
          if (i) bar(part.solid, false, mix(y0, y1, k / n), x0, x1, across);
          else bar(part.solid, true, mix(x0, x1, k / n), y0, y1, across);
        }
    });
    return;
  }
  const upright = "cols" in tree;
  const list = upright ? tree.cols : tree.rows;
  const w = tree.bar ?? width;
  const [x0, y0, x1, y1] = rect;
  const room = (upright ? x1 - x0 : y1 - y0) - w * (list.length - 1);
  const whole = list.reduce((sum, [share]) => sum + share, 0);
  let at = upright ? x0 : y1;
  list.forEach(([share, inner], i) => {
    const size = (room * share) / whole;
    divide(part, upright ? [at, y0, at + size, y1] : [x0, at - size, x1, at], inner, depth, width);
    at += upright ? size : -size;
    if (i === list.length - 1) return;
    const middle = at + (upright ? w / 2 : -w / 2);
    const [from, to] = upright ? [y0 - 0.002, y1 + 0.002] : [x0 - 0.002, x1 + 0.002];
    const [b, f] = [depth[0], depth[1] - 0.0004];
    bar(part.solid, upright, middle, from, to, [[-w / 2, b, 0], [-w / 2, f, 0.0015], [w / 2, f, 0.0015], [w / 2, b, 0], [-w / 2, b, 0]]);
    at += upright ? w : -w;
  });
}

/** One moving sash: welded profile, the rebate that covers the frame, the locking groove round its edge. */
function sash(part: Part, rect: Rect, face: number, tree: Tree, width?: number) {
  const [b, f] = SASH;
  const lip = FRAME + 0.002;
  ring(part.solid, rect, outline([[0.013, b, 0], [0.013, 0.026, 0]]), KIND.pvc, [0.85, 0.85]);
  ring(part.solid, rect, outline([[0.013, 0.026, 0], [0.018, 0.026, 0], [0.018, 0.042, 0], [0.013, 0.042, 0]]), KIND.metal, [0.7, 0.7]);
  ring(part.solid, rect, outline([[0.013, 0.042, 0], [0.013, lip, 0], [0, lip, 0], [0, f, 0.006], [face, f, 0.0015], [face, b, 0.0015], [0.013, b, 0]]), KIND.pvc);
  ring(part.solid, rect, outline([[0.003, lip, 0], [0.003, lip - 0.0035, 0.001], [0.009, lip - 0.0035, 0.001], [0.009, lip, 0]]), KIND.rubber);
  divide(part, inset(rect, face), tree, SASH, width);
}
const hinges = (part: Part, x: number, ys: number[]) => ys.forEach((y) => {
  pin(part.solid, x, y - 0.05, y - 0.0015, SASH[1] - 0.004, 0.0085);
  pin(part.solid, x, y + 0.0015, y + 0.05, SASH[1] - 0.004, 0.0085);
});

/** A lever handle. On a window it hangs down and turns level; on a door it is level and dips. */
function handle(parts: Part[], on: number, x: number, y: number, way: 1 | -1, door: boolean) {
  const f = SASH[1];
  const plate = parts[on].solid;
  pill(plate, x, y - (door ? 0.055 : 0), door ? 0.034 : 0.03, door ? 0.235 : 0.072, door ? 0.012 : 0.013, f, f + 0.011, 0.004);
  if (door) {
    pill(plate, x, y - 0.105, 0.019, 0.019, 0.0094, f + 0.01, f + 0.0135, 0.001, KIND.metal);
    pill(plate, x, y - 0.119, 0.0095, 0.024, 0.0047, f + 0.01, f + 0.0132, 0.001, KIND.metal);
    pill(plate, x, y - 0.107, 0.0026, 0.011, 0.0012, f + 0.0134, f + 0.0139, 0.0002, KIND.rubber);
  }
  const lever = blank({ on, move: (open) => turn(2, [x, y, 0], door ? -way * 0.6 * (smooth(0, 0.09, open) - smooth(0.2, 0.34, open)) : (way * Math.PI * smooth(0, 0.16, open)) / 2) });
  pill(lever.solid, x, y, 0.021, 0.021, 0.0103, f + 0.009, f + 0.05, 0.002);
  const long = door ? 0.128 : 0.118;
  if (door) pill(lever.solid, x + way * (long / 2 - 0.012), y, long, 0.022, 0.0105, f + 0.042, f + 0.06, 0.0065);
  else pill(lever.solid, x, y - long / 2 + 0.013, 0.022, long, 0.0105, f + 0.036, f + 0.053, 0.0065);
  parts.push(lever);
}

/** Hinged sashes in a frame. `into` -1 opens away from you. */
function hinged(size: [number, number], face: number, leaves: { hinge: 1 | -1; tree: Tree; grip?: number }[], o: { sash?: number; bar?: number; swing: number; into?: 1 | -1; floor?: boolean; kind?: number; top?: number; door?: boolean; early?: number }): Piece {
  const [w, h] = size;
  const body = blank();
  const parts = [body];
  const { into = 1, floor = false, top = 0, door = false } = o;
  frame(body, [-w / 2, 0, w / 2, h], face, { floor, kind: o.kind });
  const field: Rect = [-w / 2 + face - 0.011, floor ? 0.008 : face - 0.011, w / 2 - face + 0.011, h - face + 0.011];
  const opening: Rect = [-w / 2 + face, floor ? 0 : face, w / 2 - face, h - face];
  if (top) {
    // a fixed light over the sashes, glazed straight into the frame
    const y = h - face - top;
    bar(body.solid, false, y - 0.035, -w / 2 + face - 0.002, w / 2 - face + 0.002, [[-0.035, 0, 0], [-0.035, FRAME - 0.0004, 0.003], [0.035, FRAME - 0.0004, 0.003], [0.035, 0, 0]]);
    pane(body, [-w / 2 + face, y, w / 2 - face, h - face], "frost", [0.004, FRAME]);
    field[3] = y - 0.07 + 0.011;
  }
  const wide = (field[2] - field[0]) / leaves.length;
  const pivot = into > 0 ? SASH[1] - 0.004 : SASH[0];
  leaves.forEach(({ hinge, tree, grip }, i) => {
    const rect: Rect = [field[0] + wide * i + 0.0015, field[1], field[0] + wide * (i + 1) - 0.0015, field[3]];
    const x = hinge < 0 ? rect[0] : rect[2];
    // the second of a pair waits for the first
    const late = i !== (o.early ?? 0) && leaves.length > 1 ? 0.12 : 0;
    const leaf = blank({ move: (open) => turn(1, [x, 0, pivot], into * hinge * o.swing * smooth(0.12 + late, 0.88 + late, open)) });
    sash(leaf, rect, o.sash ?? 0.078, tree, o.bar);
    const index = parts.push(leaf) - 1;
    const tall = rect[3] - rect[1];
    if (into > 0) hinges(body, x + hinge * 0.006, (door ? [0.12, 0.5, 0.88] : [0.14, 0.86]).map((s) => rect[1] + tall * s));
    if (grip !== undefined) handle(parts, index, hinge < 0 ? rect[2] - 0.036 : rect[0] + 0.036, rect[1] + tall * grip, hinge < 0 ? -1 : 1, door);
  });
  return { size, opening, parts };
}

/** Panels, each on its own track, so they run behind one another. */
function sliding([w, h]: [number, number], tracks: number): Piece {
  const face = 0.048;
  const track = (i: number) => 0.03 + 0.038 * (tracks - 1 - i); // the first panel runs in front
  const body = blank();
  frame(body, [-w / 2, 0, w / 2, h], face, { depth: track(0) + 0.026 });
  for (let i = 0; i < tracks; i++) {
    const z = track(i);
    block(body.solid, [-w / 2 + face, face - 0.004, w / 2 - face, face + 0.012], z - 0.0025, z + 0.0025, KIND.metal);
    block(body.solid, [-w / 2 + face, h - face - 0.004, w / 2 - face, h - face + 0.002], z - 0.0025, z + 0.0025, KIND.metal);
  }
  const [x0, y0, x1, y1]: Rect = [-w / 2 + face - 0.004, face + 0.006, w / 2 - face + 0.004, h - face + 0.004];
  const lap = 0.06;
  const wide = (x1 - x0 + lap * (tracks - 1)) / tracks;
  const parts = [body];
  for (let i = tracks - 1; i >= 0; i--) {
    const z = track(i);
    const [b, f] = [z - 0.018, z + 0.018];
    const left = x0 + i * (wide - lap);
    const rect: Rect = [left, y0, left + wide, y1];
    const along = tracks - 1 - i;
    const panel = blank(along ? { move: (open) => shift(along * (wide - lap - 0.012) * smooth(0.06, 0.94, open)) } : {});
    ring(panel.solid, rect, outline([[0, b, 0], [0, f, 0.004], [0.058, f, 0.0015], [0.058, b, 0.0015], [0, b, 0]]), KIND.pvc);
    pane(panel, inset(rect, 0.058), "clear", [b, f]);
    if (i === 0) {
      // the pull, set into the stile
      pill(panel.solid, x0 + 0.03, h * 0.48, 0.026, 0.16, 0.0125, f - 0.001, f + 0.0065, 0.003);
      pill(panel.solid, x0 + 0.03, h * 0.48, 0.013, 0.13, 0.0062, f + 0.0062, f + 0.0068, 0.0002, KIND.rubber);
    }
    parts.push(panel);
  }
  return { size: [w, h], opening: [-w / 2 + face, face, w / 2 - face, h - face], parts };
}

/** Glass blades from y0 to y1 between the sides of a frame, turning one after the other. */
function blades(parts: Part[], [x0, y0, x1, y1]: Rect, N: number) {
  const body = parts[0];
  for (const [a, b] of [[x0, x0 + 0.026], [x1 - 0.026, x1]]) block(body.solid, [a, y0, b, y1], 0.016, 0.052, KIND.pvc);
  const [low, high] = [y0 + 0.012, y1 - 0.012];
  const step = (high - low) / N;
  for (let i = 0; i < N; i++) {
    const mid = low + step * (i + 0.5);
    const late = (i / N) * 0.32;
    const blade = blank({ move: (open) => turn(0, [0, mid, 0.036], 0.24 + 0.98 * smooth(0.02 + late, 0.62 + late, open)) });
    const half = step * 0.56;
    block(blade.glass, [x0 + 0.028, mid - half, x1 - 0.028, mid + half], 0.033, 0.039, KIND.blade, KIND.frost);
    for (const x of [x0 + 0.033, x1 - 0.033]) block(blade.solid, [x - 0.007, mid - half * 0.8, x + 0.007, mid + half * 0.8], 0.0305, 0.0415, KIND.metal);
    parts.push(blade);
  }
}

/** A frame with nothing in it that moves. */
function fixed([w, h]: [number, number], fill: Fill): Piece {
  const [face, body] = [0.056, blank()];
  frame(body, [-w / 2, 0, w / 2, h], face);
  const opening: Rect = [-w / 2 + face, face, w / 2 - face, h - face];
  pane(body, opening, fill, [0.004, FRAME]);
  return { size: [w, h], opening, parts: [body] };
}

const MODELS: Record<Model, () => Piece> = {
  french() {
    const piece = hinged([1.27, 2.15], 0.062, [{ hinge: -1, tree: { grid: [2, 4] } }, { hinge: 1, tree: { grid: [2, 4] }, grip: 0.47 }], { sash: 0.088, swing: 1.54, into: -1, floor: true, door: true, early: 1 });
    // the strip that covers the joint where the two doors meet
    bar(piece.parts[2].solid, true, -0.001, 0.01, 2.1, [[-0.024, SASH[1] - 0.001, 0], [-0.024, SASH[1] + 0.009, 0.004], [0.024, SASH[1] + 0.009, 0.004], [0.024, SASH[1] - 0.001, 0]]);
    return piece;
  },
  casement: () =>
    hinged(
      [1.12, 1.36],
      0.05,
      [
        { hinge: -1, grip: 0.42, tree: { rows: [[1.75, { cols: [[1, "clear"], [1, "clear"]] }], [1, "clear"]] } },
        { hinge: 1, tree: { rows: [[1, "clear"], [1.75, { cols: [[1, "clear"], [1, "clear"]] }]] } },
      ],
      { swing: 1.02, bar: 0.066 },
    ),
  tall: () => hinged([1.0, 1.86], 0.052, [{ hinge: -1, tree: "frost", grip: 0.42 }, { hinge: 1, tree: "frost" }], { swing: 1.06, top: 0.36 }),
  door: () =>
    hinged(
      [1.0, 2.15],
      0.058,
      [{ hinge: 1, grip: 0.46, tree: { rows: [[0.055, "frost"], [1.1, { cols: [[0.2, "frost"], [1, "stained"], [0.2, "frost"]] }], [0.62, "panel"]] } }],
      { sash: 0.092, bar: 0.066, swing: 2.02, floor: true, kind: KIND.foil, door: true },
    ),
  sliding: () => sliding([1.62, 1.26], 2),
  /** A small top-hung sash over glass louvres, as in the photo of the door and louvre window. */
  louvre() {
    const [w, h, face] = [0.86, 1.3, 0.05];
    const split = 0.4;
    const body = blank();
    frame(body, [-w / 2, 0, w / 2, h], face);
    const y = h - face - split;
    bar(body.solid, false, y - 0.03, -w / 2 + face - 0.002, w / 2 - face + 0.002, [[-0.03, 0, 0], [-0.03, FRAME - 0.0004, 0.003], [0.03, FRAME - 0.0004, 0.003], [0.03, 0, 0]]);
    const rect: Rect = [-w / 2 + face - 0.011, y - 0.011, w / 2 - face + 0.011, h - face + 0.011];
    const parts = [body, blank({ move: (open) => turn(0, [0, rect[3], SASH[1] - 0.004], -0.5 * smooth(0.12, 0.8, open)) })];
    sash(parts[1], rect, 0.062, "frost");
    handle(parts, 1, 0, rect[1] + 0.031, 1, false);
    blades(parts, [-w / 2 + face, face, w / 2 - face, y - 0.06], 7);
    return { size: [w, h], opening: [-w / 2 + face, face, w / 2 - face, h - face], parts };
  },
};
export const make = (model: Model) => MODELS[model]();

/** Every type in products.json, made to size (metres). */
const TYPES: Record<string, (size: [number, number]) => Piece> = {
  "Sliding window (2 track)": (size) => sliding(size, 2),
  "Sliding window (3 track)": (size) => sliding(size, 3),
  "Casement window": (size) => hinged(size, 0.05, [{ hinge: -1, tree: "clear", grip: 0.44 }, { hinge: 1, tree: "clear" }], { swing: 0.92 }),
  "Fixed window": (size) => fixed(size, "clear"),
  Ventilator([w, h]) {
    const [face, parts] = [0.045, [blank()]];
    frame(parts[0], [-w / 2, 0, w / 2, h], face);
    const opening: Rect = [-w / 2 + face, face, w / 2 - face, h - face];
    blades(parts, opening, Math.max(2, Math.round((h - 2 * face) / 0.105)));
    return { size: [w, h], opening, parts };
  },
  "Sliding door": (size) => sliding(size, 2),
  "French door": (size) => hinged(size, 0.058, [{ hinge: -1, tree: { grid: [2, 4] } }, { hinge: 1, tree: { grid: [2, 4] }, grip: 0.47 }], { sash: 0.088, swing: 0.96, floor: true, door: true, early: 1 }),
  "Casement door": (size) => hinged(size, 0.058, [{ hinge: 1, grip: 0.46, tree: { rows: [[1.7, "clear"], [1, "white"]] } }], { sash: 0.092, bar: 0.08, swing: 1.2, floor: true, door: true }),
  "Mosquito mesh": (size) => fixed(size, "mesh"),
};
export const order = (type: string, width: number, height: number) => TYPES[type]([width, height]);
