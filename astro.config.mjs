// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://thanglongit2023.github.io',
  base: '/moc-viet-ocop',
  vite: {
    plugins: [tailwindcss()]
  }
});
