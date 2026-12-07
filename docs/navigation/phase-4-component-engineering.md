# Left Navigation · Phase 4 · Component engineering (Direction 2A)

Status: **Phase 4 complete, waiting for Approval Gate 4.** Draft record, not committed to GitHub.
Date: 6 Dec 2026. Input: Gate 3 approval of 2A with panel heading = Heading/Group (14/20).

## Where

Figma file `1OLnZ429JTxcZNLf3Ch1U9`, page `_Exploration / Left Navigation` (`701:45`), section `743:10507` (review area, not published). Nothing was added to the production pages yet.

| Component | Node | Variants / properties |
| --- | --- | --- |
| Left Navigation/Rail Item | `743:10564` | Current (False/True) x State (Default, Hover, Pressed, Focus visible); props Label (text), Icon (instance swap, Material Design Icons) |
| Page Item | `743:10617` | same variant matrix; props Label, Show count (nested Badge, Count) |
| Left Navigation/Rail | `749:10802` | Current = Dashboard / Internal Exchange / External Exchange / Analytics / Settings / None; props Show pages button, Show Internal Exchange, Show External Exchange, Show Analytics, Show Settings |
| Left Navigation/Pages Panel | `749:10803` | props Title (text, Heading/Group 14/20), Show powered by; nested Page Items, Hide pages Icon Button, Powered-by lock-up |
| Left Navigation (composite) | `749:11114` | Pages = Shown / Hidden / None |
| Verification screens | `753:12321` | Orders (Shown), Orders (Hidden), Global Dashboard (None), composed from instances |

Reused existing components: Icon Button (`54:182`), Badge (`260:60`), Powered by (`151:8073`), Material Design Icons (library), Data Table clone for the screens.

## Tokens added (additive; nothing existing changed)

20 Component variables in collection Component, all aliases to Semantic tokens: `left-nav/rail/background`, `.../rail/item/{text,icon}/{default,current}`, `.../rail/item/background/{hover,pressed,current}`, `.../rail/item/focus`, `left-nav/panel/{background,title}`, `.../panel/item/{text/default,text/current,background/{hover,pressed,current},indicator,focus}`, `.../panel/toggle/{icon,border}`. Code syntax `var(--vc-left-nav-...)`.
Text style added: `Label/Status strong` (12/16 Semi Bold) for the current rail label.
Not changed: Primitives, Semantic, Brand, Density, existing components and styles.

## Behaviour carried into the components
- Rail destinations: links with `aria-current`; Settings pinned to the bottom; role visibility = hide, never disable.
- Panel: `<nav>` named after the domain; hide/show buttons carry `aria-expanded`/`aria-controls`; no menu/tab roles.
- Current cues: tab shape (white, inverse corners), dark icon, heavier label (rail); tint + 3 px accent bar + Heading/Group label (page).

## Open for Phase 5
Contrast of the white tab vs canvas is 1.08:1 (shape and the heavier label carry the state); Dark appearance, custom brand, Compact/Spacious density, tablet/mobile behaviour (768/1024), keyboard and focus-order spec, reduced motion.
