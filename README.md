# easydeutsch deploy

Deploys the Worker `easygerman-a1` and the Pages site `easydeutsch.pages.dev`.

- Book content is **not** in this repo. `stage_from_kv.py` reads the public files (images, fonts, app.js, app.css) from Cloudflare KV at deploy time.
- `index.html` and `book-data.js` are never copied. They stay behind the licence check in the Worker.
- Secrets (SECRET, ADMIN_PASSWORD, the API token) are never stored here.

Run: Actions → "Deploy Worker with static assets" → Run workflow. It needs the repo secret `CLOUDFLARE_API_TOKEN`.
