// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { embedsPlugin } from './src/lib/embeds.mjs';

// If you move to a custom domain (e.g. noisyvolt.com), change `site` here
// and add public/CNAME containing the domain.
export default defineConfig({
  site: 'https://noisyvolt.com',
  trailingSlash: 'ignore',
  // The site is all about Pisces now, so the projects list goes straight to it.
  redirects: { '/projects/': '/projects/pisces/' },
  integrations: [sitemap()],
  markdown: {
    // A YouTube or Spotify link on a line of its own becomes a player.
    processor: satteri({ mdastPlugins: [embedsPlugin] }),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
