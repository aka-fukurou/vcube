import { useEffect, useRef, useState } from 'react';
import { Button, ThemeScope, BRANDS, APPEARANCES, BRAND_LABEL, APPEARANCE_LABEL, type Theme } from '@vcube/ui';
import { PageHeader, Section } from '../components';
import { byPath, comboKey } from '../lib/tokens';
import { toHex } from '../lib/color';
import { settled } from '../lib/settled';

const COMBOS: Theme[] = BRANDS.flatMap((brand) => APPEARANCES.map((appearance) => ({ brand, appearance })));
const label = (t: Theme) => `${BRAND_LABEL[t.brand]} ${APPEARANCE_LABEL[t.appearance]}`;

export function Themes() {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [measured, setMeasured] = useState<Record<string, { bg: string; fg: string }>>({});
  useEffect(() => {
    let live = true;
    const els = COMBOS.map((c) => refs.current[comboKey(c)]).filter((e): e is HTMLButtonElement => !!e);
    Promise.all(els.map(settled)).then(() => {
      if (!live) return;
      const out: Record<string, { bg: string; fg: string }> = {};
      for (const c of COMBOS) {
        const el = refs.current[comboKey(c)];
        if (el) { const cs = getComputedStyle(el); out[comboKey(c)] = { bg: toHex(cs.backgroundColor), fg: toHex(cs.color) }; }
      }
      setMeasured(out);
    });
    return () => { live = false; };
  }, []);
  const bg = byPath.get('button.primary.background.default')!;
  return (
    <>
      <PageHeader title="Themes" intro="Brand and appearance are independent. The same specimen and the same library Button in all four combinations at once, each inside a ThemeScope; the top bar controls switch the rest of the manual." />
      <Section title="Four combinations">
        <div className="grid gap-4 @min-[56rem]:grid-cols-2 @min-[90rem]:grid-cols-4">
          {COMBOS.map((c) => (
            <ThemeScope key={comboKey(c)} {...c} className="flex flex-col gap-3 rounded-container border border-subtle bg-canvas p-4" data-testid={`scope-${comboKey(c)}`}>
              <span className="type-heading-group text-secondary">{label(c)}</span>
              <div className="flex flex-col gap-2 rounded-container border border-subtle bg-surface p-4">
                <span className="type-heading-section">Matched inventory</span>
                <span className="type-meta-default text-secondary">Updated 18 minutes ago</span>
                <span className="type-data-value-strong">313 lb needed · 3,500 lb available</span>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-pill border border-inventory-demand bg-inventory-demand px-2 py-0.5 type-label-status text-inventory-demand">Demand</span>
                  <span className="rounded-pill border border-inventory-excess bg-inventory-excess px-2 py-0.5 type-label-status text-inventory-excess">Excess</span>
                  <span className="rounded-pill border border-status-success bg-status-success px-2 py-0.5 type-label-status text-status-success">Delivered</span>
                </div>
                <div><Button ref={(el) => { refs.current[comboKey(c)] = el; }}>Request transfer</Button></div>
              </div>
            </ThemeScope>
          ))}
        </div>
      </Section>
      <Section title="Trace: primary button background" intro="Component → semantic → brand slot → primitive, from the token source. The last column is read back from the library Button rendered in each panel above.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[56rem] border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr>{['Combination', 'Component', 'Semantic', 'Brand slot', 'Primitive', 'Token value', 'Browser applies'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {COMBOS.map((c) => {
                const r = bg.resolved[comboKey(c)];
                const m = measured[comboKey(c)];
                const ok = m && m.bg === String(r.value).toUpperCase();
                return (
                  <tr key={comboKey(c)} className="border-t border-subtle bg-surface" data-testid={`trace-${comboKey(c)}`}>
                    <td className="px-3 py-2 type-body-compact">{label(c)}</td>
                    {r.chain.map((p) => <td key={p} className="px-3 py-2 type-data-value">{p.replace(/\./g, '/')}</td>)}
                    <td className="px-3 py-2 type-data-value"><span className="mr-2 inline-block size-3 rounded-small align-middle" style={{ backgroundColor: String(r.value) }} />{String(r.value)}</td>
                    <td className="px-3 py-2 type-data-value">{m ? <>{m.bg} <span className={ok ? 'text-feedback-success' : 'text-feedback-error'}>{ok ? '✓' : '✗'}</span></> : '…'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
