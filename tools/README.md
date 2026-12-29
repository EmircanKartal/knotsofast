# For developers

`site/` is the whole website, with no build step:

- `lessons.js`: the English lessons, levels and strength numbers
- `words.js`: the interface in both languages, the Turkish lessons, and where each strength number comes from
- `scene.js`: the 3D rope, hook and camera
- `app.js`: steps, controls, language and popup
- `knots/`: prepared rope shapes, made by `tools/build.mjs`

Run it with `cd site && python3 -m http.server 4700`, then open http://localhost:4700.

- `node tools/build.mjs <knot>` makes a knot's shape again after a change.
- `node tools/check.mjs` uses the page like a person would. It needs Playwright and the page running on port 4700.

`wrangler.jsonc` publishes `site/` on Cloudflare. three.js is MIT and the Geist font is OFL; both licenses are next to the files.
