# Figma rollback record: before the Density & Responsive pilot (1 Dec 2026)

Taken read-only through the Plugin API immediately before the first density write. Variables were **357, checksum `0x79cc39f7`** (identical to the committed token JSON at this commit's parent, so the JSON itself is the full variable snapshot). Named versions can't be saved through the Plugin API and branching needs an Organization plan; Figma's automatic version history also covers this point in time.

To roll back: delete the collections `Density`, `Responsive`, `Input` and the `size/*` primitives, restore the component-token values below, and re-apply the bindings below.

## Component tokens re-pointed by the pilot (old values)

| Token | Old value |
| --- | --- |
| button/size/small/min-height | 32 |
| button/size/medium/min-height | 40 |
| button/size/large/min-height | 48 |
| text-field/size/small/height | 40 |
| text-field/size/medium/height | 48 |
| select/size/small/height | 40 |
| select/size/medium/height | 48 |
| select-option/min-height | 44 |
| action-menu/trigger/size | 40 |

## Node bindings changed by the pilot (old bindings)

| Nodes | Property | Old binding |
| --- | --- | --- |
| Button `39:393`, all 45 variants, Size=Small | padding L/R, T/B, gap, minHeight | space/3, space/1, space/1, button/size/small/min-height |
| … Size=Medium | same | space/4, space/2, space/1, button/size/medium/min-height |
| … Size=Large | same | space/5, space/3, space/1, button/size/large/min-height |
| Text Field `65:648`, 18 variants: root | itemSpacing | space/1 |
| … child `Input` | **height** (fixed, vertical sizing FIXED) | text-field/size/{small,medium}/height |
| Select `96:1129`, 18 variants: root | itemSpacing | space/1 |
| … child `Trigger` | **height** (fixed) | select/size/{small,medium}/height |
| Select/Option `95:734` (6) and the 8 options in Select/List `95:735` | padding T/B | space/2 |

Additional changes made during the pilot:

| Nodes | Property | Before | After |
| --- | --- | --- | --- |
| Select/Option `95:734` (6 variants) and options in Select/List | vertical sizing | Fixed 44 | Hug (min height from `select-option/min-height`) |
| Action Menu/Item `168:1572` (4 variants) | vertical sizing | Fixed 44 | Hug |
| Text Field `65:648`, all `Value cover` layers (18) | clip content | off | on |
| Text Field / Select `Input` / `Trigger` | counter-axis alignment | (not recorded; children were already centred) | Center |

Everything else (Icon Button, Text Button, Checkbox, Radio, Radio Group, Multi-select, Logo Container, Action Menu surface and items) is untouched by the pilot except through the re-pointed tokens above.
