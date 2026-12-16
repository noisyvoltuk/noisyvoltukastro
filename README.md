# noisyvoltuk.github.io

Andy's site about **Pisces**, an open source synth built on a Raspberry Pi 4 and CSound: build posts,
notes, sounds and links. Everything on it should be about Pisces; how-tos and build instructions
that Pisces uses belong here too. Pisces is the way in to learning synthesis, CSound and some
electronics, so posts and notes that explain those are welcome. Built with [Astro](https://astro.build),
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

Project images go in `src/assets/projects/` (Astro resizes them). Audio files go in `public/audio/`
and are referenced as `/audio/<file>`.

The home page is built from `src/content/projects/pisces.md` (summary, hero, demo audio) and lists the
Pisces build posts in reading order, then the latest notes, sounds and links. `/projects/` redirects to
`/projects/pisces/`. Tag new notes, sounds and links `pisces` so they also show on the Pisces page. The home page's
**Learn by topic** cards come from `TOPICS` in `src/lib/site.ts`: tag `synth` for synthesis, `csound`
for CSound and `hardware` for electronics.

/music/ (labelled **Sounds**) lists sounds made with Pisces under **Made** (`original`) and
**In progress** (`wip`).

The /now page is `src/pages/now.md`.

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
