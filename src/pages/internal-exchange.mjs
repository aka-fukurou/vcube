import { icons } from '../template/icons.mjs';

const rows = [
  { id: 'TO-104721', status: 'transit', origin: 'Memphis Regional DC (MEM-04)', dest: 'Columbus Cross-dock, Building C — cold chain overflow', cases: '1,240', label: 'In transit', tone: 'info' },
  { id: 'TO-104722', status: 'awaiting', origin: 'Indianapolis Returns &amp; Refurbishment Hub', dest: 'Louisville Fulfilment Centre 2', cases: '36', label: 'Awaiting approval', tone: 'warning' },
  { id: 'TO-104723', status: 'closed', origin: 'Columbus Cross-dock, Building C', dest: 'Memphis Regional DC (MEM-04)', cases: '12,800', label: 'Delivered', tone: 'success' },
  { id: 'TO-104724', status: 'exception', origin: 'Louisville Fulfilment Centre 2', dest: 'Indianapolis Returns &amp; Refurbishment Hub', cases: '4', label: 'Exception: quantity mismatch', tone: 'danger' },
];

const tabs = `<div class="tabs"><div class="tablist" role="tablist" aria-label="Transfer order status">
  <button type="button" role="tab" class="tab" aria-selected="true" data-filter="open">Open</button>
  <button type="button" role="tab" class="tab" aria-selected="false" tabindex="-1" data-filter="awaiting">Awaiting approval</button>
  <button type="button" role="tab" class="tab" aria-selected="false" tabindex="-1" data-filter="transit">In transit</button>
  <button type="button" role="tab" class="tab" aria-selected="false" tabindex="-1" data-filter="closed">Closed</button>
</div></div>`;

const content = `
<section class="section" aria-labelledby="orders-title">
  <div class="toolbar">
    <h2 class="section-title" id="orders-title">Transfer orders<small><span data-visible-count>${rows.filter((r) => r.status !== 'closed').length}</span> orders</small></h2>
    <div class="grow"></div>
    <label class="visually-hidden" for="table-search">Search by order, facility or material</label>
    <input id="table-search" class="field grow" type="search" placeholder="Search by order, facility or material" style="max-width:360px">
    <span class="table-filters-wide"><button type="button" class="btn secondary">${icons.filter}Filters (1)</button><button type="button" class="btn secondary">Columns</button><button type="button" class="btn secondary">Density</button></span>
    <button type="button" id="filters-trigger" class="btn secondary filters-trigger-narrow" aria-haspopup="dialog">${icons.filter}Filters (1)</button>
  </div>
  <div class="chips" aria-label="Applied filters"><span class="chip">Status: Awaiting approval <button type="button" class="icon-button" style="width:24px;height:24px;min-width:24px;min-height:24px" aria-label="Remove filter Status: Awaiting approval">${icons.close.replace('width="24" height="24"', 'width="16" height="16"')}</button></span><button type="button" class="btn ghost small">Clear filters</button></div>
  <div class="table-region" role="region" aria-label="Transfer orders table, scrollable" tabindex="0">
    <table class="data">
      <caption class="visually-hidden">Transfer orders</caption>
      <thead><tr>
        <th scope="col" class="pin-select"><span class="checkbox-hit"><input type="checkbox" aria-label="Select all transfer orders"></span></th>
        <th scope="col" class="pin-order" aria-sort="ascending">Order</th>
        <th scope="col">Origin</th><th scope="col">Destination</th><th scope="col" class="num">Cases</th><th scope="col">Status</th>
      </tr></thead>
      <tbody>
        ${rows.map((r) => `<tr data-status="${r.status}"${r.status === 'closed' ? ' hidden' : ''}>
          <td class="pin-select"><span class="checkbox-hit"><input type="checkbox" aria-label="Select ${r.id}"></span></td>
          <th scope="row" class="pin-order"><a href="order-details.html#${r.id}">${r.id}</a></th>
          <td>${r.origin}</td><td>${r.dest}</td><td class="num">${r.cases}</td>
          <td><span class="status ${r.tone}"><span>${r.label}</span></span></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
  <p class="table-hint">Scroll sideways inside the table for more columns. Select and Order stay pinned.</p>
  <div class="table-footer"><label for="rows-per-page">Rows per page</label><select id="rows-per-page" class="select"><option>25</option><option>50</option></select><span>1–12 of 12</span></div>
</section>`;

const dialogs = `<dialog id="filters-sheet" class="filters-sheet" aria-labelledby="filters-title">
  <form method="dialog">
    <h2 class="section-title" id="filters-title">Filters</h2>
    <label>Status<br><select class="select" style="width:100%"><option>Awaiting approval</option><option>In transit</option><option>Closed</option></select></label>
    <label>Origin<br><select class="select" style="width:100%"><option>All origins</option><option>Memphis Regional DC (MEM-04)</option></select></label>
    <div class="sheet-actions"><button type="button" class="btn secondary" data-sheet-close>Cancel</button><button type="submit" class="btn primary">Apply</button></div>
  </form>
</dialog>`;

export default {
  file: 'internal-exchange.html',
  destination: 'internal',
  pageLabel: 'Transfer orders',
  title: 'Transfer orders',
  description: 'Internal Exchange: transfer orders between company facilities.',
  breadcrumb: [{ label: 'Internal Exchange', href: 'internal-exchange.html' }],
  meta: '248 open · Updated 08:42',
  actions: [{ label: 'Export', kind: 'secondary' }, { label: 'New transfer order', kind: 'primary' }],
  tabs,
  content,
  dialogs,
};
