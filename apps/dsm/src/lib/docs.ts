/**
 * The documentation registry: every page of the manual, its group, its review status and the facts the
 * "At a glance" panel shows. Statuses come from docs/handoff.md (the record of what the design owner approved), not from
 * this file's author. Update both together.
 */

/** `approved`: the design decision was approved. `open-items`: approved, but a recorded open item remains. `review`: built to Figma, no approval recorded. */
export type DocStatus = 'approved' | 'open-items' | 'review';

export const STATUS_LABEL: Record<DocStatus, string> = {
  approved: 'Design approved',
  'open-items': 'Approved, open items',
  review: 'Awaiting review',
};

export const STATUS_HELP: Record<DocStatus, string> = {
  approved: 'The design owner approved the design decisions in the record (docs/handoff.md). Token values are still provisional until the four themes are reviewed in this manual.',
  'open-items': 'Approved, with at least one recorded open item (listed in the page note). Read the note before relying on the affected detail.',
  review: 'Built from the Figma file, but no design approval is recorded yet. Treat the guidance as a draft and expect it to change.',
};

export interface DocPage {
  id: string;
  label: string;
  group: string | null;
  status?: DocStatus;
  /** What the status rests on, and any open item. */
  statusNote?: string;
  /** One sentence: what it is for. */
  summary?: string;
  use?: string;
  avoid?: string;
  /** Public exports from `@vcube/ui`. */
  exports?: string;
  /** Source folder in this repository. */
  source?: string;
  /** Figma node (colon form) and the label to show. */
  figma?: { node: string; label: string };
}

const C = 'packages/ui/src/components/';

export const DOCS: DocPage[] = [
  { id: 'overview', label: 'Overview', group: null },
  { id: 'getting-started', label: 'Getting started', group: null },
  { id: 'components', label: 'Component index', group: null },
  { id: 'guidelines', label: 'Guidelines', group: null },
  { id: 'accessibility', label: 'Accessibility', group: null },
  { id: 'status', label: 'Figma sync status', group: null },

  { id: 'foundations/tokens', label: 'Tokens', group: 'Foundations', status: 'review', statusNote: 'Every token in code matches Figma by name and value (29 Dec 2026 baseline, 474 / 0x2eec5dfd). Figma also has 17 variables that are not in code yet (491 / 0xcff36c27); see Figma sync status. Values stay provisional until the design owner reviews the four themes in this manual.', summary: 'The three-tier token model and the naming rule from Figma path to CSS variable to Tailwind utility.', source: 'packages/ui/tokens/' },
  { id: 'foundations/colors', label: 'Colors', group: 'Foundations', status: 'open-items', statusNote: 'Ramps and anchors approved on 30 Nov 2026. Open: the Dark primary-button fill, the Info status hue, and the Light success refinement.', summary: 'Primitive ramps, the brand slot, and the semantic colors every component binds.', figma: { node: '3:104', label: 'Foundations' }, source: 'packages/ui/tokens/' },
  { id: 'foundations/typography', label: 'Typography', group: 'Foundations', status: 'approved', statusNote: 'All V2 font sizes and the two page titles were approved on 30 Nov 2026.', summary: 'Inter, the text styles as type-* utilities, and the two page titles.', figma: { node: '3:104', label: 'Foundations' }, source: 'packages/ui/tokens/' },
  { id: 'foundations/spacing-shape', label: 'Spacing & shape', group: 'Foundations', status: 'review', statusNote: 'The 6 px control and 8 px container radius is still waiting for the design owner.', summary: 'A 4 px spacing rhythm, radius, borders and elevation.', figma: { node: '3:104', label: 'Foundations' }, source: 'packages/ui/tokens/' },
  { id: 'foundations/density-responsive', label: 'Density & Responsive', group: 'Foundations', status: 'open-items', statusNote: 'Approved as recommended on 1 Dec 2026 with provisional values. Icon Button, Checkbox, Radio and Multi-select options are not density-bound yet.', summary: 'Density (Compact, Comfortable, Spacious) and responsive modes, kept independent of each other and of theme.', figma: { node: '681:100576', label: 'Foundations / Density & Responsive documentation' }, source: 'packages/ui/tokens/' },
  { id: 'foundations/themes', label: 'Themes', group: 'Foundations', status: 'review', statusNote: 'The four themes need the design owner’s review in this manual. The Custom brand is a test brand.', summary: 'Brand (VCube, Custom) and appearance (Light, Dark) as independent settings.', source: 'packages/ui/src/theme/' },

  { id: 'buttons/button', label: 'Button', group: 'Buttons', status: 'review', statusNote: 'Built to Figma on 1 Dec 2026. Open: the Dark-mode primary fill (a light fill with dark text, chosen to meet contrast).', summary: 'The action control: Primary, Secondary and Ghost, in three sizes, with optional icons.', exports: 'Button', source: C + 'Button', figma: { node: '39:393', label: 'Components / Buttons → Button' } },
  { id: 'buttons/icon-button', label: 'Icon Button', group: 'Buttons', status: 'review', statusNote: 'Open: fixed 40 px and not density-bound in Figma, so it does not follow density.', summary: 'A fixed 40 × 40 circular target holding a glyph or a number.', use: 'An action that a familiar glyph explains, with a purpose-specific accessible name.', exports: 'IconButton', source: C + 'IconButton', figma: { node: '54:217', label: 'Components / Buttons → Icon Button' } },
  { id: 'buttons/text-button', label: 'Text Button', group: 'Buttons', status: 'review', summary: 'A label-only quiet action with an underline on hover and press.', exports: 'TextButton', source: C + 'TextButton', figma: { node: '84:273', label: 'Components / Buttons → Text Button' } },
  { id: 'buttons/notification-button', label: 'Notification Button', group: 'Buttons', status: 'approved', statusNote: 'Approved by the design owner on 2 Dec 2026 after two revision rounds. The button stays 40 × 40 on touch (no 44 px floor).', summary: 'The one global entry point to the Notification Center: an Icon Button with a Badge.', exports: 'NotificationButton, notificationButtonName', source: C + 'NotificationButton', figma: { node: '263:344', label: 'Components / Buttons → Notification Button' } },
  { id: 'buttons/avatar-button', label: 'Avatar Button', group: 'Buttons', status: 'open-items', statusNote: 'Approved and published in Figma (design owner, 18 Dec 2026). Open: AV-053 (real touch devices, screen reader, forced colors). The Action Menu `trigger` render prop (AV-059) was approved on 17 Dec 2026.', summary: 'The header control that opens the account menu: an Avatar, optionally with the name and role, and a chevron.', use: 'One per global header, next to Notification Button. Avatar and name from 1024 px, Avatar only below.', avoid: 'Switching organizations or picking a person (use a Select with avatars), or a group or AI avatar.', exports: 'AvatarButton', source: C + 'Avatar', figma: { node: '1329:40137', label: 'Components / Buttons → Avatar Button Component' } },

  { id: 'forms/text-field', label: 'Text Field', group: 'Forms', status: 'review', statusNote: 'Open: the Clear button is 24 × 28, which meets the 24 px floor but not the 44 px touch preference.', summary: 'A single-line text input with label, icons, Clear, helper text and an error message.', exports: 'TextField', source: C + 'TextField', figma: { node: '65:167', label: 'Components / Forms → Text Field' } },
  { id: 'forms/select', label: 'Select', group: 'Forms', status: 'review', statusNote: 'Open design questions are listed on the page.', summary: 'Choose one value from a short, predefined list. Native by default; a custom select-only combobox is available.', exports: 'Select', source: C + 'Select', figma: { node: '96:1129', label: 'Components / Forms → Select' } },
  { id: 'forms/multi-select', label: 'Multi-select', group: 'Forms', status: 'review', statusNote: 'Open: option rows are a fixed 48 px in code, density-bound in Figma.', summary: 'Choose any number of options from a short list, for filters and form fields.', exports: 'MultiSelect', source: C + 'MultiSelect', figma: { node: '137:4271', label: 'Components / Forms → Multi-select' } },
  { id: 'forms/checkbox', label: 'Checkbox', group: 'Forms', status: 'review', statusNote: 'Open design questions are listed on the page. Not density-bound.', summary: 'An independent on/off selection for filter options and table rows, with an indeterminate state.', exports: 'Checkbox', source: C + 'Checkbox', figma: { node: '455:58070', label: 'Components / Forms → Checkbox' } },
  { id: 'forms/radio', label: 'Radio', group: 'Forms', status: 'review', statusNote: 'Not density-bound.', summary: 'A single choice from a short list, always inside a Radio Group that carries the question and the one error.', exports: 'Radio, RadioGroup', source: C + 'Radio', figma: { node: '123:2833', label: 'Components / Forms → Radio, Radio Group' } },
  { id: 'forms/file-item', label: 'File item', group: 'Forms', status: 'open-items', statusNote: 'Design approved and published in Figma on 29 Dec 2026. Built from Figma on 30 Dec 2026; the build has not been reviewed. Screen reader, real forced colors and touch devices are not checked by a person.', summary: 'One file and where it stands, with the actions that apply to it.', use: 'The file list of an uploader, or a read-only list of attachments.', avoid: 'Records in a table (use Data Table) and a full file preview.', exports: 'FileItem', source: C + 'FileItem', figma: { node: '1497:6683', label: 'Components / Forms → File item' } },
  { id: 'forms/file-uploader', label: 'File uploader', group: 'Forms', status: 'open-items', statusNote: 'Design approved and published in Figma on 29 Dec 2026. Built from Figma on 30 Dec 2026; the build has not been reviewed. Screen reader, real drag and drop, phone file pickers and real forced colors are not checked by a person. Limits and file types shown are examples.', summary: 'Choose, upload and manage files.', use: 'Attaching documents or photos to a record.', avoid: 'Mapping the rows of a data import, and more than one file in a dialog.', exports: 'FileUploader', source: C + 'FileUploader', figma: { node: '1499:7011', label: 'Components / Forms → File uploader' } },

  { id: 'menus/action-menu', label: 'Action Menu', group: 'Menus', status: 'open-items', statusNote: 'Details Figma leaves open wait for the design owner. AV-059: the new `trigger` render prop (so an Avatar Button can open the menu) needs review.', summary: 'A three-dot button that opens a short menu of commands. Each item runs an action; none is a selectable option.', exports: 'ActionMenu, ActionMenuItem', source: C + 'ActionMenu', figma: { node: '168:1773', label: 'Components / Menus → Action Menu' } },
  { id: 'branding/logo-container', label: 'Logo Container', group: 'Branding', status: 'review', statusNote: 'Open: the white backing plate stays until a dark-surface wordmark exists. The compact mark and dark wordmark are deferred.', summary: 'A logo slot for a header (one home link) or a card (static image), with swappable artwork.', exports: 'LogoContainer', source: C + 'LogoContainer', figma: { node: '157:173', label: 'Components / Branding → Logo Container' } },

  { id: 'cards/card', label: 'Card', group: 'Cards', status: 'review', statusNote: 'Built to the existing Figma design on 1 Dec 2026. No review is recorded yet.', summary: 'A static container: an optional header and footer around a required body. Business cards are compositions of it.', use: 'Group related content in a dashboard widget or a detail view.', avoid: 'Do not make the whole card clickable; put a real link or button inside.', exports: 'Card', source: C + 'Card', figma: { node: '215:80', label: 'Components / Cards → Card' } },
  { id: 'tables/data-table', label: 'Data Table', group: 'Tables', status: 'review', statusNote: 'Not built: selection, pagination, inline editing, sticky columns. No review is recorded yet.', summary: 'A semantic table for operational records, with density rows, wrapping values and stacked items in narrow containers.', use: 'Transfer orders, inventory positions and exceptions that people scan and compare.', exports: 'DataTable', source: C + 'DataTable', figma: { node: '264:118', label: 'Components / Tables → Data Table' } },

  { id: 'avatar/avatar', label: 'Avatar', group: 'Avatar', status: 'open-items', statusNote: 'Gates 1 to 6 approved by the design owner (7 Dec 2026). Open: AV-059 (Action Menu `trigger`), AV-053 (real touch devices), and the neutral disc at 1.18:1 in Light, an accepted risk.', summary: 'A round identity mark for a person or an AI agent, with a group, a user-info lockup and an account button.', exports: 'Avatar, AvatarGroup, AvatarIdentity, AvatarButton, PersonCell', source: C + 'Avatar', figma: { node: '840:45', label: 'Components / Avatar' } },

  { id: 'indicators/badge', label: 'Badge', group: 'Indicators', status: 'approved', statusNote: 'Approved with the Notification work on 2 Dec 2026. The Attention fill uses the approved `color/status/danger/emphasis`.', summary: 'A small, non-interactive indicator attached to another element. Hidden from assistive technology.', exports: 'Badge, formatBadgeCount', source: C + 'Badge', figma: { node: '260:68', label: 'Components / Indicators → Badge' } },
  { id: 'indicators/delta-indicator', label: 'Delta indicator', group: 'Indicators', status: 'open-items', statusNote: 'Design approved and published in Figma (design owner, 18 Dec 2026). Built from Figma on 28 Dec 2026; the build has not been reviewed. Open: a change that is neither good nor bad has no variant, and the Data visualization tokens are not in code.', summary: 'How a measure moved against a prior period, and whether that is good or bad.', use: 'Under or beside a KPI figure.', avoid: 'Plain supporting figures such as “38 SKUs”, and the state of a record (use a Status chip).', exports: 'DeltaIndicator', source: C + 'DeltaIndicator', figma: { node: '1099:499', label: 'Components / Indicators → Delta indicator' } },
  { id: 'indicators/progress-bar', label: 'Progress bar', group: 'Indicators', status: 'open-items', statusNote: 'Design approved and published in Figma on 29 Dec 2026. Built from Figma the same day; the build has not been reviewed. Screen reader and real forced colors are not checked by a person. The indeterminate timing is not in Figma.', summary: 'How far a task has got, or that it is running when the time is unknown.', use: 'An upload or other task with a measurable or open-ended wait, always with text beside it.', avoid: 'Steps of a task (use Stepper), order stages (use Tracker) and a measure against a target.', exports: 'ProgressBar', source: C + 'ProgressBar', figma: { node: '1495:3688', label: 'Components / Indicators → Progress bar' } },
  { id: 'indicators/status-chip', label: 'Status chip', group: 'Indicators', status: 'open-items', statusNote: 'Design approved and published in Figma (design owner, 18 Dec 2026). Built from Figma on 28 Dec 2026; the build has not been reviewed. Open: the Neutral fill is invisible on the Dark page background, and Severity is not a component yet.', summary: 'A static label for the state of a record: one fixed icon plus one word, in one of five tones.', use: 'The current stage of an order, request or other record: Filled on its own, Minimal in tables and lists.', avoid: 'Buttons, filters and tags, urgency (Critical, High), counts or dates.', exports: 'StatusChip', source: C + 'StatusChip', figma: { node: '1099:520', label: 'Components / Indicators → Status chip' } },
  { id: 'indicators/stepper', label: 'Stepper', group: 'Indicators', status: 'open-items', statusNote: 'Design approved and published in Figma on 29 Dec 2026. Built from Figma the same day; the build has not been reviewed. Screen reader and real forced colors are not checked by a person.', summary: 'The numbered steps of a task the person is completing, in Horizontal, Vertical or Summary layout.', use: 'A task with three to six ordered steps.', avoid: 'Order progress (use Tracker), page navigation, or steps done in any order.', exports: 'Stepper', source: C + 'Stepper', figma: { node: '1445:8421', label: 'Components / Indicators → Stepper' } },
  { id: 'indicators/tooltip', label: 'Tooltip', group: 'Indicators', status: 'approved', statusNote: 'Approved with the Notification work on 2 Dec 2026.', summary: 'A short label shown on hover and on keyboard focus of an icon-only control. It repeats the control’s name.', exports: 'Tooltip', source: C + 'Tooltip', figma: { node: '260:70', label: 'Components / Indicators → Tooltip' } },
  { id: 'indicators/tracker', label: 'Tracker', group: 'Indicators', status: 'open-items', statusNote: 'Design approved and published in Figma on 29 Dec 2026. Built from Figma the same day; the build has not been reviewed. Screen reader and real forced colors are not checked by a person.', summary: 'The read-only stages of an order or request, moved on by business events.', use: 'Following a transfer order, purchase order or sample request.', avoid: 'A task the person completes (use Stepper) or an activity history.', exports: 'Tracker', source: C + 'Tracker', figma: { node: '1445:8897', label: 'Components / Indicators → Tracker' } },

  { id: 'navigation/left-navigation', label: 'Left Navigation', group: 'Navigation', status: 'open-items', statusNote: 'Design approved (7 Dec 2026), then the 96 px rail and the motion. Open: the current rail tab is 1.08:1 against the rail, an accepted risk; the motion is not yet tested with a screen reader or on real touch devices.', summary: 'The main navigation: a rail of destinations and a Pages panel, which becomes a drawer on phones.', exports: 'LeftNavigation, RailItem, PageItem, DrawerRow, MenuButton, NavigationDrawer, PoweredBy', source: C + 'LeftNavigation', figma: { node: '749:11114', label: 'Components / Navigation → Left Navigation' } },
  { id: 'navigation/breadcrumb', label: 'Breadcrumb', group: 'Navigation', status: 'open-items', statusNote: 'Design approved and published in Figma (design owner, 18 Dec 2026). Built from Figma on 25 Dec 2026; the build has not been reviewed. Open: the overflow list is not drawn in Figma (it borrows the Action Menu surface), and arrow keys in the overflow are undecided.', summary: 'The location trail on a record detail page: exchange, parent list and the current record.', use: 'On record and detail pages that sit under a list.', avoid: 'List pages, the Global Dashboard, steps in a flow or a history of visited pages.', exports: 'Breadcrumb', source: C + 'Breadcrumb', figma: { node: '958:2726', label: 'Components / Navigation → Breadcrumb' } },
  { id: 'navigation/tabs', label: 'Tabs', group: 'Navigation', status: 'approved', statusNote: 'Approved with the Notification work on 2 Dec 2026.', summary: 'A tab list of two to four tabs with a divider, a tab with an optional count, and a panel.', exports: 'Tabs', source: C + 'Tabs', figma: { node: '683:54210', label: 'Components / Navigation → Tabs' } },

  { id: 'side-panel/side-panel', label: 'Side panel', group: 'Side panel', status: 'open-items', statusNote: 'Design approved and published in Figma (design owner, 18 Dec 2026). Built from Figma on 26 Dec 2026; the build has not been reviewed. Open: whether a click outside closes it by default, and the tab order.', summary: 'A panel that opens from the right over the page for a secondary task. The page stays visible but can’t be used.', use: 'Reviewing a recommendation, changing a setting or choosing a reason without leaving the page.', avoid: 'Primary tasks (use a full page), more than one panel at a time, or navigation.', exports: 'SidePanel', source: C + 'SidePanel', figma: { node: '1102:125', label: 'Components / Side panel → Side panel' } },

  { id: 'patterns/notifications', label: 'Notification Center', group: 'Notifications', status: 'approved', statusNote: 'Phase 1 approved by the design owner on 2 Dec 2026. Deferred: a settings icon, and an in-context Banner for Critical items.', summary: 'The panel the Notification Button opens: My tasks (open work) and Updates (events that need no action).', exports: 'NotificationCenter, NotificationTaskItem, NotificationUpdateItem, defaultNotificationTab', source: C + 'NotificationCenter', figma: { node: '268:1142', label: 'Patterns / Notifications → Notification Center' } },
  { id: 'patterns/snackbar', label: 'Snackbar', group: 'Notifications', status: 'open-items', statusNote: 'Design approved and published in Figma (design owner, 18 Dec 2026). Built from Figma on 28 Dec 2026; the build has not been reviewed. The slide and the 64 px bottom margin follow the design owner’s feedback of 29 Dec 2026. Open: the keyboard shortcut that moves focus to the message.', summary: 'A brief message that confirms something the user just did, with one optional action such as Undo.', use: 'Quick, non-blocking actions: hiding a widget, creating a draft, resetting a filter.', avoid: 'The only confirmation of a transaction, and errors the user must resolve (use a persistent inline message).', exports: 'Snackbar, SnackbarProvider, useSnackbar', source: C + 'Snackbar', figma: { node: '1100:7694', label: 'Patterns / Notifications → Snackbar' } },
];

export const BY_ID = new Map(DOCS.map((d) => [d.id, d]));

/** Sidebar groups, in order. */
export const NAV = (() => {
  const groups: { group: string | null; items: DocPage[] }[] = [];
  for (const d of DOCS) {
    const last = groups[groups.length - 1];
    if (last && last.group === d.group && d.group !== null) last.items.push(d);
    else if (d.group === null && last && last.group === null) last.items.push(d);
    else groups.push({ group: d.group, items: [d] });
  }
  return groups;
})();

/** Figma pages that exist in the file but have no component in code yet. Source: Figma file listing. */
export const FIGMA_ONLY = [
  { name: 'AI recommendation item', page: 'Components / Side panel → AI recommendation item', node: '1112:185', note: 'One AI-suggested action in a list; Status (Awaiting review, Draft created, Dismissed) and Layout (Inline, Stacked). Nests the Status chip. No component in code. Covered inside the Side panel documentation (batch 16). Approved and published in Figma (confirmed by the design owner, 18 Dec 2026).' },
  { name: 'Page Template', page: 'Templates / Page Template → Page Template', node: '889:1076', note: 'The page shell: global header, Left Navigation and workspace, at Desktop, Tablet and Mobile. No component in code. Approved and published in Figma (confirmed by the design owner, 18 Dec 2026); the "Exploration — not published" line was removed from its description. Depends on Breadcrumb, Sheet and the Elevation/Header scrolled effect. Sheet is not approved yet.' },
  { name: 'Sheet', page: 'Components / Navigation → Sheet', node: '962:2741', note: 'Bottom sheet for narrow screens, used for the Filters sheet below 1024 px. No component in code. No documentation of its own in Figma. Not approved or published yet (design owner, 18 Dec 2026).' },
] as const;

/** Parts of components that are in code where Figma has more (audit of 17 Dec 2026). Same rule: build from Figma only. */
export const FIGMA_AHEAD = [
  { name: 'Tabs', node: '683:54210', note: 'Figma has Size (Regular, Large) and Overflow (Fit, Scroll). Code has the Regular size and no scrolling.' },
  { name: 'Logo Container', node: '157:173', note: 'Figma has a Header compact placement and a compact mark that "needs brand review before publishing". Code has Header and Card only.' },
  { name: 'Data Table', node: '264:118', note: 'Figma has a Selection cell, Status, Link, Missing and Skeleton cell contents, and the Toolbar, Bulk action bar, Pagination and Message patterns. None are in code.' },
] as const;

export function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export interface Route { page: string; section: string | null }
/** `#/foundations/colors/primitive-ramps` → page `foundations/colors`, section `primitive-ramps`. Longest page id wins. */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').replace(/\/+$/, '') || 'overview';
  let best: string | null = null;
  for (const d of DOCS) {
    if ((path === d.id || path.startsWith(d.id + '/')) && (!best || d.id.length > best.length)) best = d.id;
  }
  if (!best) return { page: 'overview', section: null };
  const rest = path.slice(best.length).replace(/^\//, '');
  return { page: best, section: rest || null };
}
