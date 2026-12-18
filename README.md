# noisyvoltuk.github.io

Andy's site about **Pisces**, an open source synth built on a Raspberry Pi 4 and CSound: build posts,
notes, sounds and links. Everything on it should be about Pisces; how-tos and build instructions
that Pisces uses belong here too. Built with [Astro](https://astro.build),
deployed to GitHub Pages by GitHub Actions. No server.

## First-time setup

With [Git](https://git-scm.com/download/win) and [GitHub CLI](https://cli.github.com/) installed and `gh auth login` done:

- Windows: `powershell -ExecutionPolicy Bypass -File scripts\setup-repo.ps1`
- macOS/Linux: `./scripts/setup-repo.sh`

## Run locally

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
```

Needs Node 22.22 or newer.

## Adding content

Everything is Markdown in `src/content/`. Tags are shared across all four collections; every tag
gets a page at `/tags/<tag>/`, and project pages list notes and links that share their tags.

| Collection | Folder | Frontmatter |
|---|---|---|
| projects | `src/content/projects/<slug>.md` | `title`, `summary`, `date`, `hero` (image path), `heroAlt`, `gallery` (list of `src`/`alt`), `audio` (`src`, `title`), `repo`, `tags`, `status` (idea, active, paused, done, archived), `featured` |
| project posts | `src/content/projects/<project>/<post>.md` | `title`, `description`, `date`, `tags`. Served at `/projects/<project>/<post>/`, listed in date order on the project's page with previous/next links |
| notes | `src/content/notes/<date>-<slug>.md` | `title`, `date`, `tags`, then the Markdown body |
| links | `src/content/links/<date>-<slug>.md` | `url`, `title`, `comment`, `date`, `tags`. YouTube URLs embed automatically |
| music (shown as Sounds) | `src/content/music/<date>-<slug>.md` | `title`, `date`, `kind` (`original` or `wip`), `audio`, `source` (.csd URL), `url`, `tags` |
| listening | `src/content/listening/<date>-<slug>.md` | `title`, `artist`, `url` (Spotify or YouTube link, shown as a player), `date`, `tags`, then a few lines on why. Listed at /listening/ (linked from Sounds) and in the home page stream |

Project images go in `src/assets/projects/` (Astro resizes them). Audio files go in `public/audio/`
and are referenced as `/audio/<file>`.

The home page is built from `src/content/projects/pisces.md` (summary, hero, demo audio) and lists the
Pisces build posts in reading order, then the latest notes, sounds and links. `/projects/` redirects to
`/projects/pisces/`. Tag new notes, sounds and links `pisces` so they also show on the Pisces page.

/music/ (labelled **Sounds**) lists sounds made with Pisces under **Made** (`original`) and
**In progress** (`wip`).

The /now page is `src/pages/now.md`.

## Players from pasted links

A YouTube or Spotify link (track, album, playlist, episode) on a line of its own in any post becomes a
player. A link inside a sentence, or with its own text like `[this track](https://open.spotify.com/...)`,
stays an ordinary link. The code is `src/lib/embeds.mjs`, wired into Astro's Markdown processor in
`astro.config.mjs`.

## Browser editor

Open `/admin/` on the live site to write and edit posts in a browser
([Sveltia CMS](https://sveltiacms.app/)). It covers Pisces posts, notes, listening, sounds, links and
the Now page; the settings are in `public/admin/config.yml`, which mirrors `src/content.config.ts`.

To sign in, choose **Sign In Using Access Token** and paste a GitHub
[fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) limited
to this repository, with **Contents: Read and write**. The browser remembers it. Saving commits to
`main`, and Cloudflare rebuilds the site in a minute or two. Images you upload go to
`public/images/uploads/`.

## Quick capture

Open an issue with the **Save a link** template (or any issue labelled `link`):

- **Title:** the URL
- **Body:** a one-line comment
- **Other labels:** tags

The *Capture link from issue* workflow fetches the page title (YouTube titles come from oEmbed),
writes `src/content/links/<date>-<slug>.md`, commits it, closes the issue, and starts a deploy.
Only issues opened by the repo owner are captured.

This works from the GitHub mobile app too.

## Feeds

`/rss.xml` (everything), plus `/projects/rss.xml`, `/notes/rss.xml`, `/links/rss.xml` and `/music/rss.xml`.

## Custom domain

To serve from noisyvolt.com: set `site` in `astro.config.mjs`, add `public/CNAME` containing the
domain, and set the domain under Settings → Pages.
