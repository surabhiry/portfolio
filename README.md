# Photography portfolio

Static site. No frameworks, no dependencies — just Node 18+ for the helper scripts.

## Run it locally (live preview)
```
npm run dev
```
Open http://localhost:3000. Edit any file or drop a photo into /photos and the page refreshes by itself.

## Add photos
| Folder | What it does |
|---|---|
| `photos/hero/` | The two big blocks at the top. They rotate through every image in this folder. |
| `photos/gallery/` | Everything below. Grouped by year, newest first, laid out automatically. |

**Name gallery files like this:** `YYYY-MM-DD-title-of-photo.jpg` (month and day are optional).
`2024-06-12-where-the-road-ends.jpg` → year 2024, "Jun 2024", title "where the road ends".
Add `-wide` to the name (`…-road-ends-wide.jpg`) to make it span the full width. A photo left alone in a row goes full width on its own.

**Add the story** (place, note, camera settings, title override) in `photos/stories.json`, keyed by file name:
```json
{ "2024-06-12-where-the-road-ends.jpg": { "place": "Spiti", "note": "The memory behind it.", "set": "24mm · f/8" } }
```
Photos without an entry still show up, just without a note.

Tip: resize photos to about 2000px on the long edge (JPG, ~300–600 KB each) so the site stays fast.
The sample SVG images are placeholders. Delete them when you add yours.

## Change text, email, colour
Edit `site.config.json` (intro, contact, accent colour, hero rotation speed in seconds).
Layout and style live in `src/style.css`.

## Publish on Cloudflare Pages
1. Push this folder to a GitHub repo.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
3. Build command: `npm run build` · Build output directory: `dist` · Save and deploy.

After that, publishing = `git push`. Cloudflare rebuilds and the site updates in about a minute.

Without Git: run `npm run build`, then upload the `dist` folder in Pages → "Direct Upload" (or `npx wrangler pages deploy dist`).
