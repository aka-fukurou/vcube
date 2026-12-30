# File uploader decision log

| ID | Decision | Status |
| --- | --- | --- |
| UP-001 | Build a new component in V2 and leave the V1 `Uploader` untouched. Instances are swapped when screens are redesigned | Approved · Phase 1, 29 Dec 2026 |
| UP-002 | Composable family with three published components: File uploader, File item, Progress bar | Approved · Phase 2, 29 Dec 2026 |
| UP-003 | Add a general-purpose Progress bar to V2 | Approved · Phase 2, 29 Dec 2026 |
| UP-004 | Name: File uploader | Approved · Phase 2, 29 Dec 2026 |
| UP-005 | Two appearances: Drop zone and Button | Approved · Phase 2, 29 Dec 2026 |
| UP-006 | Upload starts at once by default, with an "on submit" mode | Approved · Phase 2, 29 Dec 2026 |
| UP-007 | Five file states: Waiting, Uploading, Processing, Uploaded, Failed. Cancel removes the row | Approved · Phase 2, 29 Dec 2026 |
| UP-008 | Drag wording follows the pointer; layout follows the component's width | Approved · Phase 2, 29 Dec 2026 |
| UP-009 | Not in v1: pause and resume, cropping, custom camera buttons, full preview, Data Import mapping | Approved · Phase 2, 29 Dec 2026 |
| UP-010 | Visual direction D, Combined: drop zone from A when empty, button from B for small spaces and touch, joined list with a summary line from C once files are added | Approved · Phase 3, 29 Dec 2026 |
| UP-011 | Once files are added, the drop zone shrinks to a one-line "Add files" area joined to the list | Approved · Phase 3, 29 Dec 2026 |
| UP-012 | Container width under 480 px switches to the narrow layout. Needs a browser test | Approved · Phase 3, 29 Dec 2026 |
| UP-013 | Failed rows use an icon and text only, with no red border or fill | Approved · Phase 3, 29 Dec 2026 |
| UP-014 | Files that can't be used are flagged as soon as they are chosen, before anything uploads | Approved · Phase 3, 29 Dec 2026 |
| UP-015 | File uploader variants are Appearance, Selection and Layout only. Drop zone and file states live on the nested parts | Approved · Phase 4, 29 Dec 2026 |
| UP-016 | File rows go in a slot, so consumers add, remove and reorder them without detaching | Approved · Phase 4, 29 Dec 2026 |
| UP-017 | Action buttons bind `input/target/icon-button` on the instance for 44 px touch targets. The published Icon Button is not changed | Approved · Phase 4, 29 Dec 2026 |
| UP-018 | Cap the uploader at about 720 px wide. At 1440 px the row actions sit too far from the file name | Approved · Phase 5, 29 Dec 2026 |
| UP-019 | Failed rows show icon and message. Code adds "Failed:" for screen readers only, in place of a visible status word | Approved · Phase 5, 29 Dec 2026 |
