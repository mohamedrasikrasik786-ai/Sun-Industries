// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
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
