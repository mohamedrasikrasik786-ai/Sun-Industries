import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7; export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const mat = (color, roughness = 0.8, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...o });
export function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
export function wood(base = [122, 72, 40], rx = 1, ry = 1) {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const y = rnd() * h, d = (rnd() - 0.5) * 46; g.strokeStyle = `rgba(${base.map((c) => Math.max(0, Math.min(255, c + d))).join()},.35)`; g.lineWidth = 0.6 + rnd() * 3;
      g.beginPath(); const a = 3 + rnd() * 9, f = 0.002 + rnd() * 0.004, p = rnd() * 9; for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * f + p) * a); g.stroke();
    }
  }, rx, ry);
}
export const tiles = (rx, ry, base = [205, 190, 168], grout = "rgb(178,166,148)") => canvasTex(1024, 1024, (g, w, h) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const d = (rnd() - 0.5) * 8; g.fillStyle = `rgb(${base.map((c) => c + d)})`; g.fillRect(i * w / 2, j * h / 2, w / 2, h / 2);
    for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(${rnd() > 0.5 ? "255,250,240" : "170,150,125"},${0.05 + rnd() * 0.07})`; g.lineWidth = 2 + rnd() * 16; g.beginPath(); let x = i * w / 2 + rnd() * w / 2, y = j * h / 2 + rnd() * h / 2; g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (rnd() - 0.4) * 160; y += (rnd() - 0.5) * 120; g.lineTo(x, y); } g.save(); g.beginPath(); g.rect(i * w / 2, j * h / 2, w / 2, h / 2); g.clip(); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 80, y - 60, x + 90, y - 120, x + 160 * (rnd() - 0.5), y - 200); g.stroke(); g.restore(); }
  }
  g.strokeStyle = grout; g.lineWidth = 7; g.strokeRect(0, 0, w / 2, h / 2); g.strokeRect(w / 2, 0, w / 2, h / 2); g.strokeRect(0, h / 2, w / 2, h / 2); g.strokeRect(w / 2, h / 2, w / 2, h / 2);
}, rx, ry);
export const plaster = (rgb) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { const r = 20 + rnd() * 90, x = rnd() * w, y = rnd() * h, gr = g.createRadialGradient(x, y, 0, x, y, r), l = rnd() > 0.5 ? "255,255,255" : "120,95,60"; gr.addColorStop(0, `rgba(${l},.018)`); gr.addColorStop(1, `rgba(${l},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}, 2, 1);
export const weave = (rgb, n = 90) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, w, h); const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = ((i + j) % 2 ? 9 : -9) + (rnd() - 0.5) * 14; g.fillStyle = `rgb(${rgb.map((c) => c + d)})`; g.fillRect(i * s, j * s, s, s); }
}, 3, 3);
export function add(parent, geo, m, p = [0, 0, 0], r = [0, 0, 0]) { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); parent.add(o); return o; }
export const box = (g, w, h, d, m, p, r, rad = 0) => add(g, rad ? new RoundedBoxGeometry(w, h, d, 5, Math.min(rad, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), m, p, r);
export const cyl = (g, r1, r2, h, m, p, r) => add(g, new THREE.CylinderGeometry(r1, r2, h, 48), m, p, r);
export const lathe = (g, pts, m, p) => add(g, new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((q) => new THREE.Vector2(...q))).getPoints(80), 64), Object.assign(m, { side: THREE.DoubleSide }), p);
export function pillow(g, w, h, t, m, p, r) {
  const s = new THREE.SphereGeometry(1, 64, 48), a = s.attributes.position; const e = 0.36, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); const X = f(x), Y = f(y); a.setXYZ(i, X * w / 2 * (1 - 0.05 * (1 - Math.abs(Y))), Y * h / 2 * (1 - 0.05 * (1 - Math.abs(X))), z * t / 2 * (1 - 0.55 * X ** 6) * (1 - 0.55 * Y ** 6)); }
  s.computeVertexNormals(); return add(g, s, m, p, r);
}
export function curtain(g, w, h, m, p, r = [0, 0, 0], folds = 9, depth = 0.05) {
  const s = new THREE.PlaneGeometry(w, h, 260, 30), a = s.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / w + 0.5, v = 0.5 - a.getY(i) / h; a.setZ(i, (Math.sin(u * folds * 6.283 + Math.sin(v * 3) * 0.35) + 0.35 * Math.sin(u * folds * 14 + 1.3)) * depth * (0.55 + 0.45 * v)); } s.computeVertexNormals(); return add(g, s, Object.assign(m, { side: THREE.DoubleSide }), p, r);
}
export function plant(g, p, s = 1, n = 22, pot = "#e9e4da") {
  const G = new THREE.Group(); G.position.set(...p); G.scale.setScalar(s); g.add(G);
  lathe(G, [[0.001, 0], [0.12, 0], [0.15, 0.12], [0.17, 0.3], [0.165, 0.31], [0.14, 0.28], [0.001, 0.27]], mat(pot, 0.45), [0, 0, 0]);
  for (let i = 0; i < n; i++) {
    const L = 0.55 + rnd() * 0.55, W = 0.09 + rnd() * 0.07, a = i * 2.4 + rnd() * 0.5, lean = 0.25 + rnd() * 0.95, H = 0.35 + rnd() * 0.75;
    const top = V(Math.cos(a) * 0.12 * lean, 0.27 + H, Math.sin(a) * 0.12 * lean); const stem = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0, 0.25, 0), V(0, 0.27 + H * 0.6, 0), top), 12, 0.006, 6); add(G, stem, mat("#4d6b2c", 0.6));
    const q = new THREE.PlaneGeometry(1, 1, 10, 24), b = q.attributes.position; for (let k = 0; k < b.count; k++) { const u = b.getX(k) * 2, t = b.getY(k) + 0.5; const w = W * Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.04) ** 0.75), bend = t * t * lean * 0.75, out = L * t * Math.sin(lean) , up = L * t * Math.cos(lean) - bend * L * 0.6; b.setXYZ(k, u * w, up + Math.abs(u) * w * 0.25, out); } q.computeVertexNormals();
    const gr = 0.75 + rnd() * 0.5; add(G, q, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.10 * gr, 0.24 * gr, 0.055 * gr), roughness: 0.42, side: THREE.DoubleSide }), top.toArray(), [0, Math.PI / 2 - a, 0]);
  } return G;
}
export function fan(g, p, a = 0.4) { const m = mat("#f1ece2", 0.35), d = mat("#8a5a34", 0.4); cyl(g, 0.012, 0.012, 0.3, m, [p[0], p[1] + 0.17, p[2]]); cyl(g, 0.11, 0.085, 0.09, m, p); for (let i = 0; i < 3; i++) { const G = new THREE.Group(); G.position.set(...p); G.rotation.y = a + i * 2.094; g.add(G); box(G, 0.55, 0.008, 0.13, d, [0.38, 0, 0], [0.18, 0, 0], 0.004); } }
export function sofa(g, w, m, p, r = 0, leg = mat("#5a3a22", 0.5)) {
  const G = new THREE.Group(); G.position.set(...p); G.rotation.y = r; g.add(G);
  box(G, w, 0.2, 0.86, m, [0, 0.26, 0], [0, 0, 0], 0.05); box(G, w - 0.1, 0.55, 0.2, m, [0, 0.58, -0.34], [-0.13, 0, 0], 0.08);
  for (const s of [-1, 1]) box(G, 0.17, 0.42, 0.86, m, [s * (w / 2 - 0.085), 0.42, 0], [0, 0, 0], 0.07);
  const n = Math.round((w - 0.34) / 0.68), cw = (w - 0.36) / n; for (let i = 0; i < n; i++) { const x = -w / 2 + 0.18 + cw * (i + 0.5); box(G, cw - 0.012, 0.17, 0.66, m, [x, 0.435, 0.07], [0, 0, 0], 0.06); box(G, cw - 0.02, 0.42, 0.18, m, [x, 0.7, -0.19], [-0.2, 0, 0], 0.08); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(G, 0.022, 0.016, 0.16, leg, [x * (w / 2 - 0.12), 0.08, z * 0.34]); return G;
}
export function table(g, w, d, h, m, p, t = 0.045) { const G = new THREE.Group(); G.position.set(...p); g.add(G); box(G, w, t, d, m, [0, h - t / 2, 0], [0, 0, 0], 0.012); for (const x of [-1, 1]) for (const z of [-1, 1]) box(G, 0.055, h - t, 0.055, m, [x * (w / 2 - 0.07), (h - t) / 2, z * (d / 2 - 0.07)], [0, 0, 0], 0.008); return G; }
export function frame(g, w, h, tex, p, r = [0, 0, 0], c = "#6b4327") { const G = new THREE.Group(); G.position.set(...p); G.rotation.set(...r); g.add(G); box(G, w + 0.05, h + 0.05, 0.03, mat(c, 0.45), [0, 0, 0], [0, 0, 0], 0.006); add(G, new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.5 }), [0, 0, 0.0165]); }
export const BRASS = () => mat("#c99a3f", 0.26, { metalness: 1 }), STEEL = () => mat("#d9dcdf", 0.2, { metalness: 1 });
