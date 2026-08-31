# Store Listing

Generated localized listing payloads live at `docs/store-locales/<locale>/listing.json`.
Use those JSON files as the source of truth for the Chrome Web Store locale fields.
The `keywords` array in each JSON file is internal guidance for writing strong search-facing copy. It is not a separate Chrome Web Store form field.

## Title

Nordic Night for FINN.no

## Short Description

Nordic dark mode for finn.no with a simple on/off toggle.

Keep the store summary concise and under the Chrome Web Store 132-character limit.

## Detailed Description

Nordic Night for FINN.no adds a Nordic-inspired dark theme to `finn.no` with a simple popup toggle.

What it does:

- adds a dark theme to supported FINN pages
- remembers your on/off choice
- reapplies the theme on later FINN visits

What it does not do:

- it does not collect personal data
- it does not inject remote code
- it is not affiliated with or endorsed by FINN.no

## Category

Accessibility

## Default Language

English

## Localized Assets

- Store listing JSON per locale: `docs/store-locales/<locale>/listing.json`
- Public privacy pages per locale: `docs/site/privacy/<locale>/index.html`
- Public support pages per locale: `docs/site/support/<locale>/index.html`

## Screenshots

- `assets/store/dba-home-1280x800.png`
- `assets/store/dba-search-1280x800.png`
- `assets/store/store-home-640x400.png`
- `assets/store/store-search-640x400.png`
- `assets/store/store-listing-1280x800.png`

## Promotional Images

- Small promo tile: `assets/store/store-small-promo-440x280.png`
- Marquee promo tile: `assets/store/store-marquee-1400x560.png`

The Chrome Web Store requires:

- the 128x128 extension icon in the ZIP
- at least one screenshot
- one small promotional image

The marquee image is optional, but it improves the chance of stronger placement in the store.

## Privacy Policy URL

Publish `docs/site/privacy/en/index.html` via GitHub Pages and use that public URL in the Web Store dashboard.

## Permission Justification

- `storage`: saves the local on/off preference for the theme
- `scripting`: registers and injects bundled local theme files
- `https://*.finn.no/*`: limits theme application to supported FINN pages only

## Test Instructions

1. Open any page on `https://www.finn.no/`.
2. Confirm the page renders in the Nordic Night dark theme on load.
3. Open the extension popup and toggle the theme off and on.
4. Visit a listing page such as `https://www.finn.no/recommerce/forsale/item/462467938`.
5. If available, open logged-in messages and confirm chat bubbles, sidebars, and header surfaces stay dark.

## Publish Checklist

1. Confirm store screenshots and promo assets exist in `assets/store/`
2. Confirm icon files exist at `assets/icons/icon-16.png`, `assets/icons/icon-32.png`, `assets/icons/icon-48.png`, and `assets/icons/icon-128.png`
3. Publish `docs/site/privacy/en/index.html` and `docs/site/support/en/index.html` to public URLs
4. Run `npm run release`
5. Upload `dist/nordic-night-finn-0.1.0.zip`
