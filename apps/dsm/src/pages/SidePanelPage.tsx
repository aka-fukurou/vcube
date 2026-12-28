import { useState } from 'react';
import { Button, Select, SidePanel, TextField, type SidePanelSize } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

const CONTRAST: [string, string, string, number, string][] = [
  ['Title', 'color.text.primary', 'color.surface.default', 4.5, 'WCAG 1.4.3'],
  ['Description', 'color.text.secondary', 'color.surface.default', 4.5, 'WCAG 1.4.3'],
  ['Close icon', 'icon-button.foreground.default', 'color.surface.default', 3, 'WCAG 1.4.11'],
  ['Focus ring', 'color.focus.ring', 'color.surface.default', 3, 'WCAG 1.4.11'],
];

const REASONS = [
  { value: 'stock', label: 'Stock is already on the way' },
  { value: 'cost', label: 'Freight cost is too high' },
  { value: 'other', label: 'Another reason' },
];

function Playground() {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<SidePanelSize>('medium');
  const [showActions, setShowActions] = useState(true);
  const [long, setLong] = useState(false);
  const [outside, setOutside] = useState(false);
  const [closedBy, setClosedBy] = useState('');
  const close = (how: string) => { setOpen(false); setClosedBy(how); };
  return (
    <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 flex-col items-start justify-center gap-3">
        <Button data-testid="side-panel-open" aria-haspopup="dialog" onClick={() => setOpen(true)}>Open side panel</Button>
        <p role="status" data-testid="side-panel-closed-by" className="type-body-compact text-secondary">{closedBy ? `Closed with: ${closedBy}` : 'The panel opens from the right edge of the window.'}</p>
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect<SidePanelSize> label="Size" value={size} options={[{ value: 'small', label: 'Small (360 px)' }, { value: 'medium', label: 'Medium (480 px)' }, { value: 'large', label: 'Large (640 px)' }]} onChange={setSize} />
        <Toggle label="Show actions" checked={showActions} onChange={setShowActions} />
        <Toggle label="Long content" checked={long} onChange={setLong} />
        <Toggle label="Close on outside click" checked={outside} onChange={setOutside} />
      </Card>
      <SidePanel
        data-testid="side-panel-demo"
        open={open}
        size={size}
        onClose={close}
        closeOnOutsideClick={outside}
        header={<SidePanel.Title description="Tell the team why this transfer isn’t needed.">Dismiss recommendation</SidePanel.Title>}
        actions={showActions ? (
          <>
            <Button variant="ghost" onClick={() => close('Cancel')}>Cancel</Button>
            <Button onClick={() => close('Dismiss')}>Dismiss</Button>
          </>
        ) : undefined}
      >
        <SidePanel.Body>
          <Select popup="custom" label="Reason" placeholder="Select an option" options={REASONS} />
          <TextField label="Note" helperText="Optional" />
          {long ? Array.from({ length: 14 }, (_, i) => (
            <div key={i} className="flex flex-col gap-1 border-t border-subtle pt-4">
              <h3 className="type-heading-group">Transfer TO-1047{20 + i}</h3>
              <p className="type-body-compact text-secondary">Example row, to make the content taller than the panel.</p>
            </div>
          )) : null}
        </SidePanel.Body>
      </SidePanel>
    </div>
  );
}

export function SidePanelPage() {
  return (
    <>
      <PageHeader title="Side panel" intro={<>A secondary task over the page, while the person stays where they are. It opens from the right edge, with no dimmed background. Mirrors the component set <FigmaLink node="1102:125">Components / Side panel → Side panel</FigmaLink>.</>} />

      <Section title="Playground" intro="Choose a size and open the panel. Turn on Long content to see the middle scroll while the title, Close and the buttons stay in place. Close it with the Close button, a footer button or Escape.">
        <Playground />
      </Section>

      <Section title="When to use it" intro="For a side task, not the main one.">
        <Notes items={[
          <>Use it to review a recommendation, change a setting or choose a reason, then return to the same place on the page.</>,
          <>Show one panel at a time. Use a full page for a primary task.</>,
          <>Give it a visible title that names the task, and keep the main buttons in the actions region so they stay in reach while the content scrolls.</>,
          <>It is not the <a className={link} href="#/navigation/left-navigation">Left Navigation</a>, which is part of the page and always there.</>,
        ]} />
      </Section>

      <Section title="Anatomy" intro="The library owns the shell. The screen owns what goes inside the three slots.">
        <SpecTable
          testId="side-panel-anatomy"
          head={['Part', 'Owner', 'What it is']}
          rows={[
            ['Panel frame', 'Library', 'Width by Size, fill, left border and elevation. Square corners, flush with the right edge.'],
            ['Close button', 'Library', 'A 40 × 40 Icon Button, 16 px from the top and right, always on top.'],
            ['Panel header (slot)', 'Screen', 'Fixed at the top. Normally the Title block: a title and an optional description.'],
            ['Panel content (slot)', 'Screen', 'The only region that scrolls. Normally the Body block.'],
            ['Panel actions (slot)', 'Screen', 'Buttons pinned to the bottom, aligned right. Leave it out when there are none.'],
          ]}
        />
      </Section>

      <Section title="Variants and states" intro="Size sets the width. Below 768 px every size fills the screen.">
        <SpecTable
          testId="side-panel-sizes"
          head={['Size', 'Width', 'Use']}
          rows={[
            ['Small', '360 px', 'Quick choices, one field, confirmations.'],
            ['Medium (default)', '480 px', 'Most tasks: detail views, review flows, lists.'],
            ['Large', '640 px', 'Wide content: tables, side-by-side comparisons, longer forms.'],
          ]}
        />
        <SpecTable
          head={['State', 'Notes']}
          rows={[
            ['Opening', 'Slides in from the right edge of the viewport, moving right to left: 300 ms, ease-out. It appears at once when the person prefers reduced motion.'],
            ['Open', 'The page stays visible but can’t be used or scrolled.'],
            ['Closing', 'Slides out to the right: the same move in reverse. The page is usable again straight away, and focus is back on the control that opened the panel.'],
          ]}
        />
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['Size', 'Small 360 · Medium 480 (default) · Large 640 px.'],
            ['Height', 'The full height of the window.'],
            ['Title padding', '24 px left, 20 px top and bottom, and 64 px kept clear on the right for Close. Long titles wrap.'],
            ['Body padding and gap', '24 px, with 16 px between items.'],
            ['Actions padding and gap', '24 px sides, 16 px top and bottom, 8 px between buttons.'],
            ['Close', 'Accessible name “Close”.'],
            ['Close on outside click', 'Off by default. Figma leaves it to the screen.'],
          ]}
        />
      </Section>

      <Section title="Contrast" intro="Measured for the active theme against the panel surface. Text needs 4.5:1 (WCAG 1.4.3); the icon and focus ring need 3:1 (1.4.11). The borders and shadow only separate, so they are not measured.">
        <ContrastTable pairs={CONTRAST} testId="side-panel-contrast" />
      </Section>

      <Section title="Tokens" intro="The token bindings in the Figma component set. Side panel has no component tokens of its own.">
        <TokenTable paths={['color.surface.default', 'color.border.subtle', 'border-width.default', 'color.text.primary', 'color.text.secondary', 'space.1', 'space.2', 'space.4', 'space.5', 'space.6', 'space.16']} />
        <Card>
          <p className="type-body-compact">The title uses Heading/Section and the description Body/Compact. The shadow is Elevation/Modal (<code>shadow-modal</code>). The three widths are plain sizes in Figma, not variables.</p>
        </Card>
      </Section>

      <Section title="Usage">
        <Code>{`import { Button, SidePanel } from '@vcube/ui';

const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Dismiss…</Button>

<SidePanel
  open={open}
  onClose={() => setOpen(false)}   // receives 'close-button' | 'escape' | 'outside'
  size="medium"                    // 'small' | 'medium' | 'large'
  header={<SidePanel.Title description="Optional">Dismiss recommendation</SidePanel.Title>}
  actions={<>
    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
    <Button onClick={dismiss}>Dismiss</Button>
  </>}
>
  <SidePanel.Body>…</SidePanel.Body>
</SidePanel>

// closeOnOutsideClick   also close on a press outside the panel
// initialFocusRef       focus this on open, instead of the panel
// returnFocusRef        focus this on close, instead of the control that opened it
// Without SidePanel.Title, pass aria-label so the dialog has a name.`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>It is a modal dialog (<code>role="dialog"</code>, <code>aria-modal="true"</code>) named by its visible title. The rest of the page is <code>inert</code> and does not scroll.</>,
          <>On open, focus moves to the panel, so its name is announced first. Tab and Shift+Tab stay inside, in this order: header, Close, content, actions. On close, focus returns to the control that opened it.</>,
          <>Escape closes the panel. When a menu or list inside it is open, the first Escape closes only that.</>,
          <>When the content is taller than the panel, the content region becomes a tab stop with a name, so it can be scrolled with the arrow keys.</>,
          <>The slide is removed when the person prefers reduced motion.</>,
          <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), forced colors and 200% text size.</>,
        ]} />
      </Section>

      <Section title="Open design questions">
        <Notes items={[
          <>There is no dimmed background, and by default a click on the page does nothing. People may not see that the page is blocked. Figma allows closing on an outside click but does not set a default.</>,
          <>Figma leaves the tab order to engineering. In code, Close comes before the content.</>,
          <>Figma asks for the Small size as a full-screen sheet below 768 px. In code every size fills the screen there, so a screen does not have to switch sizes.</>,
        ]} />
      </Section>
    </>
  );
}
