import type { ReactNode } from 'react';
import { Card, FigmaLink, Notes, PageHeader, Section } from '../components';
import { tokens } from '@vcube/ui';

const tokenCount = (prefix: string) => tokens.filter((t) => t.tier === 'component' && t.path.startsWith(prefix)).length;

type Status = 'In code' | 'Built this sync' | 'Not in code';
interface Row { name: string; figma: string; node: string; repo: string; status: Status; note: ReactNode }

/** Components that exist in the Figma file, and where each stands in code (audit of 1 Dec 2026). */
const COMPONENTS: Row[] = [
  { name: 'Button', figma: 'Component / Buttons', node: '39:393', repo: 'packages/ui/src/components/Button', status: 'In code', note: 'Synced: three types, three sizes, leading and trailing icons. Default height 36 → 40px.' },
  { name: 'Icon Button', figma: 'Component / Buttons', node: '54:217', repo: '(none)', status: 'Not in code', note: `Circular 40px, Icon or Number. ${tokenCount('icon-button.')} tokens synced.` },
  { name: 'Text Button', figma: 'Component / Buttons', node: '84:273', repo: '(none)', status: 'Not in code', note: `Label-only quiet action. ${tokenCount('text-button.')} tokens and the Label/Control underline text style synced.` },
  { name: 'Action Menu', figma: 'Components / Menus', node: '168:1551', repo: 'packages/ui/src/components/ActionMenu', status: 'Built this sync', note: `Trigger, surface and items. ${tokenCount('action-menu.')} tokens.` },
  { name: 'Logo Container', figma: 'Components / Branding', node: '151:10097', repo: 'packages/ui/src/components/LogoContainer', status: 'Built this sync', note: `Header (linked) and card (static) placements. ${tokenCount('logo-container.')} tokens.` },
  { name: 'Text Field', figma: 'Component / Forms', node: '65:167', repo: '(none)', status: 'Not in code', note: `${tokenCount('text-field.')} tokens synced.` },
  { name: 'Select', figma: 'Component / Forms', node: '95:681', repo: '(none)', status: 'Not in code', note: `Select, option and list. ${tokenCount('select')} tokens synced.` },
  { name: 'Multi-select', figma: 'Component / Forms', node: '136:3471', repo: '(none)', status: 'Not in code', note: `Reuses the Select tokens plus multi-select/list/max-height.` },
  { name: 'Checkbox', figma: 'Component / Forms', node: '120:2217', repo: '(none)', status: 'Not in code', note: `${tokenCount('checkbox.')} tokens synced.` },
  { name: 'Radio and Radio Group', figma: 'Component / Forms', node: '123:2757', repo: '(none)', status: 'Not in code', note: `${tokenCount('radio.') + tokenCount('radio-group.')} tokens synced.` },
];

function StatusBadge({ s }: { s: Status }) {
  const cls = s === 'Not in code' ? 'border-status-warning bg-status-warning text-status-warning' : s === 'Built this sync' ? 'border-status-info bg-status-info text-status-info' : 'border-status-success bg-status-success text-status-success';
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

export function FormsPage() {
  const rows = COMPONENTS.filter((r) => r.figma === 'Component / Forms');
  return (
    <>
      <PageHeader title="Forms" intro={<>The Forms page in Figma (<FigmaLink node="3:106">Component / Forms</FigmaLink>) holds six form controls. None is implemented in code yet, so there is nothing interactive to try here. Their design tokens are synced, so the work can start from the same tokens as the components above.</>} />
      <Section title="In Figma, not yet in code" intro="Building these waits for your go-ahead; the repository rules say not to expand the component set until the foundations and PR #1 are approved.">
        <ComponentTable rows={rows} />
      </Section>
    </>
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
          'Component / Buttons → Buttons.',
          'Component / Forms → Forms (status only).',
          'Components / Menus → Menus.',
          'Components / Branding → Branding.',
        ]} />
      </Section>
    </>
  );
}
