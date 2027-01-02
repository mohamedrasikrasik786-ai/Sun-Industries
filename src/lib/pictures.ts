/** The 3D pictures filmed by scripts/pictures.mjs, found by the type names in products.json. */
import type { ImageMetadata } from "astro";

const files = import.meta.glob<ImageMetadata>("../assets/models/*.webp", { eager: true, import: "default" });
const aliases: Record<string, string> = { windows: "Casement window", doors: "French door", mesh: "Mosquito mesh" };

function find(name: string) {
  const file = files[`../assets/models/${name}.webp`];
  if (!file) throw new Error(`No picture "${name}": add it to scripts/pictures.mjs and run that script`);
  return file;
}
export const typePicture = (type: string) => find((aliases[type] ?? type).toLowerCase().replace(/[()]/g, "").replaceAll(" ", "-"));
export type TopPicture = "casement" | "tall" | "french" | "door";
export const topPicture = (name: TopPicture) => find(`top-${name}`);
