import { useState } from 'react';
import {
  ActionMenu,
  ActionMenuItem,
  APPEARANCES,
  APPEARANCE_LABEL,
  BRANDS,
  BRAND_LABEL,
  Button,
  Card,
  DensityScope,
  DENSITIES,
  DENSITY_LABEL,
  ThemeScope,
  type CardAppearance,
} from '@vcube/ui';
import { Card as Panel, Code, ContrastTable, FigmaLink, Notes, PageHeader, Section, OptionSelect, TokenTable, Toggle } from '../components';

/** A realistic body: excess inventory offered for exchange. Long values on purpose. */
function ExcessBody() {
  return (
    <>
      <p className="type-body-compact text-primary">Pallet-wrapped industrial fasteners, M12 × 80 mm, zinc-plated (box of 500)</p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
        <dt className="type-meta-default text-secondary">Available for exchange</dt>
        <dd className="type-data-value-strong text-right">3,600 cases</dd>
        <dt className="type-meta-default text-secondary">On hand</dt>
        <dd className="type-data-value text-right">4,150 cases</dd>
        <dt className="type-meta-default text-secondary">Facility</dt>
        <dd className="type-data-value text-right">Memphis Regional DC (MEM-04)</dd>
      </dl>
    </>
  );
}

function ExcessCard({ appearance = 'outlined', header = true, footer = true, headerDivider = false, footerDivider = true, description = true, actions = true, size = 'md', testId }: {
  appearance?: CardAppearance; header?: boolean; footer?: boolean; headerDivider?: boolean; footerDivider?: boolean; description?: boolean; actions?: boolean; size?: 'md' | 'lg'; testId?: string;
}) {
  return (
    <Card appearance={appearance} as="section" data-testid={testId}>
      {header ? (
        <Card.Header divider={headerDivider}>
          <Card.Title size={size} description={description ? 'Offered to the Midwest exchange network until 15 Dec 2026' : undefined}>Excess inventory · SKU 40-118-M12</Card.Title>
          {actions ? (
            <Card.HeaderActions>
              <ActionMenu label="More actions for excess inventory SKU 40-118-M12">
                <ActionMenuItem onSelect={() => {}}>View stock history</ActionMenuItem>
                <ActionMenuItem onSelect={() => {}}>Edit offer</ActionMenuItem>
                <ActionMenuItem disabled>Withdraw offer</ActionMenuItem>
              </ActionMenu>
            </Card.HeaderActions>
          ) : null}
        </Card.Header>
      ) : null}
      <Card.Body>
        <ExcessBody />
      </Card.Body>
      {footer ? (
        <Card.Footer divider={footerDivider}>
          <Button size="small">Offer for exchange</Button>
          <Button size="small" variant="ghost">Dismiss</Button>
        </Card.Footer>
      ) : null}
    </Card>
  );
}

function Playground() {
  const [appearance, setAppearance] = useState<CardAppearance>('outlined');
  const [size, setSize] = useState<'md' | 'lg'>('md');
  const [header, setHeader] = useState(true);
  const [footer, setFooter] = useState(true);
  const [headerDivider, setHeaderDivider] = useState(false);
  const [footerDivider, setFooterDivider] = useState(true);
  const [description, setDescription] = useState(true);
  const [actions, setActions] = useState(true);
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3" role="group" aria-label="Card options">
        <OptionSelect label="Appearance" value={appearance} options={[{ value: 'outlined', label: 'Outlined' }, { value: 'elevated', label: 'Elevated' }]} onChange={setAppearance} />
        <OptionSelect label="Title size" value={size} options={[{ value: 'md', label: 'Default' }, { value: 'lg', label: 'Large' }]} onChange={setSize} />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Toggle label="Show header" checked={header} onChange={setHeader} />
        <Toggle label="Description" checked={description} onChange={setDescription} />
        <Toggle label="Header actions" checked={actions} onChange={setActions} />
        <Toggle label="Header divider" checked={headerDivider} onChange={setHeaderDivider} />
        <Toggle label="Show footer" checked={footer} onChange={setFooter} />
        <Toggle label="Footer divider" checked={footerDivider} onChange={setFooterDivider} />
      </div>
      <div className="rounded-container bg-canvas p-4">
        <div className="max-w-[24rem]">
          <ExcessCard appearance={appearance} size={size} header={header} footer={footer} headerDivider={headerDivider} footerDivider={footerDivider} description={description} actions={actions} testId="card-demo" />
        </div>
      </div>
    </Panel>
  );
}

export function CardPage() {
  return (
    <>
      <PageHeader
        title="Card"
        intro="A static container for grouping related content: an optional header and footer around a required body. Fixed foundation, optional structure, flexible content. Business cards are compositions of this component, never new components."
      />
      <Section title="Playground">
        <Playground />
      </Section>

      <Section title="Structure" intro="Every region pads itself, and the gap between any two regions is always exactly one density/card/padding, with or without a divider. A region you leave out takes all of its spacing with it. Height hugs the content; a grid that should give a row equal heights says so itself (here the grid aligns cards to the top).">
        <div className="grid items-start gap-4 rounded-container bg-canvas p-4 @min-[48rem]:grid-cols-2" data-testid="card-structures">
          <ExcessCard testId="card-full" />
          <ExcessCard footer={false} headerDivider testId="card-header-body" />
          <ExcessCard header={false} testId="card-body-footer" />
          <ExcessCard header={false} footer={false} testId="card-body-only" />
        </div>
      </Section>

      <Section title="Appearance in every theme" intro="Outlined (default): surface plus a 1px border/subtle line. Elevated: surface/raised plus Elevation/Raised, with dividers in border/on-raised, which stays visible in Dark where border/subtle would disappear into the raised surface. Neither appearance is interactive.">
        <div className="grid gap-4 @min-[48rem]:grid-cols-2">
          {BRANDS.flatMap((brand) => APPEARANCES.map((appearance) => (
            <ThemeScope key={`${brand}-${appearance}`} brand={brand} appearance={appearance} className="flex flex-col gap-3 rounded-container bg-canvas p-4" data-testid={`card-theme-${brand}-${appearance}`}>
              <p className="type-label-status text-secondary">{BRAND_LABEL[brand]} · {APPEARANCE_LABEL[appearance]}</p>
              <ExcessCard appearance="outlined" description={false} />
              <ExcessCard appearance="elevated" description={false} headerDivider testId={`card-elevated-${brand}-${appearance}`} />
            </ThemeScope>
          )))}
        </div>
      </Section>

      <Section title="Density" intro="Density is not a prop. Padding and gaps follow the density of the surrounding scope: Compact 12, Comfortable 16, Spacious 24.">
        <div className="grid gap-4 rounded-container bg-canvas p-4 @min-[64rem]:grid-cols-3">
          {DENSITIES.map((d) => (
            <DensityScope key={d} density={d} className="flex flex-col gap-2" data-testid={`card-density-${d}`}>
              <p className="type-label-status text-secondary">{DENSITY_LABEL[d]}</p>
              <ExcessCard description={false} />
            </DensityScope>
          ))}
        </div>
      </Section>

      <Section title="Compositions" intro="Dashboard widgets use the Default title size in a grid; a detail card that is the main object on screen uses Large. Don't mix sizes within one grid.">
        <div className="grid gap-[var(--vc-responsive-grid-gutter)] rounded-container bg-canvas p-4 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3">
          {[
            ['Open transfer orders', '128', '14 awaiting approval'],
            ['Excess available for exchange', '42,350 cases', 'across 9 facilities'],
            ['Demand at risk this week', '6 SKUs', '2 below safety stock'],
          ].map(([t, v, s]) => (
            <Card key={t} as="section">
              <Card.Header>
                <Card.Title>{t}</Card.Title>
              </Card.Header>
              <Card.Body>
                <p className="type-data-metric">{v}</p>
                <p className="type-meta-default text-secondary">{s}</p>
              </Card.Body>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Contrast" intro="Measured for the active theme: the two text colors on both surfaces. The 1px border and the Elevated shadow separate a card from its page; they are not needed to read it, so they are not measured here.">
        <ContrastTable testId="card-contrast" pairs={[
          ['Title on an Outlined card', 'color.text.primary', 'color.surface.default', 4.5, '1.4.3'],
          ['Description and body on an Outlined card', 'color.text.secondary', 'color.surface.default', 4.5, '1.4.3'],
          ['Title on an Elevated card', 'color.text.primary', 'color.surface.raised', 4.5, '1.4.3'],
          ['Description and body on an Elevated card', 'color.text.secondary', 'color.surface.raised', 4.5, '1.4.3'],
        ]} />
      </Section>
      <Section title="Tokens" intro="The Card has no component tokens of its own: it uses semantic tokens, plus the density tokens for padding and gap. The Elevated shadow is the Figma effect style Elevation/Raised.">
        <TokenTable paths={['color.surface.default', 'color.surface.raised', 'color.border.subtle', 'color.border.on-raised', 'color.text.primary', 'color.text.secondary', 'density.card.padding', 'density.card.gap']} />
      </Section>
      <Section title="Usage">
        <Code>{`<Card as="section" appearance="outlined">
  <Card.Header divider>
    <Card.Title size="md" description="Offered until 15 Dec 2026">Excess inventory · SKU 40-118-M12</Card.Title>
    <Card.HeaderActions>
      <ActionMenu label="More actions for SKU 40-118-M12">…</ActionMenu>
    </Card.HeaderActions>
  </Card.Header>
  <Card.Body>…</Card.Body>
  <Card.Footer>                      {/* divider is on by default */}
    <Button size="small">Offer for exchange</Button>
  </Card.Footer>
</Card>`}</Code>
        <Notes
          items={[
            <>Figma: <FigmaLink node="215-80">Components / Cards → Card</FigmaLink> (Appearance), with nested Card/Header (Title size, description, header actions, header divider) and Card/Footer (footer divider). Body, header actions and footer content are slots in Figma and children in code.</>,
            'Width comes from the parent (a grid column or a stack); height hugs the content. Radius is radius/large (16px).',
            'The base card is not interactive: no hover, selected or disabled state. Put a real link or button inside rather than making the whole card clickable, so there is one clear target and no nested interactive elements.',
            'Card.Title renders an h3 by default. Set `as` to keep the page outline correct; the style (Default or Large) never decides the level.',
            'as="section" or as="article" makes the card a landmark named by its title. Use it for cards that are a meaningful region; keep the default div in dense grids to avoid many landmarks.',
            'Header actions are top-aligned with the title and never shrink; the title wraps. Footer content wraps to a new row at narrow widths.',
            'Elevated keeps a transparent 1px border, so the card outline still shows in Windows forced-colors mode.',
          ]}
        />
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes
          items={[
            'The base card is not interactive, so it is never a tab stop. Interactive content inside it (a link, a button, an Action Menu) keeps its own focus ring and name.',
            'Card.Title renders a heading (h3 by default). Set `as` so the page outline stays correct; the visual size never decides the level.',
            'as="section" or as="article" turns the card into a landmark named by its title. Use it only for meaningful regions, so a dense grid does not produce many landmarks.',
            'The Elevated card keeps a transparent 1 px border, so its outline still shows in Windows forced-colors mode.',
            'Dividers use border/subtle (Outlined) or border/on-raised (Elevated), so they stay visible in Dark.',
          ]}
        />
      </Section>
    </>
  );
}
