# Nordic Night for FINN.no Design Spec

## Summary

Build an unofficial Chrome extension for `finn.no` that adds a manually controlled dark theme. The first release targets as much of `finn.no` and its subdomains as technically possible, while keeping the Chrome Web Store scope narrow enough to satisfy Manifest V3 and single-purpose policy expectations.

Working title:
`Nordic Night for FINN.no`

Store positioning:
`Unofficial dark theme extension for finn.no`

## Goals

- Provide a dark theme for `finn.no` pages and subdomains where extension CSS can be applied.
- Let the user enable or disable the theme from the extension popup.
- Keep the popup intentionally minimal: a single `On/Off` control.
- Preserve readability, contrast, and visual stability on key FINN page types.
- Use a Manifest V3 architecture compatible with current Chrome extension requirements.
- Prepare the project for local testing, packaging, and Chrome Web Store submission.

## Non-Goals

- No automatic enablement immediately after installation.
- No multi-preset themes in v1.
- No advanced color customization in v1.
- No account system, analytics, telemetry, or remote configuration.
- No side panel, options page, or sync-heavy settings UX.
- No attempt to alter content inside cross-origin iframes that extension CSS cannot legally reach.

## User Experience

### Primary flow

1. User opens a page on `finn.no`.
2. User clicks the extension action in the Chrome toolbar.
3. Popup shows one toggle representing whether Nordic Night is enabled for the current FINN context.
4. User turns the toggle on.
5. The extension applies the dark theme to the active tab and persists the state.
6. On later visits to matching FINN pages, the extension restores the saved state and reapplies the theme automatically for that site scope.

### UX constraints

- The popup must be extremely clear and fast to parse.
- Theme application should feel immediate.
- The extension should avoid flashes caused by repeated reinjection where possible.
- If a page cannot be themed fully, the result should fail gracefully rather than aggressively breaking layout or contrast.

## Supported Scope

### Initial target coverage

- `https://www.finn.no/*`
- `https://*.finn.no/*` where Chrome host permissions and page structure allow injection

### Priority page families

- Homepage and landing pages
- Search results and listing grids
- Individual listing pages
- Filter and search form surfaces
- Navigation, header, footer, modal, and action controls

### Coverage model

The product should be honest about scope: "best effort across FINN.no and subdomains." Some subdomains or embedded third-party surfaces may need graceful partial coverage.

## Architecture

### Extension platform

- Chrome Extension
- Manifest Version 3
- Action popup for user control
- Service worker for orchestration
- Runtime CSS/JS injection via `chrome.scripting`
- Local storage via `chrome.storage`

### Core components

#### 1. Popup UI

Responsibility:
Display a single toggle and current status for the active FINN tab.

Behaviors:

- Detect whether the current tab is a supported `finn.no` URL
- Read current enablement state
- Toggle enable/disable on user action
- Show simple unsupported-state messaging when the active tab is outside supported scope

#### 2. Background service worker

Responsibility:
Coordinate state, tab targeting, injection, and reinjection on navigation events when appropriate.

Behaviors:

- Read and write extension state via `chrome.storage`
- Determine whether the active tab belongs to supported FINN hosts
- Inject or remove theme assets with `chrome.scripting`
- Reapply theme when enabled and the user navigates to another supported FINN page
- Keep permissions and event handling minimal

#### 3. Runtime content helper

Responsibility:
Apply page-level attributes and minimal DOM hooks needed for stable theme activation.

Behaviors:

- Set a root attribute such as `data-nordic-night="on"`
- Prevent duplicate application
- Optionally observe key DOM mutations if FINN pages hydrate or update dynamically

This helper should stay deliberately small. Styling logic belongs in CSS, not in complex DOM mutation code unless a specific page forces it.

#### 4. Theme styles

Responsibility:
Define the visual system and actual dark-mode rendering.

Style layers:

- `tokens.css` for color system and shared CSS variables
- `base.css` for broad, universal dark-surface treatment
- `overrides.css` for FINN-specific exceptions and targeted fixes

## Theming Strategy

### Strategy choice

Use a hybrid strategy:

- A broad base dark theme to cover most elements across `finn.no`
- Focused overrides for fragile or high-traffic interfaces

This is the best balance between coverage speed and UI quality.

### Rules of engagement

- Do not rely on full-page inversion as the primary mechanism.
- Prefer semantic recoloring of backgrounds, text, borders, inputs, cards, menus, and controls.
- Exclude or carefully handle media-heavy elements such as:
  - listing photos
  - logos
  - maps
  - video
  - canvas
  - SVGs that lose meaning when indiscriminately inverted
- Use CSS custom properties for consistency and easier tuning.
- If a component is difficult to perfect generically, leave it conservative and readable rather than over-styled.

### Design tokens

The theme should define a small, opinionated token set:

- app background
- surface background
- elevated surface
- border
- primary text
- muted text
- interactive accent
- hover/active states
- focus ring
- destructive/warning compatibility colors if needed

### High-risk surfaces to override explicitly

- sticky headers and nav bars
- search bars and filter drawers
- listing cards and price blocks
- favorite buttons and badges
- forms, selects, and checkboxes
- dialogs and overlays
- CTA buttons with brand colors

## State Model

### Persistence

Store whether Nordic Night is enabled for FINN in `chrome.storage`.

Preferred v1 behavior:

- One stored boolean for FINN scope rather than per-path settings
- When enabled, apply to supported `*.finn.no` pages
- When disabled, remove or stop injecting the theme

This keeps the behavior understandable and consistent with the requested minimal popup.

### Tab behavior

- If the current tab is a supported FINN page, the popup reflects actual state.
- If the current tab is not supported, the popup explains that the extension works on `finn.no`.
- Navigation inside supported hosts should reapply the theme automatically when enabled.

## Permissions and Compliance

### Manifest and permissions direction

The extension should aim for the smallest realistic permission set that still supports automatic reapplication on later FINN visits:

- `storage`
- `scripting`
- `host_permissions` for `https://*.finn.no/*`

Rationale:

- Google documentation states `chrome.scripting` requires the `scripting` permission plus host permissions or `activeTab`.
- Because this product must remember state and reapply the theme on later visits without forcing the user to click the action each time, narrow FINN host permissions are the correct v1 choice.
- `activeTab` alone is not the primary strategy for this product because it is temporary and tied to direct user invocation.
- Host permissions and match-pattern changes can trigger user-facing warnings, so they should be justified and kept narrow.
- The extension has a clear single purpose: dark theme behavior for FINN.

### Security and policy constraints

- No remotely hosted code
- No unnecessary permissions
- No hidden data collection
- Clear disclosure if any data is stored
- Store listing must not imply official FINN affiliation

### Branding risk handling

Using `Nordic Night for FINN.no` is acceptable as a working product name, but all public copy should include "unofficial" language to reduce confusion and lower IP/review risk.

## Error Handling

- Unsupported pages should show a clear popup state instead of failing silently.
- Injection failures should be logged in development and handled without breaking popup interactions.
- If CSS cannot fully style a page, the theme should degrade gracefully.
- If dynamic page updates strip or replace themed DOM regions, the runtime helper may reassert the root theme attribute or trigger reinjection.

## Testing Strategy

### Manual test matrix

At minimum, validate:

- Homepage
- Search results page
- Individual listing page
- Login or auth-adjacent flow if host permissions allow testing without account actions
- Filter interactions
- Navigation between supported FINN pages
- Toggle on, toggle off, page reload, and cross-page persistence

### Quality checks

- Contrast and readability
- Brand accent compatibility
- Image/media safety
- Focus visibility for keyboard users
- No obvious layout collapse in cards, forms, or sticky UI

### Regression mindset

Because the site is external and can change independently, regression risk is primarily selector drift. The CSS architecture should make it easy to update a small override layer without rewriting the whole extension.

## File Structure

Planned repository structure:

```text
manifest.json
README.md
.gitignore
src/
  background/
  content/
  popup/
  theme/
assets/
  icons/
  store/
docs/
  superpowers/
    specs/
    plans/
scripts/
```

## Delivery Roadmap

### Phase 1

- Initialize git repository
- Scaffold MV3 extension structure
- Create popup with single toggle
- Add background worker and storage wiring

### Phase 2

- Implement base theme tokens and broad dark layer
- Implement runtime activation and deactivation
- Add navigation-aware reapplication behavior

### Phase 3

- Audit real FINN pages
- Add targeted overrides for fragile UI sections
- Refine contrast and interaction states

### Phase 4

- Create branding assets and icons
- Write README and local install instructions
- Prepare privacy/disclosure copy
- Package release zip

### Phase 5

- Prepare Chrome Web Store listing
- Add screenshots
- Complete metadata and disclosures
- Submit and iterate on review feedback if needed

## Chrome Web Store Publishing Plan

Required deliverables:

- extension zip package
- extension name
- short and detailed descriptions
- screenshots
- icons
- privacy/disclosure answers

Publishing posture:

- single-purpose extension
- narrow permissions
- no misleading official branding
- no remote code
- plain disclosure of local storage behavior

## Open Assumptions Resolved in This Spec

- Coverage target is broad `finn.no` scope, not only the homepage.
- Theme activation is manual through popup, not automatic on install.
- Popup remains minimal in v1.
- Theming uses a hybrid strategy rather than pure inversion or fully hand-tuned styling only.
- Branding can combine `Nordic Night` with explicit FINN reference, provided store copy makes the unofficial status clear.

## Acceptance Criteria

- A Chrome MV3 extension can be loaded locally and opened from the Chrome toolbar.
- Popup shows a single working `On/Off` control for supported FINN pages.
- Toggling `On` applies a dark theme to supported FINN pages.
- Toggling `Off` removes or disables the theme cleanly.
- Theme state persists across page reloads and later visits to supported FINN pages.
- The extension uses a minimal permission model aligned with its single purpose.
- Repository is ready for packaging and Chrome Web Store preparation.

## Reference Notes

Relevant Google documentation consulted during design:

- Chrome Extensions develop overview
- Content scripts
- Declare permissions
- `chrome.scripting`
- Manifest file format
- Chrome Web Store program policies
- Chrome Web Store quality guidelines FAQ
