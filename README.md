# MachinOps landing page

A standalone, responsive marketing site for DocuShop and Nexus. Product content is based on the existing application at `/Users/milo/Documents/nuxt-app`. The source application was not modified.

## Run locally

Requires Node.js 22 or later. No packages to install.

```sh
npm run dev
```

Open http://127.0.0.1:3100 (English) or http://127.0.0.1:3100/fr (French). The header language switch preserves campaign parameters and the current section. Both pages share the same app branding and styles. Run `npm run check` for JavaScript syntax checks.

## Deploy to Netlify

Import this repository in Netlify. The committed `netlify.toml` sets the build command to `npm run check`, publishes `public`, and selects Node.js 22. No dependencies, functions, or production environment variables are required. Deploy the repository root, not the Node server.

Before accepting leads, open **Forms** in the Netlify project dashboard and enable **form detection**, then deploy (or redeploy). Confirm the `walkthrough` form appears after deployment. Submit a test from both `/` and `/fr` and confirm the entries arrive in Forms, including locale, consent, source, and campaign. JavaScript submissions use Netlify's URL-encoded form handling; the hidden `website` field is the spam honeypot.

Configure submission notifications or integrations in Netlify if you want email or CRM delivery. The local server's `LEAD_WEBHOOK_URL` and `LEAD_WEBHOOK_TOKEN` settings do not apply to Netlify Forms. Existing `data/leads.jsonl` records are not uploaded or migrated. Only `public` is published.

English is served at `/`; French is served at `/fr` and `/fr/`. Netlify configuration also supplies the local server's security headers. For manual drag-and-drop deployment, upload `public` and configure the routes/headers separately; repository deployment is recommended so `netlify.toml` is applied.

See [Netlify Forms setup](https://docs.netlify.com/manage/forms/setup/) for form detection and submission handling.

## Lead collection in local development

The form POSTs URL-encoded data to `/`. The local server also accepts JSON at `/api/leads`. Valid submissions are saved to `data/leads.jsonl` on the server. This directory is never served over HTTP and is excluded from version control. Each line contains a JSON lead with consent, timestamp, interest, preferred language (`locale`), and campaign attribution (`utm_source` and `utm_campaign`). Treat this file as private customer information.

Optional environment variables:

- `PORT`: default 3100.
- `HOST`: default 127.0.0.1; set to 0.0.0.0 behind a production reverse proxy.
- `LEAD_WEBHOOK_URL`: HTTPS CRM/automation endpoint to receive each saved lead.
- `LEAD_WEBHOOK_TOKEN`: optional bearer token for the webhook.

The form saves requests locally without a webhook; it does not send email or calendar invitations. Webhook delivery failures are logged, with the saved lead retained for manual recovery. Automatic retries are not implemented. Connect and test your CRM or email automation before directing paid traffic here. The webhook receives personal information, so use an endpoint you control.

If hosting the Node server instead of Netlify, run it with persistent storage, HTTPS, process supervision, backups and an appropriate retention policy. Static-only hosting will not run the form endpoint. In-memory rate limiting is basic and per process; use edge rate limits for a public deployment.

## Design and content

- Responsive visual theme using the MachinOps app’s blue/slate brand tokens, Roboto, existing logo, and locally served PrimeIcons. Original SVG/CSS ecosystem illustration.
- Product details, interconnection workflow, integrations, FAQs and lead form.
- Mobile menu, product-interest selection, accessible form status and reduced-motion support.
- Product previews are illustrative, not screenshots.
- MCP agent connectivity has a dedicated section describing tools across DocuShop and Nexus.
- No invented prices, customer logos, testimonials, or performance claims.
- Google Fonts are optional; system font fallbacks apply when offline.

## Verification

JavaScript syntax checks passed. HTTP checks verified static assets, validation, honeypot behavior, persisted lead creation and blocked public access to lead storage. The test lead was removed. The computer-use browser runtime was unavailable, so desktop and mobile visual QA remains to be done.
