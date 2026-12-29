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

export type { PieceId };
export const allPieces = Object.keys(DETAILS) as PieceId[];

export function getPiece(id: PieceId) {
  return { id, ...DETAILS[id], leaves: cutOuts[id].leaves, image: images[`../assets/wall/${id}.jpg`].default, room: rooms[`../assets/rooms/${id}.jpg`].default, alt: getGalleryPhoto(cutOuts[id].photo).alt };
}
