// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// If you move to a custom domain (e.g. noisyvolt.com), change `site` here
// and add public/CNAME containing the domain.
export default defineConfig({
  site: 'https://noisyvolt.com',
  trailingSlash: 'ignore',
  // The site is all about Pisces now, so the projects list goes straight to it.
  redirects: { '/projects/': '/projects/pisces/' },
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
