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
import { FLOATS, KIND, make, times, type Mat, type Model, type Part, type Piece } from "./joinery";
import { JOINERY, ROOM, SHADOW_FRAGMENT, VERTEX } from "./showroom.glsl";

type Vec3 = [number, number, number];
type Vec2 = [number, number];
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
const SHADOW = 1536;
/**
 * The length of the walk and its moments, in screens of scrolling. The track in
 * HomeHero.astro is this long plus TAIL: the screen you start on and a breath
 * at the end. For each stop: you arrive, it is open, you leave.
 */
const LENGTH = 16;
const TAIL = 1.1;
const share = (screens: number) => screens / LENGTH;
const DOOR = share(1.2);
const TIMES = [[3.7, 4.6, 5], [6.5, 7.3, 7.7], [9.2, 10, 10.4], [11.8, 12.6, 12.9], [14, 14.9, 16]].map((stop) => stop.map(share));
const CLOSE = share(2.7); // the first window is met close up, at its corner
/** The fastest the camera goes, in screens a second, however hard someone scrolls. It hurries only when far behind. */
const PACE = 1.1;

const rad = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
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
/** A camera that looks from `eye` along `to`; the lens slides sideways and up so upright lines stay upright. */
function lens(eye: Vec3, [x, z]: Vec2, sx: number, sy: number, slide: number, tilt: number, near: number, far: number) {
  // right = (-z, 0, x), up = y, forward = (x, 0, z)
  const rows = [
    [-z * sx + x * slide, 0, x * sx + z * slide],
    [x * tilt, sy, z * tilt],
    [(x * (far + near)) / (far - near), 0, (z * (far + near)) / (far - near)],
    [x, 0, z],
  ];
  const m = new Float32Array(16);
  rows.forEach((r, i) => {
    for (let j = 0; j < 3; j++) m[j * 4 + i] = r[j];
    m[12 + i] = -(r[0] * eye[0] + r[1] * eye[1] + r[2] * eye[2]);
  });
  m[14] -= (2 * far * near) / (far - near);
  return m;
}
/** The view from a lamp at `eye` down onto `to`. */
function lampView(eye: Vec3, to: Vec3) {
  const unit = (a: number[]) => a.map((c) => c / Math.hypot(...a));
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = unit(to.map((c, i) => c - eye[i]));
  const r = unit(cross(f, [0, 1, 0]));
  const up = cross(r, f);
  const [near, far, s] = [0.6, 6.5, 1.75];
  const rows = [r.map((c) => c * s), up.map((c) => c * s), f.map((c) => (c * (far + near)) / (far - near)), f];
  const m = new Float32Array(16);
  rows.forEach((row, i) => {
    for (let j = 0; j < 3; j++) m[j * 4 + i] = row[j];
    m[12 + i] = -row.reduce((sum, c, j) => sum + c * eye[j], 0);
  });
  m[14] -= (2 * far * near) / (far - near);
  return m;
}
const STILL: Mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const pause = () => new Promise((go) => setTimeout(go, 16));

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
  const compile = (fragment: string) => {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    ["aPos", "aUv", "aNormal", "aKind"].forEach((name, i) => gl.bindAttribLocation(program, i, name));
    gl.linkProgram(program);
    const places = new Map<string, WebGLUniformLocation | null>();
    return { program, at: (name: string) => places.get(name) ?? (places.set(name, gl.getUniformLocation(program, name)), places.get(name)!) };
  };
  const walls = compile(ROOM);
  const joinery = compile(JOINERY);
  const cast = compile(SHADOW_FRAGMENT);
  // Compiling can take a while; wait for it in the background so the page never stops.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  for (const { program } of [walls, joinery]) while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await pause();
  for (const { program } of [walls, joinery, cast])
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(program)!.map((s) => gl.getShaderInfoLog(s)).join("\n") || "link");
  let u = joinery.at;
  const use = (p: typeof walls) => {
    gl.useProgram(p.program);
    u = p.at;
  };

  /* ---- pictures ---- */
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const texture = () => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([214, 212, 207, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };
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

  // Random dots, for the grain of plaster, floor and wood: working them out in the shader makes it slow to start.
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from({ length: 256 * 256 }, () => Math.random() * 256));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  /* ---- the floor is polished: the room is drawn once more, upside down ---- */
  const mirror = gl.createTexture()!;
  const mirrorDepth = gl.createRenderbuffer()!;
  const mirrorFrame = gl.createFramebuffer()!;
  let [mw, mh] = [1, 1];

  /* ---- the lamp over the piece you stand at throws real shadows ---- */
  const shadowMap = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, shadowMap);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW, SHADOW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  const shadowFrame = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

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
  let start = { focal: 1, line: 0.5 };
  type Pose = { t: number; deg: number; r: number; y: number; yaw: number; focal: number; cx: number; cy: number };
  let path: ((p: number) => number)[] = [];
  const CHANNELS = ["deg", "r", "y", "yaw", "focal", "cx", "cy"] as const;
  const look = { x: 0, y: 0, toX: 0, toY: 0 };

  /** Where the camera stands and looks at each moment; it glides between these. */
  function plan() {
    const focal = portrait ? H * 0.78 : Math.max(W * 0.62, H * 0.86);
    const poses: Pose[] = [
      { t: 0, deg: -180, r: FACADE + STAND, y: 1.3, yaw: 0, focal: start.focal, cx: 0.5, cy: start.line },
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
        face(arrive - share(0.15), item, -13, far * 1.06, cx, cy);
        face(arrive + share(0.15), item, -4, far * 0.94, 0.5, cy);
        face(1, item, 0, 0.35, 0.5, 0.46, [0, EYE - 0.12]);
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

  function camera(p: number) {
    const [deg, r, y, yaw, focal, cx, cy] = path.map((f) => f(p));
    const [x, z] = polar(r, deg);
    // the pointer turns the head a little
    const turn = (yaw + look.x * 3 * smooth(0, DOOR, p)) * rad;
    return { eye: [x, y, z] as Vec3, to: [Math.sin(turn), -Math.cos(turn)] as Vec2, focal, cx, cy: cy + look.y * 0.012 * smooth(0, DOOR, p) };
  }

  /* ---- through the last door: the page itself ---- */
  /** Where a piece's opening is on the screen, seen straight on. */
  function opening(item: Item, cam: ReturnType<typeof camera>) {
    const [l, , r, t] = item.piece.opening;
    const [dx, dz] = [item.place[12] - cam.eye[0], item.place[14] - cam.eye[2]];
    const zoom = cam.focal / (cam.to[0] * dx + cam.to[1] * dz);
    return { middle: cam.cx * W + zoom * (-cam.to[1] * dx + cam.to[0] * dz), width: (r - l) * zoom, top: cam.cy * H - (item.base + t - cam.eye[1]) * zoom };
  }
  /** How the page stands behind the door at first: its scale, and the spot on it that is in front of your eyes. */
  let first = { width: 1, zoom: 1, scale: 1, x: 0, y: 0 };
  const exit = items.find((item) => item.exit)!;
  const REVEAL = [TIMES.at(-1)![0] - share(0.05), TIMES.at(-1)![0] + share(0.3)] as const;

  /** A picture of the page's first sections: nothing in it can be reached, the real ones follow in the same place. */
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
  }
  function planBeyond() {
    const cam = camera(REVEAL[0]);
    const door = opening(exit, cam);
    // On a phone the whole width of the page fits the doorway; on a wide screen the drawn window and its sizes do.
    const drawing = beyond.querySelector<HTMLElement>("[data-stage]");
    const box = drawing && { left: drawing.getBoundingClientRect().left - beyond.getBoundingClientRect().left, width: drawing.offsetWidth };
    const wide = !portrait && box;
    const scale = door.width / (wide ? Math.min(W, box.width, 640) : W);
    first = { width: door.width, zoom: opening(exit, camera(1)).width / door.width, scale, x: wide ? box.left + box.width / 2 : W / 2, y: (cam.cy * H - door.top) / scale };
  }
  function showBeyond(p: number, cam: ReturnType<typeof camera>) {
    // The real page takes over only once it has arrived in exactly the same place.
    const inside = p < 1 || page.getBoundingClientRect().top > stage.getBoundingClientRect().top + 0.5;
    if (inside && track.dataset.inside === undefined) {
      copyPage();
      beyond.style.transform = "";
      planBeyond();
    }
    track.toggleAttribute("data-inside", inside);
    const near = p > REVEAL[0];
    beyond.parentElement!.style.visibility = near ? "visible" : "hidden";
    if (!near) return;
    // It comes closer as the doorway does, and is life size when you are through.
    const door = opening(exit, cam);
    const k = 1 - (1 - clamp(Math.log(door.width / first.width) / Math.log(first.zoom))) ** 2;
    const scale = first.scale ** (1 - k);
    const [x, y] = [mix(door.middle, W / 2, k), cam.cy * H];
    beyond.style.transform = k === 1 ? "" : `translate(${x - mix(first.x, W / 2, k) * scale}px, ${y - mix(first.y, y, k) * scale}px) scale(${scale})`;
  }

  const clear = () => gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  function draw(p: number) {
    const cam = camera(p);
    showBeyond(p, cam);
    door.open = smooth(share(0.05), DOOR * 0.76, p);
    // Which piece you stand at, and how much the room has stepped back for it.
    let [here, focus] = [door, 0];
    items.forEach((item, i) => {
      const [arrive, open, leave] = TIMES[i];
      item.open = smooth(arrive - share(item.exit ? 0.1 : 0.04), open, p);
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

    const away = smooth(share(0.07), share(0.45), p);
    intro.style.opacity = String(1 - away);
    intro.style.transform = `translateY(${-away * 2.5}rem)`;
    intro.style.visibility = away === 1 ? "hidden" : "";
    stage.dataset.walking = String(p > share(0.65) && p < share(14.1));
    // The words beside each piece, held to the wall: first the close-up, then one for each stop.
    [[CLOSE + share(0.04), CLOSE + share(0.25), items[0]] as const, ...items.map((item, i) => [TIMES[i][0], TIMES[i][2], item] as const)].forEach(([from, to, item], i) => {
      const last = item.exit;
      const show = smooth(from - share(0.2), from - share(0.02), p) * (1 - (last ? smooth(from + share(0.06), from + share(0.2), p) : smooth(to + share(0.02), to + share(0.18), p)));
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
    else last = 0;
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
    start = { focal: perMetre * (STAND - 0.079), line: (photo.bottom - box.top - 1.3 * perMetre) / H };
    plan();
    if (beyond.firstChild) {
      beyond.style.transform = "";
      planBeyond();
    }
    if (ready) draw(at);
  }

  size();
  ready = true;
  new ResizeObserver(size).observe(stage);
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
