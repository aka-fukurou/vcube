const kpi = (label, value, note) => `<div class="card"><span class="muted">${label}</span><span class="metric">${value}</span><span class="muted">${note}</span></div>`;
export default {
  file: 'global-dashboard.html',
  destination: 'dashboard',
  pageLabel: 'Overview',
  title: 'Global Dashboard',
  description: 'Supply chain overview across internal and external exchange.',
  meta: 'All sites · Updated 08:42',
  actions: [{ label: 'Share', kind: 'secondary' }, { label: 'Customise view', kind: 'primary' }],
  filters: `<label>Site<select class="select"><option>All sites</option><option>Memphis Regional DC</option></select></label><label>Period<select class="select"><option>Last 7 days</option><option>Last 30 days</option></select></label>`,
  content: `
<section class="section" aria-labelledby="kpi-title"><h2 class="section-title" id="kpi-title">Key measures</h2>
  <div class="kpis">${kpi('Open transfer orders', '248', '+12 since yesterday')}${kpi('Awaiting approval', '36', '4 older than 48 h')}${kpi('Open purchase orders', '412', '18 at risk')}${kpi('On-time delivery', '94.2%', 'Target 95%')}</div>
</section>
<section class="section" aria-labelledby="attention-title"><h2 class="section-title" id="attention-title">Needs attention</h2>
  <div class="two-col">
    <div class="card"><h3 class="section-title" style="font-size:14px;line-height:20px">Internal Exchange</h3><p>4 exceptions need review. <a href="internal-exchange.html">Open transfer orders</a></p></div>
    <div class="card"><h3 class="section-title" style="font-size:14px;line-height:20px">External Exchange</h3><p>18 purchase orders at risk. <a href="external-exchange.html">Open purchase orders</a></p></div>
  </div>
</section>`,
};
