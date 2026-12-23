// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

const PREVIEW_URL = "https://sun-industries.vercel.app";
const SITE_URL = /** @type {any} */ (globalThis).process?.env?.SITE_URL || PREVIEW_URL;
if (SITE_URL === PREVIEW_URL) {
  console.warn("[sun] SITE_URL not set: canonical URLs point at the preview. Set the client domain before launch.");
}

// https://astro.build/config
export default defineConfig({
  // Canonical URLs, sitemap, robots.txt and schema are built from this.
  // Until the client's own domain is known it points at the live preview.
  // Change it here (or set SITE_URL when building) once the domain arrives.
  site: SITE_URL,
  // The styles travel inside each page: no second request before anything shows.
  build: { inlineStylesheets: 'always' },
  // Links load their page as the pointer or finger arrives, so it opens at once.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Plan 1 has 6 pages and Sun Industries sells uPVC windows, doors and
  // mosquito mesh only. These keep the pitch site's old links working
  // (steel, cutting and clamps pages no longer have a product to show).
  redirects: {
    '/upvc-windows': '/products',
    '/steel-doors': '/products',
    '/laser-cutting': '/products',
    '/clamps': '/products',
    '/get-a-quote': '/contact#enquiry',
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
