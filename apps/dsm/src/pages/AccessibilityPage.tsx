import { Notes, PageHeader, Section } from '../components';

const link = 'rounded-small text-link underline underline-offset-2 focus-visible:focus-ring';

export function AccessibilityPage() {
  return (
    <>
      <PageHeader title="Accessibility" intro="What the system guarantees, how each component behaves from the keyboard, and what has not been verified by a person yet." />
      <Section title="What the system guarantees">
        <Notes items={[
          'Contrast is measured, not assumed. Every text, icon and boundary pairing in a component is checked in all four themes; each component page ends its measurements in a Contrast table.',
          'Meaning is never carried by color alone. Inventory condition, order status and feedback use a word, plus an icon shape where it helps, and never alias the brand slot.',
          'Focus is always visible: focus-visible:focus-ring draws an outline with an offset, which survives forced-colors mode. Every interactive element has it.',
          'Text scales. Sizes are in rem, so browser and OS text settings scale everything. Core data is never below 14/20, and labels and metadata are never below 12/16.',
          'Touch targets have a floor: 24 px for a pointer and 44 px when any pointer is coarse. It outranks density, so controls use max(size token, target). Two documented exceptions are on the Guidelines page.',
          'Density never changes type, color, borders, radii or focus, so a Compact layout is not less legible.',
        ]} />
      </Section>
      <Section title="Keyboard patterns" intro="The patterns the library implements. Each component page lists its own keys under Keyboard and accessibility.">
        <div className="relative overflow-x-auto rounded-container border border-subtle">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <thead className="bg-surface-subtle"><tr>{['Component', 'Keys'].map((h) => <th key={h} scope="col" className="px-3 py-2 type-heading-group">{h}</th>)}</tr></thead>
            <tbody>
              {[
                ['Button, Icon Button, Text Button', 'Tab to focus; Enter or Space activates.'],
                ['Checkbox', 'Tab to focus; Space toggles (Enter does not).'],
                ['Radio Group', 'Tab enters on the selected option (or the first); arrow keys move and select, wrapping at the ends; a second Tab leaves.'],
                ['Select (custom)', 'Enter, Space or Down opens; Up, Down, Home, End, Page Up and Page Down move; typing jumps by first letter; Enter or Space commits; Escape closes; Tab commits and moves on. The native popup is the default.'],
                ['Multi-select', 'Enter, Space or Down opens; arrows, Home and End move focus (never selection); Space toggles and the panel stays open; Escape closes and returns focus.'],
                ['Action Menu', 'Enter, Space or Down opens; Up, Down, Home and End move; Enter runs an item; Escape closes and returns focus; Tab leaves.'],
                ['Tabs', 'Tab to the selected tab; Left and Right select at once; Home and End jump; Tab moves into the panel.'],
                ['Tooltip', 'Shown on hover (after a short delay) and on keyboard focus; Escape hides it without moving focus; the pointer can move onto it (WCAG 1.4.13).'],
                ['Notification Center', 'Tabs with Left and Right; Tab through the items; Escape closes. Below 768 px it is a modal sheet with the background inert and focus contained. New Critical tasks are announced politely while the panel is open.'],
                ['Snackbar', 'Focus never moves to it on its own. Tab reaches the action and Close; Escape dismisses it, and focus returns to where it was. Announced politely.'],
                ['Left Navigation', 'Route links with aria-current. Hide or show the Pages panel with a disclosure button. Below 768 px a modal drawer: focus lands on the current page, Tab stays inside, Escape closes and returns focus.'],
                ['Data Table', 'The scroll region is focusable and labelled; sortable headers announce aria-sort and the change; the first column is a row header.'],
              ].map((r) => (
                <tr key={r[0]} className="border-t border-subtle bg-surface align-top">
                  <th scope="row" className="px-3 py-2 text-left type-heading-group">{r[0]}</th>
                  <td className="px-3 py-2 type-body-compact">{r[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Using this manual" intro="The manual follows the same rules.">
        <Notes items={[
          'A skip link is the first tab stop. Moving to another page puts focus on the content; following a section link puts focus on that section’s heading.',
          'Below 1024 px the sidebar becomes a Menu button that opens a full-screen list. The page behind it is inert, focus stays inside, and Escape closes it.',
          'Section links (the # beside each heading) are real links, so every section has its own address that survives a refresh.',
          'The Brand and Appearance controls in the top bar are the library’s Select with its native popup: arrow keys move between options, and each has an accessible name.',
        ]} />
      </Section>
      <Section title="Not verified yet" intro="Automated checks and screenshots cover contrast, geometry, focus order and keyboard behavior. These need a person.">
        <Notes items={[
          'Screen-reader output (VoiceOver, NVDA) for every component.',
          'Windows forced-colors mode.',
          'Safari and Firefox (checks ran in Chromium).',
          'Real touch devices (AV-053 stays open for Avatar).',
          'Right-to-left mirroring of the avatar group, 200% text resize for Avatar, and reduced motion.',
          <>Known contrast risks accepted by the design owner: the neutral avatar disc is 1.18:1 against its surface in Light, and the current rail tab is 1.08:1 against the rail. Initials, an icon, weight and the join carry the state. See <a className={link} href="#/guidelines/figma-and-code-differences">Guidelines</a>.</>,
        ]} />
      </Section>
    </>
  );
}
