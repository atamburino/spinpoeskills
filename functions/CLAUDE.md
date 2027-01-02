# functions/

Cloudflare Pages runs these on its servers. `api/event.js` answers `POST /api/event`.

- Privacy is the point: never store an IP address, location, browser details, cookie or visitor ID, and don't log requests.
- Accept only known events and known values. `EVENTS` in `event.js` lists them, and `track()` in `public/app.js` sends them. Change both together.
- Keep the blob order. Saved data and the queries in `README.md` depend on it.
- It must do nothing harmful when the `EVENTS` binding is missing, and the page must work if it fails.
- Each request here counts toward the free daily limit, so don't add routes that run on every page load.

Run it locally with `npx wrangler pages dev public`. Analytics Engine doesn't store anything locally.
