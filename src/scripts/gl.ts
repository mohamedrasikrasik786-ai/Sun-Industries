/** What the walk (showroom.ts) and a single piece on the wall (studio.ts) share: cameras, shaders, the lamp's shadow. */
import { VERTEX } from "./showroom.glsl";

export type Vec3 = [number, number, number];
export type Vec2 = [number, number];
export const SHADOW = 1536;
export const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A camera that looks from `eye` along `to`; the lens slides sideways and up so upright lines stay upright. */
export function lens(eye: Vec3, [x, z]: Vec2, sx: number, sy: number, slide: number, tilt: number, near: number, far: number) {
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
export function lampView(eye: Vec3, to: Vec3) {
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

const pause = () => new Promise((go) => setTimeout(go, 16));
/** Compiling can take a while; it is waited for in the background, so the page never stops. */
export async function compile(gl: WebGL2RenderingContext, fragments: string[]) {
  const programs = fragments.map((fragment) => {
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
  });
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  for (const { program } of programs) while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await pause();
  for (const { program } of programs)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(program)!.map((s) => gl.getShaderInfoLog(s)).join("\n") || "link");
  return programs;
}

/** A picture that is one plain colour until the real one arrives. */
export function texture(gl: WebGL2RenderingContext, colour = [214, 212, 207]) {
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const t = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([...colour, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

/** Random dots, for the grain of plaster, floor and wood: working them out in the shader makes it slow to start. Kept on unit 3. */
export function dots(gl: WebGL2RenderingContext) {
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from({ length: 256 * 256 }, () => Math.random() * 256));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
}

/** The lamp over a piece throws real shadows: a picture of how far things are from it. Bind it on unit 2. */
export function shadows(gl: WebGL2RenderingContext) {
  const map = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW, SHADOW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  const frame = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return [map, frame] as const;
}
