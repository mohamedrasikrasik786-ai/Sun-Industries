/**
 * Films the first picture of the walk on Home (the closed French doors) and
 * saves it as the still that stands there while the walk loads. Run it after
 * changing the doors, their light or where the walk begins:
 *
 *   npm run build && npx astro preview --port 4322
 *   node scripts/walk-poster.mjs http://localhost:4322/
 */
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const url = process.argv[2] ?? "http://localhost:4322/";
const port = 9477;
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "walk-"))}`, "about:blank"], { stdio: "ignore" });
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
  waiting[m.id]?.(m.result);
};
const send = (method, params = {}) => new Promise((go) => ((waiting[++n] = go), socket.send(JSON.stringify({ id: n, method, params }))));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1400, deviceScaleFactor: 1.6, mobile: false });
await send("Page.navigate", { url: `${url}?walk=force` });
await wait(4500);
const { result } = await send("Runtime.evaluate", {
  returnByValue: true,
  expression: `(() => {
    document.querySelector("[data-intro]").style.display = "none";
    const stage = document.querySelector("[data-stage-3d]");
    if (stage.dataset.ready === undefined) return null;
    const r = document.querySelector("[data-poster]").getBoundingClientRect();
    return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height, scale: 1 };
  })()`,
});
if (!result.value) throw new Error("The walk did not start");
const { data } = await send("Page.captureScreenshot", { format: "png", clip: result.value });
await sharp(Buffer.from(data, "base64")).resize({ height: 1300 }).webp({ quality: 90 }).toFile("src/assets/wall/walk-door.webp");
chrome.kill();
console.log("src/assets/wall/walk-door.webp");
process.exit();
