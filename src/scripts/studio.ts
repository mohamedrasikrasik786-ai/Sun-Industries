/**
 * One of our doors or windows on the lit blue wall of the walk, in any type and
 * size (joinery.ts). The planner on Home shows one live; scripts/pictures.mjs
 * films the small pictures and the page tops with it, so everything on the
 * site hangs on the same wall in the same light.
 *
 * You look straight at the wall from a little to the side and the lens slides
 * back, the way buildings are photographed: the frame stays a true rectangle on
 * the page (so sizes can be written along it), while whatever stands off the
 * wall shows its depth.
 */
import { SHADOW, compile, dots, lampView, lens, shadows, texture, type Vec3 } from "./gl";
import { FLOATS, KIND, times, type Mat, type Piece } from "./joinery";
import { JOINERY, SHADOW_FRAGMENT, STUDIO } from "./showroom.glsl";

export interface View {
  piece: Piece;
  /** Where the frame is on the canvas, in CSS pixels. */
  box: { x: number; y: number; width: number; height: number };
  /** 0 closed, 1 open. */
  open: number;
  /** A door stands on a floor; a window hangs. */
  stands?: boolean;
  /** How far to the right and above its middle you stand, as a share of your distance. */
  side?: [number, number];
  /** Draw more of the room than the canvas shows on the page: where that part begins and how large it is, in CSS pixels, and its sharpness. */
  wide?: Wide;
  /** Where the light on the wall is strongest, and how far it reaches, as shares of the canvas. */
  glow?: [number, number];
}

export interface Wide { left: number; top: number; width: number; height: number; density: number }

const FACE = 0.07; // `box` is measured on the front of the frame, this far off the wall
const FAR = 30; // half the width of the wall
const SKY = [203, 222, 246]; // behind the glass when there is no room behind it

/** Returns null when this device should have the drawn window instead. */
export async function studio(canvas: HTMLCanvasElement, force = false) {
  const gl = canvas.getContext("webgl2", { antialias: true, failIfMajorPerformanceCaveat: !force })!;
  if (!gl) return null;
  const programs = await compile(gl, [STUDIO, JOINERY, SHADOW_FRAGMENT]);
  const [wall, joinery, cast] = programs;
  dots(gl);
  const [shadowMap, shadowFrame] = shadows(gl);
  const photo = texture(gl, SKY);
  let aspect = 1;
  let glass = false; // the picture is stained glass in the door, not a room behind it

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  [3, 2, 3, 2].reduce((offset, n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, FLOATS * 4, offset * 4);
    return offset + n;
  }, 0);
  let built: Piece | undefined;
  type Mesh = [start: number, count: number];
  let meshes: { solid: Mesh; glass: Mesh }[] = [];
  let [behind, back, floor]: Mesh[] = [];

  function build(piece: Piece) {
    const lists: number[][] = [];
    let length = 0;
    const mesh = (list: number[]): Mesh => {
      lists.push(list);
      const start = length / FLOATS;
      length += list.length;
      return [start, list.length / FLOATS];
    };
    const face = (corners: Vec3[], n: Vec3, kind: number) => [0, 1, 2, 0, 2, 3].flatMap((i) => [...corners[i], [0, 1, 1, 0][i], [0, 0, 1, 1][i], ...n, kind, 1]);
    const [l, b, r, t] = piece.opening;
    meshes = piece.parts.map((part) => ({ solid: mesh(part.solid), glass: mesh(part.glass) }));
    behind = mesh(face([[l, t, 0.003], [r, t, 0.003], [r, b, 0.003], [l, b, 0.003]], [0, 0, 1], glass ? KIND.daylight : KIND.room));
    back = mesh(face([[-FAR, FAR, 0], [FAR, FAR, 0], [FAR, -FAR, 0], [-FAR, -FAR, 0]], [0, 0, 1], KIND.wall));
    floor = mesh(face([[-FAR, 0, 0], [FAR, 0, 0], [FAR, 0, FAR], [-FAR, 0, FAR]], [0, 1, 0], KIND.floor));
    const data = new Float32Array(length);
    lists.reduce((at, list) => (data.set(list, at), at + list.length), 0);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    built = piece;
  }

  function draw({ piece, box, open, stands = false, side = [0.3, 0.1], glow = [0.42, 0.62], wide }: View) {
    if (piece !== built) build(piece);
    // The light and the lens belong to the canvas on the page, so a wide picture matches it exactly where they overlap.
    const own = { width: canvas.clientWidth, height: canvas.clientHeight };
    const [W, H] = wide ? [wide.width, wide.height] : [own.width, own.height];
    if (wide) [canvas.width, canvas.height] = [Math.round(W * wide.density), Math.round(H * wide.density)];
    const [w, h] = piece.size;
    const scale = box.width / w; // pixels to a metre, on the wall
    const base = stands ? 0 : (own.height - box.y - box.height) / scale + 0.3; // the floor is just out of the picture
    const middle: Vec3 = [0, base + h / 2, 0];
    const far = Math.max(2.3, (1.05 * Math.min(own.height, own.width * 1.2)) / scale);
    const eye: Vec3 = [side[0] * far, middle[1] + side[1] * far, far + FACE];
    const [cx, cy] = [box.x + box.width / 2 - (wide?.left ?? 0), box.y + box.height / 2 - (wide?.top ?? 0)];
    const view = lens(eye, [0, -1], (2 * scale * far) / W, (2 * scale * far) / H, (2 * cx) / W - 1 + (2 * scale * eye[0]) / W, 1 - (2 * cy) / H + (2 * scale * (eye[1] - middle[1])) / H, 0.05, 90);
    const lamp: Vec3 = [-1.0, base + h * 0.8 + 1.15, 2.05 + h * 0.15];
    const light = lampView(lamp, middle);
    const place: Mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, base, 0, 1];
    const at: Mat[] = [];
    piece.parts.forEach((part, i) => {
      const under = part.on === undefined ? place : at[part.on];
      at[i] = part.move ? times(under, part.move(open)) : under;
    });
    const triangles = ([start, count]: Mesh, model: Mat, p: typeof wall) => {
      if (!count) return;
      gl.uniformMatrix4fv(p.at("uModel"), false, model);
      gl.drawArrays(gl.TRIANGLES, start, count);
    };

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // 1. From the lamp.
    gl.useProgram(cast.program);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(cast.at("uView"), false, light);
    gl.uniform1f(cast.at("uFlip"), 1);
    meshes.forEach((m, i) => triangles(m.solid, at[i], cast));
    // 2. From you.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, shadowMap);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, photo);
    for (const p of [wall, joinery]) {
      gl.useProgram(p.program);
      gl.uniformMatrix4fv(p.at("uView"), false, view);
      gl.uniformMatrix4fv(p.at("uLampView"), false, light);
      gl.uniform3fv(p.at("uEye"), eye);
      gl.uniform1f(p.at("uFlip"), 1);
      gl.uniform1f(p.at("uFocus"), 1);
      gl.uniform1f(p.at("uShadowed"), 1);
      gl.uniform2f(p.at("uFocusAt"), (glow[0] * own.width) / scale, (glow[1] * own.height) / scale);
      gl.uniform4f(p.at("uItem[0]"), middle[0], middle[1], w / 2, h / 2);
      gl.uniform3f(p.at("uAcross"), 1, 0, 0);
      gl.uniform3f(p.at("uOut"), 0, 0, 1);
      gl.uniform3fv(p.at("uLamp"), lamp);
      gl.uniform2f(p.at("uHole"), piece.opening[2] - piece.opening[0], piece.opening[3] - piece.opening[1]);
      gl.uniform1f(p.at("uAspect"), glass ? -1 : aspect);
      gl.uniform1f(p.at("uGlow"), 0.55 + 0.45 * open);
      ["uPhoto", "uMirror", "uShadow", "uNoise"].forEach((name, i) => gl.uniform1i(p.at(name), i));
    }
    const whole = (flip: number) => {
      gl.useProgram(joinery.program);
      gl.uniform1f(joinery.at("uFlip"), flip);
      triangles(behind, place, joinery);
      meshes.forEach((m, i) => triangles(m.solid, at[i], joinery));
      gl.depthMask(false);
      meshes.forEach((m, i) => triangles(m.glass, at[i], joinery));
      gl.depthMask(true);
    };
    gl.useProgram(wall.program);
    const still: Mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    triangles(back, still, wall);
    if (stands || wide) {
      whole(-1);
      gl.useProgram(wall.program);
      triangles(floor, still, wall);
    }
    whole(1);
  }

  return {
    draw,
    /** Sharpness follows the screen, within what a phone can draw quickly. */
    size(most = 1.75) {
      const dpr = Math.min(devicePixelRatio, most);
      [canvas.width, canvas.height] = [Math.round(canvas.clientWidth * dpr), Math.round(canvas.clientHeight * dpr)];
    },
    /** The room behind the piece, or the stained glass in a door. */
    async picture(src: string, stained = false) {
      const img = new Image();
      img.src = src;
      await img.decode();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, photo);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      aspect = img.naturalWidth / img.naturalHeight;
      glass = stained;
      built = undefined;
    },
  };
}
export type Studio = NonNullable<Awaited<ReturnType<typeof studio>>>;
