import { FigmaLink, PageHeader, Section, StatusBadge } from '../components';
import { DOCS, FIGMA_AHEAD, FIGMA_ONLY } from '../lib/docs';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

export function ComponentIndex() {
  const rows = DOCS.filter((d) => d.exports);
  return (
    <>
      <PageHeader title="Component index" intro="Every component in the library, its review label, what it exports from @vcube/ui, and where it lives. Each page has a live example, states, accessibility behavior and the tokens it binds." />
      <Section title="In the library" intro={`${rows.length} component pages. In the order of the sidebar. Folders are in packages/ui/src/components.`}>
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[44rem] border-collapse text-left" data-testid="component-index">
            <thead className="bg-surface-subtle"><tr>{['Component', 'Review label', 'Exports', 'Folder', 'Figma'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="border-t border-subtle bg-surface align-top">
                  <th scope="row" className="px-3 py-2 text-left type-heading-group"><a className={link} href={`#/${d.id}`}>{d.label}</a></th>
                  <td className="px-3 py-2">{d.status && <StatusBadge status={d.status} />}</td>
                  <td className="px-3 py-2 type-data-value wrap-anywhere">{d.exports}</td>
                  <td className="px-3 py-2 type-data-value">{d.source?.split('/').pop()}</td>
                  <td className="px-3 py-2 type-body-compact">{d.figma && <FigmaLink node={d.figma.node}>{d.figma.label}</FigmaLink>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="In Figma, not in code" intro="Components in the Figma file that have no component in the library yet, as of 17 Dec 2026. Being in Figma does not mean a design is approved: the note on each row says what the Figma file records. Nothing is added to code that Figma does not have.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Name', 'Figma', 'Notes'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {FIGMA_ONLY.map((f) => (
                <tr key={f.name} className="border-t border-subtle bg-surface align-top">
                  <th scope="row" className="px-3 py-2 text-left type-heading-group">{f.name}</th>
                  <td className="px-3 py-2 type-body-compact"><FigmaLink node={f.node}>{f.page}</FigmaLink></td>
                  <td className="px-3 py-2 type-body-compact">{f.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="In code, but Figma has more" intro="Components that are built, where the Figma file now has properties or parts that the code does not. Build them from Figma, one change at a time, after the design owner confirms them.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Component', 'Figma', 'Not in code'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {FIGMA_AHEAD.map((f) => (
                <tr key={f.name} className="border-t border-subtle bg-surface align-top">
                  <th scope="row" className="px-3 py-2 text-left type-heading-group">{f.name}</th>
                  <td className="px-3 py-2 type-body-compact"><FigmaLink node={f.node}>Open in Figma</FigmaLink></td>
                  <td className="px-3 py-2 type-body-compact">{f.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
