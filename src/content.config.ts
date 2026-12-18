import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tags = z.array(z.string()).default([]).transform((t) => t.map((s) => s.trim().toLowerCase()).filter(Boolean));

// A project is a top-level file in src/content/projects (pisces.md -> /projects/pisces/).
const projects = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      hero: image(),
      heroAlt: z.string().default(''),
      gallery: z.array(z.object({ src: image(), alt: z.string().default('') })).default([]),
      audio: z
        .object({ src: z.string(), title: z.string().optional() })
        .optional(),
      repo: z.url().optional(),
      tags,
      status: z.enum(['idea', 'active', 'paused', 'done', 'archived']).default('active'),
      featured: z.boolean().default(false),
    }),
});

// Posts about a project live in a folder named after it:
// src/content/projects/pisces/pisces-1-overview.md -> /projects/pisces/pisces-1-overview/
// They are listed in date order on the project's page, oldest first.
const posts = defineCollection({
  loader: glob({ pattern: '*/**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    date: z.coerce.date(),
    tags,
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags,
  }),
});

const links = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/links' }),
  schema: z.object({
    url: z.url(),
    title: z.string(),
    comment: z.string().default(''),
    date: z.coerce.date(),
    tags,
    issue: z.number().optional(),
  }),
});

const music = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/music' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    // Sounds made with Pisces.
    // original = finished (or finished enough), wip = being worked on now
    kind: z.enum(['original', 'wip']).default('original'),
    artist: z.string().optional(),
    audio: z.string().optional(),
    source: z.url().optional(),
    url: z.url().optional(),
    tags,
  }),
});

// Listening: a track or video I'm enjoying, with a few lines on why. Sits in the stream
// between the Pisces posts. Paste a Spotify or YouTube link into `url` to get a player.
const listening = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/listening' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    url: z.url(),
    artist: z.string().optional(),
    tags,
  }),
});

export const collections = { projects, posts, notes, links, music, listening };
