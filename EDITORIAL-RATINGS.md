# Optional local editorial ratings (master platform)

## Behavior

Every restaurant continues to have a free, functional listing without stars. Only an explicitly activated 1–5 star editorial rating is returned by the public API and displayed as **Local Editor Rating**, directly below the restaurant name. Inactive, invalid, ambiguous or missing restaurant IDs show nothing. No consumer rating controls, auto-rating, aggregate ranking, paid placement or rating-by-advertising. Existing listings, search, filters, maps and ad inventory are unchanged.

The shared asset hooks into existing market pages that use market-navigation.js, DATA, listingGrid and card-map-link. It matches stable unique IDs from the full Google Maps query (both current query formats, with or without ZIP); ambiguous matches are suppressed. It observes new cards after filtering, sorting, or load more. Market pages lacking a stable unique ID are not eligible until audited. There is no fallback to name-only guesses. No ratings are activated by this PR.

## Editor access and data

- /editorial-admin/ is the private editing interface: select a permitted market, find a restaurant, activate or deactivate, choose 1–5 stars and save.
- Master administrators have a '*' admin membership. Territory administrators and agents have exact market-slug memberships. A role never trusts the browser. Separate territory deployment can have its own D1 database and memberships; if a shared database is desired later, add a tenant boundary before enabling.
- The existing master markets are directory slugs, not necessarily city boundaries. Audit/partition the listings into exact licensed territory boundaries before granting access to an operator.
- Protected API verifies signed Cloudflare Access assertions, expected issuer and audience, expiry, and D1 membership. Same-origin JSON POSTs only; checks restaurant ID against the actual market catalog, persists changes and audit entries atomically. Public API returns only active stars, no actor emails.
- Do not grant ordinary consumers editing access. Do not tie ratings or activation to advertising sales.
- Deactivation takes effect on the next page load. Ratings are never collected from ordinary visitors.

## Deployment (administrator/Claude with existing Cloudflare access)

1. Run `node --test tests/editorial-ratings.test.mjs` (Node 22+).
2. Create or identify a private Cloudflare D1 database for this site and apply editorial-ratings-schema.sql. Bind it to the production and preview Pages project as EDITORIAL_RATINGS_DB (use different preview data). Do not seed any ratings.
3. Configure Cloudflare Zero Trust Access to protect /editorial-admin, /editorial-admin/*, /api/editorial-ratings/admin, and all URL aliases (including pages.dev and preview where applicable). Keep /api/editorial-ratings public. Use an identity policy limited to approved administrators and agents. Set exact team issuer (https://TEAM.cloudflareaccess.com without trailing slash) as EDITORIAL_ACCESS_ISSUER and application AUD as EDITORIAL_ACCESS_AUD. If separate applications produce different audience tags, use the API application's AUD; ensure the editor's API calls authenticate against that application. No secrets in client files.
4. Insert specific lowercase authorized emails with exact market slugs and roles in editorial_members using a protected database administration channel. Only the owner-approved master admin can get '*'. No membership is created by the code.
5. Deploy a Preview first; verify Pages Functions are compiled, _routes.json includes only rating APIs, and other existing routing remains intact. Verify normal visitors see no stars or editor access; authenticated allowed agent can toggle a sandbox rating; wrong-market and anonymous POSTs rejected; deactivate then verify it disappears. Review live card rendering on phone and desktop, filters and pagination, and all market variants. If the existing Pages project uses custom build/output directories, ensure assets, functions and _routes.json are included appropriately.
6. After owner review, merge and deploy. No new operator access, database binding, Cloudflare policy, or live deployment has been performed here. Without the D1 and Access configuration the public site continues to render ordinary listings and editor writes fail closed. Do not use localStorage or client passwords as an alternative.

Official references:
- https://developers.cloudflare.com/pages/functions/api-reference/
- https://developers.cloudflare.com/pages/functions/routing/
- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/

Local validation: seven automated tests and in-memory SQLite schema/activation checks passed. Actual Sedona, Verde Valley, Tijuana and Wickenburg catalogs parsed 94, 74, 100 and 36 eligible restaurant IDs respectively (including older trailing-comma data). Browser-level verification remains required; the local Chromium executable was unavailable.
