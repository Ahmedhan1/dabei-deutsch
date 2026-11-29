# dabei Deutsch – deploy

Two buttons in **Actions**. Both need the repo secret `CLOUDFLARE_API_TOKEN` (Workers Scripts Edit, Workers KV Storage Read, Cloudflare Pages Edit, D1 Edit).

| Workflow | What it deploys |
|---|---|
| Deploy dabei Deutsch website | `site/` → https://dabeideutsch.pages.dev (website, placement test, free trial chapter, admin) |
| Deploy books (Worker + easydeutsch.pages.dev) | `books/` → the licensed book reader (images from KV, book text stays behind the licence) |

No secrets and no paid book content live here. Admin password, signing key and Turnstile secret are stored in Cloudflare only.
