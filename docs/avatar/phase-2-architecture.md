# VCube Avatar — Phase 2: Component strategy and architecture

Status: **Awaiting Approval Gate 2** · Date: 2026-12-07 · Builds on the approved Phase 1 (revision 1).
Nothing in this phase creates components, tokens or code. Visual values such as colour, overlap distance and exact typography are placeholders for Phase 3.

Inputs carried from Gate 1:

- Sizes 24 to 64 px, with no 20 px.
- No organization avatars; the Logo Container owns organization identity.
- Identity comes from SSO (name, email, optional photo).
- Presence is deferred because SSO provides no presence.
- Chat is a candidate use case for both person-to-person and person-to-AI conversations.
- Header height is 64 px.
- The legacy "VCube" library Avatar and Profile will be deprecated.

---

## 1. Component family

| # | Component (Figma name) | Kind | Build status | Responsibility |
|---|---|---|---|---|
| 1 | **Avatar** | Foundational, presentational | **v1** | Shows one identity (person or AI) as an image, initials or icon. No interaction states |
| 2 | **Avatar/Identity** | Composite pattern | **v1** | Avatar + name + optional secondary line (role, email, status text). Works for people and AI |
| 3 | **Profile Button** | Composite control (Components / Buttons, next to Notification Button) | **v1** | Header trigger for the account menu. Owns the button semantics, states, target size and focus ring. Composes Avatar or Avatar/Identity and opens Action Menu/Surface |
| 4 | **Avatar/Group** | Composite | **Specified now, build gated** on a confirmed collaboration or chat-participants surface | Overlapping stack + "+N" overflow, with one accessible name |
| 5 | Presence indicator | Slot on Avatar | **Specified now, build gated** on a confirmed real-time presence source | Status mark at the bottom-end of the avatar |
| — | Data Table/Cell content/**Person** | New cell content (no change to existing cells) | **v1** (Phase 4 approval) | Avatar/Identity inside a table cell. The existing "Primary and secondary" cell stays unchanged |

Why this split:

- Interaction lives only in Profile Button (and in a future interactive Group). This follows the existing ownership model, where Notification Button composes Icon Button + Badge and the Logo Container owns its link.
- Avatar stays a pure picture, so it is safe in tables, lists, chat and menus without accidental tab stops.

### 1.1 Rejected alternatives

| Alternative | Why rejected |
|---|---|
| One monolithic Avatar with Interactive, Status, Group and Label properties | Variant explosion; mixes picture and control semantics; hard to keep accessible |
| Separate "AI Avatar" component | Duplicates size, image and fallback logic. AI is an identity type of the same picture, and an `Identity` property keeps one API |
| Shape as a free property | Shape carries meaning (circle = person, rounded square = AI). A free Shape property would let the two conflict, so shape is derived from Identity |
| Avatar inside Icon Button | Icon Button is a fixed 40 px circle with a 20 px glyph slot, so a 32 px avatar doesn't fit its anatomy |
| Adding an avatar to the existing "Primary and secondary" cell | That modifies a production component. A new cell content type composes instead |
| Using Tooltip for group overflow | Tooltip must not contain interactive content and is not suited to lists of people (its own spec says so) |

---

## 2. Dependency diagram

```mermaid
graph TD
  subgraph Foundations
    T1[size/24..64]:::tok
    T2[radius/full · radius/4..12]:::tok
    T3[color/surface · border · text]:::tok
    T4[Label/Status · Label/Control · Heading/Group · Label/Control Large · Title/Page Compact]:::tok
    T5[Focus/Ring · input/target/min-size]:::tok
    T6[density/*]:::tok
  end
  ICON[Material Icons: person · auto_awesome]
  AV[Avatar]
  ID[Avatar/Identity]
  PB[Profile Button]
  GR[Avatar/Group  — gated]
  PR[Presence slot — gated]
  CELL[Data Table/Cell content/Person]
  AM[Action Menu/Surface + Item  — existing]
  BD[Badge Dot  — existing]
  TT[Tooltip — existing]
  POP[Participant list / popover — NOT in DS]
  HDR[App header  — 64 px, not a DS component]

  T1 & T2 & T3 & T4 --> AV
  ICON --> AV
  PR -.-> AV
  BD -.candidate.-> PR
  AV --> ID
  AV --> GR
  ID --> CELL
  ID --> PB
  AV --> PB
  T5 --> PB
  PB --> AM
  PB --> HDR
  GR -.overflow needs.-> POP
  TT -.icon-only names only.-> PB
  T6 -.containers only.-> CELL
  classDef tok fill:#eef,stroke:#99c
```

**Dependencies that don't exist yet (flagged):**

- **Participant list / popover:** required for an *interactive* Group overflow.
- **App header:** not a DS component; Profile Button is placed by product layouts.
- **Action Menu/Surface:** has no non-interactive identity header region (see §7, Q3).

---

## 3. Size scale

| Figma size | px | Token | Initials style (proposal for Phase 3) | Fallback icon | Primary contexts |
|---|---:|---|---|---:|---|
| **X-small** | 24 | `size/24` | Label/Status 12/16 Medium | 16 | Data tables (all densities), activity rows, select options, inline mentions, Group |
| **Small** (default) | 32 | `size/32` | Label/Control 14 Medium | 20 | App header Profile Button, lists, assignments, chat messages, Group |
| **Medium** | 40 | `size/40` | Heading/Group 14 Semi Bold | 24 | Chat conversation header, account-menu identity, cards, Group (max) |
| **Large** | 48 | `size/48` | Label/Control Large 18 Medium | 24 | Team and user detail panels (replaces the legacy 48 px Avatar) |
| **X-large** | 64 | `size/64` | Title/Page Compact 24 Semi Bold | 32 | My Account / profile page |

Notes:

- The names align with Button (Small 32 / Medium 40 / Large 48), so a button and avatar of the same name share a height. All tokens already exist.
- **Visual size ≠ hit area.** Avatar never sets a target. Any interactive wrapper enforces at least `input/target/min-size` (Pointer 24 / Touch 44). Profile Button is always at least 44 × 44, the same as the Logo Container link in the same 64 px header.
- **Density:** Avatar size never changes with the density mode, matching Badge ("Label/Status at every density"). Containers choose the size. Tables use X-small in all densities: Compact rows give exactly 24 px of content height (row 32, cell padding 4 + 4). Surrounding gaps follow existing density tokens.
- **Responsive:** sizes don't scale by breakpoint. Layouts change composition instead. Profile Button shows Avatar + name + role at 1024 px and wider, and Avatar only below 1024, matching the Left Navigation breakpoints.

---

## 4. Properties and variants

### 4.1 Avatar (Figma)

| Property | Type | Values | Notes |
|---|---|---|---|
| Size | Variant | X-small, Small, Medium, Large, X-large | Default Small |
| Identity | Variant | Person, AI | Shape is derived: Person = circle (`radius/full`); AI = rounded square (radius scales by size; Phase 3) |
| Content | Variant | Image, Initials, Icon | AI allows Icon only (no faces, no initials, per Gate 1) |
| Initials | Text | "PR" | Designers type initials; Figma cannot derive them |
| Icon | Instance swap | Default `person` (Person), `auto_awesome` (AI) | Preferred values limited to approved identity icons |
| Image | Image-fill override | — | Replace the fill on the image layer; crop is always Fill, centred |
| Show presence | Boolean | — | **Reserved, hidden** until presence is approved |

Variant count: Person 3 contents × 5 sizes + AI 1 × 5 = **20 variants**.

Identity colour, if Phase 3 chooses a coloured direction, is added as a Phase 4 property on Initials only. It is not a new axis on every variant.

### 4.2 Avatar/Identity (Figma)

| Property | Type | Values |
|---|---|---|
| Size | Variant | Small (X-small avatar, single line Body/Compact 14/20), Medium (Small avatar, name Heading/Group 14/20 + secondary Meta/Default 12/16, matching the current header block), Large (Medium avatar, name Heading/Section 18 + secondary Body/Compact 14) |
| Name | Text | "Priya Raman" |
| Show secondary | Boolean | Default on for Medium and Large |
| Secondary | Text | "Inventory planner" / "AI assistant" / "Former user" |
| Avatar | Nested instance (exposed) | Identity, Content, Initials, Icon pass through |

Horizontal only in v1. A vertical layout is only for a profile page, which is not in scope. The name and secondary line are one line each; overflow behaviour is in §5.6.

### 4.3 Profile Button (Figma)

| Property | Type | Values |
|---|---|---|
| Layout | Variant | Avatar only, Avatar and name |
| State | Variant | Default, Hover, Pressed, Focus visible (no Disabled: the account menu is always available) |
| Expanded | Variant | False, True (independent of State, matching Action Menu and Notification Button) |
| Accessible name | Text | Documentation of the name code must produce (Notification Button precedent) |
| Avatar / Identity | Nested instances (exposed) | — |

### 4.4 Avatar/Group (spec only)

| Property | Values |
|---|---|
| Size | X-small, Small, Medium (Large and above don't stack; Atlassian restricts groups to medium/small) |
| Max visible | Default **4** slots *including* "+N" (Primer 2–4, Atlassian 5, Fiori ≤ 6). Range 2–6 |
| Overflow | "+N", with N = total − (max − 1); "99+" cap; Label/Status style on a neutral avatar |
| Ring | 2 px ring in `color/surface/default` around each member (same approach as `badge/cutout`) |
| Order | DOM order = visual order = priority order supplied by the feature. Earlier members sit above later ones. Mirrored in RTL |

### 4.5 Code API (proposal; finalised in Phase 6 and implemented in Phase 7)

```ts
type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';          // 24 | 32 | 40 | 48 | 64

interface AvatarProps {
  name?: string;               // display name: source of initials and default accessible name
  src?: string;                // image URL (SSO/IdP photo or uploaded)
  initials?: string;           // optional override, e.g. server- or user-provided
  identity?: 'person' | 'ai';  // default 'person'; drives shape and allowed content
  size?: AvatarSize;           // default 'sm'
  decorative?: boolean;        // true when a visible name is adjacent → hidden from AT
  colorKey?: string;           // stable immutable ID, only if Phase 3 adopts identity colour
  icon?: React.ReactNode;      // AI agent icon override (approved set only)
  className?: string;
}

interface AvatarIdentityProps { size?: 'sm' | 'md' | 'lg'; name: string; secondary?: string; avatar: Omit<AvatarProps, 'name' | 'size' | 'decorative'>; }

interface ProfileButtonProps { name: string; role?: string; avatar: Omit<AvatarProps, 'size' | 'decorative'>; expanded: boolean; onClick(): void; }

interface AvatarGroupProps { items: AvatarProps[]; size?: 'xs' | 'sm' | 'md'; max?: number; label: string; /* e.g. "Participants" */ }
```

Deliberately **omitted**, to avoid conflicting props:

- `shape`: derived from `identity`.
- `fallback`: the order is fixed.
- `alt`: `name` + `decorative` cover both cases without empty-string conventions.
- `status`: reserved until presence is approved.

---

## 5. Behaviour specification

### 5.1 Fallback hierarchy (runtime)

| Step | Condition | Renders |
|---|---|---|
| 1 | `src` present and loaded | Image, object-fit cover, centred. A neutral surface sits behind it so transparent PNGs don't vanish |
| 2 | `src` absent, loading, or failed (`error`, 404, decode failure) | Initials, if derivable (§5.2) |
| 3 | No usable initials | Generic icon: `person` for Person, `auto_awesome` for AI |

- **Loading.** Render step 2/3 immediately and swap to the image on `load`. There is no per-avatar spinner or skeleton. Fixed dimensions mean no layout shift. Any cross-fade is ≤ 150 ms and none under `prefers-reduced-motion`.
- **Failed images.** Don't retry in a loop. Remember the failure per URL for the session.
- **Image performance.** Request a source sized to the rendered size ×2 for HiDPI, use `loading="lazy"` below the fold, and `decoding="async"`. The Primer GitHubAvatar precedent is to load smaller images by size.
- **AI.** Always step 3 with an AI icon. Never an image of a face, never initials.

### 5.2 Initials

| Rule | Behaviour |
|---|---|
| Source | `initials` prop wins. Otherwise derive from `name` (display name as supplied by the IdP; never reorder name parts) |
| Normalise | Trim; collapse whitespace; drop parenthetical suffixes ("(Contractor)"); if the name is an email, use the local part split on `.` `_` `-` |
| Segment | Split into words on Unicode whitespace; keep words starting with a letter (`\p{L}`); count user-perceived characters with `Intl.Segmenter` (graphemes), never code units |
| Cased scripts (Latin, Cyrillic, Greek, Armenian) | First grapheme of the first word + first grapheme of the last word; one word gives one letter (no "PR" from "Priya"). Uppercase with the user's locale (Turkish i → İ) |
| RTL scripts (Arabic, Hebrew) | Same two-word rule, rendered with `dir="auto"`, letters in isolated form |
| Scripts where abbreviation is not conventional (CJK, Hangul, Thai, Indic and others) | **One** grapheme: the first character of the display name as supplied. If the IdP or user provides a preferred short form, use `initials` |
| No letters (digits only, emoji only, empty) | No initials → icon |
| Length | Maximum **2** graphemes. Never 3 |
| Duplicate initials | Accepted. Avatars are not unique identifiers; the visible name or accessible name disambiguates. Colour, if adopted, is a secondary cue only |

### 5.3 Identity colour (conditional on Phase 3)

- If a coloured direction is chosen, assign colour by hashing a **stable immutable user ID**, not the name or email, which can change. The result maps into a fixed palette of 6–8 pairs, giving the same colour in every session and on every device.
- The palette is **independent of the Brand mode**, so white-label themes never recolour people. Every pair must reach 4.5:1 for initials in Light and Dark.
- AI never uses the person palette.
- Neutral (`color/surface/subtle` + `color/text/secondary`) is the fallback, and is used for icon avatars.

### 5.4 Lifecycle states

| User state | Avatar | Text |
|---|---|---|
| Active | Normal | Name |
| Inactive or deactivated | Normal (no greying: state is never shown by colour alone) | Secondary line or suffix "Inactive" |
| Deleted | Generic person icon, neutral; stored photo is not shown (privacy) | "Former user", or the retained name if retention policy allows |
| Unassigned (table) | **No avatar.** Existing Empty preset "—", so it doesn't imply a person | — |
| Unknown or missing name | Icon | Context label, e.g. "Unknown user" |

### 5.5 Interactive behaviour

- **Avatar:** never interactive and never focusable. No hover or pressed styles, so it doesn't look like a button.
- **Profile Button:**
  - `<button aria-haspopup="menu" aria-expanded>` in the 64 px header, last item after the Notification Button.
  - At least 44 × 44, with Focus/Ring on keyboard focus only.
  - Opens Action Menu/Surface with *My account* and *Sign out*. Esc closes the menu and returns focus to the button.
  - *Avatar and name*: the accessible name comes from the visible text, which satisfies 2.5.3 Label in Name, and the avatar is decorative.
  - *Avatar only*: `aria-label="Account menu, Paul Smith"`. A Tooltip may repeat the name for pointer users.
- **Avatar/Group:**
  - *Static*: no tab stop, and one accessible name such as "Participants: Priya Raman, Marcus Feld, Dana Okafor and 2 others". Members are not individually focusable and have no per-avatar hover tooltips in v1.
  - *Interactive*: the whole group is one button that opens a participant list owned by the feature. That list depends on a popover pattern that doesn't exist yet.
- **Chat:**
  - Avatars are decorative beside the author name.
  - Show the avatar on the first message of a consecutive run only.
  - AI messages always show the AI avatar, the agent name, and an "AI" text label.

### 5.6 Text truncation (Avatar/Identity)

- **In tables:** follow the existing Data Table rule. Prefer wrap. Truncate only with the focusable full-value Tooltip the table spec already defines.
- **In the header:** the name truncates at a max width with ellipsis. The full name remains available as the button's accessible name and through *My account*.
- **Elsewhere:** never truncate the secondary line before the name.

### 5.7 Presence (gated spec)

- **Source:** a real-time chat or connection service. SSO provides no presence.
- **Unknown or stale presence:** hide the indicator. This is the Notification Button rule: "never show a stale number".
- **Size:** none on X-small (Fiori/Fluent guidance). From Small up, a mark at the bottom-end with a 2 px surface cutout, mirrored in RTL.
- **States:** Available, Away, Busy, Offline. They must differ by shape or glyph as well as colour, and the state is also in text (accessible name and Identity secondary line).
- **Open:** whether this extends Badge Dot (new appearances) or becomes a small new component. Badge Dot today has only Neutral, Accent and Attention, and no success or warning appearance.

---

## 6. Use-case mapping

| Use case | Component | Size | Interactive | Accessible treatment | Status |
|---|---|---|---|---|---|
| Current user in app header | Profile Button | Small (32) in 44+ target | Yes | Name from visible text; avatar decorative | v1 |
| Account menu identity | Avatar/Identity (if Q3 = yes) | Medium (40) | No | Decorative avatar | v1 / Q3 |
| My Account page | Avatar | X-large (64) | No (photo editing out of scope) | `name` label | v1 |
| Table owner, assignee, approver | Data Table/Cell content/Person | X-small (24) | No (row owns interaction) | Decorative avatar | v1 |
| Activity history | Avatar/Identity Small + event text | X-small (24) | No | Decorative | v1 pattern |
| User selection (assign) | Avatar inside Select/Multi-select option | X-small (24) | Option owns it | Decorative | **Needs Q4** (touches existing Select components) |
| AI recommendation or action | Avatar Identity=AI + "AI" text | X-small or Small | No | "Inventory Planning AI, AI assistant" | v1 |
| Chat messages (person or AI) | Avatar + author line | Small (32) | No | Decorative beside name | v1 (if chat proceeds) |
| Chat conversation header | Avatar/Identity Medium (1:1) or Avatar/Group (many) | Medium (40) / Small | Group may open a participant list | Group accessible name | Group gated |
| Collaboration participants on an exchange | Avatar/Group | Small (32) | Optional | Group accessible name | Gated |
| Notifications | — (keep type icons) | — | — | — | Not used |
| Organization identity | Logo Container | — | — | — | Out of scope |

---

## 7. Open questions for Gate 2

1. **Profile Button placement.** Is "Profile Button" in *Components / Buttons*, next to Notification Button, the right home and name? Alternative: `Avatar/Button`.
2. **AI shape.** Is a rounded square for AI acceptable? It follows Primer's documented "square = bots / non-human" convention, and is unambiguous now that organization avatars are out of scope.
3. **Account menu identity header.** Action Menu/Surface has no static header region. Choose one:
   - (a) no identity header; the name is visible in the button on desktop, or
   - (b) extend Action Menu/Surface with an optional header. This modifies an existing component and needs approval.

   (b) is useful on tablet and mobile, where only the avatar shows.
4. **User-selection options.** Adding a leading avatar to Select/Option and Multi-select/Option modifies existing production components. Approve in principle for Phase 4, or keep assignment text-only?
5. **Avatar/Group default.** Is 4 visible slots, including "+N", acceptable?
6. **Initials for CJK and other non-abbreviating scripts.** Is one grapheme acceptable, or should those users always get the icon unless a preferred short form is supplied?

---

## 8. Trade-offs summary

| Decision | Benefit | Cost |
|---|---|---|
| Interaction only in Profile Button and Group | Avatar safe everywhere; no stray tab stops | One more component (Profile Button) |
| Identity as a variant (not a separate AI component) | One API; same sizes and fallbacks | AI variants restrict Content (documented) |
| No density scaling | Predictable; matches Badge precedent | Spacious tables show a small avatar in a tall row (acceptable) |
| Group and Presence specified but gated | No speculative build; API stays non-breaking | Chat team must confirm before Phase 4 includes them |
| New Person cell instead of editing Primary and secondary | Protects production component | Two similar cell types (documented when to use which) |
