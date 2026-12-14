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
    // original  = music I have made (finished, or finished enough)
    // wip       = music I am working on now
    // idea      = a song or riff I want to recreate (listed on /music/ideas/, no page of its own)
    // listening = things I'm listening to
    kind: z.enum(['original', 'wip', 'idea', 'listening']),
    // Ideas only: how far I've got with it
    status: z.enum(['wanted', 'learning', 'recreated']).default('wanted'),
    // Ideas only: the id of my own version in this collection, once there is one
    recreation: z.string().optional(),
    artist: z.string().optional(),
    audio: z.string().optional(),
    source: z.url().optional(),
    url: z.url().optional(),
    tags,
  }),
});

export const collections = { projects, posts, notes, links, music };
