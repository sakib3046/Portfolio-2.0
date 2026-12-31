# Portfolio-2.0

Portfolio and blog. Content is edited in Sanity; the site is hosted on Cloudflare.

| Folder | What it is | Run it |
|---|---|---|
| `studio` | Admin panel (Sanity Studio) | https://sakib-portfolio.sanity.studio, or `npm run dev` and http://localhost:3333 |
| `web` | Website (Next.js) | `npm run dev`, then http://localhost:3000 |

## How content goes live

The site is built to static HTML. `npm run dev` shows published content straight away.
The live site updates when Cloudflare rebuilds it: on every push to `main`, and on
every publish in Sanity once the deploy hook is connected.

Sections with no content are hidden on the live site. While running `npm run dev`, the homepage
shows sample testimonials until the first real one is added (`web/src/lib/samples.ts`).

## Where things are edited

| On the site | In Sanity |
|---|---|
| Projects (`/work`) | Projects. "Show on the homepage" picks the five for Selected work |
| Certificates (`/certificates`) | Site settings, Certificates tab |
| Blog (`/blog`) | Blog posts. A post without a cover gets a bottle drawing chosen by its topic |
| Company logos | Experience, Company logo (PNG or JPG) |

Run `npm test` in `web` after changing the experience timeline (`web/src/lib/timeline.ts`).

After changing the content model or a query, run `npm run typegen` in `studio`. After changing the
content model, also run `npm run deploy` there: Cloudflare only publishes the website.

## Cloudflare build settings

Root directory `web`, build command `npm run build`, deploy command `npx wrangler deploy`.
