# Cherry Design & Build website: setup notes

## Where it runs (from Dec 2026)

The site runs on **Cloudflare Workers** (free plan). The website files are served free and unlimited;
only the calculator and enquiry forms run server code (`worker/index.js`), well inside the free
100,000 requests a day.

| Piece | What it does |
|---|---|
| `worker/index.js` | `/api/estimate` (calculator price + lead), `/api/enquiry` (contact form + calculator backup), daily database keep-alive |
| `server/prices.js` | the price list (never published) |
| `server/pricing.js` | the pricing formulas (never published) |
| `wrangler.jsonc` | Cloudflare settings |
| `_headers` | caching and security headers |
| `.assetsignore` | files that must never be published |
| `supabase/schema.sql` | database tables |

Every lead is **saved to Supabase and emailed to Russ**. If one of the two fails, the other still has it.
Every morning the Worker reads the database once so the free Supabase project never pauses; if the
database doesn't answer, Russ gets a warning email.

## Lead tracker and emails

- **/owner**: your private lead tracker (password: `OWNER_PASSWORD`). Every calculator lead and contact
  enquiry, with status, notes and a next-contact date. Leads not contacted within 2 days, follow-ups past
  their date and quotes with no reply for 2 weeks are flagged red under "To chase".
- **Every lead**: emailed to you straight away.
- **Mondays 07:03 (UTC)**: an email listing everything to chase that week.
- **Customer confirmation email** (their reference, price range and a "Book a quick call" button): switch
  on once the domain is verified in Resend, by adding the secrets `CUSTOMER_EMAILS` = `on` and
  `CUSTOMER_FROM` = `Cherry Design & Build <hello@cherrydesignandbuild.co.uk>`.

## To change prices

Edit `server/prices.js` and push to GitHub. Cloudflare redeploys in about a minute.

## One-off setup

### 1. Supabase (the lead database)
1. supabase.com → your project → **SQL Editor** → paste all of `supabase/schema.sql` → **Run**.
   (Safe to run again: it only adds what's missing, including the new `enquiries` table.)
2. Project Settings → API: copy the **Project URL** and the **service_role** secret key.
   Never paste the secret key into a page, a chat or an email.

### 2. Resend (the "new lead" emails, free: 100 a day)
1. resend.com → sign up **with the email address that should receive the leads**.
2. API Keys → Create API key (sending access) → copy it.
3. Until a domain is verified, Resend can only send to the address you signed up with. That is fine
   for lead alerts. Later, verify cherrydesignandbuild.co.uk in Resend (it gives you DNS records to add)
   and set `NOTIFY_FROM` to e.g. `Cherry website <leads@cherrydesignandbuild.co.uk>`.

### 3. Cloudflare
1. dash.cloudflare.com → **Workers & Pages** → **Create** → **Import a repository** → connect GitHub →
   choose `russ-boop/cherry-design-build-site-`.
2. Build settings: Build command: *leave empty*. Deploy command: `npx wrangler deploy` (the default).
   Root directory: `/`.
3. Deploy. You get a free address like `cherry-design-build.<you>.workers.dev`. Test it there first.
4. The project → **Settings → Variables and secrets** → add each of these as type **Secret**:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_KEY`
   - `IP_SALT` (any long random text)
   - `RESEND_API_KEY`
   - `NOTIFY_TO` (the email that gets leads, same as the Resend sign-up for now)
   - `OWNER_PASSWORD` (your password for the lead tracker at `/owner`; make it long)
   - `SITE_URL` = `https://cherrydesignandbuild.co.uk`
   - `BOOKING_URL` (your Google Calendar booking page for the 15-minute call)
5. Redeploy (Deployments → … → Retry), then submit a test on the calculator and the contact page and
   check both arrive by email and in Supabase.

### 4. The domain (only after step 3 works)
The project → **Settings → Domains & Routes → Add → Custom domain** → `cherrydesignandbuild.co.uk`
(and again for `www.`). Cloudflare shows the DNS records to add at Squarespace. Do **not** change the
cherrycps.com records: Google Workspace email runs on them.

### 5. Retire Netlify
Once the domain works on Cloudflare: Netlify → the site → Site configuration → **Delete site**
(or at least unlink the GitHub repo), so it doesn't try to redeploy when its credits reset.
The `netlify/` folder and `netlify.toml` can then be deleted from the repo.

## Local testing

```
npm i -g wrangler
wrangler dev            # site + API at http://localhost:8787
```
Put test values in `.dev.vars` (never committed). `RESEND_URL` can point at a local stand-in.

## Google reviews widget (not in use)

The site shows six static Google reviews. A live widget would need a Google Places API key with
billing switched on; the old Netlify function for it is in `netlify/functions/google-reviews.js` and
would need porting to `worker/index.js` if wanted later.
