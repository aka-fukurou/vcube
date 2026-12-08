const po = [
  ['PO-550231', 'Northwind Packaging', 'Memphis Regional DC', '2026-12-12', '4,200', 'On track', 'success'],
  ['PO-550232', 'Contoso Cold Chain', 'Columbus Cross-dock', '2026-12-10', '900', 'At risk', 'warning'],
  ['PO-550233', 'Fabrikam Components', 'Louisville Fulfilment Centre 2', '2026-12-09', '15,000', 'Delayed', 'danger'],
];
export default {
  file: 'external-exchange.html',
  destination: 'external',
  pageLabel: 'Purchase orders',
  title: 'Purchase orders',
  description: 'External Exchange: purchase orders with suppliers.',
  breadcrumb: [{ label: 'External Exchange', href: 'external-exchange.html' }],
  meta: '412 open · Updated 08:42',
  actions: [{ label: 'Export', kind: 'secondary' }, { label: 'New purchase order', kind: 'primary' }],
  filters: `<label>Supplier<select class="select"><option>All suppliers</option><option>Northwind Packaging</option></select></label><label>Due<select class="select"><option>Next 14 days</option><option>Next 30 days</option></select></label>`,
  content: `
<section class="section" aria-labelledby="po-title"><h2 class="section-title" id="po-title">Purchase orders</h2>
  <div class="table-region" role="region" aria-label="Purchase orders table, scrollable" tabindex="0">
    <table class="data" style="min-width:860px"><caption class="visually-hidden">Purchase orders</caption>
      <thead><tr><th scope="col" class="pin-select"><span class="checkbox-hit"><input type="checkbox" aria-label="Select all purchase orders"></span></th><th scope="col" class="pin-order">Order</th><th scope="col">Supplier</th><th scope="col">Ship to</th><th scope="col">Due</th><th scope="col" class="num">Cases</th><th scope="col">Status</th></tr></thead>
      <tbody>${po.map((r) => `<tr><td class="pin-select"><span class="checkbox-hit"><input type="checkbox" aria-label="Select ${r[0]}"></span></td><th scope="row" class="pin-order"><a href="#main">${r[0]}</a></th><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td class="num">${r[4]}</td><td><span class="status ${r[6]}"><span>${r[5]}</span></span></td></tr>`).join('')}</tbody>
    </table>
  </div>
</section>`,
};
