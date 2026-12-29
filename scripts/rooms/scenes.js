const THREE = window.THREE;
import { V, rnd, mat, canvasTex, wood, tiles, plaster, weave, add, box, cyl, lathe, pillow, curtain, plant, fan, sofa, table, frame, BRASS, STEEL } from "./lib.js";
const T = 0.16; // wall thickness
/** The shell: front wall with the opening, floor, ceiling, back and side walls; a window in one side wall lets daylight in. */
function shell(s, { w, h, sill, L = -2.2, R = 2.2, D = 4.2, C = 2.85, wall = [252, 243, 226], side = -1, win = [-2.3, 1.4, 0.75, 1.45], floor }) {
  const wm = new THREE.MeshPhysicalMaterial({ map: plaster(wall), roughness: 0.92 }), white = mat("#f3efe6", 0.85), W = R - L, cx = (L + R) / 2;
  box(s, W, 0.1, D + T, new THREE.MeshPhysicalMaterial({ map: floor ?? tiles(W / 1.2, D / 1.2), roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.1 }), [cx, -0.05, -(D + T) / 2]);
  box(s, W + 0.4, 0.1, D + 0.5, white, [cx, C + 0.05, -D / 2]); box(s, W, C, 0.1, wm, [cx, C / 2, -D - 0.05]);
  const f = (x0, x1, y0, y1) => x1 > x0 && y1 > y0 && box(s, x1 - x0, y1 - y0, T, white, [(x0 + x1) / 2, (y0 + y1) / 2, -T / 2]); f(L - 0.2, -w / 2, 0, C); f(w / 2, R + 0.2, 0, C); f(-w / 2, w / 2, sill + h, C); f(-w / 2, w / 2, 0, sill);
  // side walls; [centre z, width, bottom, height] of the window
  const [z, ww, y, hh] = win; for (const q of [-1, 1]) { const x = q < 0 ? L - 0.05 : R + 0.05; const p = (z0, z1, y0, y1) => z1 > z0 && y1 > y0 && box(s, 0.1, y1 - y0, z1 - z0, wm, [x, (y0 + y1) / 2, (z0 + z1) / 2]); if (q !== side) { p(-D, 0, 0, C); continue; } p(-D, z - ww / 2, 0, C); p(z + ww / 2, 0, 0, C); p(z - ww / 2, z + ww / 2, 0, y); p(z - ww / 2, z + ww / 2, y + hh, C); const fr = mat("#f7f8f8", 0.35), xx = x; for (const zz of [-0.5, 0, 0.5]) box(s, 0.06, hh, 0.055, fr, [xx, y + hh / 2, z + zz * (ww - 0.05)]); for (const yy of [0.02, hh - 0.02]) box(s, 0.06, 0.055, ww, fr, [xx, y + yy, z]); const l = new THREE.RectAreaLight("#f3f6ff", 13, ww, hh); l.position.set(x + q * 0.25, y + hh / 2, z); l.lookAt(x - q * 3, y + hh / 2 - 0.4, z); s.add(l); }
  { const l = new THREE.RectAreaLight("#f4f7ff", 1.15, w * 0.98, h * 0.98); l.position.set(0, sill + h / 2, 0.02); l.lookAt(0, sill + h / 2 - 0.15, -3); s.add(l); }
  const sk = mat("#fbf8f1", 0.5); box(s, W, 0.1, 0.018, sk, [cx, 0.05, -D + 0.009]); for (const x of [L + 0.009, R - 0.009]) box(s, 0.018, 0.1, D, sk, [x, 0.05, -D / 2]);
}
/** Low sun over the visitor's left shoulder, the same side the wall outside is lit from. */
function sun(s, target, from = [-3.2, 6.5, 7], power = 2500) { const l = new THREE.RectAreaLight("#fff0d6", power, 0.32, 0.32); l.position.set(...from); l.lookAt(V(...target)); s.add(l); }
const lamp = (s, p, i = 60, size = 0.12, c = "#ffd9a0") => { add(s, new THREE.SphereGeometry(size, 32, 24), new THREE.MeshStandardMaterial({ color: "#fff", emissive: c, emissiveIntensity: i }), p); };
const paint = (bg, f) => canvasTex(512, 640, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); f(g, w, h); });
const leafArt = () => paint("#f4efe2", (g, w, h) => { g.strokeStyle = "#4f7350"; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, h * 0.88); g.quadraticCurveTo(w * 0.46, h * 0.5, w * 0.55, h * 0.16); g.stroke(); g.fillStyle = "#5f8a63"; for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const y = h * (0.78 - i * 0.09), x = w * (0.49 + i * 0.008); g.save(); g.translate(x, y); g.rotate(q * (0.9 - i * 0.05)); g.beginPath(); g.ellipse(0, -62 + i * 4, 20 - i, 62 - i * 4, 0, 0, 7); g.fill(); g.restore(); } });

window.SCENES = {
  // French doors: the living hall
  french: { open: [1.32, 2.36], sill: 0, env: 0.35, exposure: 1.4, eye: 1.45, build(s) {
    shell(s, { w: 1.32, h: 2.36, sill: 0, D: 4.4, L: -2.4, R: 2.1, win: [-2.7, 1.7, 0.6, 1.6] }); sun(s, [0.15, 0.6, -1]);
    const teak = new THREE.MeshPhysicalMaterial({ map: wood([134, 84, 48]), roughness: 0.42 });
    const rug = canvasTex(1024, 700, (g, w, h) => { g.fillStyle = "#c9b594"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b5a86"; g.lineWidth = 16; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 5; g.strokeRect(62, 62, w - 124, h - 124); for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(60,40,20,.08)"; g.fillRect(rnd() * w, rnd() * h, 5, 2); } });
    box(s, 2.3, 0.004, 1.6, new THREE.MeshPhysicalMaterial({ map: rug, roughness: 1 }), [0.1, 0.002, -2.6]);
    const cloth = new THREE.MeshPhysicalMaterial({ map: weave([158, 150, 136]), roughness: 0.95, sheen: 0.4, sheenRoughness: 0.6 }); sofa(s, 2.05, cloth, [0.1, 0, -3.72]);
    pillow(s, 0.44, 0.42, 0.17, new THREE.MeshPhysicalMaterial({ map: weave([38, 84, 140]), roughness: 0.95 }), [-0.5, 0.71, -3.62], [-0.32, 0.2, 0.08]); pillow(s, 0.42, 0.4, 0.16, new THREE.MeshPhysicalMaterial({ map: weave([214, 160, 74]), roughness: 0.95 }), [0.62, 0.7, -3.6], [-0.32, -0.25, -0.1]);
    table(s, 0.95, 0.52, 0.4, teak, [0.12, 0.014, -2.5]); lathe(s, [[0.001, 0.01], [0.07, 0.01], [0.15, 0.06], [0.17, 0.1], [0.16, 0.1], [0.06, 0.03], [0.001, 0.025]], BRASS(), [0.02, 0.414, -2.5]); box(s, 0.24, 0.03, 0.17, mat("#e8e2d4", 0.8), [0.38, 0.43, -2.45], [0, 0.3, 0], 0.004); box(s, 0.2, 0.024, 0.14, mat("#2d5f8b", 0.7), [0.38, 0.457, -2.45], [0, 0.12, 0], 0.004);
    plant(s, [-1.12, 0, -3.75], 1.12, 26); curtain(s, 0.5, 2.35, mat("#efe8da", 0.95), [-2.25, 1.22, -3.72], [0, 1.57, 0], 6); fan(s, [0.1, 2.5, -2.3], 0.25);
  } },
  // The window you can size (Planner): 8.4 ft by 8 ft of the hall
  planner: { open: [2.56, 2.44], sill: 0, env: 0.35, exposure: 1.4, eye: 1.45, build(s) {
    shell(s, { w: 3.0, h: 2.6, sill: 0, D: 4.4, L: -3.1, R: 3.0, win: [-2.7, 1.7, 0.6, 1.6] }); sun(s, [0.15, 0.6, -1]);
    const teak = new THREE.MeshPhysicalMaterial({ map: wood([134, 84, 48]), roughness: 0.42 });
    const rug = canvasTex(1024, 700, (g, w, h) => { g.fillStyle = "#c9b594"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b5a86"; g.lineWidth = 16; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 5; g.strokeRect(62, 62, w - 124, h - 124); for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(60,40,20,.08)"; g.fillRect(rnd() * w, rnd() * h, 5, 2); } });
    box(s, 2.3, 0.004, 1.6, new THREE.MeshPhysicalMaterial({ map: rug, roughness: 1 }), [0.1, 0.002, -2.6]);
    const cloth = new THREE.MeshPhysicalMaterial({ map: weave([186, 176, 158]), roughness: 0.95, sheen: 0.4, sheenRoughness: 0.6 }); sofa(s, 2.05, cloth, [0.1, 0, -3.72]);
    pillow(s, 0.44, 0.42, 0.17, new THREE.MeshPhysicalMaterial({ map: weave([38, 84, 140]), roughness: 0.95 }), [-0.5, 0.71, -3.62], [-0.32, 0.2, 0.08]); pillow(s, 0.42, 0.4, 0.16, new THREE.MeshPhysicalMaterial({ map: weave([214, 160, 74]), roughness: 0.95 }), [0.62, 0.7, -3.6], [-0.32, -0.25, -0.1]);
    table(s, 0.95, 0.52, 0.4, teak, [0.12, 0.014, -2.5]); lathe(s, [[0.001, 0.01], [0.07, 0.01], [0.15, 0.06], [0.17, 0.1], [0.16, 0.1], [0.06, 0.03], [0.001, 0.025]], BRASS(), [0.02, 0.414, -2.5]); box(s, 0.24, 0.03, 0.17, mat("#e8e2d4", 0.8), [0.38, 0.43, -2.45], [0, 0.3, 0], 0.004); box(s, 0.2, 0.024, 0.14, mat("#2d5f8b", 0.7), [0.38, 0.457, -2.45], [0, 0.12, 0], 0.004);
    plant(s, [-1.12, 0, -3.75], 1.12, 26); curtain(s, 0.5, 2.35, mat("#efe8da", 0.95), [-2.95, 1.22, -3.72], [0, 1.57, 0], 6); fan(s, [0.1, 2.5, -2.3], 0.25);
    frame(s, 0.5, 0.64, leafArt(), [-0.32, 1.72, -4.38]); frame(s, 0.5, 0.64, leafArt(), [0.5, 1.72, -4.38]); plant(s, [1.75, 0, -3.8], 1.25, 26, "#b5643c"); plant(s, [-2.1, 0, -3.4], 1.2, 24);
  } },
  // Door with stained glass: the entrance, with the traditional lamp
  stained: { open: [0.92, 2.19], sill: 0, env: 0.35, exposure: 1.4, eye: 1.45, build(s) {
    shell(s, { w: 0.92, h: 2.19, sill: 0, D: 3.4, L: -1.5, R: 1.5, win: [-1.9, 1.1, 0.8, 1.35] }); sun(s, [-0.05, 0.6, -0.8]);
    const teak = new THREE.MeshPhysicalMaterial({ map: wood([110, 62, 34]), roughness: 0.4 });
    table(s, 1.0, 0.36, 0.78, teak, [-0.12, 0, -3.16]); box(s, 0.86, 0.13, 0.3, teak, [-0.12, 0.67, -3.16], [0, 0, 0], 0.008); for (const x of [-0.33, 0.09]) add(s, new THREE.SphereGeometry(0.014, 24, 16), BRASS(), [x, 0.67, -3.0]);
    const b = BRASS(); lathe(s, [[0.001, 0], [0.1, 0], [0.1, 0.02], [0.05, 0.05], [0.02, 0.09], [0.034, 0.12], [0.017, 0.16], [0.03, 0.23], [0.016, 0.28], [0.03, 0.31], [0.1, 0.345], [0.105, 0.36], [0.03, 0.35], [0.018, 0.38], [0.026, 0.42], [0.006, 0.47], [0.001, 0.48]], b, [-0.22, 0.78, -3.14]); lamp(s, [-0.13, 1.155, -3.08], 14, 0.013, "#ffb040"); lamp(s, [-0.31, 1.155, -3.08], 14, 0.013, "#ffb040");
    lathe(s, [[0.001, 0], [0.05, 0], [0.085, 0.07], [0.07, 0.15], [0.035, 0.2], [0.05, 0.23], [0.046, 0.23], [0.03, 0.2], [0.001, 0.1]], mat("#2b5a86", 0.3, { clearcoat: 0.8 }), [0.2, 0.78, -3.15]);
    box(s, 0.95, 0.02, 0.55, new THREE.MeshPhysicalMaterial({ map: weave([150, 104, 62], 60), roughness: 1 }), [-0.08, 0.01, -0.75], [0, 0, 0], 0.008);
    plant(s, [-0.95, 0, -2.95], 0.95, 20, "#b5643c"); plant(s, [0.92, 0, -3.0], 1.1, 22, "#e9e4da");
  } },
  // Door with floral glass: the kitchen
  floral: { open: [0.92, 2.2], sill: 0, env: 0.35, exposure: 1.4, eye: 1.45, build(s) {
    shell(s, { w: 0.92, h: 2.2, sill: 0, D: 3.1, L: -1.6, R: 1.5, win: [-1.7, 1.2, 1.0, 1.1] }); sun(s, [-0.05, 0.6, -0.8]);
    const cab = mat("#e9edf0", 0.32, { clearcoat: 0.4 }), stone = new THREE.MeshPhysicalMaterial({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#26282c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? "190,195,200" : "70,75,85"},${rnd() * 0.5})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }), roughness: 0.12 });
    for (let i = 0; i < 5; i++) { const x = -1.3 + i * 0.6; box(s, 0.585, 0.7, 0.55, cab, [x, 0.46, -2.81], [0, 0, 0], 0.008); box(s, 0.2, 0.012, 0.02, STEEL(), [x, 0.73, -2.525], [0, 0, 0], 0.004); } box(s, 3.1, 0.1, 0.5, mat("#3a3d42", 0.6), [-0.05, 0.05, -2.82]); box(s, 3.1, 0.04, 0.62, stone, [-0.05, 0.83, -2.79], [0, 0, 0], 0.008);
    box(s, 3.1, 0.42, 0.012, new THREE.MeshPhysicalMaterial({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#c9d8dc"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const d = rnd() * 14; g.fillStyle = `rgb(${150 + d},${190 + d},${200 + d})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } }, 7, 1), roughness: 0.15 }), [-0.05, 1.06, -3.09]);
    lathe(s, [[0.001, 0], [0.11, 0], [0.13, 0.03], [0.13, 0.15], [0.137, 0.155], [0.125, 0.15], [0.12, 0.02], [0.001, 0.015]], STEEL(), [0.14, 0.85, -2.8]); const st = STEEL(); lathe(s, [[0.001, 0.215], [0.012, 0.21], [0.014, 0.19], [0.06, 0.175], [0.132, 0.156]], st, [0.14, 0.85, -2.8]);
    lathe(s, [[0.001, 0], [0.055, 0], [0.105, 0.07], [0.1, 0.14], [0.05, 0.19], [0.07, 0.225], [0.064, 0.225], [0.045, 0.19], [0.001, 0.1]], BRASS(), [-0.26, 0.85, -2.85]);
    const bowl = mat("#f2eee4", 0.3); lathe(s, [[0.001, 0.01], [0.05, 0.01], [0.13, 0.07], [0.125, 0.07], [0.04, 0.02], [0.001, 0.018]], bowl, [-0.02, 0.85, -2.62]); for (const [x, z, c] of [[-0.06, -2.62, "#e8a31c"], [0.02, -2.6, "#d9542b"], [-0.02, -2.67, "#e8a31c"], [-0.02, -2.62, "#7fa83a"]]) add(s, new THREE.SphereGeometry(0.038, 32, 24), mat(c, 0.4), [x, c === "#7fa83a" ? 0.95 : 0.91, z]);
    plant(s, [-0.55, 0.85, -2.85], 0.42, 18, "#b5643c"); box(s, 0.8, 0.02, 0.5, new THREE.MeshPhysicalMaterial({ map: weave([52, 98, 146], 60), roughness: 1 }), [-0.1, 0.01, -2.1], [0, 0, 0], 0.008);
  } },
  // Casement window: a bedroom
  casement: { open: [1.12, 1.503], sill: 0.75, env: 0.35, exposure: 1.4, eye: 1.5, dist: 3, build(s) {
    shell(s, { w: 1.12, h: 1.503, sill: 0.75, D: 3.6, L: -2.1, R: 2.0, win: [-2.2, 1.4, 0.8, 1.45] }); sun(s, [0.1, 1, -1.4]);
    const teak = new THREE.MeshPhysicalMaterial({ map: wood([128, 78, 44]), roughness: 0.42 }), sheet = mat("#f6f3ec", 0.95), blue = new THREE.MeshPhysicalMaterial({ map: weave([72, 116, 160]), roughness: 0.95 });
    box(s, 1.75, 0.75, 0.07, teak, [0.05, 0.78, -3.52], [0, 0, 0], 0.02); box(s, 1.7, 0.3, 2.0, teak, [0.05, 0.24, -2.5], [0, 0, 0], 0.02); box(s, 1.62, 0.24, 1.94, sheet, [0.05, 0.5, -2.5], [0, 0, 0], 0.08); box(s, 1.7, 0.1, 1.15, blue, [0.05, 0.6, -2.1], [0, 0, 0], 0.045); box(s, 1.68, 0.05, 0.22, sheet, [0.05, 0.65, -2.72], [0, 0, 0], 0.024);
    for (const x of [-0.36, 0.46]) pillow(s, 0.68, 0.44, 0.2, sheet, [x, 0.83, -3.3], [-0.55, 0, 0]); pillow(s, 0.42, 0.4, 0.16, new THREE.MeshPhysicalMaterial({ map: weave([216, 165, 82]), roughness: 0.95 }), [0.05, 0.8, -3.07], [-0.5, 0.05, 0]);
    box(s, 0.45, 0.55, 0.4, teak, [-1.14, 0.275, -3.35], [0, 0, 0], 0.015); cyl(s, 0.07, 0.08, 0.02, BRASS(), [-1.05, 0.56, -3.35]); cyl(s, 0.012, 0.012, 0.3, BRASS(), [-1.05, 0.71, -3.35]); add(s, new THREE.CylinderGeometry(0.1, 0.15, 0.2, 48, 1, true), new THREE.MeshStandardMaterial({ color: "#fff3dc", emissive: "#ffcf8a", emissiveIntensity: 3.2, side: THREE.DoubleSide }), [-1.05, 0.95, -3.35]);
    curtain(s, 0.42, 2.3, mat("#dfe8ee", 0.95), [-1.98, 1.25, -3.05], [0, 1.57, 0], 6);
  } },
  // Tall casement window: the dining room
  ventilator: { open: [0.9, 1.657], sill: 0.6, env: 0.35, exposure: 1.4, eye: 1.5, dist: 3, build(s) {
    shell(s, { w: 0.9, h: 1.657, sill: 0.6, D: 3.4, L: -1.8, R: 1.8, win: [-2.0, 1.4, 0.8, 1.45] }); sun(s, [0.05, 0.9, -1.3]);
    const teak = new THREE.MeshPhysicalMaterial({ map: wood([140, 88, 50]), roughness: 0.4 });
    table(s, 1.5, 0.85, 0.76, teak, [0, 0, -2.15]); for (const [x, z, r] of [[-0.36, -2.78, 0], [0.36, -2.78, 0], [-0.36, -1.52, 3.14], [0.36, -1.52, 3.14]]) { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = r; s.add(G); box(G, 0.42, 0.05, 0.42, mat("#ddd3bf", 0.9), [0, 0.46, 0], [0, 0, 0], 0.022); for (const a of [-1, 1]) { box(G, 0.035, 0.95, 0.035, teak, [a * 0.19, 0.475, -0.19], [0, 0, 0], 0.008); box(G, 0.035, 0.44, 0.035, teak, [a * 0.19, 0.22, 0.19], [0, 0, 0], 0.008); } for (const y of [0.66, 0.77, 0.88]) box(G, 0.37, 0.055, 0.02, teak, [0, y, -0.19], [0, 0, 0], 0.008); }
    lathe(s, [[0.001, 0.01], [0.07, 0.01], [0.18, 0.08], [0.175, 0.08], [0.06, 0.025], [0.001, 0.02]], mat("#2b5a86", 0.25, { clearcoat: 0.8 }), [0, 0.76, -2.15]); for (const [x, y, z, c] of [[-0.07, 0.83, -2.13, "#e8a31c"], [0.05, 0.83, -2.1, "#d9542b"], [0.02, 0.83, -2.22, "#e8a31c"], [0, 0.89, -2.15, "#7fa83a"]]) add(s, new THREE.SphereGeometry(0.052, 32, 24), mat(c, 0.38), [x, y, z]);
    plant(s, [1.0, 0, -3.05], 1.15, 24); 
  } },
};
