import type { ImageMetadata } from "astro";
import cutOuts from "../assets/wall/pieces.json";
import { getGalleryPhoto } from "./gallery";

/**
 * Real doors and windows cut from the gallery photos (scripts/cut-outs.mjs),
 * shown fitted in a painted wall. Doors are one door high; a window hangs from
 * the same lintel line, so its `scale` is its height as a share of a door's.
 */
const images = import.meta.glob<{ default: ImageMetadata }>("../assets/wall/*.jpg", { eager: true });
/** The room each one opens onto. Illustrations (scripts/rooms), drawn to the shape of that opening. */
const rooms = import.meta.glob<{ default: ImageMetadata }>("../assets/rooms/*.jpg", { eager: true });

type PieceId = keyof typeof cutOuts;
const DETAILS: Record<PieceId, { name: string; scale: number }> = {
  french: { name: "French doors", scale: 1 }, // the hall
  casement: { name: "Casement window", scale: 0.58 }, // a bedroom
  stained: { name: "Door with stained glass", scale: 1 }, // the entrance
  ventilator: { name: "Tall casement window", scale: 0.86 }, // the dining room
  floral: { name: "Door with floral glass", scale: 1 }, // the kitchen
};

/** The panes in each photo, as shares of it: [left, top, right, bottom]. You see through them in the walk (scripts/showroom.ts). */
const span = (cols: number[][], rows: number[][]) => cols.flatMap(([l, r]) => rows.map(([t, b]) => [l, t, r, b]));
const GLASS: Record<PieceId, number[][]> = {
  french: span([[0.12, 0.255], [0.28, 0.41], [0.59, 0.72], [0.75, 0.88]], [[0.07, 0.28], [0.295, 0.495], [0.51, 0.705], [0.725, 0.935]]),
  casement: [[0.11, 0.09, 0.22, 0.59], [0.295, 0.09, 0.405, 0.59], [0.11, 0.65, 0.4, 0.915], [0.585, 0.09, 0.88, 0.35], [0.585, 0.415, 0.69, 0.915], [0.77, 0.415, 0.88, 0.915]],
  stained: [[0.17, 0.08, 0.835, 0.103], [0.17, 0.14, 0.24, 0.62], [0.315, 0.14, 0.69, 0.62], [0.765, 0.14, 0.84, 0.62]],
  ventilator: [[0.14, 0.3, 0.395, 0.945], [0.61, 0.3, 0.86, 0.945]],
  floral: [[0.16, 0.08, 0.84, 0.105], [0.165, 0.14, 0.295, 0.59], [0.37, 0.14, 0.64, 0.59], [0.71, 0.14, 0.84, 0.59], [0.16, 0.63, 0.83, 0.91]],
};

export type { PieceId };
export const allPieces = Object.keys(DETAILS) as PieceId[];

export function getPiece(id: PieceId) {
  return { id, ...DETAILS[id], leaves: cutOuts[id].leaves, glass: GLASS[id], image: images[`../assets/wall/${id}.jpg`].default, room: rooms[`../assets/rooms/${id}.jpg`].default, alt: getGalleryPhoto(cutOuts[id].photo).alt };
}
