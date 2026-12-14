# Island Reset VI

A static English and Spanish website for villa care and vacation rental cleaning on St. Thomas. Visitors can calculate a provisional price, request a tailored quote, and open a draft with the business in WhatsApp, SMS or email.

## Run locally

Use Node.js 20 or newer with npm, and Python 3 for the local preview. No npm packages or API keys are required for the site.

```sh
npm run build
npm test
npm run preview
```

Open `http://127.0.0.1:4173/` or `http://127.0.0.1:4173/es.html`. Stop the server with Ctrl+C. Use HTTP because browsers restrict JavaScript modules opened via `file://`.

`node build.js` renders both languages and regenerates `index.html`, `es.html`, `robots.txt` and `sitemap.xml`. It also copies publishable assets into `dist/`. Edit the source files, run the build after changes and commit the updated generated pages with the source. Use a fresh build directory for each production deployment so retired images are excluded. Git ignores `dist/`.

## Launch checklist

- Confirm the provisional USD rates, service descriptions, availability and FAQ wording with the owner.
- Test the email, phone, SMS and WhatsApp destinations on real iOS and Android phones. Check long messages and Spanish accents. Review a draft without sending it. Messaging apps, device settings and carriers determine draft length, URI support and any SMS charges.
- Keep the gallery disclosure while using illustrative images. The included villa and room images are AI-generated placeholders. No portfolio or customer endorsement is implied.
- Choose the production URL. Configure it below before submitting a sitemap or sharing links on social platforms. The URL can be the provider-issued HTTPS address until a custom domain is confirmed.
- Check the published site on mobile, verify HTTPS and the social preview, then submit `sitemap.xml` in Google Search Console. Review any applicable privacy and payment disclosures before adding more integrations.

## GitHub and hosting

For a local checkout with no remote, create an empty GitHub repository under the desired account. Use its actual URL in place of `REPOSITORY_URL` below. If a remote already exists, verify it with `git remote -v` and use the existing remote.

```sh
git remote add origin REPOSITORY_URL
git push -u origin main
```

If starting from a source ZIP, extract it first and run `git init -b main`, `git add .` and `git commit -m "Add Island Reset VI"` before connecting the remote. A ZIP does not include Git history.

| Setting | Cloudflare Pages | Netlify |
| --- | --- | --- |
| Create | Workers & Pages → Pages → Connect to Git | Add new project → Import from Git |
| Source | Select GitHub and this repository | Select GitHub and this repository |
| Branch | `main` | `main` |
| Framework | None | Static site |
| Build command | `npm run build && npm test` | `npm run build && npm test` |
| Output / publish directory | `dist` | `dist` |

Use the repository root as the base directory. Leave server functions, form detection and analytics disabled. Inspect the first deploy log and provider URL. Future pushes to `main` rebuild the site. For a manual deployment, upload only the contents of `dist/` with `index.html` at the root. Keep the `assets`, `js` and `css` directories intact. The runtime uses relative asset paths, including for repository subdirectories.

### Domain, indexing and sharing

1. In the hosting project, add the confirmed hostname under Custom Domains or Domain Management. Use the exact DNS records displayed by the provider at the DNS host. Preserve unrelated DNS entries such as email records.
2. Wait for DNS verification and the TLS certificate. Select the primary hostname and redirect any alternate hostname to it.
3. Set `business.domain` in `js/config.js` to the full public HTTPS base URL including any site subdirectory, without a query or fragment. Rebuild, test, commit and deploy.
4. Check the canonical and alternate-language URLs in both HTML pages, absolute Open Graph preview URL, JSON-LD, `robots.txt` and sitemap. The included social image is `assets/images/preview.jpg` at 1200 × 630. If your host rewrites `.html` URLs, verify the Spanish page resolves under its published URL.

With the domain blank, the build intentionally omits canonical links, uses a relative sharing image and leaves the sitemap empty to avoid listing an unconfirmed host. No CNAME file is included. The LocalBusiness schema describes the service area without a street address, ratings or opening hours. Eligibility for enhanced search results depends on the search engine.

## Maintenance

- **Contact information** — Edit `business` in `js/config.js`. Include the country code in `phone`. Links for calls, SMS and WhatsApp derive from that number. The contact and footer links, email draft destination and business metadata use `email`, currently `islandresetvi@gmail.com`. Update that field and the expected email in `tests/browser.py` to change it. Set `facebook` and `instagram` to full HTTPS profile URLs. Blank values hide these links. Check the expected contact links in `tests/site.test.js` when changing numbers. Email uses a local mail app through `mailto:`. There is no automatic email delivery.
- **Service area** — Edit `business.areas` and the localized `location` text. The current coverage is limited to St. Thomas. If coverage changes, review the service text, page titles, FAQs and structured service area.
- **Prices** — Edit `prices` in `js/config.js`. `base` starts at studio index 0, covers one to five bedrooms, then uses `null` for custom estimates. Enter dollar amounts for fixed fees and whole percentage points for `deep` and `emergency`. Update the independent price fixtures in `tests/site.test.js` after an approved change. Confirm the rate list, FAQ and draft totals in both languages.
- **Translations** — Edit the matching keys in `en` and `es` in `js/translations.js`. Keep the same field keys, service IDs, order and array lengths. The localized location and taglines live in the business configuration. `js/render.js` builds headings, service cards, calculator, gallery and form. Configuration and translation values are trusted site content, so review markup and escape HTML special characters where needed. Customer input is never inserted as HTML.
- **Language behavior** — English is the default. The toggle updates the current document and metadata and preserves form entries. Only the language preference is stored in localStorage under `island-language`. A direct visit to `es.html` opens in Spanish.
- **Visual identity** — `css/styles.css` contains the mobile-first layout and palette. The roofline logo, favicon and palm decoration are original SVGs. Cormorant Garamond and DM Sans are self-hosted Latin variable fonts from Fontsource with their SIL Open Font Licenses in `assets/fonts/`.

### Photographs and before/after pairs

Use authorized images only. Obtain permission, remove metadata and omit identifiable guests, private documents, keys and access details. Replace the WebP files in `assets/images/` using the same names or update the paths in `js/render.js`, `css/styles.css` and `build.js`. Update `alt` in both translations and the gallery disclosure to match the actual image sources.

- `villa.webp` and `villa-md.webp` are wide hero images, about 1900 and 1200 pixels across. Keep the visual focus on the right and space for text on the left.
- `villa-sm.webp` is a separate mobile crop. Test with a tall viewport.
- `suite`, `living`, `kitchen`, `bath`, `towels` and `amenities` use WebP, approximately 6:5, with additional crops for cards. Larger originals improve the enlarged view.
- Replace `preview.jpg` separately when changing the hero.

`business.beforeAfter` is empty by default. Add a pair only after placing two genuine photographs from the same job in the image directory and writing specific alt text. Each list entry has this shape, with paths and descriptions replaced by your own.

```js
{
  before: {src: "./assets/images/before.webp", en: "Describe the space before cleaning", es: "Describe el espacio antes de la limpieza"},
  after: {src: "./assets/images/after.webp", en: "Describe the same space after cleaning", es: "Describe el mismo espacio después de la limpieza"}
}
```

## Estimates, messaging and privacy

`js/calculator.js` calculates `base + deep fee on base + laundry + extra bathrooms + selected flat fees`. Emergency turnover adds 25% of that subtotal, rounded to cents. For example, two bedrooms with deep cleaning, one additional bathroom, two laundry loads, a patio and a grill cost $422.50 before emergency service and $528.13 with it. Purchases are extra. Six or more bedrooms always require a custom quote.

The calculator transfers selections into the form. Total bathrooms are entered separately because the number of bathrooms included in the base price has not been confirmed. The site requests a contact name, phone, property location and type, room counts, date, services, frequency and contact preferences. Times are local to St. Thomas.

`js/booking.js` formats messages and percent-encodes the text. `js/app.js` validates the form and opens a WhatsApp, SMS or email draft. The visitor must press Send. These actions neither confirm a booking nor charge a customer. The site has no customer database, trackers, payment collection or background submissions. The selected messaging service receives the draft when opened. Customer data may appear in device or messaging history. Never request door codes or card details through this form.

### Adding secure payments later

Use a provider that supports the business’s jurisdiction and USD payouts. Start with provider-hosted invoice or checkout links issued after approval of the final quote. For automated checkout, create a server-side endpoint or serverless function that verifies the approved amount against a trusted record and creates a short-lived checkout session. Store secrets only in the hosting provider’s protected environment. Verify signed webhooks and handle duplicate events before recording payment. Test failures, refunds and cancellations in sandbox mode. Keep card data out of static JS, forms and messages.

## Verification

`npm test` runs dependency-free Node tests, including 13,824 combinations of base prices, quantities, fees and surcharges, custom quotes, encoded message links, bilingual content, navigation targets and generated metadata.

For optional browser tests, install Python Playwright and its browser binaries in a development environment. In a second terminal with the preview running, run the following commands.

```sh
python3 -m pip install playwright
python3 -m playwright install --with-deps chromium firefox webkit
python3 tests/browser.py chromium firefox webkit
```

Optionally install `axe-core` in a temporary directory and set `AXE_JS` to its absolute `axe.min.js` path to include WCAG 2.0 A/AA and 2.1 AA scans. `CHROMIUM` can point to a system Chromium executable. `SITE_URL` overrides the preview base URL and should include the trailing slash. Browser tests intercept `window.open` to inspect WhatsApp drafts. SMS and mailto formats are tested as strings. Automated checks complement manual keyboard, screen reader and physical phone testing.
