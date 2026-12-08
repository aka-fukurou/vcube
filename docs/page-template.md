# Page Template

A page created from the template has a Global header, a Left Navigation (rail and optional Pages panel, or a drawer on Mobile) and a workspace card with a page header and a content slot. Global Dashboard, Internal Exchange and External Exchange stay distinct destinations that share one template.

## Decisions implemented

| Decision | Implementation |
|---|---|
| D1 Header 64 px | `--header-height` |
| D2 revised (Option B) Scroll model | The document scrolls at every breakpoint and the scroll bar sits at the window edge. The header and, from 768 px, the rail are `position: sticky`. The workspace card grows with its content and stretches to the window bottom when content is short (`.shell` is a `min-height: 100dvh` column, with a `100vh` fallback). |
| D3 Modal drawer | Native `<dialog>`: focus moves to the current destination on open; Esc, scrim or × close it and focus returns to the Menu Button. The page cannot scroll while it is open. |
| D5 Padding | Workspace padding is `--responsive-grid-margin` (32 / 24 / 16). |
| D6 Page header scrolls away | The page header lives inside the workspace card. |
| D7 Content cap | `.shell-body` is capped at `--responsive-container-max-width` (1440). |
| D8 Tables | The table sits in a labelled, focusable region that scrolls horizontally. Select and Order are pinned with `position: sticky`. |
| D9 Filters | Page filters sit in the page header. Table filters sit in the table toolbar. Below 1024 they collapse into a Filters (n) bottom sheet. |
| D10 Touch targets | `--input-target-min-size` is 44 px under `pointer: coarse` and below 768 px, not on width alone. |
| D11 Breakpoints | 768 / 1024 / 1440, used literally in media queries because custom properties cannot be used there. |
| D12 No Help entry, no header overflow | Page-level ⋯ appears only below 1024. |
| D14 Header | 1 px border at rest. The shadow is added once the page has scrolled (`data-scrolled` on `.shell-top`, set by an `IntersectionObserver` on a sentinel). 16 px gap to the body. The sticky area has a canvas backing so content never shows in the gap. Dark mode uses much darker shadow tokens. |

## Accessibility

- Landmarks: `header` (banner), `nav` (labelled), `main`, one `h1`; the breadcrumb is a `nav` with `aria-current` on the last item.
- Keyboard order: skip link, logo, search, notifications, account, rail, pages panel, breadcrumb, page actions, filters, tabs, content. On Mobile the Menu Button comes first.
- Focus is never hidden behind the sticky header: `scroll-padding-top` and `scroll-margin-top` equal the header height plus gap. Stickiness is released on viewports shorter than 500 px, such as 400% zoom or landscape phones.
- Tabs use roving tabindex with arrow keys, Home and End.
- Motion: the shadow transition is disabled under `prefers-reduced-motion`.

## Slots

`renderPage(page)` in `src/template/shell.mjs` takes `destination`, `pageLabel`, `title`, `meta`, `breadcrumb`, `actions` (secondary first, primary last), `filters`, `tabs`, `content` and `dialogs`. The content slot should contain Fill-width children.

## Browser notes

- `scrollbar-gutter` requires Safari 18.2; older browsers fall back to the default scroll bar.
- `100dvh` needs a `100vh` fallback, which is included. Check the iOS Safari toolbar collapse on real devices.
- `overscroll-behavior` is only partly honoured on iOS.
