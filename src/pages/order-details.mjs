export default {
  file: 'order-details.html',
  destination: 'internal',
  pageLabel: 'Order details',
  title: 'TO-104721',
  description: 'Transfer order details.',
  breadcrumb: [{ label: 'Internal Exchange', href: 'internal-exchange.html' }, { label: 'Transfer orders', href: 'internal-exchange.html' }],
  meta: 'In transit · Updated 08:42',
  actions: [{ label: 'Print', kind: 'secondary' }, { label: 'Edit order', kind: 'primary' }],
  content: `
<section class="section" aria-labelledby="route-title"><h2 class="section-title" id="route-title">Route</h2>
  <div class="two-col"><div class="card"><span class="muted">Origin</span><span>Memphis Regional DC (MEM-04)</span></div><div class="card"><span class="muted">Destination</span><span>Columbus Cross-dock, Building C — cold chain overflow</span></div></div>
</section>
<section class="section" aria-labelledby="qty-title"><h2 class="section-title" id="qty-title">Quantity</h2>
  <div class="card"><span class="muted">Cases</span><span class="metric">1,240</span></div>
</section>`,
};
