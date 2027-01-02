/** Shaders for scripts/showroom.ts. Colours are worked in linear light. */
export const VERTEX = `#version 300 es
in vec3 aPos; in vec2 aUv; in vec3 aNormal; in vec2 aKind;
uniform mat4 uView, uModel; uniform float uFlip;
out vec3 vPos; out vec3 vLocal; out vec2 vUv; out vec3 vNormal; out float vShade; flat out int vKind;
void main() {
  vec4 p = uModel * vec4(aPos, 1.0);
  vPos = p.xyz; vLocal = aPos; vUv = aUv; vNormal = mat3(uModel) * aNormal; vKind = int(aKind.x + 0.5); vShade = aKind.y;
  gl_Position = uView * vec4(p.x, p.y * uFlip, p.z, 1.0);
}`;

/** Seen from the lamp: only how far away things are. */
export const SHADOW_FRAGMENT = `#version 300 es
precision mediump float; void main() {}`;

/** One shader in two halves, the room and the joinery, because two small ones start much sooner than one large one. */
const both = (half: "ROOM" | "JOINERY" | "STUDIO") => `#version 300 es
#define ${half}
precision highp float; precision highp sampler2DShadow;
in vec3 vPos; in vec3 vLocal; in vec2 vUv; in vec3 vNormal; in float vShade; flat in int vKind;
uniform sampler2D uPhoto, uMirror, uNoise; uniform sampler2DShadow uShadow;
uniform mat4 uLampView;
uniform vec3 uEye; uniform vec2 uSize;
uniform float uRadius, uFacade, uCeiling, uOpen, uFlip;
uniform float uFocus;      // 0 walking through the room, 1 standing at a piece
uniform vec2 uFocusAt;     // that piece on the wall: along it, half its width
uniform float uShadowed;   // is the piece being drawn the one the lamp is on
uniform vec4 uItem[6];     // along the wall, height of its middle, half width, half height
uniform vec3 uAcross, uOut, uLamp; // the piece being drawn: its right, its front, its lamp
uniform vec2 uHole;        // size of the opening being drawn
uniform float uAspect;     // shape of the picture behind it
uniform float uThrough;    // the last door: 0 daylight, 1 a hole with the page standing behind it
uniform float uGlow;       // how far the piece being drawn is open
out vec4 outColour;

vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 f = fract(p);
  return textureLod(uNoise, (floor(p) + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r;
}
float cloud(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 7.0) * 0.27 + noise(p * 4.3 + 3.0) * 0.15 + noise(p * 9.0) * 0.08; }
float box(vec2 p, vec2 half_, float soft) { vec2 d = smoothstep(half_ + soft, half_ - soft, abs(p)); return d.x * d.y; }
/** The scallop a ceiling spot throws on a wall: an arch, brightest under its top. */
float scallop(vec2 at, float apex, float wide) {
  float x = at.x / wide;
  float under = apex - 0.95 * x * x - at.y;
  float edge = smoothstep(-0.30, 1.05, under);
  vec2 q = vec2(x * 1.6, under - 0.75);
  return edge * edge * (1.15 * exp(-max(under - 0.5, 0.0) * 0.36) + 0.35 * exp(-dot(q, q) * 2.2));
}
/** Trowelled plaster: broad tone, fine grain. */
float plaster(vec2 at) { return 0.95 + 0.075 * cloud(at * 0.9) + 0.035 * cloud(at * vec2(5.0, 7.0)) + 0.012 * noise(at * 90.0); }

const vec3 WARM = vec3(1.0, 0.89, 0.74);
const vec3 KEY = vec3(1.0, 0.955, 0.89);

/** How much of the lamp reaches a point: 1 lit, 0 in shadow, soft at the edge. */
float lit(vec3 p, vec3 n) {
  vec4 q = uLampView * vec4(p + n * 0.006, 1.0);
  vec3 s = q.xyz / q.w * 0.5 + 0.5;
  if (q.w < 0.0 || abs(s.x - 0.5) > 0.49 || abs(s.y - 0.5) > 0.49) return 1.0;
  float turn = hash(gl_FragCoord.xy * 0.071) * 6.283, sum = 0.0;
  for (int i = 0; i < 12; i++) {
    float r = sqrt((float(i) + 0.5) / 12.0) * 0.0062, a = float(i) * 2.39996 + turn;
    sum += textureLod(uShadow, vec3(s.xy + r * vec2(cos(a), sin(a)), s.z - 0.0004), 0.0);
  }
  return sum / 12.0;
}

#ifdef JOINERY
/** What a shiny surface sees around it: skylight, lamps, a tall window across the room. */
vec3 around(vec3 r, float rough) {
  float soft = 0.02 + rough * 0.5;
  vec3 c = mix(vec3(0.10, 0.095, 0.09), vec3(0.36, 0.34, 0.31), smoothstep(-0.35, 0.25, r.y));
  c = mix(c, vec3(0.20), smoothstep(0.35, 0.8, r.y));
  c += vec3(1.5, 1.55, 1.6) * smoothstep(0.90 - soft, 0.90 + soft, r.y);
  float front = dot(r, uOut);
  vec2 at = vec2(dot(r, uAcross), r.y) / max(front, 0.05);
  vec2 pane = at - vec2(-0.62, 0.42);
  float w = smoothstep(0.30 + soft, 0.30 - soft, abs(pane.x)) * smoothstep(0.52 + soft, 0.52 - soft, abs(pane.y));
  w *= mix(smoothstep(0.012, 0.024, abs(pane.x)) * smoothstep(0.012, 0.024, abs(pane.y - 0.12)), 1.0, min(rough * 4.0, 1.0));
  c += vec3(0.95, 1.0, 1.08) * w * step(0.05, front) * (0.85 + 0.35 * pane.y);
  return c;
}

/** A solid surface under the lamp of its own piece. "seen" is what it mirrors. */
vec3 surface(vec3 albedo, float rough, float f0, vec3 n, vec3 v, float ao, float shadow, vec3 seen) {
  vec3 l = uLamp - vPos; float far = length(l); l /= far;
  float sun = max(dot(n, l), 0.0) * shadow;
  vec3 h = normalize(l + v);
  float a = rough * rough, nh = max(dot(n, h), 0.0), k = nh * nh * (a * a - 1.0) + 1.0;
  float spec = a * a / (3.14 * k * k) * 0.25;
  float graze = f0 + (1.0 - f0) * pow(1.0 - max(dot(n, v), 0.0), 5.0) * (1.0 - rough * 0.7);
  float reach = 7.4 / (far * far + 1.2);
  vec3 sky = mix(vec3(0.20, 0.185, 0.17), vec3(0.42, 0.435, 0.46), n.y * 0.5 + 0.5) + vec3(0.13, 0.125, 0.12) * max(dot(n, uOut), 0.0);
  vec3 c = albedo * (sky * ao * 1.12 + KEY * sun * reach * 0.92);
  c += KEY * spec * sun * reach * (f0 / 0.04) * 0.16;
  return c + seen * graze * ao * 0.9;
}
/** The picture behind an open piece, out of focus and with depth. */
vec3 beyond(vec2 at, vec3 n, float blur) {
  vec3 ray = normalize(vPos - uEye);
  float into = max(-dot(ray, n), 0.25);
  vec2 slide = vec2(dot(ray, uAcross), -ray.y) / into * 0.55 / uHole;
  float shape = uHole.x / uHole.y / uAspect;
  vec2 fit = shape < 1.0 ? vec2(shape, 1.0) : vec2(1.0, 1.0 / shape);
  vec2 uv = 0.5 + ((at - 0.5) * 0.82 + slide * 0.16) * fit;
  return lin(textureLod(uPhoto, clamp(uv, 0.01, 0.99), blur).rgb);
}

#endif

#ifndef JOINERY
/** From lamp light to blue. Red leaves first, so the change never passes through violet. */
vec3 toBlue(vec3 c, vec3 blue, float t) { return mix(c, blue, 1.0 - pow(vec3(1.0 - t), vec3(3.6, 1.8, 1.0))); }
#endif

void main() {
  vec3 c = vec3(0.0); float alpha = 1.0;
  vec3 v = normalize(vec3(uEye.x, uEye.y * uFlip, uEye.z) - vPos);
  vec3 n = normalize(vNormal);
  if (dot(n, v) < 0.0) n = -n;

#ifdef STUDIO
  // One piece on the blue wall. Below the floor line the wall is its own mirror image, seen through the floor.
  vec2 at = vec2(vPos.x, abs(vPos.y));
  if (vKind == 1) {
    c = lin(vec3(0.05, 0.16, 0.42)) * 0.16;
    alpha = mix(0.90, 0.62, pow(1.0 - max(v.y, 0.0), 3.0));
    c *= alpha;
  } else {
    vec2 d = at - uItem[0].xy;
    float shadow = lit(vec3(at, vPos.z), vec3(0.0, 0.0, 1.0));
    float shade = 1.0 - 0.30 * box(d + vec2(0.0, 0.10), uItem[0].zw + vec2(-0.01, 0.02), 0.20) - 0.34 * box(d + vec2(0.0, 0.015), uItem[0].zw, 0.035);
    vec2 g = d / uFocusAt;
    c = lin(vec3(0.035, 0.20, 0.66)) * plaster(at) * (0.30 + 1.15 * exp(-dot(g, g))) * mix(1.0, shadow, 0.7) * shade;
  }
#elif defined(ROOM)
  bool wall = vKind == 0 || vKind == 11;
  float shadow = wall && uFocus > 0.01 ? lit(vPos, normalize(vec3(-vPos.x, 0.0, -vPos.z))) : 1.0;
  if (wall) {                       // the round wall
    vec2 at = vec2(atan(vPos.x, -vPos.z) * uRadius, vPos.y);
    float shade = 1.0, pool = 0.0;
    for (int i = 0; i < 6; i++) {
      vec4 it = uItem[i];
      vec2 d = at - it.xy;
      if (abs(d.x) > 5.0) continue;
      pool = max(pool, scallop(vec2(d.x, at.y), 3.25, 0.85 + it.z * 0.8));
      shade *= 1.0 - 0.30 * box(d + vec2(0.0, 0.10), it.zw + vec2(-0.01, 0.02), 0.20) - 0.34 * box(d + vec2(0.0, 0.015), it.zw, 0.035);
    }
    vec3 light = vec3(0.475, 0.455, 0.43) + WARM * 0.50 * pool;
    light *= shade;
    light += vec3(1.0, 0.84, 0.62) * 0.55 * exp(-at.y * 9.0);   // light strip at the foot
    light *= mix(0.66, 1.0, smoothstep(uCeiling, uCeiling - 1.5, at.y));
    c = lin(vec3(0.875, 0.845, 0.800)) * plaster(at) * light * 1.20;
    // At a piece the room steps back into the brand blue, so the white uPVC is what you see.
    float glow = exp(-pow((at.x - uFocusAt.x) / (1.5 + uFocusAt.y), 2.0) - pow((at.y - 1.75) / 1.7, 2.0));
    vec3 blue = lin(vec3(0.035, 0.20, 0.66)) * plaster(at) * (0.30 + 1.15 * glow) * mix(1.0, shadow, 0.7) * shade;
    c = toBlue(c, blue, uFocus);
    if (vKind == 11) c *= 0.8;
  } else if (vKind == 1) {                               // floor, inside and out
    bool out_ = vPos.z > uFacade;
    float tone = cloud(vPos.xz * 0.7) * 0.6 + cloud(vPos.xz * 3.1) * 0.4;
    vec2 here = gl_FragCoord.xy / uSize;
    float far = distance(uEye, vPos);
    vec2 ripple = (vec2(noise(vPos.xz * 26.0), noise(vPos.xz * 26.0 + 9.0)) - 0.5) * 0.006 * clamp(1.6 / far, 0.0, 1.0);
    vec3 seen = vec3(0.0);
    for (int i = -2; i <= 2; i++) seen += textureLod(uMirror, here + ripple + vec2(0.0, float(i) * 0.0065), 2.4).rgb;
    seen = pow(seen / 5.0, vec3(2.2));
    float graze = pow(1.0 - max(v.y, 0.0), 3.0);
    if (out_) {
      float d = vPos.z - uFacade;
      c = lin(vec3(0.70, 0.735, 0.79)) * (0.72 + 0.3 * tone) * (0.62 + 0.32 * exp(-d * 0.25));
      c *= 1.0 - 0.45 * exp(-d * 11.0);
      c = mix(c, seen, 0.10 + 0.32 * graze);
      float beam = smoothstep(0.62 + d * 0.42, 0.34 + d * 0.22, abs(vPos.x)) * exp(-d * 0.55);
      c += WARM * beam * uOpen * 0.62;
    } else {
      float r = length(vPos.xz);
      c = lin(vec3(0.44, 0.435, 0.43)) * (0.5 + 0.55 * tone) * (0.42 + 0.75 * smoothstep(4.0, uRadius, r) + 0.22 * smoothstep(4.5, 0.0, r));
      c = toBlue(c, lin(vec3(0.05, 0.16, 0.42)) * 0.16, uFocus * 0.8);
      c = mix(c, seen, 0.20 + 0.45 * graze);
    }
  } else if (vKind == 2) {                               // ceiling and its round skylight
    float r = length(vPos.xz);
    if (r > uRadius) discard;
    c = lin(vec3(0.80, 0.785, 0.76)) * (0.36 + 0.5 * exp(-max(r - 2.7, 0.0) * 0.75));
    c *= 1.0 - 0.55 * smoothstep(0.035, 0.0, abs(r - 5.6));               // lamp rail
    vec2 g = abs(fract(vPos.xz / 0.9 + 0.5) - 0.5) * 0.9;
    float bars = smoothstep(0.012, 0.03, min(g.x, g.y));
    c = mix(c, vec3(1.02, 1.04, 1.06) * mix(0.62, 1.0, bars), smoothstep(2.7, 2.66, r));
    c = mix(c, vec3(0.62), smoothstep(0.09, 0.05, abs(r - 2.76)) * 0.7);
    c = toBlue(c, lin(vec3(0.05, 0.16, 0.45)) * 0.25, uFocus);
  } else if (vKind == 8 || vKind == 12) {                // the blue wall outside, and the way through it
    vec2 at = vPos.xy;
    float shade = 1.0 - 0.42 * box(at - vec2(0.05, uItem[5].y - 0.05), uItem[5].zw, 0.16);
    float away = length((at - vec2(0.0, 1.35)) * vec2(0.62, 0.80));
    float light = 0.42 + 0.72 * exp(-away * away * 0.42);
    c = lin(vec3(0.035, 0.20, 0.66)) * plaster(at * 1.2) * (0.94 + 0.12 * cloud(at * 2.3)) * light * shade * 1.22;
    c += lin(vec3(0.10, 0.36, 0.95)) * uOpen * 0.22 * exp(-max(abs(at.x) - uItem[5].z, 0.0) * 2.6) * smoothstep(2.9, 1.6, at.y);
    c *= 1.0 - 0.5 * exp(-at.y * 16.0);
    if (vKind == 12) c = mix(lin(vec3(0.86, 0.85, 0.83)) * 0.62, WARM, 0.25 * uOpen);
  }
#else
  // Every kind of face shares one look at the shadow and one at what it mirrors:
  // calling these in each branch makes the shader very slow to compile.
  float shadow = uShadowed > 0.5 ? mix(1.0, lit(vPos, n), 0.92) : 1.0;
  vec3 albedo = vec3(0.0), skin = n; float rough = 0.4, f0 = 0.045, ao = vShade;
  bool solid = false;
  if (vKind == 3) {                               // white uPVC
    float seam = min(vUv.x, vUv.y);                      // the welded mitre: a fine line across the corner
    float line = 1.0 - smoothstep(0.0, max(fwidth(seam), 0.0007), seam);
    float grain = 0.996 + 0.008 * noise(vLocal.xy * 260.0);
    solid = true; albedo = vec3(0.80, 0.80, 0.785) * grain * (1.0 - 0.34 * line); rough = 0.36;
  } else if (vKind == 4) {                               // rubber
    solid = true; albedo = vec3(0.012); rough = 0.62; f0 = 0.035; ao = 0.8;
  } else if (vKind == 15) {                              // steel and aluminium
    solid = true; albedo = vec3(0.30, 0.305, 0.31); rough = 0.34; f0 = 0.42;
  } else if (vKind == 13 || vKind == 14) {               // wood foil
    bool upright = vKind == 14 || abs(vNormal.y) < 0.5 && abs(vLocal.x) > 0.44;
    vec2 g = upright ? vLocal.xy : vLocal.yx;
    float ring = noise(vec2(g.x * 34.0 + 1.6 * noise(g * vec2(6.0, 1.1)), g.y * 1.7)) * 0.6 + noise(vec2(g.x * 210.0, g.y * 5.0)) * 0.4;
    vec3 wood = mix(vec3(0.085, 0.020, 0.009), vec3(0.215, 0.066, 0.030), ring) * (vKind == 13 ? 0.62 : 1.05);
    if (vKind == 14) wood *= 1.0 - 0.6 * smoothstep(0.003, 0.0012, abs(fract(vLocal.x / 0.115 + 0.5) - 0.5) * 0.115);
    solid = true; albedo = wood;
  } else if (vKind == 5) {                               // clear glass: only what it reflects, and a breath of green
    float graze = 0.045 + 0.955 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
    alpha = 0.05 + graze * 0.35;
    rough = 0.0; f0 = graze * 0.6 + 0.022; albedo = vec3(0.02, 0.03, 0.028) * alpha;
  } else if (vKind == 7) {                               // pattern glass: light comes through, shapes do not
    vec2 p = vLocal.xy * 150.0;
    skin = normalize(n + 0.42 * (uAcross * (noise(p) - 0.5) * 2.0 + vec3(0.0, (noise(p + 31.0) - 0.5) * 2.0, 0.0)));
    vec3 through = uAspect < 0.0 ? vec3(0.92, 0.95, 0.97) : beyond(clamp(vUv + (skin.xy - n.xy) * 0.10, 0.0, 1.0), n, 4.6);
    c = through * vec3(0.80, 0.88, 0.87) * 0.82;
    solid = true; albedo = vec3(0.08, 0.092, 0.092); rough = 0.22; ao = 0.8;
  } else if (vKind == 16) {                              // the ground edge of a louvre
    solid = true; albedo = vec3(0.16, 0.36, 0.32); rough = 0.3; c = vec3(0.01, 0.05, 0.04);
  } else if (vKind == 10) {                              // stained glass with daylight behind it
    vec3 t = lin(texture(uPhoto, vUv).rgb);
    float level = dot(t, vec3(0.3, 0.6, 0.1));
    vec3 rich = max(mix(vec3(level), t, 1.7), 0.0);
    c = rich * mix(3.0, 3.7, uFocus) * vec3(1.05, 1.0, 1.05);
    rough = 0.05; f0 = 0.07;
  } else if (vKind == 6) {                               // the room behind an open piece
    c = beyond(vUv, vNormal, 1.7) * 1.05;
    vec2 e = min(vUv, 1.0 - vUv) * uHole;
    c *= 0.45 + 0.55 * smoothstep(0.0, 0.16, min(e.x, e.y));
    c *= mix(0.42, 0.92, uGlow);
  } else if (vKind == 17) {                              // mosquito mesh
    vec2 g = abs(fract(vLocal.xy / 0.016) - 0.5) * 0.016, w = fwidth(vLocal.xy);
    vec2 line = smoothstep(vec2(0.0012) + w, vec2(0.0), g) * min(vec2(1.0), 0.0024 / max(w, vec2(0.0001)));
    alpha = 0.22 + 0.6 * max(line.x, line.y);
    c = vec3(0.012, 0.016, 0.024) * alpha;
  } else if (vKind == 9) {                               // daylight past the last door
    vec2 e = min(vUv, 1.0 - vUv);
    c = vec3(1.0) * mix(0.86, 1.25, smoothstep(0.0, 0.12, min(e.x, e.y)));
    if (uFlip < 0.0) c = lin(vec3(0.03, 0.16, 0.55)) * 0.7;  // the floor mirrors the blue room behind it
    alpha = 1.0 - uThrough;
  }

  if (solid || vKind == 5 || vKind == 10) {
    vec3 seen = around(reflect(-v, skin), rough);
    c += solid ? surface(albedo, rough, f0, skin, v, ao, shadow, seen) : seen * f0 + albedo;
  }
#endif

  vec3 over = max(c - 0.75, 0.0);
  c = min(c, 0.75) + 0.25 * (1.0 - exp(-over * 4.0));
  c = pow(c, vec3(1.0 / 2.2));
  c += (hash(gl_FragCoord.xy * 0.017) - 0.5) * (2.2 / 255.0);
  outColour = vec4(vKind == 9 ? c * alpha : c, alpha);
}`;
export const ROOM = both("ROOM");
export const JOINERY = both("JOINERY");
export const STUDIO = both("STUDIO");
