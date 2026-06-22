# Store Listing

## Title

Nordic Night for FINN.no

## Short Description

Nordic dark mode for finn.no with a simple on/off toggle.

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

## Language

English

## Screenshots

- `assets/store/store-home-640x400.png`
- `assets/store/store-search-640x400.png`
- `assets/store/store-listing-1280x800.png`

## Promotional Images

- Small promo tile: `assets/store/store-small-promo-440x280.png`
- Marquee promo tile: `assets/store/store-marquee-1400x560.png`

## Privacy Policy URL

Publish `docs/privacy-policy.html` via GitHub Pages and use that public URL in the Web Store dashboard.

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
3. Publish `docs/privacy-policy.html` to a public URL
4. Run `npm run release`
5. Upload `dist/nordic-night-finn-0.1.0.zip`
