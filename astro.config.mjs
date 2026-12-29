// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: process.env.ASTRO_SITE || 'https://awinphz-afk.github.io',
	base: process.env.ASTRO_BASE || '/',
	integrations: [mdx(), sitemap()],
});
