// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Plan 1 has 6 pages. The pitch site's product and quote pages now live as
  // sections of /products and /contact; these keep old links working.
  redirects: {
    '/upvc-windows': '/products#upvc',
    '/steel-doors': '/products#steel',
    '/laser-cutting': '/products#cutting',
    '/clamps': '/products#clamps',
    '/get-a-quote': '/contact#enquiry',
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
