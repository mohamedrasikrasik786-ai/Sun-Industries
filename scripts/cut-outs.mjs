/**
 * Cuts real doors and windows out of the gallery photos for the wall
 * (src/components/ui/WallPiece.astro). Each one is a plain rectangle in life,
 * so four corners are enough to straighten it: no redrawing, no retouching,
 * only the camera's angle and part of its colour cast are taken out.
 *
 * Run `node scripts/cut-outs.mjs` after adding a piece. Corners are measured on
 * the photo scaled to 1280px high, in the order top left, top right, bottom
 * right, bottom left. It writes src/assets/wall/<id>.jpg and pieces.json, where
 * each leaf is a share of the picture: x, y, w, h.
 */
import fs from "node:fs";
import sharp from "sharp";

const pieces = [
  {
    id: "french",
    photo: "upvc-french-doors-white.jpg",
    corners: [[64, 104], [772, 100], [704, 1236], [88, 1212]],
    leaves: [
      { hinge: "left", corners: [[98, 143], [386, 143], [374, 1210], [115, 1196]] },
      { hinge: "right", corners: [[386, 141], [735, 143], [682, 1224], [374, 1222]] },
    ],
  },
  {
    id: "stained",
    photo: "upvc-door-stained-glass-fitted.jpg",
    corners: [[50, 40], [642, 42], [626, 1268], [74, 1268]],
    leaves: [{ hinge: "right", corners: [[92, 85], [601, 87], [587, 1260], [113, 1254]] }],
  },
  {
    id: "ventilator",
    photo: "upvc-window-top-ventilator.jpg",
    corners: [[174, 20], [720, 19], [722, 1270], [180, 1270]],
    leaves: [
      { hinge: "left", corners: [[198, 346], [446, 346], [450, 1262], [204, 1258]] },
      { hinge: "right", corners: [[450, 346], [698, 346], [698, 1258], [450, 1262]] },
    ],
  },
  {
    id: "floral",
    photo: "upvc-door-floral-glass.jpg",
    corners: [[218, 9], [757, 11], [722, 1086], [284, 1090]],
    leaves: [{ hinge: "right", corners: [[254, 49], [723, 47], [688, 1058], [310, 1062]] }],
  },
  {
    id: "casement",
    photo: "upvc-casement-window-blue-wall.jpg",
    corners: [[42, 147], [880, 70], [889, 1248], [40, 1184]],
    leaves: [
      { hinge: "left", corners: [[62, 152], [421, 139], [418, 1190], [54, 1163]] },
      { hinge: "right", corners: [[438, 132], [849, 95], [853, 1228], [436, 1190]] },
    ],
  },
];

/** Projective map taking the unit square to four corners. */
function squareTo([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const [dx1, dx2, dx3] = [x1 - x2, x3 - x2, x0 - x1 + x2 - x3];
  const [dy1, dy2, dy3] = [y1 - y2, y3 - y2, y0 - y1 + y2 - y3];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
}
const apply = (m, x, y) => {
  const w = m[6] * x + m[7] * y + m[8];
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
};
function invert([a, b, c, d, e, f, g, h, i]) {
  return [e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d];
}
const length = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const round = (n) => Math.round(n * 1e4) / 1e4;

fs.mkdirSync("src/assets/wall", { recursive: true });
const out = {};
for (const { id, photo, corners, leaves } of pieces) {
  const { data, info } = await sharp(`src/assets/gallery/${photo}`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const k = info.height / 1280;
  const [tl, tr, br, bl] = corners;
  const width = Math.round(((length(tl, tr) + length(bl, br)) / 2) * k);
  const height = Math.round(((length(tl, bl) + length(tr, br)) / 2) * k);
  const map = squareTo(corners.map(([x, y]) => [x * k, y * k]));
  const pixels = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [sx, sy] = apply(map, (x + 0.5) / width, (y + 0.5) / height);
      const x0 = Math.min(Math.max(Math.floor(sx - 0.5), 0), info.width - 2);
      const y0 = Math.min(Math.max(Math.floor(sy - 0.5), 0), info.height - 2);
      const fx = Math.min(Math.max(sx - 0.5 - x0, 0), 1);
      const fy = Math.min(Math.max(sy - 0.5 - y0, 0), 1);
      for (let c = 0; c < 3; c++) {
        const at = (dx, dy) => data[((y0 + dy) * info.width + x0 + dx) * 3 + c];
        pixels[(y * width + x) * 3 + c] = (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
      }
    }
  }
  // The frames are white in life: take out most of the cast, read from the light pixels.
  const sum = [0, 0, 0];
  let light = 0;
  for (let i = 0; i < pixels.length; i += 3) {
    const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    if (Math.min(r, g, b) < 135 || Math.max(r, g, b) - Math.min(r, g, b) > 60) continue;
    sum[0] += r; sum[1] += g; sum[2] += b; light++;
  }
  const mean = sum.map((s) => s / light);
  const target = Math.max(...mean) * 0.3 + 226 * 0.7;
  const gain = mean.map((m) => 1 + (target / m - 1) * 0.8);
  await sharp(pixels, { raw: { width, height, channels: 3 } }).linear(gain, [0, 0, 0]).jpeg({ quality: 90 }).toFile(`src/assets/wall/${id}.jpg`);

  const back = invert(squareTo(corners));
  out[id] = {
    photo,
    leaves: leaves.map(({ hinge, corners: c }) => {
      const p = c.map(([x, y]) => apply(back, x, y));
      const [x, x2] = [(p[0][0] + p[3][0]) / 2, (p[1][0] + p[2][0]) / 2];
      const [y, y2] = [(p[0][1] + p[1][1]) / 2, (p[2][1] + p[3][1]) / 2];
      return { hinge, x: round(x), y: round(y), w: round(x2 - x), h: round(y2 - y) };
    }),
  };
  // Two leaves meet in the middle: no gap to see through when they are shut.
  const [a, b] = out[id].leaves;
  if (b) a.w = round(b.x - a.x);
  console.log(id, width, height, JSON.stringify(out[id].leaves));
}
fs.writeFileSync("src/assets/wall/pieces.json", JSON.stringify(out, null, 2) + "\n");
