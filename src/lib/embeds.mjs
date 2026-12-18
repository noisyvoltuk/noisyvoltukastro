// Music and video players from pasted links.
//
// embedFor(url) turns a YouTube or Spotify link into the details of a player, or returns null.
// embedsPlugin is the Markdown plugin (wired up in astro.config.mjs): a link on a line of its
// own in a post becomes a player. A link inside a sentence, or one with its own text such as
// [my track](https://open.spotify.com/...), stays an ordinary link.

const SPOTIFY_TYPES = ['track', 'album', 'playlist', 'episode', 'show', 'artist'];

/** @param {string} url */
export function youtubeId(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    if (host === 'youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
      if (u.searchParams.get('v')) return u.searchParams.get('v');
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{6,})/);
      if (m) return m[1];
    }
  } catch {}
  return null;
}

/**
 * @param {string} url
 * @returns {{ provider: 'youtube' | 'spotify', id: string, src: string, height?: number } | null}
 */
export function embedFor(url) {
  const yt = youtubeId(url);
  if (yt && /^[\w-]+$/.test(yt)) {
    return { provider: 'youtube', id: yt, src: `https://www.youtube-nocookie.com/embed/${yt}` };
  }
  try {
    const u = new URL(url);
    if (u.hostname !== 'open.spotify.com') return null;
    // open.spotify.com/track/<id>, also with a locale prefix (/intl-de/track/<id>) or /embed/.
    const parts = u.pathname.split('/').filter((p) => p && !p.startsWith('intl-') && p !== 'embed');
    const [type, id] = parts;
    if (!SPOTIFY_TYPES.includes(type) || !/^[A-Za-z0-9]+$/.test(id ?? '')) return null;
    const compact = type === 'track' || type === 'episode';
    return {
      provider: 'spotify',
      id,
      src: `https://open.spotify.com/embed/${type}/${id}`,
      height: compact ? 152 : 352,
    };
  } catch {
    return null;
  }
}

/** HTML for a player. Used for links pasted into Markdown. */
export function embedHtml(url, title = '') {
  const e = embedFor(url);
  if (!e) return null;
  const t = escapeAttr(title || (e.provider === 'youtube' ? 'YouTube video' : 'Spotify player'));
  if (e.provider === 'youtube') {
    return `<div class="embed embed-youtube"><iframe src="${e.src}" title="${t}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  }
  return `<div class="embed embed-spotify"><iframe src="${e.src}" title="${t}" height="${e.height}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe></div>`;
}

const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const textOf = (node) =>
  node.type === 'text' || node.type === 'inlineCode' ? node.value : (node.children ?? []).map(textOf).join('');

/**
 * Sätteri mdast plugin (Astro's Markdown processor): a paragraph that is just a YouTube or
 * Spotify link becomes a player.
 */
export const embedsPlugin = {
  name: 'noisyvolt-embeds',
  paragraph(node, ctx) {
    const kids = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
    if (kids.length !== 1 || kids[0].type !== 'link') return;
    const link = kids[0];
    // Only bare links (the text is the URL itself), so [words](url) stays a link.
    if (textOf(link).trim() !== link.url) return;
    const html = embedHtml(link.url);
    if (html) ctx.replaceNode(node, { rawHtml: html });
  },
};
