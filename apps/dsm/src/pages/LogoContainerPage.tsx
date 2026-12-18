import { useState, type ReactNode } from 'react';
import { APPEARANCES, APPEARANCE_LABEL, BRANDS, BRAND_LABEL, LogoContainer, ThemeScope } from '@vcube/ui';
import { Card, Code, FigmaLink, Notes, PageHeader, Section, OptionSelect, comboLabel, useActiveTheme } from '../components';
import { SampleCustomerLogo, SquareMark, VantageCubeLogo } from '../lib/artwork';
import { byPath, valueIn } from '../lib/tokens';
import { contrast } from '../lib/color';

type Art = 'vantagecube' | 'customer' | 'square';
const ART: Record<Art, { label: string; node: () => ReactNode; ratio: string; note: string }> = {
  vantagecube: { label: 'VantageCube wordmark', node: () => <VantageCubeLogo />, ratio: '6.40:1', note: 'The product wordmark (preferred swap).' },
  customer: { label: 'Sample customer logo', node: () => <SampleCustomerLogo />, ratio: '3.78:1', note: 'Placeholder drawn for this manual, not customer artwork.' },
  square: { label: 'Square mark (test)', node: () => <SquareMark />, ratio: '1:1', note: 'Placeholder. No approved compact mark exists yet.' },
};

/** A stand-in for the app header the logo sits in: 64px high (logo-container/header/height). */
function HeaderBar({ children, width = 360 }: { children: ReactNode; width?: number }) {
  return (
    <div className="overflow-x-auto">
      <div className="flex h-[var(--vc-logo-container-header-height)] shrink-0 items-center gap-8 rounded-small border border-subtle bg-surface px-4" style={{ width }}>
        {children}
        <span aria-hidden className={width >= 640 ? 'flex shrink-0 items-center gap-6 type-body-compact text-secondary' : 'hidden'}><span>Dashboard</span><span>Inventory</span><span>Reports</span></span>
        <span aria-hidden className="ml-auto size-8 shrink-0 rounded-pill bg-surface-subtle" />
      </div>
    </div>
  );
}

/** A 360px-wide frame (the Figma card width) that scrolls inside its own box on narrow screens. */
function Frame360({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto"><div className="w-[22.5rem] shrink-0 overflow-hidden rounded-container border border-subtle">{children}</div></div>;
}

const TOKENS = ['logo-container.header.height', 'logo-container.header.artwork-max-width', 'logo-container.header.artwork-max-height', 'logo-container.card.artwork-max-width', 'logo-container.card.artwork-max-height', 'logo-container.link.min-size', 'logo-container.backing.background'];

export function LogoContainerPage() {
  const theme = useActiveTheme();
  const [placement, setPlacement] = useState<'header' | 'card'>('header');
  const [art, setArt] = useState<Art>('vantagecube');
  const [backing, setBacking] = useState(false);
  const surface = valueIn('color.surface.default', theme);
  const canvas = valueIn('color.canvas.default', theme);
  const ring = valueIn('color.focus.ring', theme);

  return (
    <>
      <PageHeader title="Logo Container" intro={<>A logo slot for two placements, with swappable artwork. In a header it is one home link; in a card it is a static image. Mirrors <FigmaLink node="157:173">Components / Branding → Logo Container</FigmaLink> and uses the exported React component <code>LogoContainer</code> from <code>@vcube/ui</code>.</>} />
      <Section title="Playground" intro="Switch the placement and swap the artwork. In the header, press Tab to reach the logo link (the keyboard focus ring shows only for keyboard focus) and Enter to follow it. In a card, nothing is focusable. Switch Appearance in the header and turn on Backing to see why dark surfaces need the plate.">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-56 flex-col justify-center gap-4 overflow-x-auto" data-testid="logo-stage">
            {placement === 'header' ? (
              <HeaderBar>
                <LogoContainer placement="header" brandName={art === 'vantagecube' ? 'VantageCube' : 'Sample customer'} homeHref="#/overview" logo={ART[art].node()} backing={backing} />
              </HeaderBar>
            ) : (
              <Frame360>
                <LogoContainer placement="card" logo={ART[art].node()} logoAlt={art === 'vantagecube' ? 'VantageCube' : ''} backing={backing} />
                <div className="flex flex-col gap-1 border-t border-subtle bg-surface p-6 pt-4">
                  <p className="type-heading-group">{art === 'vantagecube' ? 'Sign in' : 'Welcome to Sample Customer'}</p>
                  <p className="type-body-compact text-secondary">Use your work account to continue.</p>
                </div>
              </Frame360>
            )}
            <p className="type-meta-default text-secondary">{ART[art].label} · ratio {ART[art].ratio}. {ART[art].note}</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <OptionSelect label="Placement" value={placement} options={[{ value: 'header', label: 'Header' }, { value: 'card', label: 'Card' }]} onChange={setPlacement} />
            <OptionSelect label="Artwork" value={art} options={[{ value: 'vantagecube', label: 'VantageCube' }, { value: 'customer', label: 'Customer' }, { value: 'square', label: 'Square' }]} onChange={setArt} />
            <label className="flex items-center gap-2 type-label-control">
              <input type="checkbox" checked={backing} onChange={(e) => setBacking(e.target.checked)} className="size-4 accent-[var(--vc-color-action-primary-background)] focus-visible:focus-ring" />
              Backing surface
            </label>
          </Card>
        </div>
      </Section>
      <Section title="Header and card specimens" intro="The same swap in each placement. Artwork is scaled to the placement height (header 32, card 40) at its own ratio, never stretched or cropped; the header height stays constant.">
        <div className="flex flex-col gap-4">
          {(Object.keys(ART) as Art[]).map((k) => (
            <Card key={k} className="flex flex-col gap-3 overflow-x-auto">
              <h3 className="type-heading-group">{ART[k].label} <span className="type-meta-default font-normal text-secondary">· {ART[k].ratio}</span></h3>
              <HeaderBar width={720}>
                <LogoContainer placement="header" brandName={k === 'vantagecube' ? 'VantageCube' : 'Sample customer'} homeHref="#/overview" logo={ART[k].node()} />
              </HeaderBar>
              <Frame360>
                <LogoContainer placement="card" logo={ART[k].node()} logoAlt={k === 'vantagecube' ? 'VantageCube' : ''} />
              </Frame360>
            </Card>
          ))}
        </div>
      </Section>
      <Section title="All four themes" intro="Each panel is a ThemeScope with its own Brand and Appearance. The container follows the theme; the artwork never does. On the dark themes the VantageCube wordmark's dark cube faces disappear into the surface, so each panel also shows the Backing surface plate.">
        <div className="grid gap-4 @min-[64rem]:grid-cols-2 [&>*]:min-w-0">
          {BRANDS.flatMap((brand) => APPEARANCES.map((appearance) => (
            <ThemeScope key={`${brand}-${appearance}`} brand={brand} appearance={appearance} className="flex flex-col gap-3 rounded-container border border-default bg-canvas p-4" data-testid={`logo-theme-${brand}-${appearance}`}>
              <h3 className="type-heading-group">{BRAND_LABEL[brand]} {APPEARANCE_LABEL[appearance]}</h3>
              <div className="grid gap-4 [&>*]:min-w-0">
                {[false, true].map((b) => (
                  <div key={String(b)} className="flex flex-col gap-1">
                    <span className="type-meta-default text-secondary">{b ? 'Backing on' : 'No backing'}</span>
                    <HeaderBar width={360}>
                      <LogoContainer placement="header" brandName="VantageCube" homeHref="#/overview" logo={<VantageCubeLogo />} backing={b} />
                    </HeaderBar>
                    <Frame360>
                      <LogoContainer placement="card" logo={<VantageCubeLogo />} logoAlt="VantageCube" backing={b} />
                    </Frame360>
                  </div>
                ))}
              </div>
            </ThemeScope>
          )))}
        </div>
      </Section>
      <Section title="Contrast" intro={`Measured for ${comboLabel(theme)}. The artwork is supplied by each organization, so only the focus ring is measured.`}>
        <Card className="flex flex-col gap-2">
          <h3 className="type-heading-group">Focus ring contrast (WCAG 2.4.7, 1.4.11: 3:1)</h3>
          <p className="type-body-compact" data-testid="logo-ring-contrast">
            Ring on the header surface: {contrast(ring, surface).toFixed(2)}:1 {contrast(ring, surface) >= 3 ? '✓' : '✗'}. Ring on the page below the header: {contrast(ring, canvas).toFixed(2)}:1 {contrast(ring, canvas) >= 3 ? '✓' : '✗'}.
          </p>
          <p className="type-meta-default text-secondary">The ring is a 2px outline with a 2px offset, so the gap shows the surface behind it and the ring is measured against that surface. The Figma Focus/Ring effect style draws a fixed white gap instead; see the sync notes below.</p>
        </Card>
      </Section>
      <Section title="Tokens" intro={`Sizes, backing and link target, with values for ${comboLabel(theme)}.`}>
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Figma token', 'Value'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {TOKENS.map((p) => {
                const t = byPath.get(p); const v = valueIn(p, theme);
                return (
                  <tr key={p} className="border-t border-subtle bg-surface">
                    <td className="px-3 py-2 type-data-value">{t?.figma}</td>
                    <td className="px-3 py-2 type-data-value">{t?.type === 'color' && <span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: v }} />}{v}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Usage">
        <Code>{`import { LogoContainer } from '@vcube/ui';

// Header: one home link, first tab stop in the header. Named "<brandName> home"; the image inside has alt="".
<LogoContainer placement="header" brandName="Example Customer" homeHref="/" logo="/branding/logo.svg" />

// Card: static. Give the image alt text only if nothing nearby names the company.
<LogoContainer placement="card" logo={<MyInlineSvg />} logoAlt="VantageCube" />

// On a dark surface, until an approved dark-surface asset exists:
<LogoContainer placement="header" brandName="VantageCube" homeHref="/" logo={logo} backing />

// logo: a URL string (rendered as <img>) or any element, sized to the slot height.
// Do not wrap the card in a link for the logo; if the whole card is clickable, the card owns it.`}</Code>
      </Section>
      <Section title="Behavior and accessibility">
        <Notes items={[
          'Header: one <a href> wraps the artwork, with a hit area of at least 44 × 44px. One tab stop, first in the header (after any skip link). Enter follows it; Space does not activate a link.',
          'The keyboard ring (2px, 2px offset, color/focus/ring) appears for keyboard focus only, stays clear of the artwork, and fits inside the 64px header. Hover only changes the cursor.',
          'Header name: the link carries aria-label="<brandName> home" and the image has alt="", so a screen reader announces one link, not the file name and not twice.',
          'Card: a static image. No link, no hover, no tab stop. Alt text names the company only when no nearby text does.',
          'Artwork keeps its ratio. Anything wider than about 6.5:1 does not fit the 208 × 32px header slot: use a compact mark.',
          'Clear space (header link padding 8px sideways, 4px up and down; card padding 24px) and the minimum artwork height (24px) are provisional: no brand rule was supplied.',
        ]} />
      </Section>
      <Section title="Open design questions" intro="From the Figma file. None of these block the component; each needs a design decision.">
        <Notes items={[
          'No approved compact (mobile) VantageCube mark exists. Below about 220px of free width the wordmark does not fit; the square mark used here is a placeholder.',
          'No dark-surface VantageCube asset exists. Backing surface is the stopgap; confirm it or supply an approved dark wordmark.',
          'The Figma Focus/Ring effect has a hard-coded white 2px gap. On the dark themes the ring against that white gap measures 1.82:1 and 1.73:1, below 3:1. The code ring has no white band, so it is not affected, but the Figma style should bind the gap to the surface.',
          'logo-container/backing/background aliases the primitive color/white. This is the one approved exception to the rule that component colors alias semantic tokens (decided 1 Dec 2026).',
          'The customer logo in the Figma review frames is a raster with an embedded white background. It is not reproduced here; the customer example above is a neutral placeholder.',
          'The VantageCube logo fills are bound to primitives in Figma, so a primitive change would recolor the logo. Consider unbinding to keep approved colors fixed.',
        ]} />
      </Section>
    </>
  );
}
