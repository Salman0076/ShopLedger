# Repository Guidelines

## Project Structure

- `server.js` starts Express, mounts the routers under `/api`, and serves printable invoices.
- `routes/` handles HTTP requests. Keep pricing, inventory, Khata balances, and reporting in `lib/`. Reuse `lib/pricing.js` for both checkout and invoices.
- `public/` contains the browser UI in `index.html`, `js/app.js`, and `css/style.css`.
- `config.js` defines shop settings, GST slabs, and coupons. `lib/store.js` reads and writes `data/db.json`.
- See `docs/architecture.svg` for the order flow.

## Local Development

Run commands from the repository root.

- `npm install` installs Express and body-parser.
- `npm start` runs the app at `http://localhost:3000` by default. Set `PORT` to override it.
- `node --check lib/orders.js` checks JavaScript syntax without starting the server.

Static assets need no build step. Restart the server after changing backend code or configuration.

## Coding Style

Follow the existing CommonJS style with `require()`, `exports`, two-space indentation, single quotes, and semicolons. Use lowercase module filenames and camelCase functions such as `getSellableStock`. No formatter or linter is configured.

## Testing Guidelines

`npm test` is a placeholder that exits with an error. There is no existing test directory, configured framework, or coverage threshold. For new tests, use Node's built-in `node:test`, name files `test/<module>.test.js`, and run `node --test`.

Use fresh in-memory fixtures for each test. Check invoice tax and totals against checkout, date ranges across years, numeric settlement balances, and stock restoration after cancellation. With the supplied sample data, GST reconciliation should match all eight orders.

## Data and Security

Manual checkout and settlement requests overwrite the JSON database. Use a disposable project copy for these checks. Keep customer records and credentials out of commits and screenshots. Run the app on a trusted network.

## Commits and Pull Requests

This checkout has no Git history to establish a convention. Prefer focused, imperative subjects such as `Restore physical stock on cancellation`.

Link the relevant ticket, explain the previous and corrected behavior, and list verification commands and results. Include screenshots for visible UI or invoice changes.
