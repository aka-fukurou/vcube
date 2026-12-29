# Keeping Figma and code in sync

Figma is the design source of truth for token **values**. The JSON in `packages/ui/tokens/` is the source of truth for **code**. Change values in Figma first, then mirror them in JSON. Never edit `packages/ui/src/generated/*`.

## V2 Figma file

[VCube Design System](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=3-107) (file key `1OLnZ429JTxcZNLf3Ch1U9`)

| Page / section | Node | Link |
| --- | --- | --- |
| Foundations (page) | `3:104` | [open](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=3-104) |
| Token architecture (section, includes the button trace) | `12:45` | [open](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=12-45) |
| Color | `9:45` | [open](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=9-45) |
| Typography | `10:45` | [open](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=10-45) |
| Spacing & shape | `11:45` | [open](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=11-45) |
| Foundations QA (page) | `8:45` | [open](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=8-45) |
| Review: primitive ramps, 30 Nov revision | `23:45` | [open](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=23-45) |
| Review: page titles, 30 Nov revision | `24:45` | [open](https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=24-45) |

The earlier QA specimens (`8:46`) and verification results (`16:45`) are no longer in the file.

Pages (17 Dec 2026): Cover, Foundations, Components / Avatar, Components / Branding, Components / Buttons, Components / Forms, Components / Cards, Components / Tables, Components / Menus, Components / Indicators, Components / Navigation, Components / Side panel, Patterns / Notifications, Patterns / Data Table, Templates / Page Template, then the internal pages _Foundations QA and _Documentation Framework, and the exploration pages _Exploration / Left Navigation, Page Template, Breadcrumbs, Avatar and Status Chip. The DSM navigation mirrors the component pages (Buttons, Forms, Menus, Branding, Cards, Tables, Indicators, Navigation, Patterns).

### Variable collections

| Collection | ID | Modes (id) | Count |
| --- | --- | --- | --- |
| Density | `VariableCollectionId:188:53` | Comfortable (default), Compact, Spacious | 19 (added 1 Dec 2026, density pilot) |
| Responsive | `VariableCollectionId:188:73` | Desktop (default), Tablet, Mobile | 4 |
| Input | `VariableCollectionId:188:78` | Pointer (default), Touch | 1 |
| Primitives | `VariableCollectionId:7:45` | Value (`7:0`) | 138 (matches code; includes the unused `color/magenta/*` ramp, kept on purpose as an alternative test brand) |
| Brand | `VariableCollectionId:7:170` | VCube (`7:1`), Custom (`7:2`) | 11 |
| Semantic | `VariableCollectionId:7:182` | Light (`7:3`), Dark (`7:4`) | 81 |
| Component | `VariableCollectionId:7:259` | Value (`7:5`) | 201 |

Text styles (14 in code): Title/Page (Bold 36/47), Title/Page Compact (Semi Bold 24/32), Heading/Section, Heading/Group, Body/Reading, Body/Compact, Label/Control, Label/Control underline, Label/Status, Label/Status strong, Data/Value, Data/Value strong, Data/Metric, Meta/Default. Effect styles: Elevation/Overlay, Elevation/Modal, Focus/Ring.

Every variable carries web code syntax `var(--vc-…)`. Color primitives and the Brand collection are hidden from publishing and have no scopes. Publication: the design owner reports on 18 Dec 2026 that the library components AI recommendation item, Breadcrumb, Delta indicator, Page Template, Side panel, Snackbar and Status chip (and, in code already, Navigation drawer and Avatar Button) are approved and published, and that Sheet is not. The Figma approval labels were updated to match; publication itself can't be verified from the Plugin API (it reports every component as current).

## Drift since the last sync (17 Dec 2026)

The Figma file is **not** in parity with the code: Figma holds 17 variables that are not in code. Rechecked on 29 Dec 2026, before the Progress bar sync: Figma read `{"count":491,"fnv":"0xcff36c27"}`; code read `{"count":474,"fnv":"0x2eec5dfd"}` (`npm run figma:checksum`). Figma without those 17 variables hashes to the code value, so the 474 code tokens match by name and value. The comparison below was first made on 17 Dec 2026.

A count and a hash cannot say what differs, so the comparison was repeated by name: every Figma variable was serialized with the snippet in [Parity check](#parity-check), each line was hashed, and the sets were compared against the lines generated from `packages/ui/tokens/*.json`. Result on 17 Dec 2026, before the sync below: 451 of 469 variables matched by name and value; 1 changed; 17 existed only in Figma; none existed only in code. After the sync: 452 match, 17 only in Figma.

| Variable | Figma | Code |
| --- | --- | --- |
| `Input / input/target/icon-button` | Pointer `40`, Touch `44` | none |
| `Responsive / responsive/breakpoint/min-width` | Desktop `1024`, Tablet `768`, Mobile `0` | metadata only |
| `Responsive / responsive/breakpoint/wide` | `1440` in every mode | none |
| `Semantic / elevation/shadow/key`, `elevation/shadow/ambient` | Light `#0F141C`, Dark `#000000` (raw hex) | none |
| `Data visualization / dataviz/series/1` to `5` | Light and Dark ramps of blue, teal, violet, magenta, neutral | none |
| `dataviz/axis-label`, `gridline`, `track`, `favorable`, `unfavorable` | aliases of semantic tokens | none (Delta indicator uses `color/status/success/icon` and `color/status/danger/icon`, which `favorable` and `unfavorable` alias) |
| `dataviz/emphasis`, `dataviz/de-emphasis` | raw hex in Dark (de-emphasis also in Light) | none |

- A new collection, **Data visualization** (Light, Dark; 12 variables), is in Figma only.
- The raw hex values in `Semantic` and `Data visualization` break the three-tier rule (semantic tokens alias only the brand slot or primitives), so `npm run tokens` would fail on them. Fix them in Figma first (alias a primitive) or decide an exception; do not sync them as they are.
- `color/status/neutral/background` (Light `neutral/100`) was the one changed value; it is synced (see Last sync).
- Text styles: Figma has 16, code 15. `Data/Metric Large` (Semi Bold 24/32) is not in code.
- Effect styles: Figma has 5 (Elevation/Raised, Overlay, Modal, Header scrolled, Focus/Ring); code has the first three as `shadow-raised`, `shadow-overlay` and `shadow-modal`. The Figma shadow color is `rgb(15 20 28)` and the code uses `rgb(16 21 28)` for Overlay and Modal (1/255, not visible). Focus/Ring differs on purpose (see Focus below).
- Nothing was changed in Figma or in the token files for this check. The full audit is in [audit-2026-12-17.md](audit-2026-12-17.md).

## Last sync

**29 Dec 2026, Progress bar**, Figma → code, baseline `{"count":477,"fnv":"0x27c8166e"}`: Component 201 (+`progress-bar/height`, `progress-bar/track/background`, `progress-bar/fill/background`). Figma reads `{"count":494,"fnv":"0x8b1b57f0"}`; without the 17 Figma-only variables below it hashes to the code value. Nodes: Progress bar `1495:3688` on `Components / Indicators`; File uploader section `1497:6684` on `Components / Forms` (see [uploader/phase-4-figma-implementation.md](uploader/phase-4-figma-implementation.md)). Published 29 Dec 2026.

Previous baseline:

**29 Dec 2026, Stepper and Tracker**, Figma → code, baseline `{"count":474,"fnv":"0x2eec5dfd"}`: Component 198 (+22 `progress/*`; all colors alias semantic tokens, sizes are raw px). Nothing else changed. Nodes on `Components / Indicators`: Stepper `1445:8421`, Stepper/Step `1444:1713`, Tracker `1445:8897`, Tracker/Milestone `1444:2196`, Tracker/Detail row `1443:1529`, Progress/Indicator `1443:1519`, Connector `1443:1524`, Segment `1443:1528`; documentation `1454:2303`.

Previous baselines:

**17 Dec 2026, Light neutral status background**, Figma → code, baseline `{"count":452,"fnv":"0xce3da292"}`: Semantic `color/status/neutral/background` Light changed from `neutral/50` to `neutral/100` (Dark stays `neutral/950`), matching Figma. Count unchanged. `npm test` 26/26, including the contrast pairings in all four themes.

Previous baselines:

**7 Dec 2026, Avatar**, Figma → code, baseline `{"count":452,"fnv":"0x76e8e538"}`: Semantic 92 (+8 `color/identity/{teal,violet,magenta,forest}/{background,text}`). Nothing else changed in variables; the Avatar components bind existing tokens. Text style `Label/Control Large` (18/24, 500) is now synced as `type.label.control-large` (it binds existing primitives). Verified equal in Figma and `npm run figma:checksum`. Nodes: page `Components / Avatar` `840:45` (Avatar `840:136`, Avatar/Identity `841:81`, Avatar/Group `841:136`), Avatar Button `844:1691` on `Components / Buttons`, Data Table/Cell content/Person `845:79959` on `Components / Tables`, Select/Option `95:734` and Multi-select/Option `455:56281` (Show avatar), Action Menu/Surface `168:1573` (Show identity header). Documentation `859:33530`, decision log `824:32845` (both in `_Documentation Framework`, section 14).

**7 Dec 2026, Left Navigation**, Figma → code, baseline `{"count":444,"fnv":"0xc489bc32"}`: Semantic 84 (+`color/surface/selected-hover`), Density 21 (+`density/table/cell/padding-x`, `-y`, already in Figma), Component 176 (+23 `left-nav/*`). Text style Label/Status strong added to code; `Label/Control Large` (Figma only, from other work) is not synced. Verified equal in Figma and `npm run figma:checksum`. Nodes: section Left Navigation `782:571` on `Components / Navigation` (Rail Item `743:10564`, Page Item `743:10617`, Rail `749:10802`, Pages Panel `749:10803`, Left Navigation `749:11114`, Powered by `777:2815`, Drawer Row `781:15357`, Menu Button `781:15430`).

Previous baselines:

**2 Dec 2026, Notification Button and Notification Center**, Figma → code, baseline `{"count":418,"fnv":"0xbd67f886"}`: Semantic 81 (+`color/status/danger/emphasis`), Component 153 (+25: `badge/*`, `tooltip/*`, `tab/*`, `notification-button/*`, `notification-center/*`, `notification-item/*`). Verified equal in Figma and `npm run figma:checksum`. Nodes:

| What | Node |
| --- | --- |
| Page `Components / Indicators`: Badge, Tooltip | `260:45` (sets `260:68`, `260:70`) |
| Page `Components / Navigation`: Tabs/Tab, Tabs | `262:88` (`262:138`, `262:139`) |
| Notification Button (page `Components / Buttons`) | `263:344` |
| Page `Patterns / Notifications`: Task item, Update item, Notification Center, prototype, examples, documentation | `267:459` (`267:733`, `267:815`, `268:1142`, `272:660`, `275:1986`, `277:3643`) |

**1 Dec 2026, Card and Data Table**, Figma → code, baseline `{"count":392,"fnv":"0xf698e1c6"}`: the density pilot plus `radius/16`, `radius/large`, `color/border/on-raised` (used by Card) and the effect style Elevation/Raised (`shadow-raised`). Verified equal in Figma and `npm run figma:checksum`.

- **Card** was designed in Figma by another author (page `Components / Cards` `207:45`, set `215:80`, Card/Header `233:1347`, Card/Footer `211:62`); code follows it, API as written in its description.
- **Data Table** was built in Figma for this change (page `Components / Tables` `262:45`: Header cell `262:75`, Cell `262:80`, Actions cell `262:81`, Header row `263:350`, Row `264:117`, Data Table `264:118`, Stacked item `264:236`, usage `267:816`, review `267:835`). It binds semantic and density variables directly, like Card, so it adds no variables.
- **Not synced on purpose (then):** Badge, Tooltip, Tab and Notification Center tokens were in progress elsewhere; synced on 2 Dec 2026 (above).

Previous baselines:


**1 Dec 2026, Density & Responsive pilot**, code ↔ Figma, baseline `{"count":389,"fnv":"0xe69089c7"}` (Primitives 146 with the new `size/*`, Brand 11, Semantic 80, Density 19, Responsive 4, Input 1, Component 128). Verified equal in Figma and `npm run figma:checksum` after the last change. Nine component size tokens now alias density tokens (see [density-responsive-proposal.md](density-responsive-proposal.md)). Nodes:

| What | Node |
| --- | --- |
| `Foundations / Density & Responsive` (header, how-to, 3 × 3 matrix, inheritance, touch, Card and Data Table drafts) | `193:45` (matrix `193:53`) |
| Rollback record of every binding the pilot changed | [figma-snapshots/2026-12-01-pre-density.md](figma-snapshots/2026-12-01-pre-density.md) |

Previous baseline (before the pilot):


**1 Dec 2026**, Figma → code, baseline `{"count":357,"fnv":"0x79cc39f7"}` (Primitives 138, Brand 11, Semantic 80, Component 128). Findings by component are in [audit-2026-12-01.md](audit-2026-12-01.md). Read-only Figma nodes used:

| What | Node |
| --- | --- |
| Page `Components / Buttons`: Button, Icon Button, Text Button | `3:105` (sets `39:393`, `54:217`, `84:273`) |
| Page `Components / Forms`: Text Field, Select, Multi-select, Checkbox, Radio, Radio Group | `3:106` (sections `65:167`, `95:681`, `136:3471`, `120:2217`, `123:2757`) |
| Page `Components / Menus`: Action Menu | `3:107` (section `168:1551`, trigger set `168:1773`, surface `168:1573`, item `168:1572`, review board `173:541`) |
| Page `Components / Branding`: Logo Container | `151:10096` (section `151:10097`, component set `157:173`, spec `151:10293`) |
| Page `Foundations` | `3:104` |
| Text styles `Title/Page`, `Title/Page Compact`, `Label/Control underline` | `S:baaea56b…`, `S:2f7bb1cd…`, `S:b1ed40aa…` |
| Collections: Primitives, Brand, Semantic, Component | `7:45`, `7:170`, `7:182`, `7:259` |

Earlier sync, **30 Nov 2026**: 230 variables, `0x7701c773` (the 230 are byte-identical in the 1 Dec baseline).

Next sync: compare against the 1 Dec baseline; anything that differs is a Figma change since then.

## Parity check

1. In code, run `npm run figma:checksum`. The committed JSON gives `{"count":357,"fnv":"0x79cc39f7"}`, the **baseline since the 1 Dec 2026 sync** (Figma verified equal that day). Any later difference means Figma or the JSON changed. Text styles and effect styles are not in the checksum; compare them by hand.
2. In Figma, run this read-only snippet through the Plugin API (Figma MCP `use_figma`). The two results must match.

```js
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const cName = {}, mName = {};
for (const c of cols) { cName[c.id] = c.name; for (const m of c.modes) mName[m.modeId] = m.name; }
const all = await figma.variables.getLocalVariablesAsync(); const byId = {}; for (const v of all) byId[v.id] = v.name;
const toHex = c => '#' + [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const lines = all.map(v => {
  const parts = Object.entries(v.valuesByMode).map(([m, val]) => [mName[m], (val && typeof val === 'object' && val.type === 'VARIABLE_ALIAS') ? '@' + byId[val.id] : (v.resolvedType === 'COLOR' ? toHex(val) : String(val))]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  return `${cName[v.variableCollectionId]}|${v.name}|` + parts.map(([m, x]) => `${m}=${x}`).join(';');
}).sort();
const s = lines.join('\n');
let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
return { count: all.length, fnv: '0x' + h.toString(16), len: s.length };
```

If they differ, export the variables (names, modes, values, aliases) and diff them against the JSON before changing anything.

## Figma gotchas found while building

- **Density has no `max()`:** a Figma variable can't take the larger of two values, so the 44px touch floor (`input/target/min-size`) can't raise a Compact control in Figma. Code does it with CSS `max()`. Design touch frames in Comfortable or Spacious, or annotate the hit area (the Density & Responsive section shows how).
- **A min height only works on a hugging frame:** Select/Option and Action Menu/Item were fixed-height boxes, so binding `minHeight` did nothing until vertical sizing was set to Hug (done in the pilot). Check `layoutSizingVertical` before binding a density height.
- **Text Field long values:** `Value cover` is absolutely positioned with Stretch constraints; it now clips its content (it didn't, so long values ran past the border).
- **Named versions can't be saved through the Plugin API,** and branching needs an Organization plan. Before broad changes, record the bindings you will change in `docs/figma-snapshots/` (and name a version by hand if you want one in Figma's history).

- **Focus ring:** Focus/Ring is two drop shadows with spread. Spread only renders when the element has **Clip content** on. The surface-colored gap must be the later effect in the list, because later effects draw on top.
- **Tabular figures:** the Plugin API can read OpenType features but can't set them, so this was done by hand on the `Data/*` text styles: Edit style → Type settings → Details → Numbers → Style → **Monospace uppercase/lining** (Figma's name for `tnum`). Verified 30 Nov: `TNUM` is on for every layer using the three styles. Code sets `tabular-nums`.
- **Theme modes:** a frame needs both modes set, Brand and Semantic. A frame with Dark set will also render its text labels in Dark, so put the mode on a swatch wrapper rather than on a cell that holds documentation text.
