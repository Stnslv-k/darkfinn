# Chrome Web Store Publish

This project is prepared for a first public Chrome Web Store submission.

## Local Release Artifact

- Runtime package folder: `dist/nordic-night-finn/`
- Upload archive: `dist/nordic-night-finn-0.1.0.zip`

Build it with:

```bash
npm run release
```

## Dashboard Inputs

Use the content in `docs/store-listing.md` for:

- title
- short description
- detailed description
- category
- language
- permission justifications
- test instructions

Use `docs/privacy-policy.html` as the source for your public privacy policy page.

## Privacy Answers

Recommended answers in the Chrome Web Store privacy section:

- Single purpose: apply a dark theme to `finn.no`
- Is all code required for the single purpose: yes
- Does the extension collect user data: no
- Does the extension sell user data: no
- Does the extension use data for creditworthiness or lending purposes: no

## Distribution

Recommended for launch:

- Visibility: Public
- Regions: All supported regions, unless you want to limit distribution

## Test Instructions

Paste this into the dashboard test instructions field:

```text
1. Open https://www.finn.no/.
2. Confirm the site loads in the Nordic Night dark theme.
3. Click the extension action and toggle the theme off and on.
4. Open https://www.finn.no/recommerce/forsale/item/462467938 and confirm the listing header, details card, and content surfaces remain dark.
5. If a reviewer uses a logged-in account, open Messages and confirm the chat list, thread view, and sent/received bubbles stay dark.

No credentials are required for the main experience. Logged-in flows are optional for deeper verification.
```

## Recommended Submission Flow

1. Register a Chrome Web Store developer account.
2. Complete account setup in the developer dashboard.
3. Upload `dist/nordic-night-finn-0.1.0.zip`.
4. Complete store listing fields and upload the assets from `assets/store/`.
5. Fill in the privacy section using the answers above.
6. Set visibility and distribution.
7. Submit for review.

## Official References

- Register: https://developer.chrome.com/docs/webstore/register/
- Account setup: https://developer.chrome.com/docs/webstore/set-up-account
- Publish flow: https://developer.chrome.com/docs/webstore/publish/
- Listing images: https://developer.chrome.com/docs/webstore/images
- Privacy section: https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- Test instructions: https://developer.chrome.com/docs/webstore/cws-dashboard-test-instructions
- Review process: https://developer.chrome.com/docs/webstore/review-process
