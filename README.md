# Nordic Night for FINN.no

Unofficial dark theme extension for `finn.no`.

## Development

- Run tests: `npm test`
- Run checks: `npm run check`
- Build public Pages site: `npm run build:pages`
- Generate extension locales: `npm run generate:locales`
- Generate store locale payloads: `npm run generate:store`
- Prepare all publish assets: `npm run prepare:publish`
- Build release folder: `npm run package`
- Build release ZIP: `npm run release`

## Load unpacked extension

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this project folder

## Localization

- Runtime Chrome locale files are generated into `_locales/<locale>/messages.json`
- Chrome Web Store locale payloads are generated into `docs/store-locales/<locale>/listing.json`
- Public support and privacy pages are generated into `docs/site/<section>/<locale>/index.html`
