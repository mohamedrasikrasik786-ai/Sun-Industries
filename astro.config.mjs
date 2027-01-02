// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// The client's own domain. SITE_URL can override it for a one-off build.
const SITE_URL = /** @type {any} */ (globalThis).process?.env?.SITE_URL || "https://sunindustriess.in";

// https://astro.build/config
export default defineConfig({
  // Canonical URLs, sitemap, robots.txt and schema are built from this.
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
