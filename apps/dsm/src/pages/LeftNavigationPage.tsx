import { useRef, useState } from 'react';
import { DrawerRow, LeftNavigation, LogoContainer, MenuButton, PageItem, PoweredBy, RailItem, type LeftNavDestination } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, MaskIcon, Notes, PageHeader, Section, OptionSelect, TokenTable, SpecTable } from '../components';
import { VantageCubeLogo } from '../lib/artwork';
import dashboardIcon from '../assets/dashboard.svg';
import swapIcon from '../assets/swap-horiz.svg';
import publicIcon from '../assets/public.svg';
import barChartIcon from '../assets/bar-chart.svg';
import settingsIcon from '../assets/settings.svg';

/* Material icons from Figma, drawn at their natural size inside the 24 px slot. */
const DASHBOARD = <MaskIcon src={dashboardIcon} width={18} height={18} />;
const SWAP = <MaskIcon src={swapIcon} width={18} height={14} />;
const PUBLIC = <MaskIcon src={publicIcon} width={20} height={20} />;
const BAR = <MaskIcon src={barChartIcon} width={16} height={16} />;
const SETTINGS = <MaskIcon src={settingsIcon} width={19} height={20} />;

const ROUTE = '#/navigation/left-navigation';
const pages = (prefix: string, list: string[]) => list.map((label) => ({ id: `${prefix}-${label.toLowerCase()}`, label, href: ROUTE }));

/** The VantageCube destinations used in Phases 1–6. Global Dashboard, Internal and External Exchange are separate. */
const DESTINATIONS: LeftNavDestination[] = [
  { id: 'dashboard', label: 'Dashboard', href: ROUTE, icon: DASHBOARD },
  { id: 'internal', label: 'Internal Exchange', shortLabel: 'Internal', href: ROUTE, icon: SWAP, pages: pages('internal', ['Overview', 'Transfers', 'Facilities']) },
  {
    id: 'external',
    label: 'External Exchange',
    shortLabel: 'External',
    href: ROUTE,
    icon: PUBLIC,
    pages: [
      ...pages('external', ['Overview']),
      { id: 'external-matches', label: 'Matches', href: ROUTE, count: 3, countLabel: ', 3 new matches' },
      ...pages('external', ['Orders', 'Reports']),
    ],
  },
  { id: 'analytics', label: 'Analytics', href: ROUTE, icon: BAR },
  { id: 'settings', label: 'Settings', href: ROUTE, icon: SETTINGS, group: 'end' },
];

export function LeftNavigationPage() {
  const [dest, setDest] = useState('external');
  const [page, setPage] = useState<string | undefined>('external-orders');
  const [drawer, setDrawer] = useState(false);
  const [speed, setSpeed] = useState<'normal' | 'slow'>('normal');
  const menu = useRef<HTMLButtonElement>(null);
  const current = DESTINATIONS.find((d) => d.id === dest)!;
  const currentPage = current.pages?.find((p) => p.id === page);

  return (
    <>
      <PageHeader
        title="Left Navigation"
        intro={<>The product’s main navigation: a rail of destinations and a Pages panel for the current destination, which becomes a drawer on phones. Mirrors <FigmaLink node="749:11114">Components / Navigation → Left Navigation</FigmaLink> and its parts (<FigmaLink node="743:10564">Rail Item</FigmaLink>, <FigmaLink node="743:10617">Page Item</FigmaLink>, <FigmaLink node="781:15357">Drawer Row</FigmaLink>, <FigmaLink node="781:15430">Menu Button</FigmaLink>, <FigmaLink node="777:2815">Powered by</FigmaLink>).</>}
      />
      <Section
        title="Playground"
        intro="Follow the links: the rail and the panel move with you. From 1024 px the Pages panel is shown; from 768 to 1023 px it is docked but hidden until you choose Show pages; below 768 px use the Menu button to open the drawer."
      >
        <Card>
          <OptionSelect
            label="Current destination"
            value={dest}
            options={DESTINATIONS.map((d) => ({ value: d.id, label: d.shortLabel ?? d.label }))}
            onChange={(v) => { setDest(v); setPage(DESTINATIONS.find((d) => d.id === v)?.pages?.[0]?.id); }}
          />
          <OptionSelect
            label="Motion speed"
            value={speed}
            options={[{ value: 'normal', label: 'Normal' }, { value: 'slow', label: 'Slow (¼)' }]}
            onChange={setSpeed}
          />
        </Card>
        <Card className="flex flex-col overflow-hidden bg-canvas p-0" data-testid="ln-demo" data-ln-slow={speed === 'slow' || undefined}>
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-subtle bg-surface px-3">
            <MenuButton ref={menu} expanded={drawer} aria-controls="dsm-left-nav-drawer" onClick={() => setDrawer(true)} className="md:hidden" data-testid="ln-menu" />
            <span className="type-heading-group">VantageCube</span>
          </div>
          <div className="flex h-160 min-h-0 bg-canvas py-2">
            <LeftNavigation
              destinations={DESTINATIONS}
              currentDestinationId={dest}
              currentPageId={page}
              drawerOpen={drawer}
              onDrawerOpenChange={setDrawer}
              menuButtonRef={menu}
              drawerId="dsm-left-nav-drawer"
              drawerLogo={<LogoContainer logo={<VantageCubeLogo />} brandName="VantageCube" homeHref={ROUTE} />}
              onNavigate={(e, t) => {
                e.preventDefault();
                setDest(t.destinationId);
                const d = DESTINATIONS.find((x) => x.id === t.destinationId);
                setPage(t.pageId ?? d?.pages?.[0]?.id);
              }}
            />
            <section className="mr-2 flex min-w-0 flex-1 flex-col gap-3 overflow-auto rounded-large bg-surface p-4 max-md:ml-2" aria-label="Demo workspace" data-testid="ln-workspace">
              <p className="type-meta-default text-link">{current.label}{currentPage ? `  ›  ${currentPage.label}` : ''}</p>
              <p className="type-title-page-compact" data-testid="ln-location">{currentPage?.label ?? current.label}</p>
              <p className="type-body-compact text-secondary">Workspace content. The navigation never covers it on tablet or desktop.</p>
            </section>
          </div>
        </Card>
      </Section>
      <Section title="Parts" intro="Every part is a link or a plain button. Current items change both weight and background; color is never the only signal.">
        <div className="grid gap-4 @min-[56rem]:grid-cols-2 [&>*]:min-w-0">
          <Card className="flex gap-6 bg-canvas" data-testid="ln-parts-rail">
            <ul className="m-0 flex w-24 list-none flex-col gap-1 bg-left-nav-rail p-0 py-4">
              <RailItem href={ROUTE} icon={DASHBOARD} label="Dashboard" tabIndex={-1} />
              <RailItem href={ROUTE} icon={PUBLIC} label="External" name="External Exchange" current="true" tabIndex={-1} />
              <RailItem href={ROUTE} icon={BAR} label="Analytics" tabIndex={-1} />
            </ul>
            <div className="flex flex-col justify-center gap-2 type-body-compact">
              <p><strong>Rail Item</strong>: 96 × 64. The current tab reaches the rail edge and joins the Pages panel.</p>
              <p><strong>Menu Button</strong>: 44 × 44, below 768 px only.</p>
              <MenuButton expanded={false} tabIndex={-1} />
            </div>
          </Card>
          <Card className="flex flex-col gap-3" data-testid="ln-parts-panel">
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              <PageItem href={ROUTE} label="Overview" tabIndex={-1} />
              <PageItem href={ROUTE} label="Matches" count={3} countLabel=", 3 new matches" tabIndex={-1} />
              <PageItem href={ROUTE} label="Orders" current tabIndex={-1} />
            </ul>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              <li><DrawerRow href={ROUTE} icon={DASHBOARD} label="Dashboard" tabIndex={-1} /></li>
              <li><DrawerRow icon={SWAP} label="Internal Exchange" expanded={false} tabIndex={-1} /></li>
            </ul>
            <PoweredBy />
          </Card>
        </div>
      </Section>
      <Section title="Behavior" intro="Approved in Phases 2 to 6 (decision log in docs/navigation).">
        <Notes items={[
          'Desktop (1024 px and up): rail + Pages panel, shown by default. Tablet (768 to 1023 px): the same docked layout with the panel hidden by default; it never overlays the workspace.',
          'Hide pages and Show pages are disclosure buttons (aria-expanded, aria-controls). Focus moves to the button that replaces the one you pressed.',
          'Give the navigation and the workspace the same top and bottom inset, so the Pages panel and the content card line up (the Page Template uses 16 px; this demo 8 px).',
          'A destination without pages (Dashboard, Analytics, Settings) has no panel (Figma “Pages = None”).',
          'Mobile (below 768 px): the Menu Button opens a modal drawer, 320 px wide. Destinations with pages are disclosure rows; the current one starts expanded. Escape, Close, the scrim or a link close it, and focus returns to the Menu Button.',
          'The rail keeps 40 px above its first item and below its last, so the current tab’s 12 px join with the workspace is never clipped (the same 40 px is in the Figma Left Navigation/Rail, space/10). With the panel hidden on tablet, the Show pages row sits 8 px from the top and the items start at 52 px, in code and in Figma.',
          'Settings is pinned to the bottom of the rail and the drawer. Powered by sits at the foot of the panel and the drawer, and uses the light wordmark in Dark mode.',
        ]} />
      </Section>
      <Section title="Motion" intro="Motion shows where something went and what is now selected. It is short, never delays navigation and never carries meaning by itself. Try it in the Playground; Slow (¼) slows the panel, its contents and the selection tab.">
        <SpecTable
          testId="ln-motion"
          head={['What moves', 'Duration', 'Curve']}
          rows={[
            ['Pages panel width, its gap and the workspace edge', '220 ms open, 180 ms close', 'ease-out open, cubic-bezier(0.4, 0, 0.2, 1) close'],
            ['Panel contents', '120 ms in after 40 ms, 80 ms out', 'ease-out in, linear out'],
            ['Room for Show pages in the rail (12 px)', 'With the panel', 'As the panel'],
            ['Selection tab and current page tint', '160 ms', 'ease-out'],
            ['A selection more than two rail items away', '160 ms: the last 24 px, fading in', 'ease-out'],
            ['Hover, label and icon color', '100 ms', 'Color only'],
            ['Pressed', 'At once', 'None'],
            ['Drawer page groups and chevron', '180 ms', 'cubic-bezier(0.4, 0, 0.2, 1)'],
            ['Drawer and scrim', '300 ms, as the Side panel', 'ease-out in, ease-in out'],
          ]}
        />
        <Notes items={[
          'Choreography: opening, the panel widens first and its contents follow. Closing, the contents fade before the width closes, so text never wraps or clips into view.',
          'Selection indicator: one shape slides to the new item, so two items never look selected. aria-current, the route and focus change on the click; only the shape follows.',
          'Hover and pressed: fills change color, and nothing scales or moves. Hover is a soft fill, selection is the joined tab, focus is the outline.',
          'Interrupted motion turns round from where it is. Clicks are never queued.',
          'Nothing moves when the page loads or when the window crosses 1024 px.',
          'Reduced motion (prefers-reduced-motion): the panel, tab, drawer and groups change at once. Color transitions stay.',
          'Implementation: CSS transitions, no animation library. The durations belong to the component; there are no motion tokens yet. Figma prototypes dissolve the selection and have no drawer or reduced-motion version (docs/navigation/motion.md).',
          'Performance: the panel resizes the workspace on each frame. Paginate or virtualize long tables beside it; hundreds of rows drop frames.',
        ]} />
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. The current rail tab on the rail is 1.08:1 by design: the tab is identified by its weight, its icon color and its join with the panel, not by the fill (accepted at Gate 4).">
        <ContrastTable testId="ln-contrast" pairs={[
          ['Rail label on the rail', 'left-nav.rail.item.text.default', 'left-nav.rail.background', 4.5, '1.4.3'],
          ['Rail label on hover', 'left-nav.rail.item.text.default', 'left-nav.rail.item.background.hover', 4.5, '1.4.3'],
          ['Rail icon on the rail', 'left-nav.rail.item.icon.default', 'left-nav.rail.background', 3, '1.4.11'],
          ['Current rail label', 'left-nav.rail.item.text.current', 'left-nav.rail.item.background.current', 4.5, '1.4.3'],
          ['Current rail icon', 'left-nav.rail.item.icon.current', 'left-nav.rail.item.background.current', 3, '1.4.11'],
          ['Rail focus ring', 'left-nav.rail.item.focus', 'left-nav.rail.background', 3, '2.4.7'],
          ['Panel title', 'left-nav.panel.title', 'left-nav.panel.background', 4.5, '1.4.3'],
          ['Page label', 'left-nav.panel.item.text.default', 'left-nav.panel.background', 4.5, '1.4.3'],
          ['Page label on hover', 'left-nav.panel.item.text.default', 'left-nav.panel.item.background.hover', 4.5, '1.4.3'],
          ['Current page label', 'left-nav.panel.item.text.current', 'left-nav.panel.item.background.current', 4.5, '1.4.3'],
          ['Page focus ring on the current fill', 'left-nav.panel.item.focus', 'left-nav.panel.item.background.current', 3, '2.4.7'],
          ['Powered by wordmark', 'left-nav.panel.powered-by.wordmark', 'left-nav.panel.background', 3, '1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens">
        <TokenTable paths={[
          'left-nav.rail.background', 'left-nav.rail.item.background.current', 'left-nav.rail.item.background.hover', 'left-nav.rail.item.background.pressed',
          'left-nav.rail.item.text.default', 'left-nav.rail.item.text.current', 'left-nav.rail.item.icon.default', 'left-nav.rail.item.icon.current', 'left-nav.rail.item.focus',
          'left-nav.panel.background', 'left-nav.panel.title', 'left-nav.panel.item.background.current', 'left-nav.panel.item.background.hover', 'left-nav.panel.item.background.pressed',
          'left-nav.panel.item.text.default', 'left-nav.panel.item.text.current', 'left-nav.panel.item.focus',
          'left-nav.panel.powered-by.wordmark', 'left-nav.panel.powered-by.wordmark-secondary',
        ]} />
      </Section>
      <Section title="Usage">
        <Code>{`import { LeftNavigation, MenuButton, type LeftNavDestination } from '@vcube/ui';

const menu = useRef<HTMLButtonElement>(null);
// In the global header, below 768 px only:
<MenuButton ref={menu} expanded={open} aria-controls="app-nav-drawer" onClick={() => setOpen(true)} className="md:hidden" />

<LeftNavigation
  destinations={destinations}          // { id, label, shortLabel?, href, icon, pages?, group? }
  currentDestinationId="external"
  currentPageId="external-orders"
  drawerOpen={open}
  onDrawerOpenChange={setOpen}
  menuButtonRef={menu}
  drawerId="app-nav-drawer"
  drawerLogo={<LogoContainer logo={logo} brandName="Acme" homeHref="/" />}
  onNavigate={(event, { href }) => { event.preventDefault(); router.push(href); }}
/>`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'Landmarks: the rail is <nav aria-label="Main">; the panel is <nav aria-label="External Exchange pages">. Items are links in lists. No tab, tablist or menu roles.',
          'The current page has aria-current="page". Its destination in the rail has aria-current="true" (the page itself is in the panel). Shortened rail labels keep the full name: “Internal” is announced as “Internal Exchange”.',
          'Tab moves through the rail, then the panel. Enter follows a link; Enter or Space toggles Show/Hide pages and the drawer rows.',
          'Targets: rail items are 96 × 64 (the tab inside is 88 × 64); page items are at least density/menu/item/min-height and never below input/target/min-size (44 px with a coarse pointer).',
          'Focus is a 2 px outline inside the item (focus-ring-inset), so it is not clipped by the rail and survives forced-colors mode.',
          'Still to check by a person: screen-reader output (VoiceOver, NVDA), forced-colors mode, real touch devices.',
        ]} />
      </Section>
    </>
  );
}
