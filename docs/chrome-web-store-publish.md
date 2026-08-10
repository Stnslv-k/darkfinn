# Chrome Web Store Publish

This project is prepared for a first public Chrome Web Store submission.

## Local Release Artifact

- Runtime package folder: `dist/nordic-night-dba/`
- Upload archive: `dist/nordic-night-dba-<version>.zip`

Build it with:

```bash
npm run release
```

## Dashboard Inputs

Use the content in `docs/store-listing.md` for the general listing structure.

Use `docs/store-locales/<locale>/listing.json` for each locale entry in the Chrome Web Store dashboard:

- title
- short description
- detailed description
- privacy summary
- support summary
- test instructions

Use the `keywords` array in each listing JSON as internal copy guidance only. It helps keep titles and descriptions aligned with search intent, but it is not a separate Chrome Web Store input field.

Use `docs/store-listing.md` for:

- category
- permission justifications

Use `docs/site/privacy/<locale>/index.html` and `docs/site/support/<locale>/index.html` as the source for your public Pages URLs.

## Privacy Answers

Recommended answers in the Chrome Web Store privacy section:

- Single purpose: apply a dark theme to `dba.dk`
- Is all code required for the single purpose: yes
- Does the extension collect user data: no
- Does the extension sell user data: no
- Does the extension use data for creditworthiness or lending purposes: no

## Distribution

Recommended for launch:

- Visibility: Public
- Regions: All supported regions, unless you want to limit distribution

## GitHub Pages

1. Push the branch to GitHub.
2. Enable Pages from the `docs` directory in repository settings.
3. Use the generated `docs/site/privacy/<locale>/index.html` and `docs/site/support/<locale>/index.html` routes as the public URLs in the Chrome Web Store form.

## Test Instructions

Paste this into the dashboard test instructions field:

```text
1. Open https://www.dba.dk/.
2. Confirm the site loads in the Nordic Night dark theme.
3. Click the extension action and toggle the theme off and on.
4. Open a DBA listing and, if available, the listing creation flow; confirm the header, details card, delivery options, and content surfaces remain dark.
5. If a reviewer uses a logged-in account, open Messages and confirm the chat list, thread view, and sent/received bubbles stay dark.

No credentials are required for the main experience. Logged-in flows are optional for deeper verification.

This tab is optional in the Chrome Web Store dashboard. It is still worth filling because it reduces reviewer ambiguity for optional logged-in paths.
```

## Recommended Submission Flow

1. Register a Chrome Web Store developer account.
2. Complete account setup in the developer dashboard.
3. Upload the generated `dist/nordic-night-dba-<version>.zip`.
4. Complete store listing fields from `docs/store-locales/<locale>/listing.json` and upload the assets from `assets/store/`.
5. Fill in the privacy section using the answers above.
6. Set the support and privacy URLs to the generated GitHub Pages routes.
7. Set visibility and distribution.
8. Submit for review.

## Listing Quality Notes

- Keep the short description concise and under 132 characters.
- Do not stuff repeated keywords into the title or description.
- Keep screenshots crisp, current, and focused on the real extension experience.
- Ship at least one screenshot and the small promo image. Add the marquee image as an optional boost for better store presentation.

## Official References

- Register: https://developer.chrome.com/docs/webstore/register/
- Account setup: https://developer.chrome.com/docs/webstore/set-up-account
- Publish flow: https://developer.chrome.com/docs/webstore/publish/
- Listing images: https://developer.chrome.com/docs/webstore/images
- Privacy section: https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- Test instructions: https://developer.chrome.com/docs/webstore/cws-dashboard-test-instructions
- Review process: https://developer.chrome.com/docs/webstore/review-process
