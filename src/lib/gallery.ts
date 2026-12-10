import type { ImageMetadata } from "astro";

/** Every photo in src/assets/gallery, keyed by file name, in file-name order. */
const modules = import.meta.glob<{ default: ImageMetadata }>("../assets/gallery/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
});

/** Alt text per photo. A new photo without an entry fails the build, so none ships undescribed. */
const ALT: Record<string, string> = {
  "casement-windows-floral-glass.jpg": "Casement windows with floral glass, opened outwards",
  "door-lotus-frosted-glass.jpg": "Door with frosted lotus-pattern glass panels",
  "double-door-floral-glass.jpg": "Double door with tall floral glass panels",
  "upvc-door-and-louvre-window.jpg": "uPVC door and louvred ventilator window on a blue wall",
  "upvc-door-floral-glass-display.jpg": "White uPVC door with blue floral glass, on a display stand",
  "upvc-door-floral-glass.jpg": "White uPVC door with floral glass panels",
  "upvc-door-frosted-glass.jpg": "White uPVC door with frosted glass and a panelled lower half",
  "upvc-door-stained-glass-fitted.jpg": "Fitted uPVC door with stained glass and a wood-finish frame",
  "upvc-door-stained-glass-wood-panel.jpg": "White uPVC door with stained glass and a wood-finish lower panel",
  "upvc-french-doors-white.jpg": "White uPVC French doors with grid glass, fitted",
  "upvc-windows-white-house.jpg": "White uPVC casement and fixed windows on a house",
};

export interface GalleryPhoto {
  filename: string;
  image: ImageMetadata;
  alt: string;
}

export const galleryPhotos: GalleryPhoto[] = Object.entries(modules)
  .map(([path, mod]) => {
    const filename = path.split("/").pop() ?? path;
    const alt = ALT[filename];
    if (!alt) throw new Error(`Add alt text for src/assets/gallery/${filename} in src/lib/gallery.ts`);
    return { filename, image: mod.default, alt };
  })
  .sort((a, b) => a.filename.localeCompare(b.filename));

/** Look up one gallery photo by file name. Fails the build if it is missing. */
export function getGalleryPhoto(filename: string): GalleryPhoto {
  const photo = galleryPhotos.find((p) => p.filename === filename);
  if (!photo) throw new Error(`Gallery image not found: src/assets/gallery/${filename}`);
  return photo;
}

/**
 * Gallery order: the stained-glass door leads as the featured photo and the
 * display-stand door opens the first full row; every other photo keeps
 * file-name order around them.
 */
const PINNED = [
  { filename: "upvc-door-stained-glass-wood-panel.jpg", slot: 0 },
  { filename: "upvc-door-floral-glass-display.jpg", slot: 3 },
];

export function orderedGalleryPhotos(): GalleryPhoto[] {
  const pinned = PINNED.map(({ filename, slot }) => ({
    slot,
    photo: galleryPhotos.find((p) => p.filename === filename),
  }));
  const ordered = galleryPhotos.filter((p) => !pinned.some((pin) => pin.photo === p));
  for (const { slot, photo } of pinned) {
    if (photo) ordered.splice(Math.min(slot, ordered.length), 0, photo);
  }
  return ordered;
}
