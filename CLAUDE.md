# CLAUDE.md — Cherry Design & Build website

Read this first. It is the handover for anyone (human or Claude Code) working on this repo.

## What this is
Marketing + lead-generation site for **Cherry Design & Build** (formerly Cherry CPS), a Bristol design-and-build company run by Russ (Rastin Khalaji). Extensions, loft conversions, garden rooms, refurbishments, HMOs/new builds, planning & engineering.

- Live: https://cherrydesignandbuild.co.uk (apex is canonical; `www.` 301s to apex in the Worker)
- Test URL: https://cherry-design-build.russ-e48.workers.dev (sends `X-Robots-Tag: noindex`)
- Old domain cherrycps.com forwards here (Squarespace domain forwarding). **Never touch cherrycps.com MX/TXT records — that is Russ's Google Workspace email.**
- Owner contact on the site: 07488 557750, russ@cherrycps.com, WhatsApp wa.me/447488557750

## Stack
- Plain static HTML/CSS/JS. **No build step, no framework.** Each page is `folder/index.html`.
- Hosted on **Cloudflare Workers** with static assets (`wrangler.jsonc`). Worker name `cherry-design-build`.
- `worker/index.js` — runs first on every request (`run_worker_first: true`):
  - `POST /api/estimate` — calculator lead: needs **only an email** (Russ, 29 Dec 2026; the contact forms keep their fields). Prices server-side (`server/pricing.js` + `server/prices.js`), saves to Supabase, emails Russ (Resend) and, when `CUSTOMER_EMAILS=on`, emails the estimate to the customer (max 3 a day per address, 60 a day in total). Doubtful addresses are never blocked: the lead gets "[May be fake]" in the subject and notes starting "May be fake", and is left out of the Monday chase list. `GET /api/estimate` says whether customer emails are on, so the page only promises an email that will come. Keep the wording by the price to one short line (Russ: long notes make people run off): "Guide price for the basic build. Full quote after a site survey.", "+ VAT if applicable", with what isn't included behind a small link.
  - `GET /api/drawing/plan.png|elev.png?...` — the customer's own drawings as pictures in the estimate email (`worker/drawing.js`; mail apps don't show SVG). `server/drawings.js` and `server/glyphs.js` are made from `assets/app.js` and the site fonts by `tools/build_email_drawings.py`: run it again after changing any `draw...` function in `app.js`, and raise `VERSION` in `worker/drawing.js`.
  - `POST /api/enquiry` — contact form (JSON or form-post → 303 to `/contact/?sent=1`), also the calculator backup.
  - `/api/chat` — website chat assistant (`worker/chat.js`, widget `assets/chat.js` loaded by `glow.js`). Hidden until `CHAT_API_KEY` + `CHAT_BASE_URL` are set. Any OpenAI-compatible service (Groq now, OmniRoute on the VPS later). Rules/prompt live in `worker/chat.js`; contact details are redacted before reaching the AI. Each conversation (redacted) is saved to the `chats` table and shown at `/owner/chats`.
  - `/owner` — private lead tracker (`worker/owner.js`), password login, HMAC cookie.
  - `.mp4` files: `partOf` answers Range requests with a 206. Cloudflare static assets always send the whole file, and Safari on iPhone will not play video without it. Keep it.
  - www → apex 301; noindex header on `*.workers.dev`; everything else → `env.ASSETS.fetch`.
  - Every real page view is counted in our own `visits` table (`worker/visits.js`); stats at `/owner/visitors`. Calculator use (first option changed, details sent) goes to `calc_events` through `POST /api/count`, shown there by platform. Share links with `?utm_source=instagram|facebook|youtube` before `#price` so the platform is right. No Google Analytics, no customer cookies. Bots, `/owner`, files, workers.dev and Russ's own browser (`cdb_me` cookie set at /owner login) are skipped.
  - Crons: `17 6 * * *` keeps Supabase awake; `3 7 * * MON` Monday "leads to chase" email (Cloudflare counts 1 = Sunday, so use MON). Contact-form pitches (SEO, VAs, web design...) get "[Likely spam]" in the email subject and no customer email; still saved.
- Database: **Supabase** (`supabase/schema.sql`): tables `customers`, `projects`, `enquiries`, `visits`, `calc_events`, `chats`, RLS on, accessed only with the service key from the Worker.
- Email: **Resend** (free tier). Customer emails come from `hello@cherrydesignandbuild.co.uk` (verified domain); lead alerts to Russ still come from `onboarding@resend.dev`.
- `server/prices.js` is SERVER ONLY (listed in `.assetsignore`). On 30 Dec 2026 Russ confirmed he could build the basic shell for the extension and loft prices it gives, and the garden room rate is his own. `gardenLed` is still a placeholder.
- `netlify/`, `netlify.toml` are legacy (site moved off Netlify Dec 2026). Leave them; they are not served.

## Secrets / config
Set in Cloudflare (dashboard → Worker → Settings → Variables). **Never commit secrets, never ask for them in chat.**
- Secrets: `SUPABASE_SERVICE_KEY`, `RESEND_API_KEY`, `OWNER_PASSWORD`, `IP_SALT`
- Plain vars (wrangler.jsonc): `SUPABASE_URL`, `NOTIFY_TO`, `SITE_URL`, `CUSTOMER_EMAILS`, `CUSTOMER_FROM`
- Chat (not yet set): secret `CHAT_API_KEY`, vars `CHAT_BASE_URL`, `CHAT_MODEL`
- Optional (not yet set): `BOOKING_URL` (Google Calendar 15-min call link), `NOTIFY_FROM`
- `.dev.vars` is for local only (gitignored + assetsignored).

## Deploying — IMPORTANT
- **Every push to `main` auto-deploys to the live site within ~1–2 minutes.** Test before pushing.
- Local: `npx wrangler dev` (needs a `.dev.vars`; point `SUPABASE_URL`/`RESEND_URL` at a mock if you don't want real writes/emails).
- `.assetsignore` keeps private files (server/, worker/, supabase/, *.md, wrangler config, etc.) from being served. If you add a private file, add it there. Check `/server/prices.js` returns 404 after deploys.

## Conventions
- **Cache busting:** CSS/JS are linked with `?v=<unix time>`; bump the number in every HTML file that links a file you changed (e.g. `sed -E "s/style\.css\?v=[0-9]+/style.css?v=$T/g"`). Media use `?v=YYYYMMDD`.
- `assets/style.css` is one file; newer sections are appended at the end with a comment header. Keep that pattern.
- Look and feel: dark, minimal, "glass" buttons/chips (backdrop-filter, soft top highlight). Brand colours: teal `#1a9a8e`/`#00736A`, wine `#6C0023`, cream `#EDECE7`. Font: Manrope (self-hosted in `assets/fonts`).
- Site-wide background film: `assets/video/real-wide.mp4` (laptop) and `real-phone.mp4` (phone), 41 s, no sound: five pairs that glide from a 3D render to the real finished photo and back. The still (`real-wide.jpg` / `real-phone.jpg`) shows first and is the film's first frame. Homepage: `assets/home.js`, starts after page load. Every other page: `assets/glow.js` (`.bgfix`), with a dark layer that gets darker on scroll so text stays readable. Still only with reduced motion or data saver. The 3D was drawn from the photos afterwards: never call it the original design. Old `loop`, `flick-m` and `hero-*` files are kept for rollback. Homepage glass CTAs: instant price / book a free call / WhatsApp + 5★ Google badge.
- Links that open the right tool: `/#price-ext`, `/#price-loft`, `/#price-garden`, `/#price-other` ("Something else" form). `/contact/?project=garage|garden|refurb|newbuild|repairs#cform` pre-picks the job.
- New area, service and guide pages: `tools/page_shell.py` + `build_local_pages.py` / `build_guides.py`; footer links via `tools/patch_footer.py all`.
- Loft cost guide and the Wades Road case study: `tools/build_loft_pages.py`. The guide's prices are read from `server/pricing.js`, so re-run it (then `add_media_band.py guides/loft-conversion-cost-bristol`) whenever `server/prices.js` changes.
- After adding an area or a type page, run `tools/seo_links.py` (areas index, links between type pages, breadcrumbs, sitemap dates). Old cherrycps.com pages are mapped in `_redirects`; they only work while its Squarespace forwarding keeps the page address.
- WhatsApp floating button is injected on every page by `assets/glow.js`.
- Garden room calculator (`/#price-garden`, project `garden`): Russ gave £790 to £950 per m² (29 Dec 2026), which sets the range on the build; `gardenLed` is a placeholder. The planning check (height, boundary, roof, sleeping) lives in both `assets/app.js` and `server/pricing.js`: change both. Drawings, engineer and building control are only added when that job needs them.
- 3D render behind the homepage calculator: picking extension, loft or garden room fades in `assets/video/calc-<rear|loft|garden>-<wide|phone>.mp4` (still `.jpg` first, fetched only after the pick, stills only with reduced motion or data saver). Code in `assets/home.js` (`pickRender`), gap above the panels is `.home .calcwrap` padding in `style.css`.
- 3D render view in the calculator (live 1 Jan 2027): finished pictures in `assets/scenes`, one semi-detached house, nearest size shown, always labelled "3D example only". `sceneNow()` in `assets/app.js` picks them; `server/scene.js` holds the same rules for the estimate email: change both. The email's JPGs (`assets/scenes/mail`) are made by `tools/build_mail_scenes.py`: run it again after changing any scene or `JOIN`, and raise the `?v=` in `renderHtml` (`worker/index.js`) and `SC_V` (`app.js`).
- Job checks (party wall, drainage survey, structural engineer...): `assets/checks.js` is the only copy of the rules, used by the calculator page, the customer email, the lead email and `/owner`. Customers see them too (Russ, 2 Jan 2027). Keep the wording "may need"; the official rules are noted at the top of the file.
- Calculator logic: `assets/app.js` (client) — prices are always confirmed server-side.
- Mobile: calculator drawing stays pinned while scrolling options (`@media (max-width:980px)` block).

## Content rules (from Russ)
- **No house numbers** visible in any photo/video. Blur/crop before adding media.
- Don't call the company or team "architects" (protected title).
- Jon Cherry is no longer in the business — don't add him to new copy (existing client reviews mentioning him are genuine and stay).
- Use "formerly Cherry CPS" where continuity helps (about, schema, Google).
- CTA wording is **"Book a free call"** (a 15-min phone call first, not a site visit).
- Case studies: one page each at `/projects/<id>/` (falcondale-road, brislington, beverley-gardens, metford-place, wades-road); `/projects/` is the card index. Metford Place shows "Final stages" until finished photos arrive. Project cards everywhere come from `PROJECTS` in `tools/lib.py`.
- Don't publish fake reviews/stats; only real Google reviews (23, 5.0 as of 9 Dec 2026 — includes Maric 8 Dec and Sun 9 Dec).
- Review count appears in several HTML pages AND in `assets/style.css` (`.hrate::after` content, phone hero badge). Update all when it changes.

## SEO state (Dec 2026)
- Lighthouse SEO 100; performance ~80 mobile / ~100 desktop.
- Business schema (`HomeAndConstructionBusiness`) is in `index.html` (sameAs: Facebook, Instagram, Google, Bark). Service pages have FAQ schema.
- `sitemap.xml` + `robots.txt` (Disallow `/owner`). Search Console verified for the domain; sitemap submitted 7 Dec 2026.

## Generated pages (Dec 2026)
- `tools/` (not served) holds one-off Python generators: `build_projects.py`, `build_services.py` (9 service pages: /extensions/rear|side-return|wraparound|double-storey/, /loft-conversions/dormer|hip-to-gable|mansard|rooflight/, /garage-conversions/), `patch_existing.py` (homepage cards, recent-work strips, footer link, sitemap). Pages are committed as plain HTML; edit the HTML directly or re-run the script then `patch_existing.py`.
- `assets/reviews.js` and `netlify/functions/google-reviews.js` are unused; reviews on pages are static cards.

## Open to-dos
- The calculator no longer promises to email a concept drawing (nothing sends one). Add the promise back only if a drawing email is built.
- Set `BOOKING_URL` when Russ has a booking link.
- Google Workspace alias for info@/leads@ the new domain → update `NOTIFY_TO` and site email addresses.
- Search Console "Change of address" from cherrycps.com once its forwarding is live.
- Wades Road loft photos (slots are described in a comment in `projects/wades-road/index.html`); Metford Place finished photos; 3D logo video for the hero (optional).
- Remove legacy Netlify files once nothing depends on them.

## Before you finish any change
1. Run it locally (`npx wrangler dev`) and check desktop + phone widths, no console errors, no horizontal scroll on phone.
2. Bump `?v=` on changed CSS/JS.
3. Confirm forms still post (`/api/estimate`, `/api/enquiry`) and `/owner` loads.
4. Push to `main`, wait ~2 min, check the live page.
