# Writing and reviewing DSM pages

The Design System Manual (`apps/dsm`) is the documentation site. This page says how a page is registered, how its review label is set, and what to check before it goes up. The site is a static build with hash routes, so every page and every section has a stable address.

## Addresses

| Address | Shows |
| --- | --- |
| `#/buttons/button` | a page |
| `#/buttons/button/types-and-sizes` | a section of that page (scrolls to it and focuses its heading) |

A section address is the page id plus the section's slug. The slug comes from the section title (`Section title="Types and sizes"` → `types-and-sizes`); pass `id` to `Section` to set it. A new page needs an entry in `apps/dsm/src/lib/docs.ts` and a component in the `PAGES` map in `apps/dsm/src/App.tsx`. An unknown page falls back to the overview; an unknown section shows its page.

## The registry (`lib/docs.ts`)

One entry per page: `id`, `label`, `group`, then optionally `status`, `statusNote`, `summary`, `use`, `avoid`, `exports`, `source` and `figma`. The page header reads it, so every component page gets the same "At a glance" panel and the same review label with no per-page code. The sidebar and the component index are generated from it.

## Review labels

| Label | Meaning | Set it when |
| --- | --- | --- |
| Design approved | The design owner approved the decisions | `docs/handoff.md` records the approval |
| Approved, open items | Approved, with a recorded open item | an approval **and** an open item are both recorded; name the item in `statusNote` |
| Awaiting review | Built from Figma; no approval recorded | the page is new, or an approval has not been recorded yet |

Labels follow `docs/handoff.md`, never an author's opinion. When the handoff changes, change the label in the same pull request. Token values are provisional on every page until the four themes are reviewed, whatever the label says.

## Page shape

Component pages follow one order: header (title, label, intro, At a glance), **Playground** (a live example in the real component; a suffix such as "Playground: transfer orders" is fine when the example needs a name), variants and states, **Contrast** (measured in the active theme), **Tokens**, **Usage** (import and code), then **Keyboard and accessibility**. Open design questions go last. Section titles use US spelling, as the token names do (Color, Behavior), and the last section is always named **Keyboard and accessibility**, except where a page needs a different heading for different content. Use the library component, imported from `@vcube/ui`, never a copy.

## Public repository checklist

The repository is public, and the built site is generated from it. Before opening a pull request:

- Example data is synthetic: invented names, SKUs, facilities, quantities and dates. No production records, customer names or artwork.
- No internal product rules, pricing, partner names, credentials, tokens, unreleased plans, or email addresses. Describe the component, not the business logic around it.
- Figma links carry a node id only. Do not copy comments, review threads or private file names.
- `npm run build` and grep the output: `apps/dsm/dist` should hold only `index.html`, `favicon.svg` and `assets/`.

## Checks

```bash
npm test && npm run build
npm run preview                                   # terminal 1
npm run verify                                    # terminal 2: the whole browser suite, including docs_checks.py
python3 tools/verify/run_docs.py http://localhost:4173/   # the documentation checks on their own
```

Publishing is a separate decision: see [deploy.md](deploy.md). The site sets `noindex`.
