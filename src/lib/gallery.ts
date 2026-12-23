import type { ImageMetadata } from "astro";

/** Every photo in src/assets/gallery, keyed by file name, in file-name order. */
const modules = import.meta.glob<{ default: ImageMetadata }>("../assets/gallery/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
});

/** Alt text per photo. A new photo without an entry fails the build, so none ships undescribed. */
const ALT: Record<string, string> = {
  "upvc-casement-window-blue-wall.jpg": "uPVC casement window fitted in a blue wall",
  "upvc-door-and-louvre-window.jpg": "uPVC door and louvred ventilator window on a blue wall",
  "upvc-door-floral-glass.jpg": "Sample uPVC door with floral glass panels",
  "upvc-door-frosted-glass.jpg": "White uPVC door with frosted glass and a panelled lower half",
  "upvc-door-stained-glass-fitted.jpg": "uPVC door with stained glass and a wood-finish panel",
  "upvc-french-doors-white.jpg": "White uPVC French doors with grid glass",
  "upvc-window-top-ventilator.jpg": "Tall uPVC casement window with a fixed light above",
  "upvc-windows-white-house.jpg": "White uPVC casement and fixed windows on a house",
  "workshop-finished-frames.jpg": "Finished uPVC frames standing in our workshop",
  "workshop-frame-welding.jpg": "A worker at the frame machine in our workshop",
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

/** Our Work page order: fitted work first, the best photo leading, then the workshop. */
const ORDER = [
  "upvc-windows-white-house.jpg",
  "upvc-door-stained-glass-fitted.jpg",
  "upvc-casement-window-blue-wall.jpg",
  "upvc-french-doors-white.jpg",
  "upvc-window-top-ventilator.jpg",
  "upvc-door-and-louvre-window.jpg",
  "upvc-door-frosted-glass.jpg",
  "upvc-door-floral-glass.jpg",
];

/** Every photo of our work (not the workshop): the order above, then any new photo. */
export function orderedGalleryPhotos(): GalleryPhoto[] {
  const rank = (p: GalleryPhoto) => (ORDER.includes(p.filename) ? ORDER.indexOf(p.filename) : ORDER.length);
  return galleryPhotos.filter((p) => !p.filename.startsWith("workshop-")).sort((a, b) => rank(a) - rank(b));
}

/** Our Work, split the way people look for it: windows, then doors. */
export function galleryGroups() {
  const photos = orderedGalleryPhotos();
  const isWindow = (p: GalleryPhoto) => p.filename.includes("window");
  return { windows: photos.filter(isWindow), doors: photos.filter((p) => !isWindow(p)) };
}
