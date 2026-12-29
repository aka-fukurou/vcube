import type { ReactNode } from 'react';
import { Card, FigmaLink, Notes, PageHeader, Section } from '../components';
import { tokens } from '@vcube/ui';

const tokenCount = (prefix: string) => tokens.filter((t) => t.tier === 'component' && t.path.startsWith(prefix)).length;

type Status = 'In code' | 'Built this sync' | 'Figma has more';
interface Row { name: string; figma: string; node: string; repo: string; status: Status; note: ReactNode }

/** Components that exist in the Figma file and in code, and where each stands (checked 17 Dec 2026). Figma-only components are on the component index. */
const COMPONENTS: Row[] = [
  { name: 'Button', figma: 'Components / Buttons', node: '39:393', repo: 'packages/ui/src/components/Button', status: 'In code', note: 'Synced: three types, three sizes, leading and trailing icons. Default height 36 → 40px.' },
  { name: 'Icon Button', figma: 'Components / Buttons', node: '54:217', repo: 'packages/ui/src/components/IconButton', status: 'Built this sync', note: `Circular 40px, Icon or Number. ${tokenCount('icon-button.')} tokens.` },
  { name: 'Text Button', figma: 'Components / Buttons', node: '84:273', repo: 'packages/ui/src/components/TextButton', status: 'Built this sync', note: `Label-only quiet action. ${tokenCount('text-button.')} tokens and the Label/Control underline text style.` },
  { name: 'Action Menu', figma: 'Components / Menus', node: '168:1773', repo: 'packages/ui/src/components/ActionMenu', status: 'Built this sync', note: `Trigger, surface and items. ${tokenCount('action-menu.')} tokens.` },
  { name: 'Logo Container', figma: 'Components / Branding', node: '157:173', repo: 'packages/ui/src/components/LogoContainer', status: 'Figma has more', note: <>Header (linked) and card (static) placements. {tokenCount('logo-container.')} tokens. Figma also has a Header compact placement and a compact mark that is not approved yet; neither is in code.</> },
  { name: 'Text Field', figma: 'Components / Forms', node: '65:167', repo: 'packages/ui/src/components/TextField', status: 'Built this sync', note: `Clear, icons, trailing action, helper and error. ${tokenCount('text-field.')} tokens.` },
  { name: 'Select', figma: 'Components / Forms', node: '96:1129', repo: 'packages/ui/src/components/Select', status: 'Built this sync', note: `Native (default) and custom select-only combobox. ${tokenCount('select')} tokens.` },
  { name: 'Multi-select', figma: 'Components / Forms', node: '137:4271', repo: 'packages/ui/src/components/MultiSelect', status: 'Built this sync', note: 'Reuses the Select tokens plus multi-select/list/max-height.' },
  { name: 'Checkbox', figma: 'Components / Forms', node: '455:58070', repo: 'packages/ui/src/components/Checkbox', status: 'Built this sync', note: `Unchecked, checked, indeterminate. ${tokenCount('checkbox.')} tokens.` },
  { name: 'Radio and Radio Group', figma: 'Components / Forms', node: '123:2833', repo: 'packages/ui/src/components/Radio', status: 'Built this sync', note: `${tokenCount('radio.') + tokenCount('radio-group.')} tokens.` },
  { name: 'Badge', figma: 'Components / Indicators', node: '260:68', repo: 'packages/ui/src/components/Badge', status: 'Built this sync', note: `Dot or Count; Neutral, Accent, Attention; cutout. ${tokenCount('badge.')} tokens.` },
  { name: 'Tooltip', figma: 'Components / Indicators', node: '260:70', repo: 'packages/ui/src/components/Tooltip', status: 'Built this sync', note: `Hover and focus label (WCAG 1.4.13). ${tokenCount('tooltip.')} tokens.` },
  { name: 'Tabs', figma: 'Components / Navigation', node: '683:54210', repo: 'packages/ui/src/components/Tabs', status: 'Figma has more', note: <>Tab list, tab with optional count, panel. {tokenCount('tab.')} tokens. Figma also has Size Large and Overflow Scroll; neither is in code.</> },
  { name: 'Notification Button', figma: 'Components / Buttons', node: '263:344', repo: 'packages/ui/src/components/NotificationButton', status: 'Built this sync', note: `Unread count badge, dot when unavailable. ${tokenCount('notification-button.')} tokens.` },
  { name: 'Notification Center', figma: 'Patterns / Notifications', node: '268:1142', repo: 'packages/ui/src/components/NotificationCenter', status: 'Built this sync', note: `Task and Update items, five content states, mobile sheet. ${tokenCount('notification-center.') + tokenCount('notification-item.')} tokens.` },
  { name: 'Card', figma: 'Components / Cards', node: '215:80', repo: 'packages/ui/src/components/Card', status: 'In code', note: 'Outlined and Elevated, with Header, Title, Header actions, Body and Footer. Synced radius/16, radius/large, color/border/on-raised and Elevation/Raised.' },
  { name: 'Data Table', figma: 'Components / Tables', node: '264:118', repo: 'packages/ui/src/components/DataTable', status: 'Figma has more', note: 'Semantic table, density rows, stacked items below 640 px of container width. Figma also has a Selection cell, Status, Link, Missing and Skeleton cell contents, and the Toolbar, Bulk action bar, Pagination and Message patterns; none are in code. Inline editing and sticky columns are not built either.' },
  { name: 'Left Navigation', figma: 'Components / Navigation', node: '749:11114', repo: 'packages/ui/src/components/LeftNavigation', status: 'In code', note: `Rail, Pages panel and mobile drawer; 96 px rail. ${tokenCount('left-nav.')} tokens.` },
  { name: 'Breadcrumb', figma: 'Components / Navigation', node: '958:2726', repo: 'packages/ui/src/components/Breadcrumb', status: 'In code', note: 'Full and Compact layouts, 2 to 4 levels, an overflow disclosure. It reuses existing Text Button, color and spacing tokens; no new tokens. The overflow list is not drawn in Figma.' },
  { name: 'Delta indicator', figma: 'Components / Indicators', node: '1099:499', repo: 'packages/ui/src/components/DeltaIndicator', status: 'In code', note: 'Five pairs of change and meaning. Figma binds the arrow to dataviz/favorable and dataviz/unfavorable; code uses the color/status icon tokens they alias. No new tokens.' },
  { name: 'Snackbar', figma: 'Patterns / Notifications', node: '1100:7694', repo: 'packages/ui/src/components/Snackbar', status: 'In code', note: 'Fifteen variants, plus a provider for the documented timing, queue and placement rules. Close always comes with an action (Show close can be turned off in Figma). The slide from the bottom and the 64 px margin were decided by the design owner on 29 Dec 2026, and the Figma documentation says the same. No new tokens.' },
  { name: 'Status chip', figma: 'Components / Indicators', node: '1099:520', repo: 'packages/ui/src/components/StatusChip', status: 'In code', note: 'Filled and Minimal, in five tones, with one fixed icon per tone. It reuses the color/status tokens; no new tokens. The Severity indicator in Figma is an exploration and is not in code.' },
  { name: 'Stepper', figma: 'Components / Indicators', node: '1445:8421', repo: 'packages/ui/src/components/Stepper', status: 'In code', note: 'Horizontal, Vertical and Summary, with an Auto layout in code. Connectors, numbers and counts are derived from the step states.' },
  { name: 'Tracker', figma: 'Components / Indicators', node: '1445:8897', repo: 'packages/ui/src/components/Tracker', status: 'In code', note: 'The same layouts, plus timestamps, a status chip and expandable details. Read-only.' },
  { name: 'Side panel', figma: 'Components / Side panel', node: '1102:125', repo: 'packages/ui/src/components/SidePanel', status: 'In code', note: 'Small, Medium and Large, with header, content and actions regions and the Title and Body blocks. It reuses existing color and spacing tokens; no new tokens. The AI recommendation item on the same Figma page is not in code.' },
  { name: 'Avatar', figma: 'Components / Avatar', node: '840:45', repo: 'packages/ui/src/components/Avatar', status: 'In code', note: 'Avatar, Group, Identity, Avatar Button and Person cell. 8 semantic color/identity tokens and the Label/Control Large text style.' },
];

/** Named differences between Figma and code, 17 Dec 2026: [variable, Figma, code, note]. */
const DIFFS: [string, string, string, string][] = [
  ['Input / input/target/icon-button', 'Pointer 40, Touch 44', 'Not in code', 'The touch size for Icon Button, which is 40 px on touch today.'],
  ['Responsive / responsive/breakpoint/min-width', 'Desktop 1024, Tablet 768, Mobile 0', 'Breakpoints are metadata in the token files', 'Same behavior; Figma holds them as variables.'],
  ['Responsive / responsive/breakpoint/wide', '1440 in every mode', 'Not in code', '1440 px is the width at which the Page Template shows the Pages panel.'],
  ['Semantic / elevation/shadow/key and /ambient', 'Light #0F141C, Dark #000000 (raw hex)', 'Not in code', 'Raw hex in the semantic tier breaks the three-tier rule, so these need an alias in Figma first. Shadows are fixed values in the stylesheet.'],
  ['Data visualization / dataviz/series/1 to 5', 'Light and Dark ramps from the blue, teal, violet, magenta and neutral primitives', 'Not in code', 'A new collection of 12 variables for charts and the Delta indicator.'],
  ['Data visualization / dataviz/axis-label, gridline, track, favorable, unfavorable', 'Aliases of semantic tokens', 'Not in code', 'The tier model has no rule yet for a variable that aliases a semantic token. Delta indicator uses the color/status icon tokens that favorable and unfavorable alias.'],
  ['Data visualization / dataviz/emphasis and de-emphasis', 'Raw hex in Dark (and in Light for de-emphasis)', 'Not in code', 'Raw hex breaks the three-tier rule.'],
];

function SyncBadge({ s }: { s: Status }) {
  const cls = s === 'Built this sync' ? 'border-status-info bg-status-info text-status-info' : s === 'Figma has more' ? 'border-status-warning bg-status-warning text-status-warning' : 'border-status-success bg-status-success text-status-success';
  return <span className={`inline-flex items-center whitespace-nowrap rounded-pill border px-2 py-0.5 type-label-status ${cls}`}>{s}</span>;
}

function ComponentTable({ rows }: { rows: Row[] }) {
  return (
    <div className="relative overflow-x-auto rounded-container border border-subtle">
      <table className="w-full min-w-[52rem] border-collapse text-left">
        <thead className="bg-surface-subtle"><tr>{['Component', 'Figma', 'Code', 'Status', 'Notes'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-t border-subtle bg-surface align-top">
              <th scope="row" className="px-3 py-2 text-left type-heading-group">{r.name}</th>
              <td className="px-3 py-2 type-body-compact"><FigmaLink node={r.node}>{r.figma}</FigmaLink></td>
              <td className="px-3 py-2 type-data-value wrap-anywhere">{r.repo.split('/').map((part, i, all) => <span key={i}>{part}{i < all.length - 1 && <>/<wbr /></>}</span>)}</td>
              <td className="px-3 py-2"><SyncBadge s={r.status} /></td>
              <td className="px-3 py-2 type-body-compact">{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SyncStatusPage() {
  return (
    <>
      <PageHeader title="Figma sync status" intro={<>What exists in the <a className="rounded-small text-link underline underline-offset-2 focus-visible:focus-ring" href="https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=3-107" target="_blank" rel="noreferrer">V2 Figma file</a> and where each piece stands in code, checked on 17 Dec 2026, with Stepper and Tracker added on 29 Dec 2026. Figma is the authority for values and component properties. Components that exist only in Figma are on the <a className="rounded-small text-link underline underline-offset-2 focus-visible:focus-ring" href="#/components/in-figma-not-in-code">component index</a>.</>} />
      <Section title="Components">
        <ComponentTable rows={COMPONENTS} />
      </Section>
      <Section title="Foundations" intro="Parity is a count and a hash of every variable, computed the same way in Figma and in code (npm run figma:checksum). A matching hash proves parity; a different one says only that something differs, so the named comparison below lists what.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Sync', 'Variables', 'Checksum'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {[
                ['30 Nov 2026, foundations', '230', '0x7701c773'],
                ['1 Dec 2026, components', '357', '0x79cc39f7'],
                ['1 Dec 2026, density and responsive', '389', '0xe69089c7'],
                ['1 Dec 2026, Card and Data Table', '392', '0xf698e1c6'],
                ['2 Dec 2026, Notifications', '418', '0xbd67f886'],
                ['7 Dec 2026, Left Navigation', '444', '0xc489bc32'],
                ['7 Dec 2026, Avatar', '452', '0x76e8e538'],
                ['17 Dec 2026, Light neutral status background', '452', '0xce3da292'],
                ['29 Dec 2026, Stepper and Tracker (code baseline, last sync)', '474', '0x2eec5dfd'],
                ['29 Dec 2026, Figma file (17 variables not in code)', '491', '0xcff36c27'],
              ].map((r) => (
                <tr key={r[0]} className="border-t border-subtle bg-surface">
                  <th scope="row" className="px-3 py-2 text-left type-heading-group">{r[0]}</th>
                  <td className="px-3 py-2 type-data-value">{r[1]}</td>
                  <td className="px-3 py-2 type-data-value">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Card>
          <ul className="flex list-disc flex-col gap-2 pl-5 type-body-compact">
            <li><strong className="type-heading-group">Text and effect styles</strong> are not in the checksum; they are compared by hand. Figma has 16 text styles and 5 effect styles; code has 15 and the 3 shadows. <code className="type-data-value">Data/Metric Large</code> and <code className="type-data-value">Elevation/Header scrolled</code> are not in code.</li>
            <li><strong className="type-heading-group">Page titles:</strong> Title/Page is Inter Bold 36/47 and Title/Page Compact is Inter Semi Bold 24/32, both approved.</li>
            <li><strong className="type-heading-group">Focus/Ring effect:</strong> Figma draws a fixed white 2px gap; code draws a 2px outline with a 2px offset, so the gap shows the surface. Decided: Figma binds the gap to color/surface/default.</li>
            <li><strong className="type-heading-group">Figma library:</strong> the design owner reports that the seven Figma-only components other than Sheet (AI recommendation item, Breadcrumb, Delta indicator, Page Template, Side panel, Snackbar, Status chip), plus Navigation drawer and Avatar Button, are approved and published (18 Dec 2026); Sheet is not. The Figma file labels them approved, but publication itself can’t be checked from the Plugin API, which reports every component as current.</li>
          </ul>
        </Card>
      </Section>
      <Section title="Differences since the last sync" intro="A per-variable comparison of the Figma file against the token files, rechecked on 29 Dec 2026. 474 of 491 variables match by name and value; the other 17 exist only in Figma. Nothing exists only in code and no value differs. Token values change in Figma first, so the code is not changed to match until the design owner approves.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[52rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Variable', 'Figma', 'Code', 'Note'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {DIFFS.map((d) => (
                <tr key={d[0]} className="border-t border-subtle bg-surface align-top">
                  <th scope="row" className="px-3 py-2 text-left type-data-value">{d[0].split('/').map((part, i, all) => <span key={i}>{part}{i < all.length - 1 && <>/<wbr /></>}</span>)}</th>
                  <td className="px-3 py-2 type-data-value wrap-anywhere">{d[1]}</td>
                  <td className="px-3 py-2 type-data-value wrap-anywhere">{d[2]}</td>
                  <td className="px-3 py-2 type-body-compact">{d[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Where the Figma pages appear in this manual">
        <Notes items={[
          'Foundations → Colors, Typography, Spacing & shape, Themes.',
          'Components / Buttons → Buttons: Button, Icon Button, Text Button.',
          'Components / Forms → Forms: Text Field, Select, Multi-select, Checkbox, Radio.',
          'Components / Menus → Menus.',
          'Components / Cards, Tables, Avatar, Indicators, Navigation and Side panel, and Patterns / Notifications → the groups of the same name. Patterns / Data Table (toolbar, bulk action bar, pagination, message) is not in code.',
          'Not in code: Sheet, AI recommendation item and Page Template. See the component index. The exploration pages are for review only and are not documented here.',
          'Components / Branding → Branding.',
        ]} />
      </Section>
    </>
  );
}
