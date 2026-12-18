import type { APIContext } from 'astro';
import { getSorted } from '../../lib/content';
import { feed } from '../../lib/rss';

export async function GET(context: APIContext) {
  return feed(context, 'listening', "Tracks and videos I've been listening to.", await getSorted('listening'));
}
