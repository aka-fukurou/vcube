# VCube Design System V2

Repository for the VCube Design System V2: tokens (`--vc-*`), a React + TypeScript component library, and an interactive HTML DSM.

## Division of labor
- Claude Chat leads Figma edits.
- Claude Code leads repository implementation.

## Current milestone
- Title/Page: Bold 36/47.
- Title/Page Compact: 24/32, keeping the existing V2 weight.
- The remaining V2 font sizes are approved.
- The five supplied color anchors are fixed. The revised ramps await Tony's visual approval, so treat ramp values as provisional.

## Subagent routing
Project subagents live in `.claude/agents/`. The main session coordinates the work, owns shared configuration (CLAUDE.md, `.claude/`, package/build config) and the final PR. Delegate only when a specialist adds value; small changes are faster done directly.

| Agent | Use for |
| --- | --- |
| `vcube-foundations` | Approved Figma foundations -> three-tier token JSON, `--vc-*` CSS, Tailwind mappings; missing-token requests |
| `vcube-components-dsm` | React + TypeScript components and the interactive HTML DSM |
| `vcube-accessibility-parity` | Independent review of a specific change: Figma/token parity, contrast, themes, keyboard, focus, responsive. Reports only |

Rules:
- One writer per file at a time. Do not run two agents that edit the same files in parallel.
- Give each agent the relevant Figma node (file key + node id), the files it may edit, and the decision from `docs/handoff.md`, so it does not repeat the full audit.
- Missing token found by `vcube-components-dsm`: it reports back; the lead routes it to `vcube-foundations`.
- `vcube-accessibility-parity` reports findings; the agent that owns the affected file fixes them.
- Pending visual values stay provisional until Tony approves them.

Note: `docs/handoff.md` was not present in the repository when this setup was made. Add it before delegating work that depends on it.
