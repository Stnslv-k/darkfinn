# Darkfinn Global Localization Design

## Summary

Darkfinn should move from a single-language test extension to a machine-first international release package that is ready for public Chrome Web Store submission with minimal human effort.

The system should localize both the extension and its publication materials. English will be the source of truth. The repository will generate and store localized extension strings, localized Chrome Web Store listing copy, and localized public support and privacy pages for GitHub Pages.

The goal is not to eliminate all human interaction. The goal is to reduce the remaining human work to account-bound actions only: GitHub authentication, enabling GitHub Pages, entering prepared localized copy into the Chrome Web Store dashboard, uploading the extension ZIP, and submitting for review.

## Goals

- Localize the extension itself using Chrome extension `_locales`.
- Localize manifest-visible strings such as extension name, description, and action title.
- Localize popup UI strings and popup status messages.
- Create a broad language pack suitable for practical Chrome Web Store coverage.
- Prepare localized Chrome Web Store listing content in a structured, reusable format.
- Prepare localized privacy and support pages for GitHub Pages with stable public URLs.
- Keep all text natural, concise, and human-sounding.
- Keep store copy SEO-safe and policy-safe with strong relevance but no keyword stuffing.
- Preserve a clean single-purpose story for Chrome Web Store review.
- Automate as much of the release content pipeline as possible inside the repository.

## Non-Goals

- Full automation of Chrome Web Store dashboard submission.
- Full automation of GitHub account authentication or GitHub Pages activation.
- Human expert linguistic review for every language.
- Marketing copy that over-promises features the extension does not have.
- Aggressive SEO tactics, metadata spam, or misleading keyword stuffing.

## Current Project Context

The project already includes:

- a working Manifest V3 Chrome extension for `finn.no`
- release packaging to `dist/nordic-night-finn/`
- a ZIP artifact for upload
- privacy and store-listing draft docs
- store screenshots and promo assets
- a branch prepared for publication

The current limitations are:

- manifest text is hard-coded in one language
- popup UI is hard-coded in one language
- public-facing docs are mostly single-language
- store listing content is not prepared as a multi-language package
- GitHub Pages structure for public policy/support URLs is not prepared

## Recommended Approach

Use a full machine-first publication package with English as the source of truth.

This means:

- all extension UI strings move to `_locales`
- all store and support content is derived from structured English source content
- the repository stores machine-prepared translations for a broad set of practical locales
- the content pipeline favors consistency and speed over human-perfect literary translation

This is the right tradeoff for a test release whose purpose is to validate how much of the internationalization and publication process can be automated with minimal human time.

## Locale Strategy

The project should target a broad practical locale set rather than every possible language code.

The release should include:

- English as the canonical source
- a wide set of high-coverage Chrome and Web Store locales for Europe and global reach
- Norwegian should be included because the product targets `finn.no`
- Russian should be included because it is useful for operator review and support material

The locale set should be chosen to maximize practical coverage while keeping the maintenance burden finite. The exact set will be represented as a checked-in configuration list, not scattered across scripts.

## Content Strategy

All content should be optimized for relevance, clarity, and policy compliance.

The message architecture is:

- clear product identity
- clear single purpose
- direct benefit to the user
- explicit trust statements

Every localized listing should include these concepts:

- this extension adds a dark mode or dark theme to `finn.no`
- it uses a simple on or off toggle
- it remembers the user preference
- it does not collect personal data
- it does not inject remote code
- it is not affiliated with FINN.no

Store copy should be written in short, normal sentences. Avoid inflated marketing language, long punctuation, and obvious machine-translated phrasing.

SEO should rely on natural relevance around terms such as:

- dark mode
- dark theme
- night mode
- FINN.no
- marketplace browsing
- cleaner contrast
- lower glare

These should appear naturally in descriptions, support content, and public pages. They should not appear as spam lists.

## Extension Localization Design

### Manifest

`manifest.json` should move to Chrome i18n message references for:

- extension name
- extension description
- action title

The manifest should declare `default_locale`.

### Popup UI

Popup HTML should use message placeholders rather than hard-coded text.

Popup JavaScript should render all dynamic status text using localized message keys. This includes:

- supported page
- unsupported page
- enabled state
- disabled state
- loading or checking state

### Message Source of Truth

The repository should keep English message definitions as the canonical base. Other locale files should mirror the same key set.

## Store Listing Design

Localized store listing content should live in structured repository files rather than freeform docs only.

Each locale should provide:

- `title`
- `shortDescription`
- `fullDescription`
- `keywords`
- `privacySummary`
- `supportSummary`
- `testInstructions`

This content should be generated or synchronized from the English source model so the same trust and product story stays consistent across languages.

The existing `docs/store-listing.md` should evolve from a single static note into a publication guide that points to the structured locale data.

## Public Site Design

The repository should prepare a GitHub Pages-compatible public site that exposes:

- privacy policy
- support page
- release help or store support landing page
- localized public pages where useful

The public site should be static and simple. It does not need a frontend framework. It should be easy to host directly from GitHub Pages.

The site should provide stable public URLs that can be used in:

- Chrome Web Store privacy section
- Chrome Web Store support references
- future user support links

## Automation Design

The repository should add scripts for four responsibilities:

### 1. Locale generation

Generate or refresh machine-prepared locale files from English source data.

### 2. Locale validation

Verify that:

- every required extension message key exists in every locale
- every required store listing field exists in every locale
- site content required for privacy and support exists for every locale that should publish

### 3. Public site build

Generate GitHub Pages output from structured content sources.

### 4. Release packaging

Keep the extension runtime ZIP clean and separate from publication artifacts while ensuring publication artifacts are reproducible from the repo.

## Repository Structure

The final structure should follow these boundaries:

- `_locales/<locale>/messages.json` for extension strings
- structured locale content files for store metadata
- a static-site source directory for GitHub Pages
- build scripts for generation and validation
- updated docs that explain how to publish with the generated outputs

The design intentionally separates:

- runtime extension files
- publication text assets
- public support pages

This keeps packaging clean and reduces the risk of publication-only content leaking into the shipped extension ZIP.

## Validation Strategy

The implementation should include automated checks for:

- manifest localization fields configured correctly
- required locale keys present in all extension locale files
- required listing fields present in all store locale files
- generated Pages output exists and links correctly
- release packaging still produces the correct extension ZIP

Manual spot-checks should focus on:

- popup rendering in a few representative locales
- correct fallback to English where needed
- privacy and support pages rendering properly as static pages
- publication docs matching generated artifact paths

## Policy and Review Positioning

The product story must remain clean for Chrome Web Store review:

- single purpose: add dark mode to `finn.no`
- no user data collection
- no remote code
- host scope limited to `https://*.finn.no/*`
- no misleading branding or claims of affiliation

Localized copy must preserve this policy position in every language. No locale should introduce wording that sounds broader, more invasive, or more commercial than the actual extension behavior.

## Git and GitHub Design

The repository should be prepared to use the provided GitHub remote:

- `git@github.com-sk:Stnslv-k/darkfinn.git`

The codebase should also be prepared so that after a push:

- GitHub Pages can be enabled
- privacy and support URLs can be used directly in Chrome Web Store

The implementation may prepare the repo for this flow, but account-side authentication and Pages activation remain manual.

## Remaining Manual Steps After Implementation

After this design is implemented, the expected human work should be:

1. authenticate with GitHub if needed
2. push the prepared branch
3. enable GitHub Pages
4. open Chrome Web Store Developer Dashboard
5. upload the generated extension ZIP
6. paste or upload the prepared localized store content into listing fields
7. set privacy and distribution options
8. submit for review

This is the minimum practical manual surface for a real Chrome Web Store release without account delegation.

## Risks and Tradeoffs

### Translation quality risk

Machine-prepared translations may sound slightly less native in some locales. This is accepted because the project goal favors speed and low human effort.

### Store dashboard limitation risk

Chrome Web Store may still require manual per-locale dashboard entry for some listing fields. This is accepted. The repository will optimize preparation, not eliminate the dashboard.

### Scope creep risk

Trying to support every theoretical locale would add noise and maintenance cost. The implementation should support a broad practical locale set, not unbounded expansion.

### Policy wording drift risk

If translations are generated loosely, trust and privacy claims may drift. Validation and centralized source content are required to prevent this.

## Success Criteria

This work is successful when:

- the extension is properly localized through Chrome `_locales`
- the manifest and popup strings are localized
- a broad locale pack is present and validated
- localized store content exists in structured files
- localized privacy and support pages can be published via GitHub Pages
- release and publication docs point to the generated artifacts
- the repository is ready to push to the provided GitHub remote
- the remaining human work is limited to account-bound actions only
