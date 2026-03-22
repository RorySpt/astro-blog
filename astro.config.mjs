// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL ?? 'http://36.137.23.201:8888';

export default defineConfig({
	site,
	integrations: [mdx(), sitemap()],
});
