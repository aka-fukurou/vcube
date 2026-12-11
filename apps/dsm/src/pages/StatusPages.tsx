import type { ReactNode } from 'react';
import { Card, FigmaLink, Notes, PageHeader, Section } from '../components';
import { tokens } from '@vcube/ui';

const tokenCount = (prefix: string) => tokens.filter((t) => t.tier === 'component' && t.path.startsWith(prefix)).length;

type Status = 'In code' | 'Built this sync';
interface Row { name: string; figma: string; node: string; repo: string; status: Status; note: ReactNode }

/** Components that exist in the Figma file, and where each stands in code (audit of 1 Dec 2026). */
const COMPONENTS: Row[] = [
  { name: 'Button', figma: 'Component / Buttons', node: '39:393', repo: 'packages/ui/src/components/Button', status: 'In code', note: 'Synced: three types, three sizes, leading and trailing icons. Default height 36 → 40px.' },
  { name: 'Icon Button', figma: 'Component / Buttons', node: '54:217', repo: 'packages/ui/src/components/IconButton', status: 'Built this sync', note: `Circular 40px, Icon or Number. ${tokenCount('icon-button.')} tokens.` },
  { name: 'Text Button', figma: 'Component / Buttons', node: '84:273', repo: 'packages/ui/src/components/TextButton', status: 'Built this sync', note: `Label-only quiet action. ${tokenCount('text-button.')} tokens and the Label/Control underline text style.` },
  { name: 'Action Menu', figma: 'Components / Menus', node: '168:1551', repo: 'packages/ui/src/components/ActionMenu', status: 'Built this sync', note: `Trigger, surface and items. ${tokenCount('action-menu.')} tokens.` },
  { name: 'Logo Container', figma: 'Components / Branding', node: '151:10097', repo: 'packages/ui/src/components/LogoContainer', status: 'Built this sync', note: `Header (linked) and card (static) placements. ${tokenCount('logo-container.')} tokens.` },
  { name: 'Text Field', figma: 'Component / Forms', node: '65:167', repo: 'packages/ui/src/components/TextField', status: 'Built this sync', note: `Clear, icons, trailing action, helper and error. ${tokenCount('text-field.')} tokens.` },
  { name: 'Select', figma: 'Component / Forms', node: '95:681', repo: 'packages/ui/src/components/Select', status: 'Built this sync', note: `Native (default) and custom select-only combobox. ${tokenCount('select')} tokens.` },
  { name: 'Multi-select', figma: 'Component / Forms', node: '136:3471', repo: 'packages/ui/src/components/MultiSelect', status: 'Built this sync', note: 'Reuses the Select tokens plus multi-select/list/max-height.' },
  { name: 'Checkbox', figma: 'Component / Forms', node: '120:2217', repo: 'packages/ui/src/components/Checkbox', status: 'Built this sync', note: `Unchecked, checked, indeterminate. ${tokenCount('checkbox.')} tokens.` },
  { name: 'Radio and Radio Group', figma: 'Component / Forms', node: '123:2757', repo: 'packages/ui/src/components/Radio', status: 'Built this sync', note: `${tokenCount('radio.') + tokenCount('radio-group.')} tokens.` },
  { name: 'Badge', figma: 'Components / Indicators', node: '260:68', repo: 'packages/ui/src/components/Badge', status: 'Built this sync', note: `Dot or Count; Neutral, Accent, Attention; cutout. ${tokenCount('badge.')} tokens.` },
  { name: 'Tooltip', figma: 'Components / Indicators', node: '260:70', repo: 'packages/ui/src/components/Tooltip', status: 'Built this sync', note: `Hover and focus label (WCAG 1.4.13). ${tokenCount('tooltip.')} tokens.` },
  { name: 'Tabs', figma: 'Components / Navigation', node: '262:139', repo: 'packages/ui/src/components/Tabs', status: 'Built this sync', note: `Tab list, tab with optional count, panel. ${tokenCount('tab.')} tokens.` },
  { name: 'Notification Button', figma: 'Component / Buttons', node: '263:344', repo: 'packages/ui/src/components/NotificationButton', status: 'Built this sync', note: `Unread count badge, dot when unavailable. ${tokenCount('notification-button.')} tokens.` },
  { name: 'Notification Center', figma: 'Patterns / Notifications', node: '268:1142', repo: 'packages/ui/src/components/NotificationCenter', status: 'Built this sync', note: `Task and Update items, five content states, mobile sheet. ${tokenCount('notification-center.') + tokenCount('notification-item.')} tokens.` },
];

function StatusBadge({ s }: { s: Status }) {
  const cls = s === 'Built this sync' ? 'border-status-info bg-status-info text-status-info' : 'border-status-success bg-status-success text-status-success';
  return <span className={`inline-flex items-center rounded-pill border px-2 py-0.5 type-label-status ${cls}`}>{s}</span>;
}

function ComponentTable({ rows }: { rows: Row[] }) {
  return (
    <div className="overflow-x-auto rounded-container border border-subtle">
      <table className="w-full min-w-[52rem] border-collapse text-left">
        <thead className="bg-surface-subtle"><tr>{['Component', 'Figma', 'Code', 'Status', 'Notes'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-t border-subtle bg-surface align-top">
              <th scope="row" className="px-3 py-2 text-left type-heading-group">{r.name}</th>
              <td className="px-3 py-2 type-body-compact"><FigmaLink node={r.node}>{r.figma}</FigmaLink></td>
              <td className="px-3 py-2 type-data-value wrap-anywhere">{r.repo}</td>
              <td className="px-3 py-2"><StatusBadge s={r.status} /></td>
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
      <PageHeader title="Figma sync status" intro={<>What exists in the <a className="rounded-small text-link underline underline-offset-2 focus-visible:focus-ring" href="https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System?node-id=3-107" target="_blank" rel="noreferrer">V2 Figma file</a> and where each piece stands in code, as of 1 Dec 2026. Figma is the authority for values and component properties.</>} />
      <Section title="Components">
        <ComponentTable rows={COMPONENTS} />
      </Section>
      <Section title="Foundations">
        <Card>
          <ul className="flex list-disc flex-col gap-2 pl-5 type-body-compact">
            <li><strong className="type-heading-group">Variables:</strong> 357 in Figma and in code (checksum 0x79cc39f7). The 230 variables from 30 Nov are unchanged; 127 were added (4 semantic, 123 component).</li>
            <li><strong className="type-heading-group">Page titles:</strong> Title/Page is Inter Bold 36/47 and Title/Page Compact is Inter Semi Bold 24/32, both as approved. New text style Label/Control underline (Inter Medium 14/20, underlined) for the Text Button.</li>
            <li><strong className="type-heading-group">Focus/Ring effect:</strong> Figma draws a fixed white 2px gap; code draws a 2px outline with a 2px offset, so the gap shows the surface. Flagged for a design decision.</li>
          </ul>
        </Card>
      </Section>
      <Section title="Where the Figma pages appear in this manual">
        <Notes items={[
          'Foundations → Colors, Typography, Spacing & shape, Themes.',
          'Component / Buttons → Buttons: Button, Icon Button, Text Button.',
          'Component / Forms → Forms: Text Field, Select, Multi-select, Checkbox, Radio.',
          'Components / Menus → Menus.',
          'Components / Branding → Branding.',
        ]} />
      </Section>
    </>
  );
}
