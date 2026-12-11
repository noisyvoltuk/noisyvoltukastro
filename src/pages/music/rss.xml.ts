import type { APIContext } from 'astro';
import { getSorted } from '../../lib/content';
import { feed } from '../../lib/rss';

export async function GET(context: APIContext) {
  return feed(context, 'music', 'Music I have made, work in progress, ideas to recreate and things I am listening to.', await getSorted('music'));
}
