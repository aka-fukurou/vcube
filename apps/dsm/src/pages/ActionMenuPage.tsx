import { useState } from 'react';
import { ActionMenu, ActionMenuItem } from '@vcube/ui';
import { Card, Code, FigmaLink, MaskIcon, Notes, PageHeader, Section, comboLabel, useActiveTheme } from '../components';
import { byPath, valueIn } from '../lib/tokens';
import { contrast } from '../lib/color';
import copyIcon from '../assets/content-copy.svg';

const Icon = () => <MaskIcon src={copyIcon} width={15.8333} height={18.3333} />;

const ORDERS = [
  { id: 'TO-1042', route: 'WH-201 → WH-300', status: 'In transit' },
  { id: 'TO-1047', route: 'WH-114 → WH-300', status: 'Requested' },
  { id: 'TO-1052', route: 'WH-201 → WH-118', status: 'Delivered' },
];

/** [label, foreground token, background token, minimum ratio, WCAG criterion] measured in the active theme. */
const PAIRS: [string, string, string, number, string][] = [
  ['Trigger glyph on the page', 'icon-button.foreground.default', 'color.canvas.default', 3, '1.4.11'],
  ['Trigger glyph on a row', 'icon-button.foreground.default', 'color.surface.default', 3, '1.4.11'],
  ['Trigger glyph on a hovered row', 'icon-button.foreground.default', 'color.surface.subtle', 3, '1.4.11'],
  ['Glyph on the pressed fill', 'icon-button.foreground.hover', 'icon-button.background.pressed', 3, '1.4.11'],
  ['Glyph on the expanded (open) fill', 'icon-button.foreground.hover', 'icon-button.background.hover', 3, '1.4.11'],
  ['Trigger focus ring on the page', 'button.focus.ring', 'color.canvas.default', 3, '2.4.7 / 1.4.11'],
  ['Trigger focus ring on a hovered row', 'button.focus.ring', 'color.surface.subtle', 3, '2.4.7 / 1.4.11'],
  ['Item text on the menu', 'action-menu.item.text.default', 'action-menu.surface.background', 4.5, '1.4.3'],
  ['Item text on hover', 'action-menu.item.text.default', 'action-menu.item.background.hover', 4.5, '1.4.3'],
  ['Item text on keyboard focus', 'action-menu.item.text.default', 'action-menu.item.background.focused', 4.5, '1.4.3'],
  ['Item icon on the menu', 'action-menu.item.icon.default', 'action-menu.surface.background', 3, '1.4.11'],
  ['Item icon on hover', 'action-menu.item.icon.default', 'action-menu.item.background.hover', 3, '1.4.11'],
  ['Item icon on keyboard focus', 'action-menu.item.icon.default', 'action-menu.item.background.focused', 3, '1.4.11'],
  ['Item focus ring on its fill', 'action-menu.item.focus', 'action-menu.item.background.focused', 3, '2.4.7 / 1.4.11'],
  ['Item focus ring on the menu', 'action-menu.item.focus', 'action-menu.surface.background', 3, '2.4.7 / 1.4.11'],
  ['Menu border on the page', 'action-menu.surface.border', 'color.canvas.default', 3, '1.4.11'],
];

const TOKENS = ['action-menu.surface.background', 'action-menu.surface.border', 'action-menu.surface.width', 'action-menu.surface.min-width', 'action-menu.trigger.size', 'action-menu.trigger.border.hover', 'action-menu.item.text.default', 'action-menu.item.text.disabled', 'action-menu.item.icon.default', 'action-menu.item.icon.disabled', 'action-menu.item.background.hover', 'action-menu.item.background.focused', 'action-menu.item.focus'];

export function ActionMenuPage() {
  const theme = useActiveTheme();
  const [status, setStatus] = useState('');
  const [disabledTrigger, setDisabledTrigger] = useState(false);
  const [withDisabledItem, setWithDisabledItem] = useState(true);
  const say = (m: string) => setStatus(m);
  // Only announce success when the browser accepted the write; otherwise say what happened and show the text.
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      say(done);
    } catch {
      say(`Could not copy to the clipboard. Copy it manually: ${text}`);
    }
  };

  return (
    <>
      <PageHeader title="Action Menu" intro={<>A three-dot button that opens a short menu of commands. Each item runs an action; none is a selectable option. Mirrors <FigmaLink node="168:1773">Components / Menus → Action Menu</FigmaLink> and uses the exported React components <code>ActionMenu</code> and <code>ActionMenuItem</code> from <code>@vcube/ui</code>.</>} />
      <Section title="Playground: transfer orders" intro="Each row has its own Action Menu. The order ID is a separate link before the trigger, so it stays directly reachable and the whole row is not the menu target. Open it with a click, or Tab to a trigger and press Enter, Space or Down Arrow, then use Up and Down, Home and End, Enter to run an item, Escape to close, or Tab to leave.">
        <div className="flex flex-col gap-3">
          <ul className="rounded-container border border-subtle bg-surface" data-testid="orders">
            {ORDERS.map((o) => (
              <li key={o.id} className="flex items-center gap-3 border-t border-subtle px-3 py-2 first:border-t-0">
                <a href="#/menus/action-menu" onClick={(e) => e.preventDefault()} className="rounded-small type-data-value-strong text-link underline underline-offset-2 focus-visible:focus-ring">{o.id}</a>
                <span className="min-w-0 flex-1 type-body-compact text-secondary wrap-anywhere">{o.route} · {o.status}</span>
                <ActionMenu label={`More actions for transfer order ${o.id}`} disabled={disabledTrigger && o.id === 'TO-1047'}>
                  <ActionMenuItem icon={<Icon />} onSelect={() => say(`Tracking opened for ${o.id}`)}>View tracking</ActionMenuItem>
                  <ActionMenuItem icon={<Icon />} onSelect={() => copy(o.id, `Order ID ${o.id} copied`)}>Copy order ID</ActionMenuItem>
                  <ActionMenuItem icon={<Icon />} onSelect={() => copy(`${location.origin}${location.pathname}#/orders/${o.id}`, `Link to ${o.id} copied`)}>Copy link</ActionMenuItem>
                  {withDisabledItem && <ActionMenuItem icon={<Icon />} disabled>Cancel transfer</ActionMenuItem>}
                </ActionMenu>
              </li>
            ))}
          </ul>
          <p role="status" data-testid="menu-status" className="min-h-5 type-body-compact text-secondary">{status}</p>
          <Card className="flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex items-center gap-2 type-label-control">
              <input type="checkbox" checked={disabledTrigger} onChange={(e) => setDisabledTrigger(e.target.checked)} className="size-4 accent-[var(--vc-color-action-primary-background)] focus-visible:focus-ring" />
              Disable the TO-1047 trigger
            </label>
            <label className="flex items-center gap-2 type-label-control">
              <input type="checkbox" checked={withDisabledItem} onChange={(e) => setWithDisabledItem(e.target.checked)} className="size-4 accent-[var(--vc-color-action-primary-background)] focus-visible:focus-ring" />
              Include a disabled item
            </label>
          </Card>
          <p className="type-meta-default text-secondary">Switch Brand and Appearance in the top bar and open a menu again: the same components restyle with no prop change. Scroll so a row is near the bottom of the window, or narrow the window, to see the menu open above and stay inside the viewport.</p>
        </div>
      </Section>
      <Section title="Contrast" intro={`Measured in ${comboLabel(theme)}. The test suite checks the same pairs in all four themes. Normal text needs 4.5:1 (WCAG 1.4.3); icons, the glyph and focus indicators need 3:1 (1.4.11, 2.4.7). Disabled items and glyphs are exempt.`}>
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[52rem] border-collapse text-left" data-testid="am-contrast">
            <thead className="bg-surface-subtle">
              <tr>{['Pair', 'Foreground', 'Background', 'Ratio'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {PAIRS.map(([name, fg, bg, min, crit]) => {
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
      </Section>
      <Section title="Tokens" intro="action-menu/* tokens added in Figma on 1 Dec 2026. Colors alias existing semantic tokens; the trigger glyph and fills reuse icon-button/* and button/focus/ring. Values for the active theme.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr>{['Figma token', 'Tailwind', 'Value'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr>
            </thead>
            <tbody>
              {TOKENS.map((p) => {
                const t = byPath.get(p); const v = valueIn(p, theme);
                return (
                  <tr key={p} className="border-t border-subtle bg-surface">
                    <td className="px-3 py-2 type-data-value">{t?.figma}</td>
                    <td className="px-3 py-2 type-data-value">{t?.utilities.join(', ') || <span className="text-secondary">var({t?.cssVar})</span>}</td>
                    <td className="px-3 py-2 type-data-value">{t?.type === 'color' && <span className="mr-2 inline-block size-3 rounded-small border border-subtle align-middle" style={{ backgroundColor: v }} />}{v}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Usage">
        <Code>{`import { ActionMenu, ActionMenuItem } from '@vcube/ui';

<ActionMenu label={\`More actions for transfer order \${order.id}\`}>
  <ActionMenuItem icon={<ViewIcon />} onSelect={() => openTracking(order)}>View tracking</ActionMenuItem>
  <ActionMenuItem icon={<CopyIcon />} onSelect={() => copyId(order)}>Copy order ID</ActionMenuItem>
  <ActionMenuItem href={order.url}>Open in new view</ActionMenuItem>   {/* link-like: renders <a role="menuitem"> */}
  <ActionMenuItem disabled>Cancel transfer</ActionMenuItem>              {/* aria-disabled, stays focusable */}
</ActionMenu>

// ActionMenu props: label (required accessible name), disabled, onOpenChange, className, ref (the trigger).
// ActionMenuItem props: icon, disabled, onSelect, href, plus <button> / <a> attributes.
// Announce results (e.g. "Order ID TO-1042 copied") in your own role="status" region.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Where', 'Key', 'Result'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {[
                ['Trigger', 'Enter, Space', 'Opens the menu and focuses the first item.'],
                ['Trigger', 'Down Arrow', 'Opens the menu and focuses the first item.'],
                ['Menu', 'Down / Up Arrow', 'Moves focus to the next / previous item. Stops at the ends.'],
                ['Menu', 'Home / End', 'Focuses the first / last item.'],
                ['Menu', 'Enter, Space', 'Runs the focused item, closes the menu, returns focus to the trigger.'],
                ['Menu', 'Escape', 'Closes the menu and returns focus to the trigger.'],
                ['Menu', 'Tab, Shift+Tab', 'Closes the menu and continues in normal page order. The menu is not a focus trap.'],
                ['Outside', 'Click', 'Closes the menu without moving focus.'],
              ].map(([w, k, r]) => (
                <tr key={`${w}-${k}`} className="border-t border-subtle bg-surface"><td className="px-3 py-2 type-body-compact">{w}</td><td className="px-3 py-2 type-data-value">{k}</td><td className="px-3 py-2 type-body-compact">{r}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <Notes items={[
          'Trigger: a native button with aria-haspopup="menu", aria-expanded, aria-controls and a row-specific accessible name. The glyph is hidden from assistive technology.',
          'Menu: role="menu" named by the trigger, with role="menuitem" items focused directly (roving focus). Disabled items use aria-disabled and stay focusable.',
          'The menu is portaled, opens below with trailing edges aligned, flips above when there is not enough room, and stays 16px inside the viewport. It never changes the row height.',
          'Keyboard focus shows a 2px inset ring plus a subtle fill on the item, and the 2px-gap ring on the trigger. Neither appears on mouse click.',
        ]} />
      </Section>
      <Section title="Open design questions" intro="Carried over from the Figma file; the implementation made the call noted here.">
        <Notes items={[
          'Up and Down at the ends: Figma leaves wrap-or-stop open and shows Down at the last item without wrapping. The implementation stops at the ends.',
          'Home, End and type-ahead are not specified in Figma. Home and End are implemented (standard menu pattern); type-ahead is not.',
          'Long labels wrap inside the fixed 220px menu (minimum 160px). Figma asks for a maximum label length; none is enforced yet.',
          'Destructive or grouped items are not covered by the Figma component.',
        ]} />
      </Section>
    </>
  );
}
