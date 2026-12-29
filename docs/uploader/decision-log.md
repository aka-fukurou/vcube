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
| UP-010 | Visual direction D, Combined: drop zone from A when empty, button from B for small spaces and touch, joined list with a summary line from C once files are added | Proposed · Phase 3 |
| UP-011 | Once files are added, the drop zone shrinks to a one-line "Add files" area joined to the list | Proposed · Phase 3 |
| UP-012 | Container width under 480 px switches to the narrow layout. Needs a browser test | Proposed · Phase 3 |
| UP-013 | Failed rows use an icon and text only, with no red border or fill | Proposed · Phase 3 |
| UP-014 | Files that can't be used are flagged as soon as they are chosen, before anything uploads | Proposed · Phase 3 |
