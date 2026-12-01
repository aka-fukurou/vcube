import { useId, useMemo, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

/*
 * Data Table (Figma "Components / Tables → Data Table", 264:118, with Header cell, Cell, Actions cell, Row and
 * Stacked item): a semantic table for operational records.
 *
 *  - A real <table> named by its visible caption, inside a scroll region that is focusable and labelled, so wide
 *    tables scroll inside their own box (never the page) and keyboard users can scroll it.
 *  - Header cells are th scope="col" on color/surface/subtle in Heading/Group. Sortable columns put the label in a
 *    button; the sorted column's th carries aria-sort, and a polite status announces the change.
 *  - Rows: a top divider in border/subtle, min height density/table/row/min-height (Compact 32 / Comfortable 48 /
 *    Spacious 64). Long values wrap and grow the row; nothing is truncated. Hover (pointer devices) is
 *    color/surface/subtle and is never the only cue.
 *  - Figures align End with tabular numerals (Data/Value); text aligns Start. The first column can be the row
 *    header (th scope="row"), which screen readers announce with every cell.
 *  - Row actions: a last column with one Action Menu per row, named after the row.
 *  - Below 640px of container width (a container query, not the viewport) each row becomes a stacked item: the row
 *    identifier, its actions, then every column as label / value. No column is hidden.
 *  - No selection, pagination or inline editing yet: they are separate patterns to add when they exist in Figma.
 */

export type SortDirection = 'ascending' | 'descending';
export interface DataTableSort { key: string; direction: SortDirection }

export interface DataTableColumn<Row> {
  /** Unique key; also the default property read from the row. */
  key: string;
  /** Column header (and the label in the stacked presentation). */
  header: string;
  /** Cell content. Defaults to String(row[key]). */
  cell?: (row: Row) => ReactNode;
  /** Figma Align. `end` for quantities, money and other figures. */
  align?: 'start' | 'end';
  /** Allow sorting by this column. */
  sortable?: boolean;
  /** Value to sort by when it differs from what is shown (e.g. a number shown as "1,240"). */
  sortValue?: (row: Row) => string | number;
  /** Column width as a CSS length, e.g. "8rem". Columns without a width share the remaining space. */
  width?: string;
}

export interface DataTableProps<Row> {
  /** Names the table (visible above it, and its accessible name). */
  caption: ReactNode;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
  /** Key of the column that identifies a row (rendered as th scope="row"; the title of a stacked item). Defaults to the first column. */
  rowHeader?: string;
  /** Uncontrolled initial sort. */
  defaultSort?: DataTableSort | null;
  /** Controlled sort, with onSortChange. */
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort) => void;
  /** Content of the last column, usually an Action Menu named after the row. */
  rowActions?: (row: Row) => ReactNode;
  /** Shown in a single row when there are no rows. */
  emptyMessage?: ReactNode;
  /** Switch to stacked items when the container is narrower than 640px. Default true. */
  stackOnNarrow?: boolean;
  className?: string;
  'data-testid'?: string;
}

const read = <Row,>(row: Row, key: string) => (row as Record<string, unknown>)[key];

function SortIcon({ state }: { state: 'none' | SortDirection }) {
  const d = state === 'ascending' ? 'M8 3v10M4 7l4-4 4 4' : state === 'descending' ? 'M8 3v10M4 9l4 4 4-4' : 'M5 6l3-3 3 3M5 10l3 3 3-3';
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={cx('size-4 shrink-0', state === 'none' ? 'text-secondary' : 'text-primary')} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const cellPad = 'px-3 py-1';
const rowHeight = 'h-[var(--vc-density-table-row-min-height)]'; // on table cells, height acts as a minimum
// The row divider is drawn inside the row (as in Figma) so a row is exactly the density height; forced-colors mode,
// which drops shadows, gets a real border instead.
const divider = 'shadow-[inset_0_1px_0_var(--vc-color-border-subtle)] forced-colors:border-t'

export function DataTable<Row>({
  caption, columns, rows, getRowKey, rowHeader, defaultSort = null, sort: sortProp, onSortChange, rowActions,
  emptyMessage = 'No records to show.', stackOnNarrow = true, className, 'data-testid': testId,
}: DataTableProps<Row>) {
  const captionId = useId();
  const [sortState, setSortState] = useState<DataTableSort | null>(defaultSort);
  const sort = sortProp !== undefined ? sortProp : sortState;
  const headerKey = rowHeader ?? columns[0]?.key;
  const [announcement, setAnnouncement] = useState('');

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return rows;
    const value = (r: Row) => (col.sortValue ? col.sortValue(r) : (read(r, col.key) as string | number));
    const dir = sort.direction === 'ascending' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = value(a), y = value(b);
      const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: 'base' });
      return c * dir;
    });
  }, [rows, columns, sort]);

  const toggleSort = (col: DataTableColumn<Row>) => {
    const next: DataTableSort = { key: col.key, direction: sort?.key === col.key && sort.direction === 'ascending' ? 'descending' : 'ascending' };
    if (sortProp === undefined) setSortState(next);
    onSortChange?.(next);
    setAnnouncement(`Sorted by ${col.header}, ${next.direction}`);
  };

  const content = (r: Row, c: DataTableColumn<Row>) => (c.cell ? c.cell(r) : String(read(r, c.key) ?? ''));
  const stackHidden = stackOnNarrow ? '@max-[40rem]:hidden' : '';

  return (
    <div data-vc-component="data-table" data-testid={testId} className={cx('@container flex min-w-0 flex-col gap-2', className)}>
      <p id={captionId} className="type-heading-group text-primary">{caption}</p>
      <span role="status" className="sr-only">{announcement}</span>

      {/* Table presentation */}
      <div
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
        data-vc-part="table-region"
        className={cx('overflow-x-auto rounded-container border border-subtle bg-surface focus-visible:focus-ring', stackHidden)}
      >
        <table aria-labelledby={captionId} className="w-full border-separate border-spacing-0 text-left">
          <colgroup>
            {columns.map((c) => <col key={c.key} style={c.width ? { width: c.width } : undefined} />)}
            {rowActions ? <col style={{ width: '1%' }} /> : null}
          </colgroup>
          <thead>
            <tr>
              {columns.map((c) => {
                const state: 'none' | SortDirection = sort?.key === c.key ? sort.direction : 'none';
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={c.sortable && state !== 'none' ? state : undefined}
                    className={cx('bg-surface-subtle align-middle type-heading-group text-primary', rowHeight, c.sortable ? 'p-0' : cellPad, c.align === 'end' ? 'text-right' : 'text-left')}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(c)}
                        className={cx(
                          'flex w-full min-h-[max(var(--vc-density-table-row-min-height),var(--vc-input-target-min-size))] cursor-pointer items-center gap-1 px-3 py-1 type-heading-group text-primary focus-visible:focus-ring-inset',
                          c.align === 'end' ? 'flex-row-reverse text-right' : 'text-left',
                        )}
                      >
                        <span className="min-w-0 break-words">{c.header}</span>
                        <SortIcon state={state} />
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
              {rowActions ? <th scope="col" className={cx('bg-surface-subtle', rowHeight)}><span className="sr-only">Actions</span></th> : null}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (rowActions ? 1 : 0)} className={cx(divider, 'type-body-compact text-secondary', cellPad, rowHeight)}>{emptyMessage}</td>
              </tr>
            ) : sorted.map((r) => (
              <tr key={getRowKey(r)} data-vc-part="row" className="hover:bg-surface-subtle">
                {columns.map((c) => {
                  const Cell = c.key === headerKey ? 'th' : 'td';
                  return (
                    <Cell
                      key={c.key}
                      scope={c.key === headerKey ? 'row' : undefined}
                      className={cx(divider, 'align-middle break-words type-data-value text-primary', cellPad, rowHeight, c.align === 'end' ? 'text-right' : 'text-left')}
                    >
                      {content(r, c)}
                    </Cell>
                  );
                })}
                {rowActions ? <td className={cx(divider, 'py-0 pr-2 pl-1 text-right align-middle whitespace-nowrap', rowHeight)}>{rowActions(r)}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Stacked presentation (narrow containers) */}
      {stackOnNarrow ? (
        <ul aria-labelledby={captionId} data-vc-part="stacked-list" className="hidden list-none overflow-hidden rounded-container border border-subtle bg-surface @max-[40rem]:block">
          {sorted.length === 0 ? <li className="px-3 py-[var(--vc-density-card-gap)] type-body-compact text-secondary">{emptyMessage}</li> : null}
          {sorted.map((r, i) => {
            const head = columns.find((c) => c.key === headerKey);
            return (
              <li key={getRowKey(r)} data-vc-part="stacked-item" className={cx('flex flex-col gap-1 px-3 py-[var(--vc-density-card-gap)]', i > 0 && 'border-t border-subtle')}>
                <div className="flex items-center gap-2">
                  <p className="min-w-0 flex-1 break-words type-data-value-strong text-primary">{head ? content(r, head) : null}</p>
                  {rowActions ? rowActions(r) : null}
                </div>
                <dl className="flex flex-col gap-1">
                  {columns.filter((c) => c.key !== headerKey).map((c) => (
                    <div key={c.key} className="flex items-start gap-3">
                      <dt className="w-24 shrink-0 type-meta-default text-secondary">{c.header}</dt>
                      <dd className="min-w-0 flex-1 break-words text-right type-data-value text-primary">{content(r, c)}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
