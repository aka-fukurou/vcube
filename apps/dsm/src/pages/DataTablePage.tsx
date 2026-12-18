import { useState } from 'react';
import { ActionMenu, ActionMenuItem, DataTable, DensityScope, DENSITIES, DENSITY_LABEL, type DataTableColumn, type DataTableSort } from '@vcube/ui';
import { Card as Panel, Code, ContrastTable, FigmaLink, Notes, PageHeader, Section, OptionSelect, TokenTable } from '../components';

interface Order { id: string; origin: string; destination: string; cases: number; status: string; updated: string }

const ORDERS: Order[] = [
  { id: 'TO-104721', origin: 'Memphis Regional DC (MEM-04)', destination: 'Columbus Cross-dock, Building C — cold chain overflow', cases: 1240, status: 'In transit', updated: '1 Dec 2026, 09:12' },
  { id: 'TO-104722', origin: 'Indianapolis Returns & Refurbishment Hub', destination: 'Louisville Fulfilment Centre 2', cases: 36, status: 'Awaiting approval', updated: '1 Dec 2026, 08:47' },
  { id: 'TO-104723', origin: 'Columbus Cross-dock, Building C', destination: 'Memphis Regional DC (MEM-04)', cases: 12800, status: 'Delivered', updated: '30 Nov 2026, 17:05' },
  { id: 'TO-104724', origin: 'Louisville Fulfilment Centre 2', destination: 'Indianapolis Returns & Refurbishment Hub', cases: 4, status: 'Exception: quantity mismatch', updated: '30 Nov 2026, 14:31' },
  { id: 'TO-104718', origin: 'Nashville Overflow Yard 3', destination: 'Memphis Regional DC (MEM-04)', cases: 560, status: 'In transit', updated: '29 Nov 2026, 11:20' },
];

/** Short single-line values, so the density examples show the exact row height. */
const SHORT: Order[] = [
  { id: 'TO-104721', origin: 'MEM-04', destination: 'CMH-C', cases: 1240, status: 'In transit', updated: '' },
  { id: 'TO-104722', origin: 'IND-R', destination: 'SDF-2', cases: 36, status: 'Awaiting approval', updated: '' },
  { id: 'TO-104723', origin: 'CMH-C', destination: 'MEM-04', cases: 12800, status: 'Delivered', updated: '' },
];
const fmt = new Intl.NumberFormat('en-US');
const COLUMNS: DataTableColumn<Order>[] = [
  { key: 'id', header: 'Order', sortable: true, width: '8rem' },
  { key: 'origin', header: 'Origin', sortable: true },
  { key: 'destination', header: 'Destination', sortable: true },
  { key: 'cases', header: 'Cases', align: 'end', sortable: true, width: '7rem', cell: (o) => fmt.format(o.cases), sortValue: (o) => o.cases },
  { key: 'status', header: 'Status', width: '11rem' },
];

function actions(o: Order, say?: (s: string) => void) {
  return (
    <ActionMenu label={`More actions for transfer order ${o.id}`}>
      <ActionMenuItem onSelect={() => say?.(`Tracking opened for ${o.id}`)}>View tracking</ActionMenuItem>
      <ActionMenuItem onSelect={() => say?.(`Order ${o.id} duplicated`)}>Duplicate order</ActionMenuItem>
      <ActionMenuItem disabled>Cancel transfer</ActionMenuItem>
    </ActionMenu>
  );
}

function Playground() {
  const [sort, setSort] = useState<DataTableSort | null>({ key: 'id', direction: 'ascending' });
  const [width, setWidth] = useState<'full' | 'narrow'>('full');
  const [message, setMessage] = useState('');
  return (
    <Panel className="flex flex-col gap-4">
      <OptionSelect label="Container" value={width} options={[{ value: 'full', label: 'Full width' }, { value: 'narrow', label: '360px' }]} onChange={setWidth} />
      <div className="rounded-container bg-canvas p-4">
        <div style={{ maxWidth: width === 'narrow' ? 360 : undefined }}>
          <DataTable
            data-testid="table-demo"
            caption="Open transfer orders"
            columns={COLUMNS}
            rows={ORDERS}
            getRowKey={(o) => o.id}
            sort={sort}
            onSortChange={setSort}
            rowActions={(o) => actions(o, setMessage)}
          />
        </div>
      </div>
      <p className="type-meta-default text-secondary" data-testid="table-sort-state">
        Sorted by {sort ? `${COLUMNS.find((c) => c.key === sort.key)?.header}, ${sort.direction}` : 'nothing'}. {message}
      </p>
    </Panel>
  );
}

export function DataTablePage() {
  return (
    <>
      <PageHeader
        title="Data Table"
        intro="A semantic table for operational records: transfer orders, inventory positions, exceptions. Rows follow density, long values wrap instead of being cut off, and narrow containers switch to stacked items without hiding a column."
      />
      <Section title="Playground" intro="Sort by any column header (a button; the column's header carries aria-sort). Switch the container to 360px to see the stacked presentation.">
        <Playground />
      </Section>

      <Section title="Density" intro="Density is not a prop. Header and rows use density/table/row/min-height: Compact 32, Comfortable 48, Spacious 64. Cell padding stays space/3 × space/1.">
        <div className="flex flex-col gap-6 rounded-container bg-canvas p-4">
          {DENSITIES.map((d) => (
            <DensityScope key={d} density={d} data-testid={`table-density-${d}`}>
              <DataTable caption={`Open transfer orders · ${DENSITY_LABEL[d]}`} columns={COLUMNS} rows={SHORT} getRowKey={(o) => o.id} rowActions={(o) => actions(o)} />
            </DensityScope>
          ))}
        </div>
      </Section>

      <Section title="Empty">
        <div className="rounded-container bg-canvas p-4">
          <DataTable data-testid="table-empty" caption="Exceptions this week" columns={COLUMNS} rows={[]} getRowKey={(o) => o.id} emptyMessage="No exceptions this week." />
        </div>
      </Section>

      <Section title="Contrast" intro="Measured for the active theme, for the pairs the table draws: cell text, the header, a hovered row, and the secondary text and sort arrows. Row dividers and the outer border (border/subtle) separate rows; sort state is also a button with aria-sort, so it never depends on the arrow alone.">
        <ContrastTable testId="dt-contrast" pairs={[
          ['Cell text on a row', 'color.text.primary', 'color.surface.default', 4.5, '1.4.3'],
          ['Header text on the header', 'color.text.primary', 'color.surface.subtle', 4.5, '1.4.3'],
          ['Cell text on a hovered row', 'color.text.primary', 'color.surface.subtle', 4.5, '1.4.3'],
          ['Empty message and secondary text', 'color.text.secondary', 'color.surface.default', 4.5, '1.4.3'],
          ['Unsorted arrow on the header', 'color.text.secondary', 'color.surface.subtle', 3, '1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens" intro="The Data Table has no component tokens of its own: it uses semantic tokens, plus the density tokens for row height and cell padding.">
        <TokenTable paths={['color.surface.default', 'color.surface.subtle', 'color.border.subtle', 'color.text.primary', 'color.text.secondary', 'density.table.row.min-height', 'density.table.cell.padding-x', 'density.table.cell.padding-y', 'density.card.gap', 'input.target.min-size']} />
      </Section>
      <Section title="Usage">
        <Code>{`const columns: DataTableColumn<Order>[] = [
  { key: 'id', header: 'Order', sortable: true, width: '8rem' },          // first column = row header
  { key: 'origin', header: 'Origin', sortable: true },
  { key: 'cases', header: 'Cases', align: 'end', sortable: true,
    cell: (o) => fmt.format(o.cases), sortValue: (o) => o.cases },
  { key: 'status', header: 'Status' },
];

<DataTable
  caption="Open transfer orders"
  columns={columns}
  rows={orders}
  getRowKey={(o) => o.id}
  defaultSort={{ key: 'id', direction: 'ascending' }}       // or sort + onSortChange
  rowActions={(o) => <ActionMenu label={\`More actions for transfer order \${o.id}\`}>…</ActionMenu>}
/>`}</Code>
        <Notes
          items={[
            <>Figma: <FigmaLink node="264-118">Components / Tables → Data Table</FigmaLink>, built from Header cell (Align × Sort), Cell (Align), Actions cell, Row (Default, Hover, Selected) and Stacked item.</>,
            'A real <table> named by its caption, inside a scroll region that is focusable and labelled. Wide tables scroll inside that region, never the page.',
            'The first column (or rowHeader) is th scope="row", so screen readers announce the order number with every cell. Its value is the title of each stacked item.',
            'Sorting: one column at a time. The label is a button; the sorted th has aria-sort, and a polite status announces "Sorted by Cases, descending".',
            'Figures align End with tabular numerals; pass sortValue when the shown text is formatted ("1,240") so sorting is numeric.',
            'Status stays a word, never colour alone. Row action menus are named after the row.',
            'Below 640px of container width each row becomes a stacked item: identifier and actions, then every column as label / value. Set stackOnNarrow={false} for tables that must stay tabular (they then scroll inside their region).',
            'Not built yet: row selection, pagination, inline editing and sticky columns. They are separate patterns to add from Figma when they exist.',
          ]}
        />
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes
          items={[
            'Tab reaches the scroll region first (it is focusable and labelled), then each sort button and each row action in reading order. Wide tables scroll inside the region with the arrow keys, never the page.',
            'Sort buttons activate with Enter or Space. The sorted column exposes aria-sort, and the change is announced politely.',
            'The caption names the table; the row header (th scope="row") names each row for every cell announced.',
            'Status is a word, never color alone. Rows are 32, 48 or 64 px by density, and the touch floor outranks them.',
            'Stacked items below 640 px of container width keep every column as a label and value pair; no column is hidden.',
          ]}
        />
      </Section>
    </>
  );
}
