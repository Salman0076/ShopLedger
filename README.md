# ShopLedger

ShopLedger is a small Node.js and Express point-of-sale app for a retail and wholesale shop. It supports order entry, inventory, customer Khata credit and settlements, coupon discounts, GST calculations, printable invoices, and sales reports.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). Set the `PORT` environment variable to use a different port.

## Run tests

```sh
npm test
```

Tests use Node's built-in test runner and in-memory fixtures. They cover invoice and checkout totals, GST and coupons, order date sorting and filtering, Khata settlements, inventory limits, and cancellation stock restoration.

## Project layout

```text
server.js       Express application and invoice endpoint
config.js       Shop details, GST slabs, coupons, and settings
routes/         Product, order, customer, and report API routes
lib/            Pricing, tax, inventory, ledger, order, invoice, and storage logic
public/         Browser UI (HTML, CSS, and JavaScript)
data/db.json    Local JSON data store
test/           Node test-runner regression tests
docs/           Architecture diagram
```

## Data and configuration

The app reads and writes `data/db.json` directly. Back up this file before running the app with business data. Shop details, GST slab mappings, coupon rules, and the default port are in `config.js`; the port can be overridden with `PORT`.

This is a lightweight internal app. Its API does not currently provide user authentication, so run it only in a trusted environment.

## License

ISC. See `package.json`.
