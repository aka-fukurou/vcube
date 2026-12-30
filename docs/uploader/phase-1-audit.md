# File uploader, Phase 1: audit

29 Dec 2026. Read-only. Approved by the design owner the same day.

## Findings

- V2 has no uploader, drop zone, file item, progress bar, loading indicator or alert, in Figma or in code. Button, Icon Button, Text Button, Tooltip, Status chip, Snackbar, Stepper and Badge are published.
- The consumer prototype (`8kRuNpGe0edHYc5r4LuRVF`, assumed to be the "VCube Prototype") uses a published V1 `Uploader` (component key `34165034e73a7558c503c1b9d28f0966f1b519fd`) from a library named "VCube". The source file of that library was not found. The components in the V1 3 Tiers file (`385:844`, `637:1809`) look the same but are unpublished and have other keys.
- V1 has no component properties. Empty and loaded are separate components, and loaded holds at most four rows. There is no drag-over, focus, error, disabled, progress or retry design.
- V1 contrast on white: restriction text 2.69:1, button label 4.23:1 (both below 4.5:1).
- The prototype has no selected, uploading or failed state, and no mobile upload screen was found.

## Consumer instances (before state)

| Screen | Uploader instance | Purpose | Overrides | Migration risk |
| --- | --- | --- | --- | --- |
| Data Import, step 1 (`941:21462`) | `935:20975` | CSV import | Restriction text, icon and its color, size | High |
| Data Import, "loaded" (`1285:42136`) | `1289:42776` | Should show a loaded file; shows the empty state | Size | Low |
| Pop-Up, Purchase Order (`225:5547`) | `225:5027` | Attach a purchase order | Title alignment, size | Medium |
| Onboarding 2 (`1204:29865`) | `1204:28668` | Company logo (accepts PDF, probably an unedited default) | Size | Low |

Instances sit inside local components that these screens use. Order Details (`733:25527`) has a read-only document list with View and Download, and no uploader.
