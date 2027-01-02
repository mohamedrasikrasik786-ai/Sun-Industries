/**
 * Films the 3D pictures of the site with scripts/studio.ts, the same wall, lamp
 * and joinery as the walk on Home:
 *   src/assets/models/<type>.webp   one of each type, for the menu, form, planner and Products
 *   src/assets/models/top-*.webp    the wide picture at the top of the inner pages
 * Run it after changing joinery.ts, studio.ts or the shaders:  node scripts/pictures.mjs
 */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { build } from "vite";

const OUT = "src/assets/models/";
const ft = 0.3048;
// name: type, width and height in feet, how far open
const TILES = {
  "sliding-window-2-track": ["Sliding window (2 track)", 4.6, 4, 0.5],
  "sliding-window-3-track": ["Sliding window (3 track)", 5.6, 4, 0.5],
  "casement-window": ["Casement window", 4, 4.3, 0.5],
  "fixed-window": ["Fixed window", 4, 4.2, 0],
  ventilator: ["Ventilator", 2.4, 2.1, 0.62],
  "sliding-door": ["Sliding door", 5.6, 7, 0.5],
  "french-door": ["French door", 4.8, 7, 0.42],
  "casement-door": ["Casement door", 2.9, 7, 0.42],
  "mosquito-mesh": ["Mosquito mesh", 3.6, 4.1, 0],
};
const room = (name) => `data:image/jpeg;base64,${readFileSync(`src/assets/${name}`).toString("base64")}`;
// name: model of the walk, how far open, the picture behind it or in it
const TOPS = {
  "top-casement": ["casement", 0.8, room("rooms/casement.jpg")],
  "top-tall": ["tall", 0.72, room("rooms/ventilator.jpg")],
  "top-french": ["french", 0, room("rooms/french.jpg")],
  "top-door": ["door", 0, room("wall/stained-glass.jpg"), true],
};

mkdirSync(OUT, { recursive: true });
const entry = "node_modules/.cache/film.ts";
mkdirSync("node_modules/.cache", { recursive: true });
writeFileSync(entry, 'import { studio } from "../../src/scripts/studio"; import { make, order } from "../../src/scripts/joinery"; Object.assign(window, { studio, make, order });');
const bundle = await build({
  configFile: false,
  logLevel: "warn",
  build: { write: false, lib: { entry, formats: ["iife"], name: "film" } },
});
const code = [bundle].flat()[0].output[0].code;

const port = 9478;
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "film-"))}`, "about:blank"], { stdio: "ignore" });
let page;
for (let i = 0; i < 40 && !page; i++) {
  await wait(250);
  page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((list) => list.find((t) => t.type === "page")).catch(() => {});
}
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((go) => (socket.onopen = go));
let n = 0;
const waiting = {};
socket.onmessage = (e) => {
  const m = JSON.parse(e.data);
  waiting[m.id]?.(m);
};
const send = (method, params = {}) => new Promise((go) => ((waiting[++n] = go), socket.send(JSON.stringify({ id: n, method, params }))));
const run = async (expression) => {
  const { result } = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? "film");
  return result.result.value;
};
await run(code);

/** Draws at twice the size, once per canvas: every picture has its own wall. */
const film = (width, height, setup) =>
  run(`(async () => {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;left:0;top:0;width:${width}px;height:${height}px";
    document.body.replaceChildren(canvas);
    const wall = await studio(canvas, true);
    canvas.width = ${width * 2}; canvas.height = ${height * 2};
    ${setup}
    const url = canvas.toDataURL("image/png");
    canvas.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext();
    return url;
  })()`).then((url) => sharp(Buffer.from(url.split(",")[1], "base64")).removeAlpha());

for (const [name, [type, w, h, open]] of Object.entries(TILES)) {
  // every piece fills about the same share of its tile
  const scale = Math.min(384 / w, 384 / h, 125);
  const [bw, bh] = [w * scale, h * scale];
  const picture = await film(480, 480, `wall.draw({ piece: order(${JSON.stringify(type)}, ${w * ft}, ${h * ft}), box: { x: ${(480 - bw) / 2 + (type.includes("Casement") || type.includes("French") ? 14 : 0)}, y: ${(480 - bh) / 2 - (bh > 380 ? 6 : 0)}, width: ${bw}, height: ${bh} }, open: ${open}, side: [0.34, 0.12], glow: [0.62, 0.62] });`);
  await picture.resize(560).webp({ quality: 88 }).toFile(`${OUT}${name}.webp`);
}
for (const [name, [model, open, photo, stained]] of Object.entries(TOPS)) {
  const picture = await film(2600, 620, `const piece = make("${model}"); await wall.picture(${JSON.stringify(photo)}, ${Boolean(stained)});
    const door = ${model === "french" || model === "door"}; const h = door ? 500 : ${model === "tall" ? 480 : 430}; const w = h * piece.size[0] / piece.size[1];
    wall.draw({ piece, box: { x: 1300 - w / 2, y: door ? 48 : (620 - h) / 2, width: w, height: h }, open: ${open}, stands: door, side: [0.3, 0.06], glow: [0.42, 1.2] });`);
  await picture.webp({ quality: 86 }).toFile(`${OUT}${name}.webp`);
}
chrome.kill();
console.log(`Filmed ${Object.keys(TILES).length + Object.keys(TOPS).length} pictures into ${OUT}`);
process.exit();
