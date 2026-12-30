# File uploader, Phase 7: publishing

29 Dec 2026. **Published by the design owner and verified.** The first attempt did not go through; the second did.

## Published

| Item | Status |
| --- | --- |
| File uploader, File item, Progress bar | Published |
| `progress-bar/height`, `progress-bar/track/background`, `progress-bar/fill/background` | Published |
| Left Navigation, Left Navigation/Rail, Left Navigation/Rail Item, Page Template | Also published. Their pending changes were not part of this work and were not reviewed here |

Restore point saved before publishing: "Before publishing File uploader (29 Dec 2026)".

## Consumer verification

File `8kRuNpGe0edHYc5r4LuRVF`, new page `VCube uploader verification` (`10270:79886`). It can be deleted.

| Check | Result |
| --- | --- |
| Components and variables import | Pass |
| Instances linked to the library, none detached | Pass |
| Text overrides, including nested drop zone text | Pass |
| Rows added, reordered and removed in the slot | Pass |
| Desktop (720), mobile 375 on Touch, Dark with Compact and Custom brand | Pass; mobile buttons 44 px or more |
| Existing instances of the four other published components | None in this file, so nothing to regress. Other consumer files were not checked |

## Release notes

**File uploader (new).** Choose, upload and manage files.

- File uploader: Drop zone or Button, Wide or Narrow (under 480 px), up to 720 px wide. Add, remove and reorder rows in the Files slot without detaching.
- File item: Waiting, Uploading, Processing, Uploaded, Failed.
- Progress bar: new, general purpose.
- Documentation: `Components / Forms`.
- Design only. No React component yet, and keyboard, screen reader and drag behavior are untested.
- Accepted types, sizes and counts shown are examples.
- The V1 Uploader is unchanged.

## Outstanding

- `ProgressBar` and `FileItem` are built in React (29 and 30 Dec 2026, not reviewed). The remaining React component (`FileUploader`) and the browser and screen reader tests in [phase-5-validation.md](phase-5-validation.md).
- Product answers: file types and limits, storage, deletion, virus scanning, server progress.
- Review what changed in Left Navigation and Page Template.
