/**
 * Makes public/share.jpg, the picture shown when a link to the site is sent on
 * WhatsApp or Facebook. Run `node scripts/share-card.mjs` after changing the
 * logo, the photo or the words. Needs Chrome or Edge.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find(fs.existsSync);
if (!chrome) throw new Error("Chrome or Edge not found");

const { foundedYear } = JSON.parse(fs.readFileSync("src/content/business/business.json", "utf8"))[0];
const { districts } = JSON.parse(fs.readFileSync("src/content/service-area.json", "utf8"))[0];
const data = (file, type) => `data:${type};base64,${fs.readFileSync(file, "base64")}`;

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:S;src:url(${data("public/fonts/sun-sans-regular.woff2", "font/woff2")});font-weight:400}
@font-face{font-family:S;src:url(${data("public/fonts/sun-sans-medium.woff2", "font/woff2")});font-weight:500}
@font-face{font-family:S;src:url(${data("public/fonts/sun-sans-bold.woff2", "font/woff2")});font-weight:700}
*{margin:0;box-sizing:border-box}body{position:relative;width:1200px;height:630px;display:flex;font-family:S;color:#fff;background:linear-gradient(to top,#dfe5ef 34px,#062680 0,#062680 46px,#0a35a6 0)}
main{width:660px;padding:48px 0 86px 60px;display:flex;flex-direction:column}
.logo{display:flex;align-items:center;gap:18px;font-size:40px;font-weight:700;letter-spacing:-.02em}.logo img{height:92px}
h1{margin-top:auto;font:500 72px/.98 S;letter-spacing:-.045em}p{margin-top:22px;font-size:32px;line-height:1.3;color:#ffffffd9}
.door{position:absolute;box-shadow:0 0 0 1px #0d173033,10px 14px 22px -8px #08304273}.a{height:500px;bottom:46px;left:690px}.b{height:290px;top:84px;left:955px}
</style><main><div class="logo"><img src="${data("src/assets/Logos/logo-light.svg", "image/svg+xml")}">Sun Industries</div>
<h1>uPVC windows, doors and mosquito mesh</h1><p>Made to measure. Started in ${foundedYear}.<br>${districts.join(", ")}</p></main>${["stained", "casement"].map((id, i) => `<img class="door ${"ab"[i]}" src="${data(`src/assets/wall/${id}.jpg`, "image/jpeg")}">`).join("")}`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "share-"));
fs.writeFileSync(path.join(tmp, "card.html"), html);
execFileSync(chrome, ["--headless=new", "--hide-scrollbars", "--window-size=1200,800", `--user-data-dir=${path.join(tmp, "profile")}`, `--screenshot=${path.join(tmp, "card.png")}`, `file:///${path.join(tmp, "card.html").replaceAll("\\", "/")}`], { stdio: "ignore" });
await sharp(path.join(tmp, "card.png")).extract({ left: 0, top: 0, width: 1200, height: 630 }).jpeg({ quality: 84, mozjpeg: true }).toFile("public/share.jpg");
fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log("public/share.jpg", Math.round(fs.statSync("public/share.jpg").size / 1024), "KB");
