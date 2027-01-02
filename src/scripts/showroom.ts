/**
 * The home page as a walk. You stand in front of the French doors; scrolling
 * opens them and takes you through into a round showroom. There the camera goes
 * up close to one window at a time, the room steps back into the dark, and the
 * window opens the way that kind of window opens. Through the last door you see
 * the next section of the page, and walking through it is how you get there.
 *
 * Raw WebGL2, no library; the doors and windows are built in joinery.ts. Units
 * are metres, the room is centred on 0,0 and the way in is at +z. The camera is
 * a pure function of one number, how far the page is scrolled, and that number
 * has weight: it follows the page with a soft start and a soft stop. Nothing is
 * drawn while nothing moves.
 */
import { SHADOW, compile, dots, lampView, lens, shadows, smooth, texture as blank, type Vec2, type Vec3 } from "./gl";
import { FLOATS, KIND, make, times, type Mat, type Model, type Part, type Piece } from "./joinery";
import { JOINERY, ROOM, SHADOW_FRAGMENT } from "./showroom.glsl";

/** What HomeHero.astro hands over for each stop on the walk. */
export interface Stop {
  model: Model;
  /** Which way along the wall it hangs, in degrees; 0 is opposite the way in. */
  at: number;
  /** Height of its lower edge. */
  base: number;
  /** The room it opens onto, or the glass in a door that opens onto daylight. */
  picture?: string;
  exit?: boolean;
}
interface Mesh { start: number; count: number }
interface Item extends Stop {
  piece: Piece;
  meshes: { solid: Mesh; glass: Mesh }[];
  behind?: Mesh;
  place: Mat;
  across: Vec3;
  out: Vec3;
  lamp: Vec3;
  photo: WebGLTexture;
  aspect: number;
  open: number;
}

const RADIUS = 8;
const CEILING = 4.3;
const FACADE = RADIUS + 0.24;
const STAND = 3.6; // from the door, before the first step
const EYE = 1.52;
/**
 * The length of the walk and its moments, in screens of scrolling. The track in
 * HomeHero.astro is this long plus TAIL: the screen you start on and a breath
 * at the end. For each stop: you arrive, it is open, you leave.
 */
const LENGTH = 17.6;
const TAIL = 1.1;
const share = (screens: number) => screens / LENGTH;
const DOOR = share(1.2);
const TIMES = [[3.7, 4.6, 5], [6.5, 7.3, 7.7], [9.2, 10, 10.4], [11.8, 12.6, 12.9], [14, 15.3, 17.6]].map((stop) => stop.map(share));
const THROUGH = share(16.4); // past the last door; from here the room behind it settles into the page
const CLOSE = share(2.7); // the first window is met close up, at its corner
/** The fastest the camera goes, in screens a second, however hard someone scrolls. It hurries only when far behind. */
const PACE = 1.1;

const rad = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
/** The point `r` from the middle, `deg` along the wall. */
const polar = (r: number, deg: number): Vec2 => [r * Math.sin(deg * rad), -r * Math.cos(deg * rad)];
/** A smooth line through points that never overshoots them (Fritsch and Carlson). */
function through(xs: number[], ys: number[]) {
  const n = xs.length;
  const slope = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = ys.map((_, i) => {
    if (i === 0 || i === n - 1) return slope[i ? n - 2 : 0];
    const [a, b] = [slope[i - 1], slope[i]];
    if (a * b <= 0) return 0;
    const [h, k] = [xs[i] - xs[i - 1], xs[i + 1] - xs[i]];
    return (3 * (h + k)) / ((2 * k + h) / a + (k + 2 * h) / b);
  });
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = clamp((x - xs[i]) / h);
    const [t2, t3] = [t * t, t * t * t];
    return ys[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + ys[i + 1] * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2);
  };
}
const STILL: Mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/** Returns false when this device should have the plain page instead. */
export async function open(track: HTMLElement, stage: HTMLElement, way: Stop, stops: Stop[]): Promise<boolean> {
  const canvas = stage.querySelector("canvas")!;
  const poster = stage.querySelector<HTMLElement>("[data-poster]")!;
  const intro = stage.querySelector<HTMLElement>("[data-intro]")!;
  const beyond = stage.querySelector<HTMLElement>("[data-beyond]")!;
  const page = track.parentElement!.querySelector<HTMLElement>("[data-page]")!;
  const words = [...stage.querySelectorAll<HTMLElement>("[data-words]")];
  const touch = matchMedia("(hover: none)").matches;
  const force = location.search.includes("walk=force");
  const gl = canvas.getContext("webgl2", { antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !force })!;
  if (!gl) return false;

  /* ---- programs: the room, and the room seen from the lamp ---- */
  const programs = await compile(gl, [ROOM, JOINERY, SHADOW_FRAGMENT]);
  const [walls, joinery, cast] = programs;
  let u = joinery.at;
  const use = (p: typeof walls) => {
    gl.useProgram(p.program);
    u = p.at;
  };

  /* ---- pictures ---- */
  const texture = () => blank(gl);
  const fill = (t: WebGLTexture, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const load = async (item: Item) => {
    if (!item.picture) return;
    const img = new Image();
    img.src = item.picture;
    await img.decode();
    fill(item.photo, img);
    item.aspect = img.naturalWidth / img.naturalHeight;
    request();
  };

  dots(gl);

  /* ---- the floor is polished: the room is drawn once more, upside down ---- */
  const mirror = gl.createTexture()!;
  const mirrorDepth = gl.createRenderbuffer()!;
  const mirrorFrame = gl.createFramebuffer()!;
  let [mw, mh] = [1, 1];

  /* ---- the lamp over the piece you stand at throws real shadows ---- */
  const [shadowMap, shadowFrame] = shadows(gl);

  /* ---- everything is built once; only the moving parts are moved ---- */
  const data: number[] = [];
  const mesh = (add: () => void): Mesh => {
    const start = data.length / FLOATS;
    add();
    return { start, count: data.length / FLOATS - start };
  };
  const push = (list: number[]) => {
    for (const v of list) data.push(v);
  };
  const face = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, n: Vec3, kind: number) => {
    for (const [p, x, y] of [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [d, 0, 1]] as const) data.push(...p, x, y, ...n, kind, 1);
  };
  /** Stands a piece on the round wall, or for the way in, on the wall outside. */
  function stand(stop: Stop, outside = false): Item {
    const piece = make(stop.model);
    const [mx, mz] = outside ? [0, FACADE] : polar(RADIUS - 0.05, stop.at);
    const across: Vec3 = outside ? [1, 0, 0] : [Math.cos(stop.at * rad), 0, Math.sin(stop.at * rad)];
    const out: Vec3 = outside ? [0, 0, 1] : [-Math.sin(stop.at * rad), 0, Math.cos(stop.at * rad)];
    const [l, b, r, t] = piece.opening;
    const lamp = [0, 1, 2].map((i) => [mx, 0, mz][i] - across[i] * 1.25 + out[i] * 2.1 + (i === 1 ? stop.base + piece.size[1] / 2 + 1.9 : 0)) as Vec3;
    return {
      ...stop,
      piece,
      place: [...across, 0, 0, 1, 0, 0, ...out, 0, mx, stop.base, mz, 1],
      across,
      out,
      lamp,
      meshes: piece.parts.map((part) => ({ solid: mesh(() => push(part.solid)), glass: mesh(() => push(part.glass)) })),
      behind: outside ? undefined : mesh(() => face([l, t, 0.003], [r, t, 0.003], [r, b, 0.003], [l, b, 0.003], [0, 0, 1], stop.exit ? KIND.daylight : KIND.room)),
      photo: texture(),
      aspect: 1,
      open: 0,
    };
  }
  const door = stand(way, true);
  const items = stops.map((stop) => stand(stop));

  const room = mesh(() => {
    const half = door.piece.size[0] / 2 - 0.02;
    const top = door.piece.size[1] - 0.02;
    // the opening in the round wall, a little narrower than the frame that covers it
    const gap = Math.asin(half / RADIUS) / rad;
    const [steps, span] = [96, 360 - 2 * gap];
    for (let i = 0; i < steps; i++) {
      const [a, b] = [i, i + 1].map((k) => polar(RADIUS, -180 + gap + (span * k) / steps));
      face([a[0], CEILING + 0.3, a[1]], [b[0], CEILING + 0.3, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]], [0, 0, 1], KIND.wall);
    }
    const z = polar(RADIUS, 180 - gap)[1];
    face([-half, CEILING, z], [half, CEILING, z], [half, top, z], [-half, top, z], [0, 0, -1], KIND.lintel);
    // the thickness of the wall you walk through
    face([-half, top, FACADE], [-half, top, z], [-half, 0, z], [-half, 0, FACADE], [1, 0, 0], KIND.jamb);
    face([half, top, FACADE], [half, top, z], [half, 0, z], [half, 0, FACADE], [-1, 0, 0], KIND.jamb);
    face([-half, top, FACADE], [half, top, FACADE], [half, top, z], [-half, top, z], [0, -1, 0], KIND.jamb);
    const [far, high] = [16, 10];
    for (const [x0, x1, y0, y1] of [[-far, -half, 0, high], [half, far, 0, high], [-half, half, top, high]]) face([x0, y1, FACADE], [x1, y1, FACADE], [x1, y0, FACADE], [x0, y0, FACADE], [0, 0, 1], KIND.facade);
    face([-RADIUS, CEILING, -RADIUS], [RADIUS, CEILING, -RADIUS], [RADIUS, CEILING, RADIUS], [-RADIUS, CEILING, RADIUS], [0, -1, 0], KIND.ceiling);
  });
  const floor = mesh(() => face([-16, 0, -RADIUS], [16, 0, -RADIUS], [16, 0, 24], [-16, 0, 24], [0, 1, 0], KIND.floor));

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  data.length = 0;
  [3, 2, 3, 2].reduce((offset, n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, FLOATS * 4, offset * 4);
    return offset + n;
  }, 0);

  /** Where each part of a piece is now. */
  function matrices(item: Item) {
    const done: Mat[] = [];
    item.piece.parts.forEach((part: Part, i) => {
      const under = part.on === undefined ? item.place : done[part.on];
      done[i] = part.move ? times(under, part.move(item.open)) : under;
    });
    return done;
  }

  /* ---- the walk ---- */
  let [W, H, portrait] = [1, 1, false];
  let quality = 1;
  /** How the first picture lines up with the photo already on the page: pixels to a metre, and the height of the eye. */
  let start = { focal: 1, cx: 0.5, line: 0.5 };
  type Pose = { t: number; deg: number; r: number; y: number; yaw: number; focal: number; cx: number; cy: number };
  let path: ((p: number) => number)[] = [];
  const CHANNELS = ["deg", "r", "y", "yaw", "focal", "cx", "cy"] as const;
  const look = { x: 0, y: 0, toX: 0, toY: 0 };

  /** Where the camera stands and looks at each moment; it glides between these. */
  function plan() {
    const focal = portrait ? H * 0.78 : Math.max(W * 0.62, H * 0.86);
    const poses: Pose[] = [
      { t: 0, deg: -180, r: FACADE + STAND, y: 1.3, yaw: 0, focal: start.focal, cx: start.cx, cy: start.line },
      { t: DOOR * 0.55, deg: -180, r: FACADE + STAND * 0.36, y: 1.36, yaw: 0, focal: mix(start.focal, focal, 0.25), cx: 0.5, cy: mix(start.line, 0.46, 0.4) },
      { t: DOOR, deg: -180, r: RADIUS - 0.7, y: 1.46, yaw: 0, focal: mix(start.focal, focal, 0.8), cx: 0.5, cy: 0.46 },
      { t: share(1.75), deg: -166, r: 4.6, y: EYE, yaw: -14, focal, cx: 0.5, cy: 0.46 },
    ];
    /** Standing `far` in front of a point on a piece, `round` degrees to its side, with that point at `cx, cy` on the screen. */
    const face = (t: number, item: Item, round: number, far: number, cx: number, cy: number, [s, h]: Vec2 = [0, item.piece.size[1] / 2]) => {
      const [m, a, o] = [item.place, item.across, item.out];
      const at = [m[12] + a[0] * s, m[14] + a[2] * s];
      const eye = [0, 2].map((i, k) => at[k] + o[i] * Math.cos(round * rad) * far + a[i] * Math.sin(round * rad) * far);
      const target = item.base + h;
      const y = item.base < 0.1 ? EYE - 0.12 : mix(EYE, target, 0.6);
      poses.push({ t, deg: Math.atan2(eye[0], -eye[1]) / rad, r: Math.hypot(eye[0], eye[1]), y, yaw: Math.atan2(at[0] - eye[0], eye[1] - at[1]) / rad, focal, cx, cy: cy + (focal * (target - y)) / (far * H) });
    };
    items.forEach((item, i) => {
      const [w, h] = item.piece.size;
      const [arrive, , leave] = TIMES[i];
      // near enough to fill the screen, with room for the words
      const far = 0.08 + Math.max((focal * h) / (H * (portrait ? 0.5 : 0.73)), (focal * w) / (W * (portrait ? 0.74 : 0.42)));
      const [cx, cy] = portrait ? [0.5, 0.36] : [0.34, 0.48];
      if (i === 0) {
        const corner: Vec2 = [w / 2 - 0.13, portrait ? 0.2 : h - 0.2]; // on a phone the words stand under it
        face(share(2.2), item, 34, 3.1, 0.5, 0.46); // see the whole window before going up to it
        face(CLOSE - share(0.1), item, 28, 0.74, portrait ? 0.6 : 0.36, portrait ? 0.42 : 0.45, corner);
        face(CLOSE + share(0.25), item, 12, 0.6, portrait ? 0.6 : 0.36, portrait ? 0.42 : 0.45, corner);
      }
      if (item.exit) {
        // Through is where the doorway is wider and higher than this screen, whatever its shape.
        const [l, , r, top] = item.piece.opening;
        const past = Math.min(((r - l) * focal) / (W * 1.2), ((top - EYE + 0.12) * focal) / (H * 0.52)) + 0.02;
        const near = Math.max(far * 0.9, past * 1.5);
        face(arrive - share(0.15), item, -13, far * 1.06, cx, cy);
        face(arrive + share(0.3), item, -8, far, cx, cy);
        face(arrive + share(1), item, 0, near, 0.5, mix(cy, 0.46, 0.5));
        face(mix(arrive + share(1), THROUGH, 0.55), item, 0, Math.sqrt(near * past), 0.5, 0.46, [0, EYE - 0.12]);
        for (const t of [THROUGH, 1]) face(t, item, 0, past, 0.5, 0.46, [0, EYE - 0.12]);
        return;
      }
      face(arrive, item, -17, far * 1.07, cx, cy);
      // several poses, so the piece stays put on the screen while you move round it
      for (const [k, round] of [[0.34, -8], [0.67, 2], [1, 10]]) face(mix(arrive, leave, k), item, round, far * mix(1.07, 0.97, k), cx, cy);
      // step back a little on the way to the next one
      const next = items[i + 1];
      const half = (item.at + next.at) / 2;
      poses.push({ t: mix(leave, TIMES[i + 1][0], 0.5), deg: half - 3, r: portrait ? 0.9 : 3.8, y: EYE, yaw: half + 4, focal, cx: 0.48, cy: 0.46 });
    });
    path = CHANNELS.map((name) => through(poses.map((q) => q.t), poses.map((q) => q[name])));
  }

  type Camera = ReturnType<typeof camera>;
  function camera(p: number) {
    const [deg, r, y, yaw, focal, cx, cy] = path.map((f) => f(p));
    const [x, z] = polar(r, deg);
    // the pointer turns the head a little
    const turn = (yaw + look.x * 3 * smooth(0, DOOR, p)) * rad;
    return { eye: [x, y, z] as Vec3, to: [Math.sin(turn), -Math.cos(turn)] as Vec2, focal, cx, cy: cy + look.y * 0.012 * smooth(0, DOOR, p) };
  }

  /* ---- through the last door: the planner's window, then the page around it ---- */
  /** Where a piece's opening is on the screen, seen straight on, and how far away it is. */
  function opening(item: Item, cam: Camera) {
    const [l, b, r, t] = item.piece.opening;
    const [dx, dz] = [item.place[12] - cam.eye[0], item.place[14] - cam.eye[2]];
    const far = cam.to[0] * dx + cam.to[1] * dz;
    const zoom = cam.focal / far;
    const high = (y: number) => cam.cy * H - (item.base + y - cam.eye[1]) * zoom;
    return { far, middle: cam.cx * W + zoom * (-cam.to[1] * dx + cam.to[0] * dz), width: (r - l) * zoom, top: high(t), bottom: high(b) };
  }
  const exit = items.find((item) => item.exit)!;
  const REVEAL = [TIMES.at(-1)![0] + share(0.2), TIMES.at(-1)![0] + share(0.4)] as const;
  type Box = { left: number; top: number; width: number; height: number };
  /** The planner's window behind the door: its card and itself where the page has them, how large it gets, and how far behind the door it hangs. */
  let scene: { stage: HTMLElement; card: Box; middle: Vec2; large: number; near: number; deep: number } | undefined;

  /** A copy of the page's first sections, in exactly their place: nothing in it can be reached, the real ones take over from it. */
  function copyPage() {
    beyond.replaceChildren(
      ...[...page.children].slice(0, 2).map((section) => {
        const copy = section.cloneNode(true) as HTMLElement;
        for (const el of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) {
          el.removeAttribute("id");
          el.removeAttribute("data-planner");
          if (el instanceof HTMLInputElement && el.name) el.name = `beyond-${el.name}`;
        }
        return copy;
      }),
    );
    planBeyond();
  }
  function planBeyond() {
    const stage = beyond.querySelector<HTMLElement>("[data-stage]");
    scene = undefined;
    if (!stage) return;
    const [mine, all, window] = [stage, beyond, stage.querySelector("[data-plan]")!].map((el) => el.getBoundingClientRect());
    const card = { left: mine.left - all.left, top: mine.top - all.top, width: mine.width, height: mine.height };
    const middle: Vec2 = [window.left - mine.left + window.width / 2, window.top - mine.top + window.height / 2];
    const [from, to] = [REVEAL[0], THROUGH].map((p) => opening(exit, camera(p)));
    // Seen from outside, it fills most of the doorway; once you are in, most of the screen.
    const fits = (width: number, height: number) => Math.min(width / window.width, height / window.height);
    const small = fits(from.width * 0.72, (from.bottom - from.top) * 0.4);
    const large = Math.max(1, small * 1.2, Math.min(2, fits(W * (portrait ? 0.72 : 0.5), H * 0.5)));
    scene = { stage, card, middle, large, near: to.far, deep: Math.max(0.6, (small * from.far - large * to.far) / (large - small)) };
    // The room around it: all that is ever seen of it, through the door and after.
    const seen = { left: 0, top: 0, right: card.width, bottom: card.height };
    for (let i = 0; i <= 40; i++) {
      const p = mix(REVEAL[0], 1, i / 40);
      const cam = camera(p);
      const { scale, x, y, clip } = settle(p, cam)!;
      const door = opening(exit, cam);
      const [l, t, r, b] = p < THROUGH ? [Math.max(0, door.middle - door.width / 2), Math.max(0, door.top), Math.min(W, door.middle + door.width / 2), Math.min(H, door.bottom)] : clip;
      const pad = 24 / scale;
      seen.left = Math.min(seen.left, (l - x) / scale + middle[0] - pad);
      seen.right = Math.max(seen.right, (r - x) / scale + middle[0] + pad);
      seen.top = Math.min(seen.top, (t - y) / scale + middle[1] - pad);
      seen.bottom = Math.max(seen.bottom, (b - y) / scale + middle[1] + pad);
    }
    const [width, height] = [seen.right - seen.left, seen.bottom - seen.top];
    const wide = { left: seen.left, top: seen.top, width, height, density: Math.min(large * Math.min(devicePixelRatio, 1.75), 2800 / Math.max(width, height)) };
    const room = document.createElement("canvas");
    room.dataset.roomBeyond = "";
    Object.assign(room.style, { left: `${wide.left}px`, top: `${wide.top}px`, width: `${width}px`, height: `${height}px` });
    stage.querySelectorAll("canvas").forEach((old) => old.remove());
    stage.prepend(room);
    // The planner draws it, once its own 3D runs; until then its still hangs there.
    const take = (picture: HTMLCanvasElement) => {
      [room.width, room.height] = [picture.width, picture.height];
      room.getContext("2d")!.drawImage(picture, 0, 0);
      stage.querySelector("img")?.remove();
    };
    page.querySelector("[data-stage] canvas")?.dispatchEvent(new CustomEvent("copy-me", { detail: { wide, take } }));
    ahead = [REVEAL[1], mix(REVEAL[1], THROUGH, 0.6), mix(REVEAL[1], THROUGH, 0.85), ...[0.05, 0.4, 0.75, 0.9, 1].map((k) => mix(THROUGH, 1, k))];
    if (page.querySelector("[data-stage][data-live]")) ahead.unshift(2);
    rehearse();
  }
  /** Where the middle of that window is on the screen, its scale, and how much of its room shows. */
  function settle(p: number, cam: Camera) {
    if (!scene) return;
    const { card, middle, large, near, deep } = scene;
    const k = smooth(THROUGH + share(0.04), 1 - share(0.06), p);
    const door = opening(exit, cam);
    const back = door.far / (door.far + deep); // things behind the door move less than the door
    return {
      k,
      scale: k ? large ** (1 - k) : (large * (near + deep)) / (door.far + deep),
      x: mix(cam.cx * W + (door.middle - cam.cx * W) * back, card.left + middle[0], k),
      y: mix(cam.cy * H, card.top + middle[1], k),
      clip: [card.left * k, card.top * k, mix(W, card.left + card.width, k), mix(H, card.top + card.height, k)],
    };
  }
  let called = false;
  /**
   * A browser stops for a moment the first time it draws something new. So each
   * step of what is behind the last door is drawn once in advance, hidden behind
   * the 3D picture, one at a time and only while you stand still.
   */
  let ahead: number[] = [];
  let resting = 0;
  function rehearse(wait = 250) {
    clearTimeout(resting);
    if (ahead.length) resting = window.setTimeout(() => {
      if (frame || at > REVEAL[0]) return;
      const p = ahead.shift()!;
      if (p > 1) page.style.transform = `translateY(${stage.getBoundingClientRect().top - page.getBoundingClientRect().top}px)`; // the page itself, held behind the walk
      else place(p, camera(p));
      beyond.parentElement!.style.visibility = p > 1 ? "hidden" : "visible";
      resting = window.setTimeout(() => {
        page.style.transform = "";
        if (at <= REVEAL[0]) beyond.parentElement!.style.visibility = "hidden";
        rehearse(40);
      }, p > 1 ? 250 : 70);
    }, wait);
  }
  function showBeyond(p: number, cam: Camera) {
    page.style.transform = "";
    // The real page takes over only once it has arrived in exactly the same place.
    const inside = p < 1 || page.getBoundingClientRect().top > stage.getBoundingClientRect().top + 0.5;
    if (inside && track.dataset.inside === undefined) copyPage();
    track.toggleAttribute("data-inside", inside);
    // Three windows on, the page behind the last door gets its own 3D ready: it cannot see that it is about to be seen.
    if (!called && p > TIMES.at(-2)![0]) called = page.dispatchEvent(new Event("coming"));
    const near = p > REVEAL[0];
    beyond.parentElement!.style.visibility = near ? "visible" : "hidden";
    if (near) place(p, cam);
  }
  function place(p: number, cam: Camera) {
    const now = settle(p, cam);
    if (!now || !scene) return;
    const { k, scale, x, y, clip: [l, t, r, b] } = now;
    const { card, middle } = scene;
    const [across, down] = [(sx: number) => (sx - x) / scale + middle[0], (sy: number) => (sy - y) / scale + middle[1]];
    beyond.style.setProperty("--page", String(smooth(0.76, 1, k)));
    scene.stage.style.transform = `translate(${x - middle[0] * scale - card.left}px, ${y - middle[1] * scale - card.top}px) scale(${scale})`;
    scene.stage.style.clipPath = k ? `inset(${down(t)}px ${card.width - across(r)}px ${card.height - down(b)}px ${across(l)}px round ${(8 * k) / scale}px)` : "";
  }

  const clear = () => gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  function draw(p: number) {
    const cam = camera(p);
    showBeyond(p, cam);
    // Once you are through, the walls are behind you.
    const past = p >= THROUGH;
    canvas.style.visibility = past ? "hidden" : "";
    if (!past) film(p, cam);
    caption(p, cam);
  }
  function film(p: number, cam: Camera) {
    door.open = smooth(share(0.05), DOOR * 0.76, p);
    // Which piece you stand at, and how much the room has stepped back for it.
    let [here, focus] = [door, 0];
    items.forEach((item, i) => {
      const [arrive, open, leave] = TIMES[i];
      item.open = smooth(arrive + share(item.exit ? 0.25 : -0.04), open, p);
      const near = smooth((i ? arrive : CLOSE) - share(i ? 0.8 : 0.5), (i ? arrive : CLOSE) - share(0.1), p) * (1 - smooth(leave + share(0.05), leave + share(0.65), p));
      if (near > 0) [here, focus] = [item, near];
    });
    const placed = new Map([door, ...items].map((item) => [item, matrices(item)]));
    const parts = (item: Item, which: "solid" | "glass", at: typeof u) =>
      item.meshes.forEach((m, i) => {
        if (!m[which].count) return;
        gl.uniformMatrix4fv(at("uModel"), false, placed.get(item)![i]);
        gl.drawArrays(gl.TRIANGLES, m[which].start, m[which].count);
      });
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // 1. From the lamp.
    const target = here.place.slice(12, 15) as Vec3;
    const lamp = lampView(here.lamp, [target[0], here.base + here.piece.size[1] / 2 - 0.1, target[2]]);
    gl.useProgram(cast.program);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(cast.at("uView"), false, lamp);
    gl.uniform1f(cast.at("uFlip"), 1);
    parts(here, "solid", cast.at);

    // 2. From you.
    const view = lens(cam.eye, cam.to, (2 * cam.focal) / W, (2 * cam.focal) / H, 2 * cam.cx - 1, 1 - 2 * cam.cy, 0.06, 60);
    for (const program of [walls, joinery]) {
      use(program);
      gl.uniformMatrix4fv(u("uView"), false, view);
      gl.uniformMatrix4fv(u("uLampView"), false, lamp);
      gl.uniform3fv(u("uEye"), cam.eye);
      gl.uniform1f(u("uRadius"), RADIUS);
      gl.uniform1f(u("uFacade"), FACADE);
      gl.uniform1f(u("uCeiling"), CEILING);
      gl.uniform1f(u("uOpen"), door.open);
      gl.uniform1f(u("uFocus"), focus);
      gl.uniform2f(u("uFocusAt"), here.at * rad * RADIUS, here.piece.size[0] / 2);
      gl.uniform4fv(u("uItem"), [...items, door].flatMap((it) => [it.at * rad * RADIUS, it.base + it.piece.size[1] / 2, it.piece.size[0] / 2, it.piece.size[1] / 2]));
      ["uPhoto", "uMirror", "uShadow", "uNoise"].forEach((name, i) => gl.uniform1i(u(name), i));
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, shadowMap);

    const whole = (m: Mesh, model = STILL) => {
      gl.uniformMatrix4fv(u("uModel"), false, model);
      gl.drawArrays(gl.TRIANGLES, m.start, m.count);
    };
    const pass = (reflecting: boolean) => {
      clear();
      use(walls);
      gl.uniform1f(u("uFlip"), reflecting ? -1 : 1);
      whole(room);
      gl.uniform2f(u("uSize"), canvas.width, canvas.height);
      if (!reflecting) whole(floor);
      use(joinery);
      gl.uniform1f(u("uFlip"), reflecting ? -1 : 1);
      for (const item of [...items, door]) {
        const [l, b, r, t] = item.piece.opening;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, item.photo);
        gl.uniform1f(u("uAspect"), item.exit ? -1 : item.aspect);
        gl.uniform2f(u("uHole"), r - l, t - b);
        gl.uniform1f(u("uGlow"), item.open);
        gl.uniform1f(u("uShadowed"), item === here ? 1 : 0);
        gl.uniform3fv(u("uAcross"), item.across);
        gl.uniform3fv(u("uOut"), item.out);
        gl.uniform3fv(u("uLamp"), item.lamp);
        if (item.behind) {
          gl.uniform1f(u("uThrough"), item.exit && !reflecting ? smooth(...REVEAL, p) : 0);
          if (item.exit) gl.disable(gl.BLEND); // it clears what is behind it, down to the page
          whole(item.behind, item.place);
          gl.enable(gl.BLEND);
        }
        parts(item, "solid", u);
        gl.depthMask(false);
        parts(item, "glass", u);
        gl.depthMask(true);
      }
    };
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirrorFrame);
    gl.viewport(0, 0, mw, mh);
    pass(true);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, mirror);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    pass(false);
  }
  function caption(p: number, cam: Camera) {
    const away = smooth(share(0.07), share(0.45), p);
    intro.style.opacity = String(1 - away);
    intro.style.transform = `translateY(${-away * 2.5}rem)`;
    intro.style.visibility = away === 1 ? "hidden" : "";
    stage.dataset.walking = String(p > share(0.65) && p < share(14.4));
    // The words beside each piece, held to the wall: first the close-up, then one for each stop.
    [[CLOSE + share(0.04), CLOSE + share(0.25), items[0]] as const, ...items.map((item, i) => [TIMES[i][0], TIMES[i][2], item] as const)].forEach(([from, to, item], i) => {
      const last = item.exit;
      const show = smooth(from - share(0.2), from - share(0.02), p) * (1 - (last ? smooth(from + share(0.3), from + share(0.55), p) : smooth(to + share(0.02), to + share(0.18), p)));
      const el = words[i];
      el.style.opacity = String(show);
      el.style.visibility = show ? "visible" : "hidden";
      if (!show || portrait) return void (el.style.transform = "");
      const edge = item.piece.size[0] / 2;
      const [dx, dz] = [0, 2].map((k) => item.place[12 + k] + item.across[k] * edge - cam.eye[k]);
      const [side, deep] = [-cam.to[1] * dx + cam.to[0] * dz, cam.to[0] * dx + cam.to[1] * dz];
      const x = i ? cam.cx * W + (cam.focal * side) / deep : W * 0.56;
      el.style.transform = `translateX(${Math.max(W * 0.52, Math.min(x + W * 0.055, W * 0.68))}px)`;
    });
  }

  /* ---- moving ---- */
  const wanted = () => clamp((-track.getBoundingClientRect().top / track.offsetHeight) * ((LENGTH + TAIL) / LENGTH));
  let before = wanted();
  let [lead, at, frame, last, slow, visible, ready] = [wanted(), wanted(), 0, 0, 0, true, false];
  function tick(now: number) {
    frame = 0;
    if (!visible || !ready) return;
    const gap = last ? now - last : 16;
    slow = gap > 30 && gap < 300 ? slow + 1 : 0;
    if (slow > 10 && quality > 0.5) {
      quality *= 0.78; // this device cannot keep up: draw fewer pixels
      slow = 0;
      size();
    }
    const dt = Math.min(50, gap);
    last = now;
    let moving = false;
    const follow = (value: number, to: number, ms: number, done: number) => {
      if (Math.abs(to - value) < done) return to;
      moving = true;
      return value + (to - value) * (1 - Math.exp(-dt / ms));
    };
    // A jump, by a link or the scrollbar, is not walked.
    const goal = wanted();
    if (Math.abs(goal - before) > share(3)) lead = at = goal;
    before = goal;
    // Two followers in a row: the camera sets off softly as well as stopping softly.
    // A hard flick does not throw you past a window: the camera keeps to a walking pace.
    const behind = Math.abs(goal - lead);
    const most = share(PACE + Math.max(0, behind * LENGTH - 3) * 1.6) * (dt / 1000);
    lead += clamp(follow(lead, goal, 170, 0.00003) - lead, -most, most);
    at = follow(at, lead, 190, 0.00003);
    look.x = follow(look.x, look.toX, 300, 0.002);
    look.y = follow(look.y, look.toY, 300, 0.002);
    draw(at);
    if (moving) request();
    else {
      last = 0;
      rehearse();
    }
  }
  function request() {
    frame ||= requestAnimationFrame(tick);
  }

  function size() {
    [W, H] = [stage.clientWidth, stage.clientHeight];
    portrait = W < H * 0.9;
    const dpr = Math.min(devicePixelRatio, touch ? 2 : 1.75) * quality;
    [canvas.width, canvas.height] = [Math.round(W * dpr), Math.round(H * dpr)];
    [mw, mh] = [Math.max(1, canvas.width >> 1), Math.max(1, canvas.height >> 1)];
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, mirror);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, mirrorDepth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, mw, mh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirrorFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mirror, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, mirrorDepth);
    // Stand exactly where the photo on the page puts us.
    const photo = poster.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const perMetre = photo.height / door.piece.size[1];
    start = { focal: perMetre * (STAND - 0.079), cx: (photo.left + photo.width / 2 - box.left) / W, line: (photo.bottom - box.top - 1.3 * perMetre) / H };
    plan();
    if (ready) draw(at);
  }

  size();
  ready = true;
  page.addEventListener("ready", () => {
    if (track.dataset.inside === undefined) return;
    copyPage();
    draw(at);
  });
  new ResizeObserver(() => {
    size();
    if (track.dataset.inside === undefined) return;
    copyPage();
    draw(at);
  }).observe(stage);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    // Out of sight, the walk is over at once; and it does not replay when you come back up.
    lead = at = before = wanted();
    last = 0;
    if (visible) request();
    else draw(at);
  }).observe(stage);
  addEventListener("scroll", request, { passive: true });
  if (!touch)
    stage.addEventListener("pointermove", (e) => {
      [look.toX, look.toY] = [e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight];
      request();
    });
  canvas.addEventListener("webglcontextlost", () => location.reload());
  draw(at);
  stage.dataset.ready = "";
  // The rest arrives in the order you will meet it.
  (async () => {
    for (const item of items) await load(item).catch(() => {});
  })();
  return true;
}
