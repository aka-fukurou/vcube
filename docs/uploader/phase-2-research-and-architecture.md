# File uploader, Phase 2: research and architecture

29 Dec 2026. **Proposed, waiting for the design owner's approval.** No Figma or code change.

## How far to trust this

- **Read directly:** Carbon (usage, accessibility), PatternFly, SAP Fiori (upload set with table plugin), W3C (WCAG 2.2 Understanding pages, HTML Media Capture).
- **Read through search extracts only** (this environment blocks the sites): GOV.UK, USWDS, Shopify Polaris, Ant Design, Adobe, Salesforce, Uppy, FilePond, DWP, NN/g. Open the link before quoting them.
- **Not covered:** Microsoft Fluent. Screens of the other products were not captured; the links lead to them.
- DWP calls its findings early hypotheses. Points marked *judgment* have no source behind them.

## Comparison

"Not found" means not found in what was read, not that the product lacks it.

| System | Start | One or many | Upload timing | Progress | Errors and recovery | Parts |
| --- | --- | --- | --- | --- | --- | --- |
| [Carbon](https://carbondesignsystem.com/components/file-uploader/usage/) | Button, or a drop zone that is itself a button | Both. With one file, the drop zone is removed after upload | On drop | Loading, success, uploaded | On the file; a notification if it concerns the whole uploader | One component, two variants |
| [PatternFly](https://www.patternfly.org/components/file-upload/multiple-file-upload/design-guidelines) | Button inside a drop zone | Both | On selection | Bar and percentage per file, plus a collapsible total | On the file | Separate component for one file with text preview |
| [SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-136/ui-elements/upload-set-with-table-plugin/usage) | Button and table drop area | Many; a different control for one file | Instant by default; manual opens a confirm dialog | Not found | Not found | Plugin for a table |
| [GOV.UK](https://design-system.service.gov.uk/components/file-upload/) | Button in an always visible drop zone | Not found | With the form (native input) | Not found | Message templates per cause | One component |
| [USWDS](https://designsystem.digital.gov/components/file-input/) | Drag or choose; no drag text on mobile since 3.14.0 | Prefers one file per input | With the form (native input) | Not found | Wrong type is not attached. [Known gap](https://designsystem.digital.gov/components/file-input/accessibility-tests/): that error is not announced | One component |
| [Polaris](https://polaris.shopify.com/components/selection-and-input/drop-zone) | Focusable drop zone with a button | Both | App decides | Not found | Type checked by the component; say why and what to change | Drop zone only |
| [Ant Design](https://ant.design/components/upload) | Button or Dragger | `maxCount`; 1 replaces the file | Automatic; `beforeUpload` can stop it | Line bar | Error status per file | One component, four list styles |
| [Adobe](https://react-spectrum.adobe.com/react-aria/DropZone.html) | Drop zone plus a separate file trigger | Not found | App decides | Not included | Not included | Composable parts |
| [Salesforce](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-file-upload.html) | File selector | Admin limit, 1 to 25; one at a time on Android | On selection | Not found | In the upload dialog | One component |
| [Uppy](https://uppy.io/docs/uppy/) | Dashboard | Limits on size, total, count, type | Manual by default (`autoProceed: false`) | Per file and total | Retry one or all; pause only with [resumable uploads](https://uppy.io/docs/tus/) | Core plus plugins |
| [FilePond](https://pqina.nl/filepond/docs/api/instance/properties/) | Drop area with browse text | One by default | Instant by default | Per file | Retry; automatic retries for chunks | One component plus plugins |

## Recommendations

### Selecting

| Question | Recommendation | Why |
| --- | --- | --- |
| Whole drop zone clickable? | Yes for a pointer, but the real Browse button inside is the only control and the only Tab stop | Large target without nested buttons. Carbon and Adobe differ here; this keeps the part both share: a real button |
| Always a Browse button? | Yes | [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) asks for a way without dragging; [DWP](https://design-system.dwp.gov.uk/research/file-upload/discoverable) sees dragging as a supporting route |
| Adding more files | The same button, now "Add files". New picks are added to the list, never replace it | *Judgment*; also needed for iOS camera picks, see Mobile |
| Restrictions | Visible before selection, linked to the button for screen readers, repeated in the error | Carbon, PatternFly, GOV.UK |

### Uploading

| Question | Recommendation | Why |
| --- | --- | --- |
| Start at once? | Yes by default. An "on submit" mode for services that cannot store a file before the form is saved | Carbon, SAP and FilePond default to it; Uppy does not |
| Inside a form | "Uploaded" must not read as "submitted". Continue stays enabled; if pressed too early, say what is still pending and move focus to it | [DWP](https://design-system.dwp.gov.uk/research/file-upload/upload-submit): people think a listed file has been submitted |
| Cancel | Removes the row and announces it. No lasting Cancelled state | *Judgment*: a cancelled file needs no further decision |
| Replace | Single file only: Replace and Remove. With many files: remove, then add | Carbon, Ant Design (`maxCount` 1) |
| Pause and resume | Not in v1. Only useful if the server supports resumable uploads | Uppy limits it to tus |

### Managing files

| Question | Recommendation | Why |
| --- | --- | --- |
| Where is the list? | Below the drop zone, same width. With one file, the row takes the drop zone's place | Carbon, PatternFly |
| Selected or uploaded? | A status word on every row, plus an icon | V2 rule: never color alone |
| Keep uploaded files visible? | Yes, until removed | Lets people check before submitting |
| Same file twice | Skip an exact repeat and say so. Same name but other content: add it with a warning | Uppy rejects repeats. Whether the server accepts equal names is open |
| Long names | Shorten in the middle, keep the extension. On touch or narrow widths wrap instead, because tooltips need hover | Carbon cuts the end, which hides the extension |
| Ten or more | Summary line first ("12 of 14 uploaded, 2 need attention"), then collapse. Failed rows always stay visible. Dozens of files belong in a Data Table | PatternFly; [DWP](https://design-system.dwp.gov.uk/research/file-upload) |

### Errors

| Question | Recommendation |
| --- | --- |
| Where? | About one file: on its row. About the selection (too many files, required): under the drop zone, like Text Field |
| Mixed results | Valid files continue. Nothing that succeeded is lost |
| Two kinds of failure | *Can't be used* (type, size, damaged): Remove only. *Didn't get through* (network, timeout, server): Retry and Remove. Never offer Retry where it can't work |
| Too many files | One-file uploader: add none and ask for one. Otherwise fill up to the limit and name the files left out |
| Connection lost | Retry quietly a few times, then mark Failed with Retry. "Retry all" from two failures |

### Progress

- [NN/g](https://www.nngroup.com/articles/progress-indicators/): a looping indicator for 2 to 9 seconds, percent done from 10 seconds. At 50 MB we need the bar.
- A bar per file, and a text summary for the batch. No second overall bar (*judgment*: two moving totals compete).
- Unknown duration: an indeterminate bar and words, never an invented percentage.

### Mobile

| Question | Recommendation | Why |
| --- | --- | --- |
| Keep the drop zone look? | No. Label, restrictions and a full-width "Choose files" button | USWDS drops the drag text on mobile; [DWP](https://design-system.dwp.gov.uk/contribute/file-upload/design-for-mobile) agrees |
| What decides it? | **Two separate things.** Drag wording: whether the device has a fine pointer. Layout: the component's own width | A 360 px side panel on desktop can still take a drop; a wide tablet may not |
| Camera and library | Let the phone's own menu offer them. Allow images in the accepted types and do **not** set `capture` | [W3C](https://www.w3.org/TR/html-media-capture/): `capture` asks for the capture control directly, which can bypass the library |
| Several photos | Add each capture to our own list | An [Apple forum report](https://developer.apple.com/forums/thread/826732) says a new capture replaces the last one. Test on a device |
| After an interruption | Uploaded files stay if the server kept them. After a page reload, others must be chosen again | Browsers do not let a page reopen local files by itself |

### Accessibility behavior (to test in a browser)

- One polite status region per uploader. Announce start, finish and failures, grouped. Never announce percentages ([WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)).
- Each bar is a `progressbar` named by its file; leave out `aria-valuenow` when the value is unknown.
- Actions carry the file name: "Remove Transfer_Order_TO-10482.pdf" ([Carbon](https://carbondesignsystem.com/components/file-uploader/accessibility/)).
- When the picker closes, focus returns to the button. After Remove, focus goes to the next row's Remove, then the previous one, then Browse (*judgment*).
- Targets are at least 24 px, and 44 px on touch (existing V2 floor).

## States

Nine file states in the brief become five. The reason is text, not a variant.

| File state | Covers | Actions |
| --- | --- | --- |
| Waiting | Selected, queued | Remove |
| Uploading | | Cancel |
| Processing | Virus scan, server checks | Remove, if the server allows it |
| Uploaded | | Remove; View or Download in read-only lists |
| Failed | Validation error, failed transfer | Remove, and Retry if it can work |

Dropped: Cancelled (row is removed). Reserved: Paused.

Container: Default, Hover, Focus, Drag over, Error, Disabled. "Files selected", "Uploading", "Completed" and "Partial failure" follow from the rows and appear in the summary text. "Maximum reached" replaces the drop zone with a message. Browsers may hide file details during a drag, so "Invalid drag over" is optional and can't be relied on.

## Architecture

| Criterion | A: all in one | B: composable family | C: one per type |
| --- | --- | --- | --- |
| Designer usability | Best to find, but a very long property panel | Good, if there is one ready-made component | Easy to pick, easy to pick wrong |
| Development | One large component | Small parts, tested alone | Same logic several times |
| Maintenance | Every change touches everything | Changes stay local | Fixes repeated per component |
| Variant count | Highest: container × file states | Lowest: the two are separate | Medium, duplicated |
| Responsive | One complex layout | Each part adapts | Solved several times |
| Accessibility | One place to get right | One place for the uploader; rows reused | Likely to drift apart |
| Business flexibility | Low without overrides | High | High until a new type appears |
| Scalability | Poor | Best | Poor |
| Backward compatibility | Same for all: V1 stays untouched | Same | Same |

**Recommendation: B, but smaller than the brief.** The risk of B is making designers assemble it. So there is one ready-made File uploader, and only parts with a use of their own are published.

| Brief | Recommendation |
| --- | --- |
| Uploader | **File uploader**, published. Appearance: Drop zone or Button |
| File Item | **File item**, published. Order Details needs it without an uploader |
| Upload Progress | **Progress bar**, published, general purpose. New to V2, needs approval |
| Drop Zone | `File uploader/Drop zone`, internal |
| File List | An area inside File uploader, not a component |
| File Type Icon | An icon choice on File item |
| File Preview | An optional thumbnail on File item. Full preview belongs to the product |
| Upload Feedback | Text on the row or under the drop zone. No Alert needed |
| Image Uploader | Later. A logo works as one file with a thumbnail; build it when cropping is needed |
| Data Import | A pattern: Stepper, File uploader, then mapping and validation. The uploader checks the *file*; the import checks the *rows* |

### Names

- **File uploader**, not Uploader: matches Carbon, says what it does, and can't be confused with the V1 `Uploader` in asset search.
- Code: `FileUploader`, `FileItem`, `ProgressBar`. Don't export `FileList`: browsers already have a global type with that name.

### Placement

Carbon advises against multiple uploads in a modal, because the rows stack. In a Side panel use the Button appearance: its body scrolls and its actions stay pinned. In a dialog, allow one file.

## Assumptions to confirm with product and engineering

1. A file can be stored before the form is saved, and deleted again.
2. The server reports real progress.
3. File types, sizes and counts per workflow. 50 MB is the only figure in the prototype.
4. CSV only, or XLSX too, for imports.
5. Files are scanned after upload (this is what Processing is for).
6. Whether equal file names are allowed on one record.
