# File uploader, Phase 4: Figma implementation

29 Dec 2026. **Approved 29 Dec 2026.** Fixes made during validation are in [phase-5-validation.md](phase-5-validation.md). Components exist in the V2 Figma file. Nothing is published, and there is no React component yet.

## Figma

File `1OLnZ429JTxcZNLf3Ch1U9`.

| What | Page | Node |
| --- | --- | --- |
| Section "File uploader Component" | Components / Forms | `1497:6684` |
| File uploader (8 variants) | Components / Forms | `1499:7011` |
| File item (10 variants) | Components / Forms | `1497:6683` |
| Progress bar (8 variants) | Components / Indicators | `1495:3688` |
| `_File item/Media` (internal) | Components / Forms | `1497:6493` |
| `_File uploader/Drop zone` (internal) | Components / Forms | `1498:6692` |
| `_File uploader/Add area` (internal) | Components / Forms | `1498:6743` |
| `_File uploader/Message` (internal) | Components / Forms | `1498:6756` |
| Consumer usage demo | _Exploration / File uploader | `1501:3585` |

Names starting with `_` are not published.

## Architecture

- **File uploader**: label group, add control (drop zone, or a Button), then a list box holding the add area, limit row, summary row, the **Files** slot and the show-more row, then a message.
- **File item**: media, name, status line, optional warning, progress bar, actions.
- **Progress bar**: track and fill.
- Reused without changes: Button, Icon Button, Text Button, library icons.

## Property matrix

| Component | Variants | Text | Boolean | Other |
| --- | --- | --- | --- | --- |
| File uploader | Appearance: Drop zone, Button · Selection: Empty, Files · Layout: Wide, Narrow | Label, Restrictions (Button appearance), Summary | Show label, Required, Show add button, Show add area, Show limit message, Show summary, Show retry all, Show more, Show message | Files (slot, prefers File item) |
| File item | State: Waiting, Uploading, Processing, Uploaded, Failed · Layout: Row, Stacked | File name, Waiting detail, Uploading detail, Processing detail, Uploaded detail, Error message, Warning message | Show warning, Show retry, Show replace, Show remove, Show download | Media kind (nested) |
| Progress bar | Value: 0, 10, 25, 50, 75, 90, 100, Indeterminate | | | |
| Drop zone (internal) | State: Default, Hover, Drag over, Unsupported, Error, Disabled · Size: Wide, Narrow | Instruction, Drag over instruction, Unsupported instruction, Restrictions | | |
| Add area (internal) | State: Default, Drag over · Size: Wide, Narrow | Instruction, Drag over instruction, Restrictions | | |
| Message (internal) | Tone: Info, Warning, Error | one per tone | | |

Set on nested instances, not on File uploader:

- Restrictions on the Drop zone appearance: on the Drop zone or Add area instance.
- Drop zone state, message text and tone, button labels and states.
- Focus: the nested Button's `State=Focus visible`.

## Token bindings

Every text layer uses a text style (Label/Control, Meta/Default, Label/Status). The audit found no unbound visible fill, stroke, gap or padding outside nested instances.

| Group | Variables |
| --- | --- |
| Surface | `color/surface/default`, `subtle`, `selected`, `color/canvas/default` |
| Text | `color/text/primary`, `secondary`, `disabled` |
| Border | `color/border/subtle`, `default`, `strong`; `border-width/default`, `strong` |
| Feedback and action | `color/feedback/error/background`, `border`, `text`; `color/feedback/{info,warning,success,error}/icon`; `color/action/primary/background` |
| Space and shape | `space/1`, `2`, `3`, `4`, `6`; `radius/small`, `container`, `pill` |
| Density and input | `density/control/padding-y/md`, `density/list/item/min-height`, `input/target/min-size`, `input/target/icon-button` |
| New | `progress-bar/height`, `progress-bar/track/background`, `progress-bar/fill/background` |

`input/target/icon-button` is one of the Figma-only variables (see [figma-sync.md](../figma-sync.md)). Code should size these buttons with the existing 44 px touch floor.

## Consumer use

1. Place File uploader and pick Appearance and Layout.
2. Edit label, restrictions and summary.
3. In the Files slot, add File item instances, set State and text, and set Layout to match (Row in Wide, Stacked in Narrow).
4. Reorder or delete rows in the slot. Nothing needs detaching.
5. Single file: hide the add control and turn on Show replace.

Demo checked: rows added, deleted and moved inside instances; long name; Dark; Custom brand; Compact; Touch (Cancel and Remove 44 × 44, Retry 44 high). Row heights were 56–64 in Comfortable and 48–56 in Compact.

## Backward compatibility

Additive only: three new variables and new components. No existing component, style or variable was edited. V1 is untouched (UP-001). Nothing is published, so consumer files see no change yet.

## Code changes

`packages/ui/tokens/component.json` (+3 `progress-bar/*`) and the component token count in `build-tokens.test.mjs` (198 → 201). `npm test` 30/30, `npm run build` passes, `npm run figma:checksum` `{"count":477,"fnv":"0x27c8166e"}`. The browser suite was not run: no component or page uses the new tokens.

## Limits

- Rows do not follow the uploader's Layout on their own.
- Figma cuts long names at the end in Row and breaks them at any letter in Stacked. Code should shorten in the middle and break after `_` and `-`.
- There is no disabled variant once files are added, and the label does not dim when disabled. Set the nested Button to Disabled.
- Progress bar values are steps. Code takes the exact number.
- Not checked: keyboard, screen reader, real drag and drop, the 480 px switch, contrast of the built components (Phase 5).
