import { createContext, useContext, useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx, Select, type Theme, type Density, BRAND_LABEL, APPEARANCE_LABEL } from '@vcube/ui';
import { byPath, comboKey, intendedPair, valueIn } from './lib/tokens';
import { contrast, toHex } from './lib/color';
import { BY_ID, STATUS_LABEL, slugify, type DocStatus } from './lib/docs';

/* ---------- Theme context */
export const ThemeContext = createContext<Theme>({ brand: 'vcube', appearance: 'light' });
export const useActiveTheme = () => useContext(ThemeContext);
export const DensityContext = createContext<Density>('comfortable');
export const useActiveDensity = () => useContext(DensityContext);
export const comboLabel = (t: Theme) => `${BRAND_LABEL[t.brand]} · ${APPEARANCE_LABEL[t.appearance]}`;

/* ---------- Layout primitives */
/** The id of the page being rendered, so sections can build their own deep links. */
export const PageContext = createContext<string>('overview');

const STATUS_CLASS: Record<DocStatus, string> = {
  approved: 'border-status-success bg-status-success text-status-success',
  'open-items': 'border-status-warning bg-status-warning text-status-warning',
  review: 'border-status-info bg-status-info text-status-info',
};

/** A word in a chip. The state is carried by the label, never by color alone. */
export function StatusBadge({ status }: { status: DocStatus }) {
  return <span data-doc-status={status} className={cx('inline-flex items-center whitespace-nowrap rounded-pill border px-2 py-0.5 type-label-status', STATUS_CLASS[status])}>{STATUS_LABEL[status]}</span>;
}

function Fact({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-3 gap-y-0.5 border-t border-subtle py-3 first:border-t-0 first:pt-0 last:pb-0 @min-[40rem]:grid-cols-[8rem_minmax(0,1fr)]">
      <dt className="type-meta-default text-secondary">{k}</dt>
      <dd className="type-body-compact wrap-anywhere">{children}</dd>
    </div>
  );
}

export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  const doc = BY_ID.get(useContext(PageContext));
  const facts = doc && (doc.summary || doc.use || doc.avoid || doc.exports || doc.source || doc.figma);
  return (
    <header className="mb-14 flex flex-col gap-5">
      {doc?.status && (
        <div className="-mb-1" data-testid="doc-status">
          <StatusBadge status={doc.status} />
        </div>
      )}
      <h1 className="type-title-page-compact md:type-title-page">{title}</h1>
      {intro && <p className="type-body-reading max-w-[72ch] text-secondary">{intro}</p>}
      {doc?.status && doc.statusNote && <p className="type-body-compact max-w-[72ch] border-l-2 border-default pl-4 text-secondary" data-testid="doc-status-note"><strong className="type-label-control text-primary">Review note. </strong>{doc.statusNote}</p>}
      {facts && (
        <div className="mt-3 max-w-[72ch] rounded-container border border-subtle bg-surface p-6" data-testid="at-a-glance">
          <h2 className="mb-4 type-heading-group">At a glance</h2>
          <dl className="flex flex-col">
            {doc.summary && <Fact k="What it is">{doc.summary}</Fact>}
            {doc.use && <Fact k="Use it for">{doc.use}</Fact>}
            {doc.avoid && <Fact k="Avoid">{doc.avoid}</Fact>}
            {doc.exports && <Fact k="Import"><code className="type-data-value">{doc.exports}</code> from <code className="type-data-value">@vcube/ui</code></Fact>}
            {doc.source && <Fact k="Source"><code className="type-data-value">{doc.source}</code></Fact>}
            {doc.figma && <Fact k="Figma"><FigmaLink node={doc.figma.node}>{doc.figma.label}</FigmaLink></Fact>}
          </dl>
        </div>
      )}
    </header>
  );
}

export function Section({ title, intro, children, id }: { title: string; intro?: ReactNode; children: ReactNode; id?: string }) {
  const page = useContext(PageContext);
  const slug = id ?? slugify(title);
  return (
    <section id={slug} data-doc-section data-doc-title={title} aria-labelledby={`${slug}-h`} className="mb-16 flex scroll-mt-4 flex-col gap-6 border-t border-subtle pt-10 lg:scroll-mt-24">
      <div className="flex flex-col gap-2">
        <h2 id={`${slug}-h`} tabIndex={-1} className="group type-heading-section outline-none">
          {title}
          <a href={`#/${page}/${slug}`} className="ml-2 rounded-small px-1 text-secondary no-underline opacity-0 hover:text-link focus-visible:opacity-100 focus-visible:focus-ring group-hover:opacity-100 [@media(hover:none)]:opacity-100">
            <span aria-hidden>#</span><span className="sr-only">Link to section: {title}</span>
          </a>
        </h2>
        {intro && <p className="type-body-compact max-w-[80ch] text-secondary">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

export function Card({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx('rounded-container border border-subtle bg-surface p-6', className)}>{children}</div>;
}

export function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-control border border-subtle bg-surface-subtle p-4 type-data-value">
      <code>{children}</code>
    </pre>
  );
}

/* ---------- Option select: one demo setting (size, type, state...) chosen with the approved Select (native popup, Small) */
export function OptionSelect<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="w-52 max-w-full">
      <Select size="small" label={label} value={value} options={options} onValueChange={(v) => onChange(v as T)} />
    </div>
  );
}

/* ---------- Inspector */
interface Selection { path: string; el: HTMLElement | null; property: 'background-color' | 'color' | 'border-top-color' | 'outline-color' }
const InspectorCtx = createContext<{ select: (s: Selection) => void; selected: string | null }>({ select: () => {}, selected: null });
export const useInspector = () => useContext(InspectorCtx);

export function InspectorProvider({ children }: { children: ReactNode }) {
  const [sel, setSel] = useState<Selection | null>(null);
  return (
    <InspectorCtx.Provider value={{ select: setSel, selected: sel?.path ?? null }}>
      <div className="grid grid-cols-1 gap-6 @min-[60rem]:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">{children}</div>
        {/* Wide: sticky column. Narrow: a panel pinned to the bottom of the viewport once a swatch is selected. */}
        <aside
          aria-label="Token inspector"
          className={cx(
            'self-start @min-[60rem]:sticky @min-[60rem]:top-24 @min-[60rem]:block',
            sel ? 'fixed inset-x-3 bottom-3 z-30 max-h-[55vh] overflow-y-auto rounded-container shadow-modal @min-[60rem]:static @min-[60rem]:max-h-none @min-[60rem]:shadow-none' : 'hidden',
          )}
        >
          <Inspector sel={sel} onClose={() => setSel(null)} />
        </aside>
      </div>
    </InspectorCtx.Provider>
  );
}

function Inspector({ sel, onClose }: { sel: Selection | null; onClose: () => void }) {
  const theme = useActiveTheme();
  const [computed, setComputed] = useState<string | null>(null);
  useEffect(() => {
    if (!sel?.el) { setComputed(null); return; }
    const id = requestAnimationFrame(() => setComputed(toHex(getComputedStyle(sel.el!).getPropertyValue(sel.property))));
    return () => cancelAnimationFrame(id);
  }, [sel, theme]);
  if (!sel) {
    return (
      <Card className="flex flex-col gap-2">
        <h2 className="type-heading-group">Token inspector</h2>
        <p className="type-body-compact text-secondary">Select any swatch to see its Figma name, CSS variable, Tailwind utility, alias chain in the active theme, resolved value and contrast.</p>
      </Card>
    );
  }
  const tok = byPath.get(sel.path)!;
  const r = tok.resolved[comboKey(theme)];
  const expected = String(r.value).toUpperCase();
  const pair = intendedPair(sel.path);
  const pairValue = pair ? valueIn(pair.against, theme) : null;
  const ratio = pair && pairValue ? contrast(expected, pairValue) : null;
  const match = computed ? computed === expected : null;
  const Row = ({ k, children }: { k: string; children: ReactNode }) => (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2 border-t border-subtle py-2">
      <dt className="type-meta-default text-secondary">{k}</dt>
      <dd className="type-data-value break-words">{children}</dd>
    </div>
  );
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="size-10 shrink-0 rounded-control border border-subtle" style={{ background: `var(${tok.cssVar})` }} />
        <div className="min-w-0">
          <h2 className="type-heading-group wrap-anywhere">{tok.figma}</h2>
          <p className="type-meta-default text-secondary">{tok.tier} tier · {comboLabel(theme)}</p>
        </div>
        <button type="button" onClick={onClose} className="ml-auto cursor-pointer rounded-small px-2 py-1 type-label-control text-link focus-visible:focus-ring">Close</button>
      </div>
      <dl>
        <Row k="Figma name">{tok.figma}</Row>
        <Row k="CSS variable"><code>{tok.cssVar}</code></Row>
        <Row k="Tailwind">{tok.utilities.length ? tok.utilities.join(', ') : <span className="text-secondary">none (not bound directly)</span>}</Row>
        <Row k="Alias chain">
          <ol className="flex flex-col gap-0.5">
            {r.chain.map((p, i) => <li key={p}>{i > 0 && '→ '}{p.replace(/\./g, '/')}</li>)}
          </ol>
        </Row>
        <Row k="Token value">{expected}</Row>
        <Row k="Browser applies">
          {computed ?? '…'}{' '}
          {match !== null && <span className={match ? 'text-feedback-success' : 'text-feedback-error'}>{match ? '✓ matches' : '✗ differs'}</span>}
        </Row>
        {pair && (
          <Row k="Contrast">
            {ratio?.toFixed(2)}:1 against {pair.against.replace(/\./g, '/')}{' '}
            {pair.min > 0 ? (
              <span className={ratio! >= pair.min ? 'text-feedback-success' : 'text-feedback-error'}>
                {ratio! >= pair.min ? `✓ meets ${pair.min}:1` : `✗ below ${pair.min}:1`} ({pair.kind})
              </span>
            ) : <span className="text-secondary">({pair.note})</span>}
          </Row>
        )}
      </dl>
    </Card>
  );
}

/** A clickable swatch bound to a token's CSS variable. */
export function Swatch({ path, label, sub, size = 'md' }: { path: string; label?: ReactNode; sub?: ReactNode; size?: 'sm' | 'md' }) {
  const { select, selected } = useInspector();
  const tok = byPath.get(path);
  if (!tok) return null;
  return (
    <button
      type="button"
      onClick={(e) => select({ path, el: e.currentTarget.querySelector('[data-swatch]'), property: 'background-color' })}
      aria-pressed={selected === path}
      className={cx('flex cursor-pointer flex-col items-stretch gap-1 rounded-control p-1 text-left focus-visible:focus-ring', selected === path && 'bg-surface-selected')}
    >
      <span data-swatch data-token={path} className={cx('block w-full rounded-small border border-subtle', size === 'sm' ? 'h-8' : 'h-12')} style={{ backgroundColor: `var(${tok.cssVar})` }} />
      {label && <span className="type-meta-default wrap-anywhere text-primary">{label}</span>}
      {sub && <span className="type-meta-default wrap-anywhere text-secondary">{sub}</span>}
    </button>
  );
}

/* ---------- Figma references and specimen helpers */
export const FIGMA_FILE = 'https://www.figma.com/design/1OLnZ429JTxcZNLf3Ch1U9/VCube-Design-System';
/** Link to a node in the V2 Figma file. `node` uses the colon form from the API, e.g. "168:1773". */
export function FigmaLink({ node, children }: { node: string; children: ReactNode }) {
  return (
    <a href={`${FIGMA_FILE}?node-id=${node.replace(':', '-')}`} target="_blank" rel="noreferrer" className="rounded-small text-link underline underline-offset-2 focus-visible:focus-ring">
      {children}<span className="sr-only"> (opens Figma in a new tab)</span>
    </a>
  );
}

/** Draws an SVG file as a mask so it takes the current text color. The file is used unmodified. */
export function MaskIcon({ src, width, height, className }: { src: string; width: number; height: number; className?: string }) {
  const url = `url("${src}")`; // quoted: Vite may inline the file as a data URI that contains single quotes
  return (
    <span
      aria-hidden
      className={cx('inline-block shrink-0 paint-current', className)}
      style={{ width, height, maskImage: url, WebkitMaskImage: url, maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }}
    />
  );
}

/** Bulleted notes in a card. */
export function Notes({ items }: { items: ReactNode[] }) {
  return (
    <Card>
      <ul className="flex list-disc flex-col gap-2 pl-5 type-body-compact">
        {items.map((n, i) => <li key={i}>{n}</li>)}
      </ul>
    </Card>
  );
}

/** Contrast pairs measured in the active theme: [name, foreground token, background token, minimum ratio, WCAG criterion]. */
export type ContrastPair = [string, string, string, number, string];
export function ContrastTable({ pairs, testId }: { pairs: ContrastPair[]; testId?: string }) {
  const theme = useActiveTheme();
  return (
    <div className="relative overflow-x-auto rounded-container border border-subtle">
      <table className="w-full min-w-[52rem] border-collapse text-left" data-testid={testId}>
        <thead className="bg-surface-subtle">
          <tr>{['Pair', 'Foreground', 'Background', 'Ratio'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
        </thead>
        <tbody>
          {pairs.map(([name, fg, bg, min, crit]) => {
            const f = valueIn(fg, theme); const b = valueIn(bg, theme); const r = contrast(f, b);
            return (
              <tr key={name} className="border-t border-subtle bg-surface">
                <td className="px-3 py-2 type-body-compact">{name}</td>
                <td className="px-3 py-2 type-data-value"><span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: f }} />{byPath.get(fg)?.figma} · {f}</td>
                <td className="px-3 py-2 type-data-value"><span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: b }} />{byPath.get(bg)?.figma} · {b}</td>
                <td className="px-3 py-2 type-data-value">{r.toFixed(2)}:1 {r >= min ? <span className="text-feedback-success">✓ ≥ {min}:1 ({crit})</span> : <span className="text-feedback-error">✗ &lt; {min}:1 ({crit})</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Token names, Tailwind utilities and values for the active theme. */
export function TokenTable({ paths }: { paths: string[] }) {
  const theme = useActiveTheme();
  return (
    <div className="relative overflow-x-auto rounded-container border border-subtle">
      <table className="w-full min-w-[44rem] border-collapse text-left">
        <thead className="bg-surface-subtle"><tr>{['Figma token', 'Tailwind', 'Value'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
        <tbody>
          {paths.map((p) => {
            const t = byPath.get(p); const v = valueIn(p, theme);
            return (
              <tr key={p} className="border-t border-subtle bg-surface">
                <td className="px-3 py-2 type-data-value">{t?.figma ?? p}</td>
                <td className="px-3 py-2 type-data-value">{t?.utilities.join(', ') || <span className="text-secondary">var({t?.cssVar})</span>}</td>
                <td className="px-3 py-2 type-data-value">{t?.type === 'color' && <span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: v }} />}{v}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** A labeled checkbox for playground controls (the manual's own control, not the library Checkbox). */
/** A two- or three-column facts table: property, value, and optionally a note. Cells take text or elements. */
export function SpecTable({ head, rows, testId }: { head: string[]; rows: ReactNode[][]; testId?: string }) {
  return (
    <div className="relative overflow-x-auto rounded-container border border-subtle">
      <table className="w-full min-w-[40rem] border-collapse text-left" data-testid={testId}>
        <thead className="bg-surface-subtle"><tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-subtle bg-surface align-top">
              {r.map((c, j) => j === 0
                ? <th key={j} scope="row" className="px-3 py-2 text-left type-heading-group">{c}</th>
                : <td key={j} className="px-3 py-2 type-body-compact">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 type-label-control">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[var(--vc-color-action-primary-background)] focus-visible:focus-ring" />
      {label}
    </label>
  );
}

