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

The Cover, Buttons, Forms and Navigations pages existed before V2 work. Buttons, Forms and Navigations are empty and reserved for components.

### Variable collections

| Collection | ID | Modes (id) | Count |
| --- | --- | --- | --- |
| Primitives | `VariableCollectionId:7:45` | Value (`7:0`) | 138 (matches code since the 30 Nov sync; includes the unused `color/magenta/*` ramp, kept on purpose as an alternative test brand) |
| Brand | `VariableCollectionId:7:170` | VCube (`7:1`), Custom (`7:2`) | 11 |
| Semantic | `VariableCollectionId:7:182` | Light (`7:3`), Dark (`7:4`) | 76 |
| Component | `VariableCollectionId:7:259` | Value (`7:5`) | 5 |

Text styles (12): Title/Page (Bold 36/47), Title/Page Compact (Semi Bold 24/32), Heading/Section, Heading/Group, Body/Reading, Body/Compact, Label/Control, Label/Status, Data/Value, Data/Value strong, Data/Metric, Meta/Default. Effect styles: Elevation/Overlay, Elevation/Modal, Focus/Ring.

Every variable carries web code syntax `var(--vc-…)`. Color primitives and the Brand collection are hidden from publishing and have no scopes. The library is **not published** yet.

## Last sync

**30 Nov 2026**, Figma → code, baseline `{"count":230,"fnv":"0x7701c773"}`. Read-only Figma nodes used:

| What | Node |
| --- | --- |
| Text style `Title/Page` (Bold 36/47) | `S:baaea56b6aa4e6fb5468db5884d89d453e935365,` |
| Text style `Title/Page Compact` (Semi Bold 24/32) | `S:2f7bb1cdebdf88e90b0c4a390df67a66a5783f2b,` |
| Collections: Primitives, Semantic | `7:45`, `7:182` |
| Review specimens: primitive ramps, page titles | `23:45`, `24:45` |
| Foundations page (entry link, node-id 3-107) | `3:107` |

Next sync: compare against this baseline; anything that differs is a Figma change since 30 Nov.

## Parity check

1. In code, run `npm run figma:checksum`. The committed JSON gives `{"count":230,"fnv":"0x7701c773"}`, the **baseline since the 30 Nov 2026 sync** (Figma verified equal that day). Any later difference means Figma or the JSON changed.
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

- **Focus ring:** Focus/Ring is two drop shadows with spread. Spread only renders when the element has **Clip content** on. The surface-colored gap must be the later effect in the list, because later effects draw on top.
- **Tabular figures:** the Plugin API can read OpenType features but can't set them, so this was done by hand on the `Data/*` text styles: Edit style → Type settings → Details → Numbers → Style → **Monospace uppercase/lining** (Figma's name for `tnum`). Verified 30 Nov: `TNUM` is on for every layer using the three styles. Code sets `tabular-nums`.
- **Theme modes:** a frame needs both modes set, Brand and Semantic. A frame with Dark set will also render its text labels in Dark, so put the mode on a swatch wrapper rather than on a cell that holds documentation text.
