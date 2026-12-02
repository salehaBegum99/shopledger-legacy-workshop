# ShopLedger

## Stack
- Node.js CommonJS application using Express 4 and body-parser 1.
- `server.js` serves `public/`, mounts API routers at `/api`, and renders printable invoices.
- Persistent application data is stored in `data/db.json`.

## Module map
- `routes/customers.js` — lists Khata customers and records settlements.
- `routes/orders.js` — lists, retrieves, places, and cancels orders.
- `routes/products.js` — lists products and active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export.
- `lib/coupons.js` — normalizes, validates, calculates, and lists coupons.
- `lib/dates.js` — provides today, date-key normalization, and fiscal-year helpers.
- `lib/inventory.js` — product lookup, sellable stock checks, stock updates, and summaries.
- `lib/invoice.js` — computes invoice figures and renders printable invoice HTML.
- `lib/ledger.js` — customer balances, Khata charges/reversals, and settlements.
- `lib/orders.js` — adds, retrieves, cancels, and filters orders.
- `lib/pricing.js` — computes checkout subtotal, discount, line tax, and totals.
- `lib/reports.js` — dashboard summaries and invoice-versus-ledger GST reconciliation.
- `lib/store.js` — reads/writes JSON data and appends audit entries.
- `lib/tax.js` — resolves item GST rates and splits tax into CGST/SGST.

## Commands
- Start the app: `node server.js` (also available as `npm start`).
- Run tests: `node --test`.

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
