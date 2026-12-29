# File uploader, Phase 7: publishing

29 Dec 2026. **Approved to publish. Not yet published:** the Plugin API cannot publish a library, so the design owner publishes from Figma.

## Publish these only

| Item | Status in Figma |
| --- | --- |
| File uploader | New |
| File item | New |
| Progress bar | New |
| `progress-bar/height`, `progress-bar/track/background`, `progress-bar/fill/background` | New |

**Leave unchecked:** Left Navigation, Left Navigation/Rail, Left Navigation/Rail Item and Page Template show unpublished changes that are not part of this work. The internal `_` components are not listed by design.

Restore point saved before publishing: "Before publishing File uploader (29 Dec 2026)".

## Release notes

**File uploader (new).** Choose, upload and manage files.

- File uploader: Drop zone or Button, Wide or Narrow (under 480 px), up to 720 px wide. Add, remove and reorder rows in the Files slot without detaching.
- File item: Waiting, Uploading, Processing, Uploaded, Failed.
- Progress bar: new, general purpose.
- Documentation: `Components / Forms`.
- Design only. No React component yet, and keyboard, screen reader and drag behavior are untested.
- Accepted types, sizes and counts shown are examples.
- The V1 Uploader is unchanged. No existing V2 component changes.

## After publishing

1. Confirm the four items are published and the unrelated ones are still pending.
2. In a consumer file, place a desktop and a mobile example, override text, add and remove rows, and switch theme.
3. Update the "Not published" wording in the Figma documentation (header, modules 05 and 26).
4. Phase 1 instances need no re-check: no existing component was modified.
