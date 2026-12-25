# chrisprem.xyz

My portfolio. Live at **[chrisprem.xyz](https://chrisprem.xyz)**. The previous version is still up at [/v1](https://chrisprem.xyz/v1).

![The Match Day portfolio and its three career paths](docs/match-day.png)

The full resume lives at `/resume.pdf`. The three role-specific PDFs live in `public/resumes/`. The interactive example in `src/components/match/Board.tsx` uses the three saved positions from Touchline’s high press example. It runs locally and is independent of the live coaching library.

[Previous homepage screenshot](docs/screenshot.png)

## Every number on the page is real

| On the page | Where it comes from |
|---|---|
| Test board | GitHub Actions, refreshed at most every 15 minutes. Each row links to the run. |
| Contributions grid | GitHub's GraphQL API, on the same schedule |
| Speedup chart | The benchmark table in [lineup-optimizer](https://github.com/ckwame-jpg/lineup-optimizer#what-that-bought) |
| Project facts | Counted from each repo, kept in [`src/lib/os/projects.ts`](src/lib/os/projects.ts) |
| `ping` and `curl` in the terminal | Real requests from the visitor's browser |
| City times on the [latency globe](https://chrisprem.xyz/playground/latency) | **Demo data**, and labelled that way. Only "your RTT" is measured. |

If you change a project, update `projects.ts` too. The Work section, the test board and the terminal all read from it.

## Run it

Needs Node 20 or later and pnpm 10.

```bash
pnpm install
pnpm dev
```

## Settings

All optional. Put them in `.env.local`, or in the Vercel project settings.

| Variable | What it's for | Without it |
|---|---|---|
| `GITHUB_TOKEN` | Contributions grid, and higher API limits for the test board. A classic token with `read:user`. | The grid is left out. The test board uses GitHub's public API. |
| `RESEND_API_KEY` | Sending mail from the contact form | The form says it didn't send and shows my email address |
| `CONTACT_EMAIL` | Where contact messages go | The address in `src/lib/os/links.ts` |
| `NEXT_PUBLIC_SITE_URL` | Links in metadata, robots.txt and the sitemap | `https://chrisprem.xyz` |

Until a sending domain is verified, Resend only delivers to the address that owns the Resend account, so `CONTACT_EMAIL` has to be that address.

## Where things are

```
src/app/                 pages, API routes, share image, robots, sitemap
src/components/os/       the homepage, terminal and command bar
src/lib/os/projects.ts   everything the site says about each project
src/lib/os/github.ts     test results and contributions
src/lib/os/links.ts      email, profiles and resume links
src/styles/os/           design tokens and styles
src/**/v1/, cosmos/      the previous version, kept as it was
```

Built with Next.js 15, React 19 and plain CSS. three.js is only loaded on the globe page.

Pushing to `main` deploys to Vercel. The project there is called `man-city1`.
