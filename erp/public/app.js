'use strict';

const CATEGORIES = [
  'Plant Growth & Bio-Stimulants',
  'Micronutrients & Soil Health',
  'Herbicides & Weedicides',
  'Insecticides',
  'Fungicides & Seed Treatment',
  'Traps & Adjuvants',
  'Fertilizer',
  'NPK / Complex',
  'Micronutrient',
  'Pesticide / Insecticide',
  'Fungicide',
  'Herbicide',
  'Seeds',
  'Bio-Fertilizer / Organic',
  'Growth Promoter',
  'Others'
];

const UNITS = [
  '50gm / 50ml', '100gm / 100ml', '250gm / 250ml', '500gm / 500ml',
  '1kg / 1lit', '5kg / 5lit', '10kg / 10lit', 'Standard Pack',
  '50kg Bag', '45kg Bag', '25kg Bag', '10kg Bag', '5kg Pack', '1kg Pack',
  '500g Pack', '250g Pack', '100g Pack', '1L Bottle', '500ml Bottle',
  '250ml Bottle', '150ml Bottle', '100ml Bottle', 'Packet', 'Tin', 'Nos'
];

function notifyStorefront() {
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'ERP_PRODUCTS_UPDATED' }, '*');
    }
  } catch { /* ignore */ }
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('sva_erp_sync');
      ch.postMessage({ type: 'ERP_PRODUCTS_UPDATED' });
      ch.close();
    }
  } catch { /* ignore */ }
}

const GST_RATES = [0, 5, 12, 18, 28];

const ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  bill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6"/><path d="M12 12v6"/></svg>',
  invoices: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 2h16v20l-4-2-4 2-4-2-4 2V2z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>',
  stock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05"/><path d="M12 22.08V12"/></svg>',
  bulk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></svg>',
  customers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
};

const state = {
  view: 'dashboard',
  settings: {},
  products: [],
  customers: [],
  pos: {
    customer: null,
    walkin_name: '',
    walkin_phone: '',
    invoice_date: todayStr(),
    bill_type: 'GST',
    tax_mode: 'inclusive',
    payment_mode: 'Cash',
    paid_manual: false,
    paid_amount: 0,
    notes: '',
    items: []
  },
  inventoryFilter: { search: '', category: 'All', filter: 'all' },
  bulkChanges: {},
  bulkSearch: '',
  bulkCategory: 'All',
  customerFilter: { search: '', filter: 'all' },
  invoiceFilter: { search: '', from: '', to: '', status: 'all' },
  reportTab: 'monthly',
  reportMonth: {
    year: new Date().getFullYear(),
    month: String(new Date().getMonth() + 1).padStart(2, '0')
  },
  reportCust: { from: '', to: '', search: '', only_due: false },
  reportProd: { from: monthStartStr(), to: todayStr() },
  printFormat: 'a4'
};

/* Helpers */
function esc(val) {
  return String(val ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function money(n, showDecimals = true) {
  const num = Number(n) || 0;
  return '₹' + num.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: 2
  });
}

function numFmt(n) {
  const num = Number(n) || 0;
  return Number.isInteger(num) ? num.toLocaleString('en-IN') : num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function monthStartStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

function fmtDate(d) {
  if (!d) return '—';
  const parts = String(d).slice(0, 10).split('-');
  if (parts.length !== 3) return d;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function fmtDateTime(iso) {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (isNaN(dt)) return iso;
  return dt.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function monthName(mm) {
  const names = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return names[Math.max(0, Math.min(11, Number(mm) - 1))] || mm;
}

function isExpiringSoon(dateStr, days = 60) {
  if (!dateStr) return false;
  const dt = new Date(`${dateStr}T00:00:00`);
  const diff = (dt - new Date(todayStr() + 'T00:00:00')) / 86400000;
  return diff <= days;
}

function numberToIndianWords(num) {
  num = Math.round(Math.abs(Number(num) || 0));
  if (num === 0) return 'Zero Rupees Only';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (n) => (n < 20 ? a[n] : b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : ''));
  const three = (n) => (n >= 100 ? a[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + two(n % 100) : '') : two(n));

  let str = '';
  const crore = Math.floor(num / 10000000); num %= 10000000;
  const lakh = Math.floor(num / 100000); num %= 100000;
  const thousand = Math.floor(num / 1000); num %= 1000;
  if (crore) str += three(crore) + ' Crore ';
  if (lakh) str += three(lakh) + ' Lakh ';
  if (thousand) str += three(thousand) + ' Thousand ';
  if (num) str += three(num);
  return 'Rupees ' + str.trim() + ' Only';
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function toast(msg, type = 'success') {
  const stack = document.getElementById('toastStack');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 3400);
}

/* Modal Helpers */
function openModal({ title, body, footer = '', size = '' }) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = body;
  const f = document.getElementById('modalFooter');
  if (footer) {
    f.innerHTML = footer;
    f.classList.remove('hidden');
  } else {
    f.innerHTML = '';
    f.classList.add('hidden');
  }
  const card = document.getElementById('modalCard');
  card.className = `modal-card ${size}`;
  document.getElementById('modalBackdrop').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.add('hidden');
  document.getElementById('modalBody').innerHTML = '';
  document.getElementById('modalFooter').innerHTML = '';
}

/* Shared Invoice Calculation (matches backend) */
function computeCartTotals() {
  const billType = state.pos.bill_type;
  const taxMode = state.pos.tax_mode;
  let subtotal = 0, discount = 0, taxable = 0, cgst = 0, sgst = 0, rawTotal = 0;

  const lines = state.pos.items.map((it) => {
    const qty = Number(it.qty) || 0;
    const rate = Number(it.unit_price) || 0;
    const discPct = Math.min(Math.max(Number(it.discount_pct) || 0, 0), 100);
    const gst = billType === 'GST' ? (Number(it.gst_rate) || 0) : 0;

    const gross = round2(qty * rate);
    const lineDisc = round2(gross * discPct / 100);
    const afterDisc = round2(gross - lineDisc);

    let lineTaxable = afterDisc, lineTax = 0, lineTotal = afterDisc;
    if (billType === 'GST' && gst > 0) {
      if (taxMode === 'exclusive') {
        lineTaxable = afterDisc;
        lineTax = round2(lineTaxable * gst / 100);
        lineTotal = round2(lineTaxable + lineTax);
      } else {
        lineTaxable = round2(afterDisc / (1 + gst / 100));
        lineTax = round2(afterDisc - lineTaxable);
        lineTotal = afterDisc;
      }
    }
    const lineCgst = round2(lineTax / 2);
    const lineSgst = round2(lineTax - lineCgst);

    subtotal = round2(subtotal + gross);
    discount = round2(discount + lineDisc);
    taxable = round2(taxable + lineTaxable);
    cgst = round2(cgst + lineCgst);
    sgst = round2(sgst + lineSgst);
    rawTotal = round2(rawTotal + lineTotal);

    return { ...it, gross, lineDisc, lineTaxable, lineCgst, lineSgst, lineTotal, gst };
  });

  const grandTotal = Math.round(rawTotal);
  const roundOff = round2(grandTotal - rawTotal);
  return { lines, subtotal, discount, taxable, cgst, sgst, tax: round2(cgst + sgst), roundOff, grandTotal };
}

/* Refresh caches */
async function refreshSettings() {
  state.settings = await api('/api/settings');
  const sName = state.settings.shop_name || 'Senthur Velan Agro Services';
  document.title = `${sName} — Billing & Inventory ERP`;
  document.getElementById('sidebarShopName').textContent = sName.replace(/\s+Agro\s+Services$/i, '') || sName;
}

async function refreshAlertsBadge() {
  try {
    const prods = await api('/api/products?filter=alert');
    const count = prods.length;
    const badge = document.getElementById('sidebarLowBadge');
    const topCount = document.getElementById('topAlertCount');
    topCount.textContent = count;
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  } catch {}
}

async function refreshMasters() {
  const [prods, custs] = await Promise.all([api('/api/products'), api('/api/customers')]);
  state.products = prods;
  state.customers = custs;
  refreshAlertsBadge();
}

/* Navigation */
const VIEW_META = {
  dashboard: ['Dashboard', () => `${state.settings.shop_name || 'Senthur Velan Agro Services'} — Live sales, dues & stock overview`],
  billing: ['New Bill / POS', () => 'Fast billing with customer ID/name search, GST calculation & print'],
  invoices: ['Bill History', () => 'Search, view, reprint, collect dues or cancel/return past bills'],
  inventory: ['Inventory / Stock', () => 'Add, edit, restock products, track batches, expiry & low-stock alerts'],
  'bulk-update': ['Quick Stock & Price Updater', () => 'Update quantities, prices, MRP & batches across items in one click'],
  customers: ['Customers', () => 'Register farmers/buyers, search by Cust ID or name, manage dues & ledger'],
  reports: ['Sales & Reports', () => 'Monthly sales report, customer-wise report, GST summary & stock valuation'],
  movements: ['Stock Ledger', () => 'Complete audit log of every stock in, sale, return & adjustment'],
  settings: ['Shop Settings & Backup', () => 'Shop profile, licenses, invoice numbering, JSON backup & CSV exports']
};

async function navigate(view, opts = {}) {
  state.view = view;
  if (view === 'inventory' && opts.filter) {
    state.inventoryFilter.filter = opts.filter;
  }
  if (view === 'billing' && opts.customer) {
    state.pos.customer = opts.customer;
    state.pos.walkin_name = '';
    state.pos.walkin_phone = '';
  }
  if (view === 'reports' && opts.tab) {
    state.reportTab = opts.tab;
  }

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  document.getElementById('sidebar').classList.remove('open');

  const meta = VIEW_META[view] || [view, () => ''];
  document.getElementById('pageTitle').textContent = meta[0];
  document.getElementById('pageSubtitle').textContent = meta[1]();

  const container = document.getElementById('viewContainer');
  container.innerHTML = '<div class="empty-state"><p>Loading…</p></div>';

  try {
    if (view === 'dashboard') await renderDashboard(container);
    else if (view === 'billing') await renderBilling(container);
    else if (view === 'invoices') await renderInvoices(container);
    else if (view === 'inventory') await renderInventory(container);
    else if (view === 'bulk-update') await renderBulkUpdate(container);
    else if (view === 'customers') await renderCustomers(container);
    else if (view === 'reports') await renderReports(container);
    else if (view === 'movements') await renderMovements(container);
    else if (view === 'settings') await renderSettings(container);
  } catch (err) {
    container.innerHTML = `<div class="card"><div class="card-body"><p class="text-danger font-bold">Error loading view: ${esc(err.message)}</p></div></div>`;
  }
}

/* ==================== DASHBOARD ==================== */
async function renderDashboard(container) {
  const d = await api('/api/dashboard');
  const maxSale = Math.max(1, ...d.monthlySeries.map((m) => m.sales));

  const barW = 54;
  const gap = 34;
  const chartW = d.monthlySeries.length * (barW + gap) + 40;
  const svgBars = d.monthlySeries.map((m, idx) => {
    const x = 28 + idx * (barW + gap);
    const h = Math.round((m.sales / maxSale) * 145);
    const y = 172 - h;
    const colH = Math.round((m.collected / maxSale) * 145);
    const colY = 172 - colH;
    return `
      <g>
        <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(h, 3)}" rx="5" fill="#bfe3d5"/>
        <rect x="${x + 10}" y="${colY}" width="${barW - 20}" height="${Math.max(colH, 2)}" rx="4" fill="#176b51"/>
        <text x="${x + barW / 2}" y="${Math.max(y - 7, 12)}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f3f31">${m.sales > 0 ? '₹' + Math.round(m.sales / 1000 * 10) / 10 + 'k' : '0'}</text>
        <text x="${x + barW / 2}" y="191" text-anchor="middle" font-size="11.5" font-weight="600" fill="#52635b">${esc(m.label)}</text>
        <text x="${x + barW / 2}" y="206" text-anchor="middle" font-size="10" fill="#7a8a82">${m.bills} bill${m.bills === 1 ? '' : 's'}</text>
      </g>
    `;
  }).join('');

  const alertTotal = (d.inventoryStats.low_stock || 0) + (d.inventoryStats.out_of_stock || 0);
  refreshAlertsBadge();

  container.innerHTML = `
    ${alertTotal > 0 ? `
      <div class="alert-banner">
        <div><strong>⚠ Stock Alert:</strong> ${d.inventoryStats.out_of_stock || 0} item(s) out of stock and ${d.inventoryStats.low_stock || 0} item(s) running low.${d.inventoryStats.expiring_soon ? ` Also <strong>${d.inventoryStats.expiring_soon}</strong> batch(es) expiring within 60 days.` : ''}</div>
        <div class="toolbar-group">
          <button class="btn btn-amber btn-xs" onclick="app.navigate('inventory', {filter:'alert'})">View Low Stock</button>
          <button class="btn btn-outline btn-xs" onclick="app.navigate('bulk-update')">Quick Restock</button>
        </div>
      </div>
    ` : ''}

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Today's Sales</div>
        <div class="kpi-value">${money(d.todayStats.total_sales, false)}</div>
        <div class="kpi-sub">${d.todayStats.bill_count} bills • Collected ${money(d.todayStats.total_collected, false)}</div>
      </div>
      <div class="kpi-card blue">
        <div class="kpi-label">${monthName(d.currentMonth.slice(5, 7))} Sales</div>
        <div class="kpi-value">${money(d.monthStats.total_sales, false)}</div>
        <div class="kpi-sub">${d.monthStats.bill_count} bills • Est. Profit ${money(d.monthStats.est_profit, false)}</div>
      </div>
      <div class="kpi-card red">
        <div class="kpi-label">Pending Credit Dues</div>
        <div class="kpi-value">${money(d.customerStats.total_receivables, false)}</div>
        <div class="kpi-sub">${d.customerStats.due_customers || 0} customer(s) with due balance</div>
      </div>
      <div class="kpi-card slate">
        <div class="kpi-label">Stock Value (Cost)</div>
        <div class="kpi-value">${money(d.inventoryStats.cost_value, false)}</div>
        <div class="kpi-sub">${d.inventoryStats.total_products} products • Sale val ${money(d.inventoryStats.sale_value, false)}</div>
      </div>
      <div class="kpi-card amber">
        <div class="kpi-label">Stock Alerts</div>
        <div class="kpi-value">${alertTotal}</div>
        <div class="kpi-sub">${d.inventoryStats.out_of_stock || 0} out • ${d.inventoryStats.low_stock || 0} low • ${d.inventoryStats.expiring_soon || 0} expiring</div>
      </div>
    </div>

    <div class="grid-dashboard-main">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Sales Trend (Last 6 Months)</h3>
          <div class="text-xs muted">Light bar: Total Sales &nbsp;|&nbsp; Dark bar: Collected</div>
        </div>
        <div class="card-body">
          <div class="chart-wrap">
            <svg class="chart-svg" viewBox="0 0 ${chartW} 215" preserveAspectRatio="xMidYMid meet">
              <line x1="16" y1="172" x2="${chartW - 16}" y2="172" stroke="#dce3de" stroke-width="1.2"/>
              ${svgBars}
            </svg>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Top Products This Month</h3>
          <button class="btn btn-ghost btn-xs" onclick="app.navigate('reports', {tab:'products'})">Full Report →</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Product</th><th class="num">Qty</th><th class="num">Sales</th></tr></thead>
            <tbody>
              ${d.topProducts.length ? d.topProducts.map((p) => `
                <tr>
                  <td><div class="font-semibold">${esc(p.product_name)}</div><div class="text-xs muted">${esc(p.sku)} • ${esc(p.unit)}</div></td>
                  <td class="num font-semibold">${numFmt(p.total_qty)}</td>
                  <td class="num font-bold">${money(p.total_revenue, false)}</td>
                </tr>
              `).join('') : '<tr><td colspan="3" class="muted" style="text-align:center;padding:22px;">No sales recorded this month yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Recent Bills</h3>
          <button class="btn btn-ghost btn-xs" onclick="app.navigate('invoices')">View All →</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Invoice</th><th>Customer</th><th class="num">Total</th><th>Status</th><th></th></tr></thead>
            <tbody>
              ${d.recentInvoices.length ? d.recentInvoices.map((inv) => `
                <tr>
                  <td><div class="mono font-semibold">${esc(inv.invoice_no)}</div><div class="text-xs muted">${fmtDate(inv.invoice_date)}</div></td>
                  <td><div class="font-semibold">${esc(inv.customer_name)}</div><div class="text-xs muted">${esc(inv.customer_code)}</div></td>
                  <td class="num font-bold">${money(inv.grand_total, false)}</td>
                  <td>${payStatusBadge(inv)}</td>
                  <td class="num"><button class="btn btn-outline btn-xs" onclick="app.openInvoicePrint(${inv.id})">Print</button></td>
                </tr>
              `).join('') : '<tr><td colspan="5" class="muted" style="text-align:center;padding:22px;">No invoices yet. Click New Bill (F2) to start!</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Low Stock & Reorder Watch</h3>
          <button class="btn btn-ghost btn-xs" onclick="app.navigate('inventory', {filter:'alert'})">Manage Stock →</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Product</th><th class="num">Stock</th><th class="num">Min</th><th></th></tr></thead>
            <tbody>
              ${d.lowStockProducts.length ? d.lowStockProducts.map((p) => `
                <tr class="${p.stock_qty <= 0 ? 'row-danger' : 'row-amber'}">
                  <td><div class="font-semibold">${esc(p.name)}</div><div class="text-xs muted">${esc(p.brand)} • ${esc(p.unit)}</div></td>
                  <td class="num font-bold ${p.stock_qty <= 0 ? 'text-danger' : 'text-amber'}">${numFmt(p.stock_qty)}</td>
                  <td class="num muted">${numFmt(p.min_stock)}</td>
                  <td class="num"><button class="btn btn-primary btn-xs" onclick="app.openStockAdjustModal(${p.id})">+ Stock</button></td>
                </tr>
              `).join('') : '<tr><td colspan="4" class="muted" style="text-align:center;padding:22px;">All products are well stocked!</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function payStatusBadge(inv) {
  if (inv.status === 'CANCELLED') return '<span class="badge badge-gray">Cancelled</span>';
  if (inv.payment_status === 'Paid') return '<span class="badge badge-green">Paid</span>';
  if (inv.payment_status === 'Partial') return '<span class="badge badge-amber">Partial Due</span>';
  return '<span class="badge badge-red">Credit Due</span>';
}

/* ==================== BILLING / POS ==================== */
async function renderBilling(container) {
  await refreshMasters();
  const codes = await api(`/api/next-codes?date=${state.pos.invoice_date}`);

  container.innerHTML = `
    <div class="pos-layout">
      <div class="pos-left">
        <!-- Customer & Invoice Header Card -->
        <div class="card mb-14">
          <div class="card-body tight">
            <div class="pos-header-strip">
              <div class="field autocomplete-wrap">
                <label>Customer Search (Name / Cust ID / Phone / Village) — F4</label>
                <div style="display:flex;gap:6px;">
                  <input id="posCustSearch" class="input" placeholder="Search e.g. CUST-0001, Murugesan, 98421..." autocomplete="off" />
                  <button class="btn btn-outline btn-sm" type="button" onclick="app.openCustomerModal(null, true)" title="Register new customer">+ New</button>
                </div>
                <div id="posCustDropdown" class="ac-dropdown hidden"></div>
              </div>
              <div class="field">
                <label>Bill No. (Auto)</label>
                <input class="input mono" value="${esc(codes.invoice_no)}" readonly style="background:var(--surface-2);font-weight:700;" />
              </div>
              <div class="field">
                <label>Bill Date</label>
                <input id="posDate" type="date" class="input" value="${esc(state.pos.invoice_date)}" />
              </div>
              <div class="field">
                <label>Bill Type</label>
                <select id="posBillType" class="select">
                  <option value="GST" ${state.pos.bill_type === 'GST' ? 'selected' : ''}>GST Invoice</option>
                  <option value="NON_GST" ${state.pos.bill_type === 'NON_GST' ? 'selected' : ''}>Cash / Estimate</option>
                </select>
              </div>
            </div>

            <div id="posSelectedCustBar"></div>
          </div>
        </div>

        <!-- Product Search & Cart Card -->
        <div class="card">
          <div class="card-header" style="align-items:end;">
            <div class="field autocomplete-wrap" style="flex:1;min-width:260px;">
              <label>Add Product to Bill (Search by Name, SKU, Brand, or Batch)</label>
              <input id="posProdSearch" class="input" placeholder="Type Urea, DAP, Coragen, PRD-001, Bayer..." autocomplete="off" />
              <div id="posProdDropdown" class="ac-dropdown hidden"></div>
            </div>
            <div class="toolbar-group">
              <div class="field" style="min-width:140px;">
                <label>Tax Calculation</label>
                <select id="posTaxMode" class="select select-sm" ${state.pos.bill_type === 'NON_GST' ? 'disabled' : ''}>
                  <option value="inclusive" ${state.pos.tax_mode === 'inclusive' ? 'selected' : ''}>Prices Include GST</option>
                  <option value="exclusive" ${state.pos.tax_mode === 'exclusive' ? 'selected' : ''}>Add GST Extra</option>
                </select>
              </div>
              <button class="btn btn-outline btn-sm" style="margin-top:16px;" onclick="app.clearPosCart()">Clear Bill</button>
            </div>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width:32px;">#</th>
                  <th>Product & Batch</th>
                  <th class="num">Avail</th>
                  <th class="num">Qty</th>
                  <th class="num">Rate (₹)</th>
                  <th class="num">Disc %</th>
                  <th class="num">GST %</th>
                  <th class="num">Total (₹)</th>
                  <th style="width:36px;"></th>
                </tr>
              </thead>
              <tbody id="posCartBody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Right Summary & Checkout Panel -->
      <div class="pos-summary">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Bill Summary & Payment</h3>
            <span class="badge badge-brand" id="posItemCountBadge">0 items</span>
          </div>
          <div class="card-body">
            <div id="posTotalsBox"></div>

            <div class="field mt-14">
              <label>Payment Mode</label>
              <select id="posPayMode" class="select">
                <option value="Cash" ${state.pos.payment_mode === 'Cash' ? 'selected' : ''}>Cash</option>
                <option value="UPI / GPay" ${state.pos.payment_mode === 'UPI / GPay' ? 'selected' : ''}>UPI / GPay / PhonePe</option>
                <option value="Card / Bank" ${state.pos.payment_mode === 'Card / Bank' ? 'selected' : ''}>Card / Bank Transfer</option>
                <option value="Credit" ${state.pos.payment_mode === 'Credit' ? 'selected' : ''}>Credit (Udhaar / Account)</option>
              </select>
            </div>

            <div class="field mt-14">
              <label style="display:flex;justify-content:space-between;">
                <span>Amount Paid Now (₹)</span>
                <span class="toolbar-group" style="gap:4px;">
                  <button type="button" class="btn btn-ghost btn-xs" style="padding:0 4px;" onclick="app.setPosPaidFull()">Full</button>
                  <button type="button" class="btn btn-ghost btn-xs" style="padding:0 4px;" onclick="app.setPosPaidZero()">₹0 Credit</button>
                </span>
              </label>
              <input id="posPaidAmount" type="number" step="0.01" min="0" class="input num font-bold" style="font-size:16px;" />
            </div>

            <div id="posDuePreview"></div>

            <div class="field mt-14">
              <label>Bill Note / Remarks (optional)</label>
              <input id="posNotes" class="input input-sm" placeholder="Vehicle no., delivery note, etc." value="${esc(state.pos.notes)}" />
            </div>

            <div style="display:grid;gap:8px;margin-top:16px;">
              <button class="btn btn-primary btn-lg" onclick="app.submitBill(true)">
                🖨 Save & Print Bill
              </button>
              <button class="btn btn-outline" onclick="app.submitBill(false)">
                Save Bill Only
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  bindPosEvents();
  renderPosCustomerBar();
  renderPosCart();
}

function bindPosEvents() {
  const custInput = document.getElementById('posCustSearch');
  const custDrop = document.getElementById('posCustDropdown');
  const prodInput = document.getElementById('posProdSearch');
  const prodDrop = document.getElementById('posProdDropdown');

  const showCustResults = () => {
    const q = custInput.value.trim().toLowerCase();
    const matches = state.customers.filter((c) => !q ||
      c.cust_code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.village || '').toLowerCase().includes(q)
    ).slice(0, 12);

    if (!matches.length) {
      custDrop.innerHTML = `<div class="ac-item" style="justify-content:center;color:var(--text-muted);">
        <span>No customer found. <button class="btn btn-primary btn-xs" onclick="app.openCustomerModal('${esc(custInput.value.trim())}', true)">+ Register "${esc(custInput.value.trim())}"</button></span>
      </div>`;
    } else {
      custDrop.innerHTML = matches.map((c) => `
        <div class="ac-item" onclick="app.selectPosCustomer(${c.id})">
          <div>
            <div class="ac-title">${esc(c.name)} <span class="badge badge-brand">${esc(c.cust_code)}</span></div>
            <div class="ac-meta">${esc(c.phone || 'No phone')}${c.village ? ' • ' + esc(c.village) : ''}</div>
          </div>
          <div style="text-align:right;">
            ${c.due_balance > 0 ? `<span class="badge badge-red">Due ${money(c.due_balance, false)}</span>` : '<span class="text-xs muted">No due</span>'}
          </div>
        </div>
      `).join('');
    }
    custDrop.classList.remove('hidden');
  };

  custInput.addEventListener('focus', showCustResults);
  custInput.addEventListener('input', showCustResults);

  const showProdResults = () => {
    const q = prodInput.value.trim().toLowerCase();
    const matches = state.products.filter((p) => !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q) ||
      (p.batch_no || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    ).slice(0, 16);

    if (!matches.length) {
      prodDrop.innerHTML = '<div class="ac-item muted" style="justify-content:center;">No matching products found.</div>';
    } else {
      prodDrop.innerHTML = matches.map((p) => {
        const stockBadge = p.stock_qty <= 0
          ? `<span class="badge badge-red">Out: 0</span>`
          : p.stock_qty <= p.min_stock
            ? `<span class="badge badge-amber">Low: ${numFmt(p.stock_qty)}</span>`
            : `<span class="badge badge-green">Stock: ${numFmt(p.stock_qty)}</span>`;
        return `
          <div class="ac-item" onclick="app.addPosProduct(${p.id})">
            <div>
              <div class="ac-title">${esc(p.name)} <span class="text-xs muted mono">${esc(p.sku)}</span></div>
              <div class="ac-meta">${esc(p.brand || p.category)} • ${esc(p.unit)}${p.batch_no ? ' • Batch: ' + esc(p.batch_no) : ''} • GST ${p.gst_rate}%</div>
            </div>
            <div style="text-align:right;white-space:nowrap;">
              <div class="font-bold">${money(p.selling_price)}</div>
              ${stockBadge}
            </div>
          </div>
        `;
      }).join('');
    }
    prodDrop.classList.remove('hidden');
  };

  prodInput.addEventListener('focus', showProdResults);
  prodInput.addEventListener('input', showProdResults);
  prodInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = prodInput.value.trim().toLowerCase();
      if (!q) return;
      const first = state.products.find((p) =>
        p.sku.toLowerCase() === q || p.name.toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q)
      );
      if (first) {
        e.preventDefault();
        addPosProduct(first.id);
      }
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#posCustSearch') && !e.target.closest('#posCustDropdown')) {
      custDrop?.classList.add('hidden');
    }
    if (!e.target.closest('#posProdSearch') && !e.target.closest('#posProdDropdown')) {
      prodDrop?.classList.add('hidden');
    }
  });

  document.getElementById('posDate').addEventListener('change', async (e) => {
    state.pos.invoice_date = e.target.value;
    const codes = await api(`/api/next-codes?date=${state.pos.invoice_date}`);
    const billNoEl = document.querySelector('input[readonly].mono');
    if (billNoEl) billNoEl.value = codes.invoice_no;
  });

  document.getElementById('posBillType').addEventListener('change', (e) => {
    state.pos.bill_type = e.target.value;
    document.getElementById('posTaxMode').disabled = state.pos.bill_type === 'NON_GST';
    renderPosCart();
  });
  document.getElementById('posTaxMode').addEventListener('change', (e) => {
    state.pos.tax_mode = e.target.value;
    renderPosCart();
  });
  document.getElementById('posPayMode').addEventListener('change', (e) => {
    state.pos.payment_mode = e.target.value;
    if (e.target.value === 'Credit') {
      state.pos.paid_manual = true;
      state.pos.paid_amount = 0;
    } else {
      state.pos.paid_manual = false;
    }
    updatePosTotalsUI();
  });
  document.getElementById('posPaidAmount').addEventListener('input', (e) => {
    state.pos.paid_manual = true;
    state.pos.paid_amount = Number(e.target.value) || 0;
    updatePosDuePreview();
  });
  document.getElementById('posNotes').addEventListener('input', (e) => {
    state.pos.notes = e.target.value;
  });
}

function renderPosCustomerBar() {
  const bar = document.getElementById('posSelectedCustBar');
  if (!bar) return;
  const c = state.pos.customer;
  if (c) {
    bar.innerHTML = `
      <div class="selected-cust-bar ${c.due_balance > 0 ? 'has-due' : ''}">
        <div>
          <span class="badge badge-brand">${esc(c.cust_code)}</span>
          <strong style="margin-left:6px;font-size:14px;">${esc(c.name)}</strong>
          <span class="muted text-sm" style="margin-left:8px;">${esc(c.phone || 'No phone')}${c.village ? ' • ' + esc(c.village) : ''}</span>
          ${c.due_balance > 0 ? `<span class="badge badge-red" style="margin-left:8px;">Prev. Due: ${money(c.due_balance)}</span>` : '<span class="badge badge-green" style="margin-left:8px;">No Pending Due</span>'}
        </div>
        <div class="toolbar-group">
          <button class="btn btn-outline btn-xs" onclick="app.openCustomerLedger(${c.id})">Ledger</button>
          <button class="btn btn-ghost btn-xs" onclick="app.clearPosCustomer()">Switch to Walk-in</button>
        </div>
      </div>
    `;
  } else {
    bar.innerHTML = `
      <div class="selected-cust-bar" style="background:var(--surface-2);border-color:var(--border);">
        <div class="toolbar-group" style="flex:1;">
          <span class="badge badge-gray">WALK-IN CASH</span>
          <input id="posWalkinName" class="input input-sm" style="max-width:200px;" placeholder="Customer name (optional)" value="${esc(state.pos.walkin_name)}" oninput="app.setWalkin('walkin_name', this.value)" />
          <input id="posWalkinPhone" class="input input-sm" style="max-width:150px;" placeholder="Phone (optional)" value="${esc(state.pos.walkin_phone)}" oninput="app.setWalkin('walkin_phone', this.value)" />
        </div>
        <span class="text-xs muted">Tip: Search or click + New to register & track dues.</span>
      </div>
    `;
  }
}

function selectPosCustomer(id) {
  const c = state.customers.find((x) => x.id === id);
  if (!c) return;
  state.pos.customer = c;
  document.getElementById('posCustSearch').value = '';
  document.getElementById('posCustDropdown').classList.add('hidden');
  renderPosCustomerBar();
  document.getElementById('posProdSearch').focus();
}

function clearPosCustomer() {
  state.pos.customer = null;
  renderPosCustomerBar();
}

function addPosProduct(id) {
  const p = state.products.find((x) => x.id === id);
  if (!p) return;
  const allowNeg = state.settings.allow_negative_stock === 'true';

  const existing = state.pos.items.find((it) => it.product_id === p.id);
  if (existing) {
    if (!allowNeg && existing.qty + 1 > p.stock_qty) {
      toast(`Only ${p.stock_qty} ${p.unit} available for ${p.name}`, 'warn');
    } else {
      existing.qty = round2(existing.qty + 1);
    }
  } else {
    if (!allowNeg && p.stock_qty <= 0) {
      toast(`${p.name} is out of stock! Update stock first or enable negative stock in Settings.`, 'error');
      return;
    }
    state.pos.items.push({
      product_id: p.id,
      sku: p.sku,
      product_name: p.name,
      brand: p.brand,
      unit: p.unit,
      batch_no: p.batch_no,
      expiry_date: p.expiry_date,
      hsn_code: p.hsn_code,
      stock_qty: p.stock_qty,
      qty: 1,
      unit_price: p.selling_price,
      discount_pct: 0,
      gst_rate: p.gst_rate
    });
  }
  document.getElementById('posProdSearch').value = '';
  document.getElementById('posProdDropdown').classList.add('hidden');
  renderPosCart();
}

function renderPosCart() {
  const tbody = document.getElementById('posCartBody');
  if (!tbody) return;
  const calc = computeCartTotals();
  document.getElementById('posItemCountBadge').textContent = `${calc.lines.length} item${calc.lines.length === 1 ? '' : 's'}`;

  if (!calc.lines.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9">
          <div class="empty-state" style="padding:40px 16px;">
            <h3>Bill cart is empty</h3>
            <p>Search any fertilizer, pesticide, seed or SKU above to add items to the bill.</p>
          </div>
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = calc.lines.map((it, idx) => {
      const overStock = it.qty > it.stock_qty;
      return `
        <tr class="${overStock ? 'row-danger' : ''}">
          <td class="muted">${idx + 1}</td>
          <td>
            <div class="font-semibold">${esc(it.product_name)}</div>
            <div class="text-xs muted">${esc(it.sku)} • ${esc(it.unit)}${it.batch_no ? ' • Batch: ' + esc(it.batch_no) : ''}${it.hsn_code ? ' • HSN ' + esc(it.hsn_code) : ''}</div>
          </td>
          <td class="num"><span class="badge ${overStock ? 'badge-red' : 'badge-gray'}">${numFmt(it.stock_qty)}</span></td>
          <td class="num"><input type="number" step="0.01" min="0.01" class="cart-input" value="${it.qty}" onchange="app.updateCartItem(${idx}, 'qty', this.value)" /></td>
          <td class="num"><input type="number" step="0.01" min="0" class="cart-input wide" value="${it.unit_price}" onchange="app.updateCartItem(${idx}, 'unit_price', this.value)" /></td>
          <td class="num"><input type="number" step="0.1" min="0" max="100" class="cart-input" style="width:60px;" value="${it.discount_pct}" onchange="app.updateCartItem(${idx}, 'discount_pct', this.value)" /></td>
          <td class="num">
            ${state.pos.bill_type === 'GST' ? `
              <select class="cart-input" style="width:62px;" onchange="app.updateCartItem(${idx}, 'gst_rate', this.value)">
                ${GST_RATES.map((g) => `<option value="${g}" ${Number(it.gst_rate) === g ? 'selected' : ''}>${g}%</option>`).join('')}
              </select>
            ` : '<span class="muted">0%</span>'}
          </td>
          <td class="num font-bold">${money(it.lineTotal)}</td>
          <td class="num"><button class="btn btn-ghost btn-xs text-danger" onclick="app.removeCartItem(${idx})" title="Remove">✕</button></td>
        </tr>
      `;
    }).join('');
  }
  updatePosTotalsUI();
}

function updatePosTotalsUI() {
  const box = document.getElementById('posTotalsBox');
  if (!box) return;
  const calc = computeCartTotals();
  box.innerHTML = `
    <div class="sum-row"><span>Subtotal</span><strong>${money(calc.subtotal)}</strong></div>
    ${calc.discount > 0 ? `<div class="sum-row"><span>Discount</span><strong class="text-success">− ${money(calc.discount)}</strong></div>` : ''}
    ${state.pos.bill_type === 'GST' ? `
      <div class="sum-row"><span>Taxable Value</span><strong>${money(calc.taxable)}</strong></div>
      <div class="sum-row"><span>CGST</span><strong>${money(calc.cgst)}</strong></div>
      <div class="sum-row"><span>SGST</span><strong>${money(calc.sgst)}</strong></div>
    ` : ''}
    ${calc.roundOff !== 0 ? `<div class="sum-row"><span>Round Off</span><strong>${calc.roundOff > 0 ? '+' : ''}${calc.roundOff.toFixed(2)}</strong></div>` : ''}
    <div class="sum-total-box">
      <span class="sum-total-label">Net Payable</span>
      <span class="sum-total-val">${money(calc.grandTotal, false)}</span>
    </div>
  `;

  if (!state.pos.paid_manual) {
    state.pos.paid_amount = state.pos.payment_mode === 'Credit' ? 0 : calc.grandTotal;
  }
  const paidInput = document.getElementById('posPaidAmount');
  if (paidInput && document.activeElement !== paidInput) {
    paidInput.value = state.pos.paid_amount;
  }
  updatePosDuePreview();
}

function updatePosDuePreview() {
  const el = document.getElementById('posDuePreview');
  if (!el) return;
  const calc = computeCartTotals();
  const paid = Math.max(0, Math.min(calc.grandTotal, Number(state.pos.paid_amount) || 0));
  const due = round2(Math.max(0, calc.grandTotal - paid));
  if (due > 0) {
    el.innerHTML = `<div class="due-preview due"><span>Balance Due (Added to Account)</span><span>${money(due)}</span></div>`;
  } else {
    el.innerHTML = `<div class="due-preview ok"><span>Payment Status</span><span>FULLY PAID ✓</span></div>`;
  }
}

function updateCartItem(idx, field, val) {
  const it = state.pos.items[idx];
  if (!it) return;
  const num = Number(val) || 0;
  if (field === 'qty') {
    it.qty = Math.max(0.01, num);
  } else if (field === 'unit_price') {
    it.unit_price = Math.max(0, num);
  } else if (field === 'discount_pct') {
    it.discount_pct = Math.max(0, Math.min(100, num));
  } else if (field === 'gst_rate') {
    it.gst_rate = num;
  }
  renderPosCart();
}

function removeCartItem(idx) {
  state.pos.items.splice(idx, 1);
  renderPosCart();
}

function clearPosCart() {
  state.pos.items = [];
  state.pos.paid_manual = false;
  state.pos.paid_amount = 0;
  state.pos.notes = '';
  state.pos.payment_mode = 'Cash';
  const notesEl = document.getElementById('posNotes');
  if (notesEl) notesEl.value = '';
  const pmEl = document.getElementById('posPayMode');
  if (pmEl) pmEl.value = 'Cash';
  renderPosCart();
}

async function submitBill(openPrint) {
  if (!state.pos.items.length) {
    toast('Add at least one product before saving the bill.', 'warn');
    return;
  }
  const calc = computeCartTotals();
  const paid = Math.max(0, Math.min(calc.grandTotal, Number(state.pos.paid_amount) || 0));
  const due = round2(Math.max(0, calc.grandTotal - paid));
  if (due > 0 && !state.pos.customer) {
    toast('Please select or register a customer for Credit / Partial Due bills.', 'warn');
    document.getElementById('posCustSearch').focus();
    return;
  }

  try {
    const saved = await api('/api/invoices', {
      method: 'POST',
      body: {
        invoice_date: state.pos.invoice_date,
        customer_id: state.pos.customer ? state.pos.customer.id : null,
        walkin_name: state.pos.walkin_name,
        walkin_phone: state.pos.walkin_phone,
        bill_type: state.pos.bill_type,
        tax_mode: state.pos.tax_mode,
        payment_mode: state.pos.payment_mode,
        paid_amount: paid,
        notes: state.pos.notes,
        items: state.pos.items.map((it) => ({
          product_id: it.product_id,
          qty: it.qty,
          unit_price: it.unit_price,
          discount_pct: it.discount_pct,
          gst_rate: it.gst_rate
        }))
      }
    });

    toast(`Bill ${saved.invoice_no} saved successfully! Stock updated.`);
    notifyStorefront();
    state.pos.items = [];
    state.pos.paid_manual = false;
    state.pos.paid_amount = 0;
    state.pos.notes = '';
    state.pos.customer = null;
    state.pos.walkin_name = '';
    state.pos.walkin_phone = '';
    state.pos.payment_mode = 'Cash';

    await renderBilling(document.getElementById('viewContainer'));
    if (openPrint) showInvoiceModal(saved);
  } catch (err) {
    toast(err.message, 'error');
  }
}

/* ==================== BILL HISTORY / INVOICES ==================== */
async function renderInvoices(container) {
  const f = state.invoiceFilter;
  const qs = new URLSearchParams();
  if (f.search) qs.set('search', f.search);
  if (f.from) qs.set('from', f.from);
  if (f.to) qs.set('to', f.to);
  if (f.status && f.status !== 'all') qs.set('status', f.status);

  const invoices = await api(`/api/invoices?${qs.toString()}`);
  const active = invoices.filter((i) => i.status === 'ACTIVE');
  const totSales = active.reduce((a, b) => a + b.grand_total, 0);
  const totPaid = active.reduce((a, b) => a + b.paid_amount, 0);
  const totDue = active.reduce((a, b) => a + b.due_amount, 0);

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Bills Found</div><div class="kpi-value">${active.length}</div><div class="kpi-sub">${invoices.length - active.length} cancelled</div></div>
      <div class="kpi-card blue"><div class="kpi-label">Total Billed</div><div class="kpi-value">${money(totSales, false)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Collected</div><div class="kpi-value">${money(totPaid, false)}</div></div>
      <div class="kpi-card red"><div class="kpi-label">Pending Due</div><div class="kpi-value">${money(totDue, false)}</div></div>
    </div>

    <div class="card">
      <div class="card-body tight" style="border-bottom:1px solid var(--border);">
        <div class="toolbar" style="margin-bottom:0;">
          <div class="toolbar-group" style="flex:1;">
            <div class="search-input-wrap">
              <span class="search-glyph">🔍</span>
              <input id="invSearch" class="input input-sm" placeholder="Bill no, Customer name, Cust ID, Phone..." value="${esc(f.search)}" />
            </div>
            <input id="invFrom" type="date" class="input input-sm" style="width:145px;" value="${esc(f.from)}" title="From Date" />
            <input id="invTo" type="date" class="input input-sm" style="width:145px;" value="${esc(f.to)}" title="To Date" />
            <select id="invStatus" class="select select-sm" style="width:130px;">
              <option value="all" ${f.status === 'all' ? 'selected' : ''}>All Bills</option>
              <option value="paid" ${f.status === 'paid' ? 'selected' : ''}>Paid Only</option>
              <option value="due" ${f.status === 'due' ? 'selected' : ''}>Credit Due</option>
              <option value="cancelled" ${f.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
            <button class="btn btn-primary btn-sm" onclick="app.applyInvoiceFilter()">Filter</button>
            <button class="btn btn-ghost btn-sm" onclick="app.resetInvoiceFilter()">Reset</button>
          </div>
          <div class="toolbar-group">
            <a class="btn btn-outline btn-sm" href="/api/csv/invoices?from=${encodeURIComponent(f.from)}&to=${encodeURIComponent(f.to)}">Export CSV</a>
            <button class="btn btn-primary btn-sm" onclick="app.navigate('billing')">+ New Bill</button>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Bill No.</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Mode</th>
              <th class="num">Total (₹)</th>
              <th class="num">Paid (₹)</th>
              <th class="num">Due (₹)</th>
              <th>Status</th>
              <th style="text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${invoices.length ? invoices.map((inv) => `
              <tr class="${inv.status === 'CANCELLED' ? 'row-danger' : ''}">
                <td class="mono font-bold">${esc(inv.invoice_no)}<div class="text-xs muted">${inv.item_count} item(s) • ${esc(inv.bill_type)}</div></td>
                <td>${fmtDate(inv.invoice_date)}</td>
                <td><div class="font-semibold">${esc(inv.customer_name)}</div><div class="text-xs muted">${esc(inv.customer_code)}${inv.customer_phone ? ' • ' + esc(inv.customer_phone) : ''}</div></td>
                <td>${esc(inv.payment_mode)}</td>
                <td class="num font-bold">${money(inv.grand_total)}</td>
                <td class="num text-success">${money(inv.paid_amount)}</td>
                <td class="num ${inv.due_amount > 0 && inv.status === 'ACTIVE' ? 'text-danger font-bold' : 'muted'}">${money(inv.due_amount)}</td>
                <td>${payStatusBadge(inv)}</td>
                <td>
                  <div class="row-actions">
                    <button class="btn btn-outline btn-xs" onclick="app.openInvoicePrint(${inv.id})">Print</button>
                    ${inv.status === 'ACTIVE' && inv.due_amount > 0 && inv.customer_id ? `<button class="btn btn-success btn-xs" onclick="app.openPaymentModal(${inv.customer_id}, ${inv.id}, ${inv.due_amount})">Pay</button>` : ''}
                    ${inv.status === 'ACTIVE' ? `<button class="btn btn-danger-outline btn-xs" onclick="app.cancelInvoicePrompt(${inv.id}, '${esc(inv.invoice_no)}')">Cancel</button>` : ''}
                  </div>
                </td>
              </tr>
            `).join('') : '<tr><td colspan="9" class="empty-state">No bills match your filter.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
  document.getElementById('invSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') applyInvoiceFilter();
  });
}

function applyInvoiceFilter() {
  state.invoiceFilter = {
    search: document.getElementById('invSearch').value.trim(),
    from: document.getElementById('invFrom').value,
    to: document.getElementById('invTo').value,
    status: document.getElementById('invStatus').value
  };
  renderInvoices(document.getElementById('viewContainer'));
}

function resetInvoiceFilter() {
  state.invoiceFilter = { search: '', from: '', to: '', status: 'all' };
  renderInvoices(document.getElementById('viewContainer'));
}

function cancelInvoicePrompt(id, invoiceNo) {
  openModal({
    title: `Cancel Bill ${invoiceNo}?`,
    size: 'narrow',
    body: `
      <p style="margin-top:0;">Cancelling this bill will <strong>automatically restore all sold quantities back to inventory</strong> and reverse any pending credit due from the customer account.</p>
      <div class="field">
        <label>Reason for Cancellation / Return</label>
        <input id="cancelReasonInput" class="input" placeholder="e.g. Wrong item / Farmer returned bags" value="Customer return / correction" />
      </div>
    `,
    footer: `
      <button class="btn btn-outline" onclick="app.closeModal()">Keep Bill</button>
      <button class="btn btn-danger" onclick="app.confirmCancelInvoice(${id})">Confirm Cancel & Restore Stock</button>
    `
  });
}

async function confirmCancelInvoice(id) {
  const reason = document.getElementById('cancelReasonInput').value.trim();
  try {
    await api(`/api/invoices/${id}/cancel`, { method: 'POST', body: { reason } });
    closeModal();
    toast('Bill cancelled. Stock has been restored to inventory.');
    notifyStorefront();
    refreshAlertsBadge();
    renderInvoices(document.getElementById('viewContainer'));
  } catch (err) {
    toast(err.message, 'error');
  }
}

/* ==================== INVENTORY / STOCK ==================== */
async function renderInventory(container) {
  const f = state.inventoryFilter;
  const qs = new URLSearchParams();
  if (f.search) qs.set('search', f.search);
  if (f.category && f.category !== 'All') qs.set('category', f.category);
  if (f.filter && f.filter !== 'all') qs.set('filter', f.filter);

  const products = await api(`/api/products?${qs.toString()}`);
  state.products = await api('/api/products');
  refreshAlertsBadge();

  const totalCost = products.reduce((a, p) => a + p.stock_qty * p.purchase_price, 0);
  const totalSale = products.reduce((a, p) => a + p.stock_qty * p.selling_price, 0);
  const lowCount = products.filter((p) => p.stock_qty > 0 && p.stock_qty <= p.min_stock).length;
  const outCount = products.filter((p) => p.stock_qty <= 0).length;

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Products Listed</div><div class="kpi-value">${products.length}</div></div>
      <div class="kpi-card slate"><div class="kpi-label">Cost Valuation</div><div class="kpi-value">${money(totalCost, false)}</div></div>
      <div class="kpi-card blue"><div class="kpi-label">Sale Valuation</div><div class="kpi-value">${money(totalSale, false)}</div></div>
      <div class="kpi-card amber"><div class="kpi-label">Low Stock</div><div class="kpi-value">${lowCount}</div></div>
      <div class="kpi-card red"><div class="kpi-label">Out of Stock</div><div class="kpi-value">${outCount}</div></div>
    </div>

    <div class="card">
      <div class="card-body tight" style="border-bottom:1px solid var(--border);">
        <div class="toolbar" style="margin-bottom:0;">
          <div class="toolbar-group" style="flex:1;">
            <div class="search-input-wrap">
              <span class="search-glyph">🔍</span>
              <input id="stockSearch" class="input input-sm" placeholder="Product name, SKU, Brand, Batch, HSN..." value="${esc(f.search)}" />
            </div>
            <select id="stockCat" class="select select-sm" style="width:175px;">
              <option value="All">All Categories</option>
              ${CATEGORIES.map((c) => `<option value="${esc(c)}" ${f.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
            <select id="stockFilter" class="select select-sm" style="width:155px;">
              <option value="all" ${f.filter === 'all' ? 'selected' : ''}>All Stock Status</option>
              <option value="alert" ${f.filter === 'alert' ? 'selected' : ''}>Low & Out of Stock</option>
              <option value="low" ${f.filter === 'low' ? 'selected' : ''}>Low Stock Only</option>
              <option value="out" ${f.filter === 'out' ? 'selected' : ''}>Out of Stock</option>
              <option value="expiring" ${f.filter === 'expiring' ? 'selected' : ''}>Expiring Soon (60d)</option>
            </select>
            <button class="btn btn-primary btn-sm" onclick="app.applyStockFilter()">Apply</button>
          </div>
          <div class="toolbar-group">
            <a class="btn btn-outline btn-sm" href="/api/csv/products">Export CSV</a>
            <button class="btn btn-outline btn-sm" onclick="app.navigate('bulk-update')">Bulk Edit</button>
            <button class="btn btn-primary btn-sm" onclick="app.openProductModal(null)">+ Add Product</button>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Code / Product</th>
              <th>Category</th>
              <th>Batch / Expiry</th>
              <th class="num">Buy (₹)</th>
              <th class="num">Sell (₹)</th>
              <th class="num">GST</th>
              <th class="num">Stock</th>
              <th>Status</th>
              <th style="text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${products.length ? products.map((p) => {
              const rowCls = p.stock_qty <= 0 ? 'row-danger' : (p.stock_qty <= p.min_stock ? 'row-amber' : '');
              const expWarn = p.expiry_date && isExpiringSoon(p.expiry_date, 60) && p.stock_qty > 0;
              return `
                <tr class="${rowCls}">
                  <td>
                    <div class="font-semibold">${esc(p.name)}</div>
                    <div class="text-xs muted"><span class="mono">${esc(p.sku)}</span>${p.brand ? ' • ' + esc(p.brand) : ''} • ${esc(p.unit)}${p.rack_location ? ' • ' + esc(p.rack_location) : ''}</div>
                  </td>
                  <td><span class="badge badge-gray">${esc(p.category)}</span></td>
                  <td>
                    <div class="text-xs mono">${esc(p.batch_no || '—')}</div>
                    <div class="text-xs ${expWarn ? 'text-danger font-bold' : 'muted'}">${p.expiry_date ? 'Exp: ' + fmtDate(p.expiry_date) : '—'}</div>
                  </td>
                  <td class="num muted">${money(p.purchase_price)}</td>
                  <td class="num font-bold">${money(p.selling_price)}</td>
                  <td class="num text-xs">${p.gst_rate}%</td>
                  <td class="num font-bold" style="font-size:14px;">${numFmt(p.stock_qty)}</td>
                  <td>
                    ${p.stock_qty <= 0 ? '<span class="badge badge-red">Out</span>' : p.stock_qty <= p.min_stock ? '<span class="badge badge-amber">Low</span>' : '<span class="badge badge-green">In Stock</span>'}
                    ${expWarn ? ' <span class="badge badge-red">Exp Soon</span>' : ''}
                  </td>
                  <td>
                    <div class="row-actions">
                      <button class="btn btn-success btn-xs" onclick="app.openStockAdjustModal(${p.id})" title="Quick add/adjust stock or price">± Stock</button>
                      <button class="btn btn-outline btn-xs" onclick="app.openProductModal(${p.id})">Edit</button>
                      <button class="btn btn-danger-outline btn-xs" onclick="app.deleteProduct(${p.id}, '${esc(p.name)}')">Del</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : '<tr><td colspan="9" class="empty-state">No products found. Click + Add Product to add your first fertilizer or pesticide!</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('stockSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') applyStockFilter();
  });
}

function applyStockFilter() {
  state.inventoryFilter = {
    search: document.getElementById('stockSearch').value.trim(),
    category: document.getElementById('stockCat').value,
    filter: document.getElementById('stockFilter').value
  };
  renderInventory(document.getElementById('viewContainer'));
}

async function openProductModal(id) {
  const existing = id ? state.products.find((p) => p.id === id) : null;
  const codes = existing ? null : await api('/api/next-codes');
  const p = existing || {
    sku: codes.sku, name: '', brand: '', category: 'Fertilizer', unit: '50kg Bag',
    batch_no: '', expiry_date: '', hsn_code: '3105', gst_rate: 5,
    purchase_price: '', selling_price: '', mrp: '', stock_qty: 0, min_stock: 10, rack_location: ''
  };

  openModal({
    title: existing ? `Edit Product — ${existing.sku}` : 'Add New Product',
    size: 'wide',
    body: `
      <form id="productForm" class="form-grid-3" onsubmit="return false;">
        <div class="field">
          <label>Product Code / SKU *</label>
          <input name="sku" class="input mono" value="${esc(p.sku)}" required />
        </div>
        <div class="field col-span-2">
          <label>Product Name *</label>
          <input name="name" class="input" value="${esc(p.name)}" placeholder="e.g. DAP 18-46-0 / Neem Coated Urea" required />
        </div>
        <div class="field">
          <label>Brand / Company</label>
          <input name="brand" class="input" value="${esc(p.brand)}" placeholder="e.g. IFFCO, Coromandel, SPIC, Bayer" />
        </div>
        <div class="field">
          <label>Category</label>
          <select name="category" class="select">
            ${CATEGORIES.map((c) => `<option value="${esc(c)}" ${p.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Unit / Pack Size</label>
          <input name="unit" class="input" list="unitOptions" value="${esc(p.unit)}" />
          <datalist id="unitOptions">${UNITS.map((u) => `<option value="${esc(u)}">`).join('')}</datalist>
        </div>
        <div class="field">
          <label>Purchase Price (₹)</label>
          <input name="purchase_price" type="number" step="0.01" min="0" class="input num" value="${p.purchase_price}" />
        </div>
        <div class="field">
          <label>Selling Price (₹) *</label>
          <input name="selling_price" type="number" step="0.01" min="0" class="input num font-bold" value="${p.selling_price}" required />
        </div>
        <div class="field">
          <label>MRP (₹)</label>
          <input name="mrp" type="number" step="0.01" min="0" class="input num" value="${p.mrp}" />
        </div>
        <div class="field">
          <label>Current Stock Qty</label>
          <input name="stock_qty" type="number" step="0.01" min="0" class="input num font-bold" value="${p.stock_qty}" />
        </div>
        <div class="field">
          <label>Low-Stock Alert Level</label>
          <input name="min_stock" type="number" step="0.01" min="0" class="input num" value="${p.min_stock}" />
        </div>
        <div class="field">
          <label>GST Rate (%)</label>
          <select name="gst_rate" class="select">
            ${GST_RATES.map((g) => `<option value="${g}" ${Number(p.gst_rate) === g ? 'selected' : ''}>${g}%</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>HSN Code</label>
          <input name="hsn_code" class="input mono" value="${esc(p.hsn_code)}" placeholder="e.g. 3102, 3105, 3808" />
        </div>
        <div class="field">
          <label>Batch No.</label>
          <input name="batch_no" class="input mono" value="${esc(p.batch_no)}" placeholder="e.g. CD-9912" />
        </div>
        <div class="field">
          <label>Expiry Date</label>
          <input name="expiry_date" type="date" class="input" value="${esc(p.expiry_date)}" />
        </div>
        <div class="field">
          <label>Rack / Godown Location (optional)</label>
          <input name="rack_location" class="input" value="${esc(p.rack_location)}" placeholder="e.g. Bay 2, Rack A1, Seed Room" />
        </div>
        <div class="field">
          <label>Online Store Image URL (optional)</label>
          <input name="image_url" class="input" value="${esc(p.image_url || '')}" placeholder="e.g. /images/products/... or https://..." />
        </div>
        <div class="field" style="display:flex;align-items:flex-end;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600;padding-bottom:8px;">
            <input name="featured" type="checkbox" value="1" ${p.featured ? 'checked' : ''} style="width:16px;height:16px;" />
            Featured on Online Store
          </label>
        </div>
      </form>
    `,
    footer: `
      <button class="btn btn-outline" onclick="app.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="app.saveProduct(${existing ? existing.id : 'null'})">${existing ? 'Update Product' : 'Save Product'}</button>
    `
  });
}

async function saveProduct(id) {
  const form = document.getElementById('productForm');
  const data = Object.fromEntries(new FormData(form).entries());
  data.featured = Boolean(form.querySelector('[name="featured"]')?.checked);
  try {
    if (id) {
      await api(`/api/products/${id}`, { method: 'PUT', body: data });
      toast('Product updated successfully!');
    } else {
      await api('/api/products', { method: 'POST', body: data });
      toast('New product added to inventory!');
    }
    notifyStorefront();
    closeModal();
    await refreshMasters();
    if (state.view === 'inventory') renderInventory(document.getElementById('viewContainer'));
    else if (state.view === 'dashboard') renderDashboard(document.getElementById('viewContainer'));
  } catch (err) {
    toast(err.message, 'error');
  }
}

function openStockAdjustModal(id) {
  const p = state.products.find((x) => x.id === id);
  if (!p) {
    api('/api/products').then((all) => {
      state.products = all;
      if (all.find((x) => x.id === id)) openStockAdjustModal(id);
    });
    return;
  }
  openModal({
    title: `Quick Stock & Price Update`,
    size: 'narrow',
    body: `
      <div style="background:var(--brand-50);border:1px solid #b9dfd0;border-radius:8px;padding:10px 12px;margin-bottom:14px;">
        <div class="font-bold">${esc(p.name)}</div>
        <div class="text-xs muted">${esc(p.sku)} • ${esc(p.brand)} • ${esc(p.unit)} • Current Stock: <strong style="color:var(--brand-900);">${numFmt(p.stock_qty)}</strong></div>
      </div>
      <form id="stockAdjForm" class="form-grid" onsubmit="return false;">
        <div class="field">
          <label>Adjustment Type</label>
          <select name="type" class="select">
            <option value="STOCK_IN">Stock In (+ Add Purchase)</option>
            <option value="SET">Set Exact Stock Qty (=)</option>
            <option value="STOCK_OUT">Stock Out (− Manual Reduce)</option>
            <option value="DAMAGE">Damage / Expired (−)</option>
          </select>
        </div>
        <div class="field">
          <label>Quantity *</label>
          <input name="qty" type="number" step="0.01" min="0" class="input num font-bold" placeholder="e.g. 20" required autofocus />
        </div>
        <div class="field">
          <label>New Buy Price (₹, optional)</label>
          <input name="purchase_price" type="number" step="0.01" min="0" class="input num" value="${p.purchase_price}" />
        </div>
        <div class="field">
          <label>New Sell Price (₹, optional)</label>
          <input name="selling_price" type="number" step="0.01" min="0" class="input num font-bold" value="${p.selling_price}" />
        </div>
        <div class="field">
          <label>Batch No. (optional)</label>
          <input name="batch_no" class="input mono" value="${esc(p.batch_no)}" />
        </div>
        <div class="field">
          <label>Expiry Date (optional)</label>
          <input name="expiry_date" type="date" class="input" value="${esc(p.expiry_date)}" />
        </div>
        <div class="field col-span-2">
          <label>Note / Supplier Bill Ref</label>
          <input name="note" class="input" placeholder="e.g. Received from IFFCO dealer, Invoice #884" />
        </div>
      </form>
    `,
    footer: `
      <button class="btn btn-outline" onclick="app.closeModal()">Cancel</button>
      <button class="btn btn-success" onclick="app.saveStockAdjust(${p.id})">Update Stock & Price</button>
    `
  });
}

async function saveStockAdjust(id) {
  const data = Object.fromEntries(new FormData(document.getElementById('stockAdjForm')).entries());
  try {
    const updated = await api(`/api/products/${id}/stock-adjust`, { method: 'POST', body: data });
    closeModal();
    toast(`Updated "${updated.name}" — Stock is now ${numFmt(updated.stock_qty)} ${updated.unit}.`);
    notifyStorefront();
    await refreshMasters();
    if (state.view === 'inventory') renderInventory(document.getElementById('viewContainer'));
    else if (state.view === 'dashboard') renderDashboard(document.getElementById('viewContainer'));
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function deleteProduct(id, name) {
  if (!confirm(`Remove "${name}" from active inventory? Past bills will remain intact.`)) return;
  try {
    await api(`/api/products/${id}`, { method: 'DELETE' });
    toast(`"${name}" removed from active inventory.`);
    notifyStorefront();
    renderInventory(document.getElementById('viewContainer'));
  } catch (err) {
    toast(err.message, 'error');
  }
}

/* ==================== BULK STOCK & PRICE UPDATER ==================== */
async function renderBulkUpdate(container) {
  state.products = await api('/api/products');
  const q = state.bulkSearch.trim().toLowerCase();
  const list = state.products.filter((p) => {
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q);
    const matchCat = state.bulkCategory === 'All' || p.category === state.bulkCategory;
    return matchQ && matchCat;
  });

  const changedCount = Object.keys(state.bulkChanges).length;

  container.innerHTML = `
    <div class="card">
      <div class="card-body tight" style="border-bottom:1px solid var(--border);">
        <div class="toolbar" style="margin-bottom:0;">
          <div class="toolbar-group" style="flex:1;">
            <div class="search-input-wrap">
              <span class="search-glyph">🔍</span>
              <input id="bulkSearchInput" class="input input-sm" placeholder="Filter products to update..." value="${esc(state.bulkSearch)}" />
            </div>
            <select id="bulkCatSelect" class="select select-sm" style="width:170px;">
              <option value="All">All Categories</option>
              ${CATEGORIES.map((c) => `<option value="${esc(c)}" ${state.bulkCategory === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
          </div>
          <div class="toolbar-group">
            <span id="bulkDirtyLabel" class="badge ${changedCount ? 'badge-brand' : 'badge-gray'}">${changedCount} modified</span>
            <button class="btn btn-outline btn-sm" onclick="app.discardBulkChanges()">Discard</button>
            <button id="bulkSaveBtn" class="btn btn-primary btn-sm" onclick="app.saveBulkChanges()" ${changedCount ? '' : 'disabled'}>Save All Changes</button>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th class="num">Current</th>
              <th class="num">New Stock Qty</th>
              <th class="num">Purchase (₹)</th>
              <th class="num">Selling (₹)</th>
              <th class="num">MRP (₹)</th>
              <th>Batch No.</th>
              <th>Expiry Date</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((p) => {
              const ch = state.bulkChanges[p.id] || {};
              const val = (k) => ch[k] !== undefined ? ch[k] : p[k];
              const dirty = (k) => ch[k] !== undefined && String(ch[k]) !== String(p[k]) ? 'dirty' : '';
              return `
                <tr class="${state.bulkChanges[p.id] ? 'row-changed' : ''}" data-pid="${p.id}">
                  <td>
                    <div class="font-semibold">${esc(p.name)}</div>
                    <div class="text-xs muted">${esc(p.sku)} • ${esc(p.brand)} • ${esc(p.unit)}</div>
                  </td>
                  <td class="num muted">${numFmt(p.stock_qty)}</td>
                  <td class="num"><input type="number" step="0.01" min="0" class="bulk-input ${dirty('stock_qty')}" value="${val('stock_qty')}" oninput="app.markBulkChange(${p.id}, 'stock_qty', this.value, this)" /></td>
                  <td class="num"><input type="number" step="0.01" min="0" class="bulk-input ${dirty('purchase_price')}" value="${val('purchase_price')}" oninput="app.markBulkChange(${p.id}, 'purchase_price', this.value, this)" /></td>
                  <td class="num"><input type="number" step="0.01" min="0" class="bulk-input ${dirty('selling_price')}" value="${val('selling_price')}" oninput="app.markBulkChange(${p.id}, 'selling_price', this.value, this)" /></td>
                  <td class="num"><input type="number" step="0.01" min="0" class="bulk-input ${dirty('mrp')}" value="${val('mrp')}" oninput="app.markBulkChange(${p.id}, 'mrp', this.value, this)" /></td>
                  <td><input type="text" class="bulk-input text-left ${dirty('batch_no')}" value="${esc(val('batch_no'))}" oninput="app.markBulkChange(${p.id}, 'batch_no', this.value, this)" /></td>
                  <td><input type="date" class="bulk-input text-left ${dirty('expiry_date')}" style="width:132px;" value="${esc(val('expiry_date'))}" oninput="app.markBulkChange(${p.id}, 'expiry_date', this.value, this)" /></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('bulkSearchInput').addEventListener('input', (e) => {
    state.bulkSearch = e.target.value;
    renderBulkUpdate(container);
    const el = document.getElementById('bulkSearchInput');
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  });
  document.getElementById('bulkCatSelect').addEventListener('change', (e) => {
    state.bulkCategory = e.target.value;
    renderBulkUpdate(container);
  });
}

function markBulkChange(pid, field, value, inputEl) {
  const prod = state.products.find((p) => p.id === pid);
  if (!prod) return;
  if (!state.bulkChanges[pid]) state.bulkChanges[pid] = { id: pid };
  if (String(value) === String(prod[field])) {
    delete state.bulkChanges[pid][field];
    inputEl.classList.remove('dirty');
    if (Object.keys(state.bulkChanges[pid]).length <= 1) delete state.bulkChanges[pid];
  } else {
    state.bulkChanges[pid][field] = value;
    inputEl.classList.add('dirty');
  }
  const row = inputEl.closest('tr');
  if (row) row.classList.toggle('row-changed', Boolean(state.bulkChanges[pid]));
  const count = Object.keys(state.bulkChanges).length;
  const label = document.getElementById('bulkDirtyLabel');
  const saveBtn = document.getElementById('bulkSaveBtn');
  if (label) {
    label.textContent = `${count} modified`;
    label.className = `badge ${count ? 'badge-brand' : 'badge-gray'}`;
  }
  if (saveBtn) saveBtn.disabled = count === 0;
}

function discardBulkChanges() {
  state.bulkChanges = {};
  renderBulkUpdate(document.getElementById('viewContainer'));
}

async function saveBulkChanges() {
  const updates = Object.values(state.bulkChanges);
  if (!updates.length) return;
  try {
    const res = await api('/api/products/bulk-update', { method: 'POST', body: { updates } });
    state.bulkChanges = {};
    toast(`Saved updates for ${res.updated} product(s)! Stock ledger logged.`);
    notifyStorefront();
    refreshAlertsBadge();
    renderBulkUpdate(document.getElementById('viewContainer'));
  } catch (err) {
    toast(err.message, 'error');
  }
}

/* ==================== CUSTOMERS ==================== */
async function renderCustomers(container) {
  const f = state.customerFilter;
  const qs = new URLSearchParams();
  if (f.search) qs.set('search', f.search);
  if (f.filter && f.filter !== 'all') qs.set('filter', f.filter);

  const customers = await api(`/api/customers?${qs.toString()}`);
  state.customers = await api('/api/customers');

  const totDue = customers.reduce((a, c) => a + (c.due_balance || 0), 0);
  const dueCount = customers.filter((c) => c.due_balance > 0).length;

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Registered Customers</div><div class="kpi-value">${customers.length}</div></div>
      <div class="kpi-card red"><div class="kpi-label">Total Receivables</div><div class="kpi-value">${money(totDue, false)}</div><div class="kpi-sub">${dueCount} customer(s) with pending due</div></div>
      <div class="kpi-card blue"><div class="kpi-label">Total Lifetime Sales</div><div class="kpi-value">${money(customers.reduce((a, c) => a + (c.total_purchased || 0), 0), false)}</div></div>
    </div>

    <div class="card">
      <div class="card-body tight" style="border-bottom:1px solid var(--border);">
        <div class="toolbar" style="margin-bottom:0;">
          <div class="toolbar-group" style="flex:1;">
            <div class="search-input-wrap">
              <span class="search-glyph">🔍</span>
              <input id="custSearch" class="input input-sm" placeholder="Search by Cust ID, Name, Phone, Village..." value="${esc(f.search)}" />
            </div>
            <select id="custFilter" class="select select-sm" style="width:165px;">
              <option value="all" ${f.filter === 'all' ? 'selected' : ''}>All Customers</option>
              <option value="due" ${f.filter === 'due' ? 'selected' : ''}>With Pending Due</option>
            </select>
            <button class="btn btn-primary btn-sm" onclick="app.applyCustomerFilter()">Search</button>
          </div>
          <div class="toolbar-group">
            <a class="btn btn-outline btn-sm" href="/api/csv/customers">Export CSV</a>
            <button class="btn btn-primary btn-sm" onclick="app.openCustomerModal(null, false)">+ Register Customer</button>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Cust ID</th>
              <th>Customer Name</th>
              <th>Phone / Village</th>
              <th>Crops</th>
              <th class="num">Bills</th>
              <th class="num">Total Purchase</th>
              <th class="num">Pending Due</th>
              <th style="text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${customers.length ? customers.map((c) => `
              <tr>
                <td class="mono font-bold"><span class="badge badge-brand">${esc(c.cust_code)}</span></td>
                <td><div class="font-semibold">${esc(c.name)}</div><div class="text-xs muted">${c.last_bill_date ? 'Last bill: ' + fmtDate(c.last_bill_date) : 'No bills yet'}</div></td>
                <td><div>${esc(c.phone || '—')}</div><div class="text-xs muted">${esc(c.village || '')}</div></td>
                <td class="text-xs muted">${esc(c.crops || '—')}</td>
                <td class="num">${c.bill_count || 0}</td>
                <td class="num font-semibold">${money(c.total_purchased || 0, false)}</td>
                <td class="num font-bold ${c.due_balance > 0 ? 'text-danger' : 'text-success'}">${c.due_balance > 0 ? money(c.due_balance) : '₹0'}</td>
                <td>
                  <div class="row-actions">
                    <button class="btn btn-primary btn-xs" onclick="app.billCustomer(${c.id})">+ Bill</button>
                    <button class="btn btn-outline btn-xs" onclick="app.openCustomerLedger(${c.id})">Ledger</button>
                    ${c.due_balance > 0 ? `<button class="btn btn-success btn-xs" onclick="app.openPaymentModal(${c.id}, null, ${c.due_balance})">Pay Due</button>` : ''}
                    <button class="btn btn-outline btn-xs" onclick="app.openCustomerModal(${c.id}, false)">Edit</button>
                    <button class="btn btn-danger-outline btn-xs" onclick="app.deleteCustomer(${c.id}, '${esc(c.name)}')">Del</button>
                  </div>
                </td>
              </tr>
            `).join('') : '<tr><td colspan="8" class="empty-state">No customers registered yet. Click + Register Customer to add one!</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('custSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') applyCustomerFilter();
  });
}

function applyCustomerFilter() {
  state.customerFilter = {
    search: document.getElementById('custSearch').value.trim(),
    filter: document.getElementById('custFilter').value
  };
  renderCustomers(document.getElementById('viewContainer'));
}

function billCustomer(id) {
  const c = state.customers.find((x) => x.id === id);
  if (c) navigate('billing', { customer: c });
}

async function openCustomerModal(idOrPrefillName, selectIntoPos = false) {
  const isEdit = typeof idOrPrefillName === 'number';
  const existing = isEdit ? state.customers.find((c) => c.id === idOrPrefillName) : null;
  const codes = existing ? null : await api('/api/next-codes');
  const c = existing || {
    cust_code: codes.cust_code,
    name: typeof idOrPrefillName === 'string' ? idOrPrefillName : '',
    phone: '', village: '', address: '', gstin: '', crops: '', credit_limit: 0, due_balance: 0, notes: ''
  };

  openModal({
    title: existing ? `Edit Customer — ${existing.cust_code}` : 'Register New Customer',
    body: `
      <form id="customerForm" class="form-grid" onsubmit="return false;">
        <div class="field">
          <label>Customer ID (Auto)</label>
          <input name="cust_code" class="input mono font-bold" value="${esc(c.cust_code)}" ${existing ? 'readonly' : ''} />
        </div>
        <div class="field">
          <label>Full Name *</label>
          <input name="name" class="input" value="${esc(c.name)}" placeholder="e.g. Murugesan K" required autofocus />
        </div>
        <div class="field">
          <label>Phone / Mobile</label>
          <input name="phone" class="input" value="${esc(c.phone)}" placeholder="e.g. 98421 11223" />
        </div>
        <div class="field">
          <label>Village / Area</label>
          <input name="village" class="input" value="${esc(c.village)}" placeholder="e.g. Keelapalur" />
        </div>
        <div class="field col-span-2">
          <label>Full Address</label>
          <input name="address" class="input" value="${esc(c.address)}" placeholder="Street, Post, Taluk" />
        </div>
        <div class="field">
          <label>Main Crops (optional)</label>
          <input name="crops" class="input" value="${esc(c.crops)}" placeholder="e.g. Paddy, Sugarcane, Banana" />
        </div>
        <div class="field">
          <label>GSTIN (optional)</label>
          <input name="gstin" class="input mono" value="${esc(c.gstin)}" placeholder="If business buyer" />
        </div>
        <div class="field">
          <label>Credit Limit (₹)</label>
          <input name="credit_limit" type="number" step="100" min="0" class="input num" value="${c.credit_limit}" />
        </div>
        ${!existing ? `
        <div class="field">
          <label>Opening Due Balance (₹)</label>
          <input name="due_balance" type="number" step="0.01" min="0" class="input num" value="${c.due_balance}" />
        </div>` : `<div></div>`}
        <div class="field col-span-2">
          <label>Notes</label>
          <input name="notes" class="input" value="${esc(c.notes)}" placeholder="Optional remarks" />
        </div>
      </form>
    `,
    footer: `
      <button class="btn btn-outline" onclick="app.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="app.saveCustomer(${existing ? existing.id : 'null'}, ${selectIntoPos})">${existing ? 'Update Customer' : 'Register Customer'}</button>
    `
  });
}

async function saveCustomer(id, selectIntoPos) {
  const data = Object.fromEntries(new FormData(document.getElementById('customerForm')).entries());
  try {
    let saved;
    if (id) {
      saved = await api(`/api/customers/${id}`, { method: 'PUT', body: data });
      toast(`Customer ${saved.name} updated.`);
    } else {
      saved = await api('/api/customers', { method: 'POST', body: data });
      toast(`Registered ${saved.name} (${saved.cust_code})!`);
    }
    closeModal();
    await refreshMasters();
    if (selectIntoPos && state.view === 'billing') {
      state.pos.customer = saved;
      renderPosCustomerBar();
      document.getElementById('posProdSearch')?.focus();
    } else if (state.view === 'customers') {
      renderCustomers(document.getElementById('viewContainer'));
    }
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function deleteCustomer(id, name) {
  if (!confirm(`Delete customer "${name}"?`)) return;
  try {
    await api(`/api/customers/${id}`, { method: 'DELETE' });
    toast(`Deleted customer "${name}".`);
    renderCustomers(document.getElementById('viewContainer'));
  } catch (err) {
    toast(err.message, 'error');
  }
}

function openPaymentModal(customerId, invoiceId, suggestedAmount) {
  const c = state.customers.find((x) => x.id === customerId);
  openModal({
    title: `Receive Credit Payment${c ? ' — ' + c.name : ''}`,
    size: 'narrow',
    body: `
      <div style="background:var(--brand-50);border:1px solid #b9dfd0;border-radius:8px;padding:10px 12px;margin-bottom:14px;">
        <div class="font-bold">${esc(c ? `${c.name} (${c.cust_code})` : 'Customer Payment')}</div>
        <div class="text-sm muted">Pending Balance: <strong class="text-danger">${money(suggestedAmount)}</strong></div>
      </div>
      <form id="paymentForm" class="form-grid" onsubmit="return false;">
        <div class="field">
          <label>Payment Date</label>
          <input name="payment_date" type="date" class="input" value="${todayStr()}" />
        </div>
        <div class="field">
          <label>Amount Received (₹) *</label>
          <input name="amount" type="number" step="0.01" min="0.01" class="input num font-bold" value="${suggestedAmount}" required autofocus />
        </div>
        <div class="field">
          <label>Payment Mode</label>
          <select name="payment_mode" class="select">
            <option value="Cash">Cash</option>
            <option value="UPI / GPay">UPI / GPay / PhonePe</option>
            <option value="Card / Bank">Bank / NEFT / Card</option>
          </select>
        </div>
        <div class="field">
          <label>Ref / UPI ID (optional)</label>
          <input name="reference_no" class="input" placeholder="e.g. UPI ref" />
        </div>
        <div class="field col-span-2">
          <label>Note</label>
          <input name="note" class="input" placeholder="e.g. Settled pending urea bill balance" />
        </div>
      </form>
    `,
    footer: `
      <button class="btn btn-outline" onclick="app.closeModal()">Cancel</button>
      <button class="btn btn-success" onclick="app.savePayment(${customerId}, ${invoiceId || 'null'})">Record Payment</button>
    `
  });
}

async function savePayment(customerId, invoiceId) {
  const data = Object.fromEntries(new FormData(document.getElementById('paymentForm')).entries());
  if (invoiceId) data.invoice_id = invoiceId;
  try {
    const updated = await api(`/api/customers/${customerId}/payments`, { method: 'POST', body: data });
    closeModal();
    toast(`Payment recorded! New due balance: ${money(updated.due_balance)}.`);
    await refreshMasters();
    if (state.view === 'customers') renderCustomers(document.getElementById('viewContainer'));
    else if (state.view === 'invoices') renderInvoices(document.getElementById('viewContainer'));
    else if (state.view === 'reports') renderReports(document.getElementById('viewContainer'));
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function openCustomerLedger(customerId) {
  const data = await api(`/api/customers/${customerId}/ledger`);
  window._lastLedgerData = data;
  const c = data.customer;
  openModal({
    title: `Customer Statement — ${c.name} (${c.cust_code})`,
    size: 'wide',
    body: `
      <div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);">
        <div class="kpi-card"><div class="kpi-label">Total Bills</div><div class="kpi-value">${data.summary.bill_count}</div></div>
        <div class="kpi-card blue"><div class="kpi-label">Total Purchased</div><div class="kpi-value">${money(data.summary.total_sales, false)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Total Paid</div><div class="kpi-value">${money(data.summary.total_paid, false)}</div></div>
        <div class="kpi-card red"><div class="kpi-label">Current Due</div><div class="kpi-value">${money(data.summary.current_balance, false)}</div></div>
      </div>
      <div class="text-sm muted mb-14">Phone: ${esc(c.phone || '—')} • Village: ${esc(c.village || '—')} • Address: ${esc(c.address || '—')}${c.crops ? ' • Crops: ' + esc(c.crops) : ''}</div>

      <h4 style="margin:10px 0 6px;">Bill History</h4>
      <div class="table-wrap" style="border:1px solid var(--border);border-radius:7px;margin-bottom:16px;">
        <table class="data-table">
          <thead><tr><th>Bill No</th><th>Date</th><th class="num">Total</th><th class="num">Paid</th><th class="num">Due</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${data.invoices.length ? data.invoices.map((inv) => `
              <tr>
                <td class="mono font-semibold">${esc(inv.invoice_no)}</td>
                <td>${fmtDate(inv.invoice_date)}</td>
                <td class="num font-bold">${money(inv.grand_total)}</td>
                <td class="num text-success">${money(inv.paid_amount)}</td>
                <td class="num ${inv.due_amount > 0 ? 'text-danger font-bold' : 'muted'}">${money(inv.due_amount)}</td>
                <td>${payStatusBadge(inv)}</td>
                <td class="num"><button class="btn btn-outline btn-xs" onclick="app.openInvoicePrint(${inv.id})">Print</button></td>
              </tr>
            `).join('') : '<tr><td colspan="7" class="muted" style="text-align:center;padding:16px;">No bills yet.</td></tr>'}
          </tbody>
        </table>
      </div>

      <h4 style="margin:10px 0 6px;">Payment Receipts</h4>
      <div class="table-wrap" style="border:1px solid var(--border);border-radius:7px;">
        <table class="data-table">
          <thead><tr><th>Date</th><th>Mode</th><th>Ref / Bill</th><th>Note</th><th class="num">Amount</th></tr></thead>
          <tbody>
            ${data.payments.length ? data.payments.map((p) => `
              <tr>
                <td>${fmtDate(p.payment_date)}</td>
                <td>${esc(p.payment_mode)}</td>
                <td class="mono text-xs">${esc(p.invoice_no || p.reference_no || 'Account')}</td>
                <td class="text-xs muted">${esc(p.note)}</td>
                <td class="num font-bold text-success">${money(p.amount)}</td>
              </tr>
            `).join('') : '<tr><td colspan="5" class="muted" style="text-align:center;padding:14px;">No payments recorded yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    `,
    footer: `
      ${c.due_balance > 0 ? `<button class="btn btn-success" onclick="app.openPaymentModal(${c.id}, null, ${c.due_balance})">Receive Payment</button>` : ''}
      <button class="btn btn-outline" onclick="app.printCustomerStatement()">🖨 Print Statement</button>
      <button class="btn btn-primary" onclick="app.closeModal()">Close</button>
    `
  });
}

/* ==================== REPORTS ==================== */
async function renderReports(container) {
  const tab = state.reportTab;
  container.innerHTML = `
    <div class="toolbar no-print">
      <div class="tabs">
        <button class="tab-btn ${tab === 'monthly' ? 'active' : ''}" onclick="app.switchReportTab('monthly')">Monthly Sales Report</button>
        <button class="tab-btn ${tab === 'customer' ? 'active' : ''}" onclick="app.switchReportTab('customer')">Customer-wise Report</button>
        <button class="tab-btn ${tab === 'stock' ? 'active' : ''}" onclick="app.switchReportTab('stock')">Stock Valuation Report</button>
        <button class="tab-btn ${tab === 'products' ? 'active' : ''}" onclick="app.switchReportTab('products')">Product Profit Report</button>
      </div>
    </div>
    <div id="reportBody"></div>
  `;
  const body = document.getElementById('reportBody');
  if (tab === 'monthly') await renderMonthlyReport(body);
  else if (tab === 'customer') await renderCustomerReport(body);
  else if (tab === 'stock') await renderStockReport(body);
  else if (tab === 'products') await renderProductReport(body);
}

function switchReportTab(tab) {
  state.reportTab = tab;
  renderReports(document.getElementById('viewContainer'));
}

async function renderMonthlyReport(el) {
  const { year, month } = state.reportMonth;
  const r = await api(`/api/reports/monthly?year=${year}&month=${month}`);
  window._lastMonthlyReport = r;

  const years = [];
  const curY = new Date().getFullYear();
  for (let y = curY - 3; y <= curY + 1; y++) years.push(y);

  el.innerHTML = `
    <div class="card mb-14">
      <div class="card-body tight">
        <div class="toolbar" style="margin-bottom:0;">
          <div class="toolbar-group">
            <select id="repMonth" class="select select-sm" style="width:140px;">
              ${Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((mm) =>
                `<option value="${mm}" ${mm === month ? 'selected' : ''}>${monthName(mm)}</option>`
              ).join('')}
            </select>
            <select id="repYear" class="select select-sm" style="width:100px;">
              ${years.map((y) => `<option value="${y}" ${y === Number(year) ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
            <button class="btn btn-primary btn-sm" onclick="app.loadMonthlyReport()">Generate Report</button>
          </div>
          <div class="toolbar-group">
            <a class="btn btn-outline btn-sm" href="/api/csv/monthly?year=${year}&month=${month}">Export CSV</a>
            <button class="btn btn-primary btn-sm" onclick="app.printMonthlyReport()">🖨 Print Report</button>
          </div>
        </div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Sales (${monthName(month)})</div><div class="kpi-value">${money(r.summary.grand_total, false)}</div><div class="kpi-sub">${r.summary.bill_count} active bills • ${r.summary.cancelled_count} cancelled</div></div>
      <div class="kpi-card blue"><div class="kpi-label">Collected Amount</div><div class="kpi-value">${money(r.summary.paid_amount, false)}</div><div class="kpi-sub">Discount given: ${money(r.summary.discount_amount, false)}</div></div>
      <div class="kpi-card red"><div class="kpi-label">Credit Due Added</div><div class="kpi-value">${money(r.summary.due_amount, false)}</div></div>
      <div class="kpi-card slate"><div class="kpi-label">Total GST (CGST+SGST)</div><div class="kpi-value">${money(r.summary.tax_amount, false)}</div><div class="kpi-sub">Taxable: ${money(r.summary.taxable_amount, false)}</div></div>
      <div class="kpi-card amber"><div class="kpi-label">Est. Gross Profit</div><div class="kpi-value">${money(r.summary.est_profit, false)}</div><div class="kpi-sub">Purchase cost: ${money(r.summary.cost_total, false)}</div></div>
    </div>

    <div class="grid-2 mb-14">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Payment Mode Breakdown</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Mode</th><th class="num">Bills</th><th class="num">Billed</th><th class="num">Collected</th></tr></thead>
            <tbody>
              ${r.paymentModes.length ? r.paymentModes.map((m) => `
                <tr><td class="font-semibold">${esc(m.payment_mode)}</td><td class="num">${m.bill_count}</td><td class="num font-bold">${money(m.total)}</td><td class="num text-success">${money(m.collected)}</td></tr>
              `).join('') : '<tr><td colspan="4" class="muted" style="text-align:center;padding:18px;">No sales in this month.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">GST Slab Summary</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>GST %</th><th class="num">Taxable</th><th class="num">CGST</th><th class="num">SGST</th><th class="num">Total</th></tr></thead>
            <tbody>
              ${r.gstSlabs.length ? r.gstSlabs.map((g) => `
                <tr><td class="font-semibold">${g.gst_rate}%</td><td class="num">${money(g.taxable)}</td><td class="num">${money(g.cgst)}</td><td class="num">${money(g.sgst)}</td><td class="num font-bold">${money(g.total)}</td></tr>
              `).join('') : '<tr><td colspan="5" class="muted" style="text-align:center;padding:18px;">No GST items.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="grid-2 mb-14">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Day-by-Day Sales</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Date</th><th class="num">Bills</th><th class="num">Sales</th><th class="num">Collected</th><th class="num">Due</th></tr></thead>
            <tbody>
              ${r.daily.length ? r.daily.map((d) => `
                <tr><td>${fmtDate(d.date)}</td><td class="num">${d.bill_count}</td><td class="num font-bold">${money(d.sales)}</td><td class="num text-success">${money(d.collected)}</td><td class="num ${d.due > 0 ? 'text-danger' : 'muted'}">${money(d.due)}</td></tr>
              `).join('') : '<tr><td colspan="5" class="muted" style="text-align:center;padding:18px;">No daily sales data.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">Category Sales & Profit</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Category</th><th class="num">Qty</th><th class="num">Revenue</th><th class="num">Est. Profit</th></tr></thead>
            <tbody>
              ${r.categories.length ? r.categories.map((c) => `
                <tr><td class="font-semibold">${esc(c.category)}</td><td class="num">${numFmt(c.qty)}</td><td class="num font-bold">${money(c.revenue)}</td><td class="num text-success">${money(c.profit)}</td></tr>
              `).join('') : '<tr><td colspan="4" class="muted" style="text-align:center;padding:18px;">No category sales.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card mb-14">
      <div class="card-header"><h3 class="card-title">Monthly Invoice Register (${monthName(month)} ${year})</h3></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Bill No</th><th>Date</th><th>Customer</th><th>Mode</th><th class="num">Taxable</th><th class="num">Tax</th><th class="num">Total</th><th class="num">Paid</th><th class="num">Due</th><th>Status</th></tr></thead>
          <tbody>
            ${r.invoices.length ? r.invoices.map((i) => `
              <tr class="${i.status === 'CANCELLED' ? 'row-danger' : ''}">
                <td class="mono font-semibold">${esc(i.invoice_no)}</td>
                <td>${fmtDate(i.invoice_date)}</td>
                <td>${esc(i.customer_name)} <span class="text-xs muted">(${esc(i.customer_code)})</span></td>
                <td>${esc(i.payment_mode)}</td>
                <td class="num">${money(i.taxable_amount)}</td>
                <td class="num">${money(i.tax_amount)}</td>
                <td class="num font-bold">${money(i.grand_total)}</td>
                <td class="num text-success">${money(i.paid_amount)}</td>
                <td class="num ${i.due_amount > 0 && i.status === 'ACTIVE' ? 'text-danger' : 'muted'}">${money(i.due_amount)}</td>
                <td>${payStatusBadge(i)}</td>
              </tr>
            `).join('') : '<tr><td colspan="10" class="muted" style="text-align:center;padding:18px;">No bills recorded for this month.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><h3 class="card-title">Year ${year} — Month-by-Month Summary</h3></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Month</th><th class="num">Bills</th><th class="num">Total Sales</th><th class="num">Collected</th><th class="num">Credit Due</th></tr></thead>
          <tbody>
            ${r.yearSummary.length ? r.yearSummary.map((ys) => `
              <tr class="${ys.ym === r.ym ? 'row-changed' : ''}">
                <td class="font-semibold">${monthName(ys.ym.slice(5, 7))} ${ys.ym.slice(0, 4)}</td>
                <td class="num">${ys.bill_count}</td>
                <td class="num font-bold">${money(ys.sales)}</td>
                <td class="num text-success">${money(ys.collected)}</td>
                <td class="num ${ys.due > 0 ? 'text-danger' : 'muted'}">${money(ys.due)}</td>
              </tr>
            `).join('') : '<tr><td colspan="5" class="muted" style="text-align:center;padding:18px;">No sales recorded in this year.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function loadMonthlyReport() {
  state.reportMonth = {
    year: Number(document.getElementById('repYear').value),
    month: document.getElementById('repMonth').value
  };
  renderReports(document.getElementById('viewContainer'));
}

async function renderCustomerReport(el) {
  const f = state.reportCust;
  const qs = new URLSearchParams();
  if (f.from) qs.set('from', f.from);
  if (f.to) qs.set('to', f.to);
  if (f.search) qs.set('search', f.search);
  if (f.only_due) qs.set('only_due', 'true');

  const r = await api(`/api/reports/customer-wise?${qs.toString()}`);
  window._lastCustReport = r;

  const totSales = r.rows.reduce((a, x) => a + x.total_sales, 0) + (r.walkin ? r.walkin.total_sales : 0);
  const totPaid = r.rows.reduce((a, x) => a + x.total_paid, 0) + (r.walkin ? r.walkin.total_paid : 0);
  const totDue = r.rows.reduce((a, x) => a + x.due_balance, 0);

  el.innerHTML = `
    <div class="card mb-14">
      <div class="card-body tight">
        <div class="toolbar" style="margin-bottom:0;">
          <div class="toolbar-group" style="flex:1;">
            <div class="search-input-wrap">
              <span class="search-glyph">🔍</span>
              <input id="crSearch" class="input input-sm" placeholder="Customer name, Cust ID, Phone, Village..." value="${esc(f.search)}" />
            </div>
            <input id="crFrom" type="date" class="input input-sm" style="width:145px;" value="${esc(f.from)}" />
            <input id="crTo" type="date" class="input input-sm" style="width:145px;" value="${esc(f.to)}" />
            <label class="text-sm" style="display:flex;align-items:center;gap:5px;cursor:pointer;">
              <input id="crDueOnly" type="checkbox" ${f.only_due ? 'checked' : ''} /> Pending Due Only
            </label>
            <button class="btn btn-primary btn-sm" onclick="app.applyCustReport()">Filter</button>
          </div>
          <div class="toolbar-group">
            <a class="btn btn-outline btn-sm" href="/api/csv/customer-wise?from=${encodeURIComponent(f.from)}&to=${encodeURIComponent(f.to)}">Export CSV</a>
            <button class="btn btn-primary btn-sm" onclick="app.printCustomerReport()">🖨 Print Report</button>
          </div>
        </div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Customers Listed</div><div class="kpi-value">${r.rows.length}</div></div>
      <div class="kpi-card blue"><div class="kpi-label">Total Sales</div><div class="kpi-value">${money(totSales, false)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Collected</div><div class="kpi-value">${money(totPaid, false)}</div></div>
      <div class="kpi-card red"><div class="kpi-label">Total Current Due</div><div class="kpi-value">${money(totDue, false)}</div></div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Cust ID</th>
              <th>Customer Name</th>
              <th>Phone / Village</th>
              <th class="num">Bills</th>
              <th class="num">Total Sales</th>
              <th class="num">Total Paid</th>
              <th class="num">Current Due</th>
              <th>Last Purchase</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${r.rows.map((c) => `
              <tr>
                <td><span class="badge badge-brand mono">${esc(c.cust_code)}</span></td>
                <td class="font-semibold">${esc(c.name)}</td>
                <td><div>${esc(c.phone || '—')}</div><div class="text-xs muted">${esc(c.village || '')}</div></td>
                <td class="num">${c.bill_count}</td>
                <td class="num font-bold">${money(c.total_sales)}</td>
                <td class="num text-success">${money(c.total_paid)}</td>
                <td class="num font-bold ${c.due_balance > 0 ? 'text-danger' : 'muted'}">${money(c.due_balance)}</td>
                <td class="text-sm">${fmtDate(c.last_bill_date)}</td>
                <td class="num"><button class="btn btn-outline btn-xs" onclick="app.openCustomerLedger(${c.id})">Statement</button></td>
              </tr>
            `).join('')}
            ${r.walkin && r.walkin.bill_count > 0 ? `
              <tr style="background:var(--surface-2);">
                <td><span class="badge badge-gray">WALK-IN</span></td>
                <td class="font-semibold">Cash / Walk-in Customers</td>
                <td class="muted text-xs">Unregistered</td>
                <td class="num">${r.walkin.bill_count}</td>
                <td class="num font-bold">${money(r.walkin.total_sales)}</td>
                <td class="num text-success">${money(r.walkin.total_paid)}</td>
                <td class="num muted">₹0.00</td>
                <td>—</td>
                <td></td>
              </tr>
            ` : ''}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4">TOTAL</td>
              <td class="num">${money(totSales)}</td>
              <td class="num">${money(totPaid)}</td>
              <td class="num text-danger">${money(totDue)}</td>
              <td colspan="2"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

function applyCustReport() {
  state.reportCust = {
    search: document.getElementById('crSearch').value.trim(),
    from: document.getElementById('crFrom').value,
    to: document.getElementById('crTo').value,
    only_due: document.getElementById('crDueOnly').checked
  };
  renderReports(document.getElementById('viewContainer'));
}

async function renderStockReport(el) {
  const r = await api('/api/reports/stock');
  window._lastStockReport = r;

  el.innerHTML = `
    <div class="toolbar">
      <div class="muted text-sm">Live inventory valuation as of <strong>${fmtDate(todayStr())}</strong></div>
      <div class="toolbar-group">
        <a class="btn btn-outline btn-sm" href="/api/csv/products">Export CSV</a>
        <button class="btn btn-primary btn-sm" onclick="app.printStockReport()">🖨 Print Report</button>
      </div>
    </div>
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Active Products</div><div class="kpi-value">${r.totals.product_count}</div><div class="kpi-sub">${numFmt(r.totals.total_units)} total units</div></div>
      <div class="kpi-card slate"><div class="kpi-label">Stock Value (Cost)</div><div class="kpi-value">${money(r.totals.cost_value, false)}</div></div>
      <div class="kpi-card blue"><div class="kpi-label">Potential Sale Value</div><div class="kpi-value">${money(r.totals.sale_value, false)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Potential Margin</div><div class="kpi-value">${money(r.totals.sale_value - r.totals.cost_value, false)}</div></div>
      <div class="kpi-card amber"><div class="kpi-label">Alerts</div><div class="kpi-value">${r.totals.low_stock + r.totals.out_of_stock}</div><div class="kpi-sub">${r.totals.expiring_soon} expiring ≤ 60d</div></div>
    </div>

    <div class="card mb-14">
      <div class="card-header"><h3 class="card-title">Valuation by Category</h3></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Category</th><th class="num">Products</th><th class="num">Total Qty</th><th class="num">Cost Value</th><th class="num">Sale Value</th></tr></thead>
          <tbody>
            ${r.byCategory.map((c) => `
              <tr><td class="font-semibold">${esc(c.category)}</td><td class="num">${c.product_count}</td><td class="num">${numFmt(c.total_qty)}</td><td class="num">${money(c.cost_value)}</td><td class="num font-bold">${money(c.sale_value)}</td></tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><h3 class="card-title">Detailed Stock List</h3></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>SKU</th><th>Product</th><th>Batch / Exp</th><th class="num">Stock</th><th class="num">Buy</th><th class="num">Sell</th><th class="num">Cost Val</th><th class="num">Sale Val</th></tr></thead>
          <tbody>
            ${r.items.map((p) => `
              <tr class="${p.stock_qty <= 0 ? 'row-danger' : (p.stock_qty <= p.min_stock ? 'row-amber' : '')}">
                <td class="mono">${esc(p.sku)}</td>
                <td><div class="font-semibold">${esc(p.name)}</div><div class="text-xs muted">${esc(p.brand)} • ${esc(p.unit)}</div></td>
                <td class="text-xs">${esc(p.batch_no || '—')} ${p.expiry_date ? ' / ' + fmtDate(p.expiry_date) : ''}</td>
                <td class="num font-bold">${numFmt(p.stock_qty)}</td>
                <td class="num muted">${money(p.purchase_price)}</td>
                <td class="num">${money(p.selling_price)}</td>
                <td class="num">${money(p.cost_value)}</td>
                <td class="num font-bold">${money(p.sale_value)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function renderProductReport(el) {
  const f = state.reportProd;
  const r = await api(`/api/reports/products?from=${encodeURIComponent(f.from)}&to=${encodeURIComponent(f.to)}`);
  const totRev = r.rows.reduce((a, x) => a + x.revenue, 0);
  const totProfit = r.rows.reduce((a, x) => a + x.est_profit, 0);

  el.innerHTML = `
    <div class="card mb-14">
      <div class="card-body tight">
        <div class="toolbar" style="margin-bottom:0;">
          <div class="toolbar-group">
            <input id="prFrom" type="date" class="input input-sm" style="width:150px;" value="${esc(f.from)}" />
            <input id="prTo" type="date" class="input input-sm" style="width:150px;" value="${esc(f.to)}" />
            <button class="btn btn-primary btn-sm" onclick="app.applyProdReport()">Filter</button>
          </div>
          <div class="text-sm font-semibold">Revenue: ${money(totRev)} &nbsp;|&nbsp; Est. Profit: <span class="text-success">${money(totProfit)}</span></div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th class="num">Qty Sold</th><th class="num">Revenue</th><th class="num">Est. Cost</th><th class="num">Est. Profit</th><th class="num">Margin</th></tr></thead>
          <tbody>
            ${r.rows.length ? r.rows.map((p) => {
              const margin = p.taxable_revenue > 0 ? (p.est_profit / p.taxable_revenue * 100) : 0;
              return `
                <tr>
                  <td class="mono">${esc(p.sku)}</td>
                  <td><div class="font-semibold">${esc(p.product_name)}</div><div class="text-xs muted">${esc(p.brand)} • ${esc(p.unit)}</div></td>
                  <td>${esc(p.category)}</td>
                  <td class="num font-bold">${numFmt(p.qty_sold)}</td>
                  <td class="num font-bold">${money(p.revenue)}</td>
                  <td class="num muted">${money(p.total_cost)}</td>
                  <td class="num font-bold ${p.est_profit >= 0 ? 'text-success' : 'text-danger'}">${money(p.est_profit)}</td>
                  <td class="num">${margin.toFixed(1)}%</td>
                </tr>
              `;
            }).join('') : '<tr><td colspan="8" class="muted" style="text-align:center;padding:24px;">No product sales in selected date range.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function applyProdReport() {
  state.reportProd = {
    from: document.getElementById('prFrom').value,
    to: document.getElementById('prTo').value
  };
  renderReports(document.getElementById('viewContainer'));
}

/* ==================== STOCK LEDGER ==================== */
async function renderMovements(container) {
  const rows = await api('/api/products/movements?limit=250');
  const badgeFor = (t) => ({
    OPENING: 'badge-blue',
    STOCK_IN: 'badge-green',
    SALE: 'badge-gray',
    RETURN: 'badge-brand',
    DAMAGE: 'badge-red',
    ADJUSTMENT: 'badge-amber'
  }[t] || 'badge-gray');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Stock Movement Audit Log (Latest 250)</h3>
        <a class="btn btn-outline btn-sm" href="/api/csv/stock-movements">Export CSV</a>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Date & Time</th><th>Product</th><th>Type</th><th class="num">Prev</th><th class="num">Change</th><th class="num">New</th><th>Ref</th><th>Note</th></tr></thead>
          <tbody>
            ${rows.map((m) => `
              <tr>
                <td class="text-xs">${fmtDateTime(m.created_at)}</td>
                <td><div class="font-semibold">${esc(m.product_name)}</div><div class="text-xs muted mono">${esc(m.sku)}</div></td>
                <td><span class="badge ${badgeFor(m.movement_type)}">${esc(m.movement_type)}</span></td>
                <td class="num muted">${numFmt(m.prev_qty)}</td>
                <td class="num font-bold ${m.qty_change > 0 ? 'text-success' : 'text-danger'}">${m.qty_change > 0 ? '+' : ''}${numFmt(m.qty_change)}</td>
                <td class="num font-bold">${numFmt(m.new_qty)}</td>
                <td class="mono text-xs">${esc(m.reference_id || '—')}</td>
                <td class="text-xs muted">${esc(m.note)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ==================== SETTINGS & BACKUP ==================== */
async function renderSettings(container) {
  await refreshSettings();
  const s = state.settings;
  container.innerHTML = `
    <div class="grid-dashboard-main">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Shop Details & Invoice Settings</h3></div>
        <div class="card-body">
          <form id="settingsForm" class="form-grid" onsubmit="return false;">
            <div class="field col-span-2">
              <label>Shop Name *</label>
              <input name="shop_name" class="input font-bold" value="${esc(s.shop_name)}" />
            </div>
            <div class="field col-span-2">
              <label>Tagline / Description</label>
              <input name="shop_tagline" class="input" value="${esc(s.shop_tagline)}" />
            </div>
            <div class="field col-span-2">
              <label>Full Shop Address</label>
              <input name="shop_address" class="input" value="${esc(s.shop_address)}" />
            </div>
            <div class="field">
              <label>Phone Number</label>
              <input name="shop_phone" class="input" value="${esc(s.shop_phone)}" />
            </div>
            <div class="field">
              <label>GSTIN</label>
              <input name="shop_gstin" class="input mono" value="${esc(s.shop_gstin)}" />
            </div>
            <div class="field">
              <label>Fertilizer License No.</label>
              <input name="fertilizer_license" class="input mono" value="${esc(s.fertilizer_license)}" />
            </div>
            <div class="field">
              <label>Pesticide License No.</label>
              <input name="pesticide_license" class="input mono" value="${esc(s.pesticide_license)}" />
            </div>
            <div class="field">
              <label>Invoice Prefix</label>
              <input name="invoice_prefix" class="input mono" value="${esc(s.invoice_prefix)}" />
            </div>
            <div class="field">
              <label>Allow Negative Stock Billing?</label>
              <select name="allow_negative_stock" class="select">
                <option value="false" ${s.allow_negative_stock !== 'true' ? 'selected' : ''}>No — Strict Stock Check (Recommended)</option>
                <option value="true" ${s.allow_negative_stock === 'true' ? 'selected' : ''}>Yes — Allow selling below 0</option>
              </select>
            </div>
            <div class="field">
              <label>UPI ID (shown on bill)</label>
              <input name="upi_id" class="input" value="${esc(s.upi_id)}" />
            </div>
            <div class="field">
              <label>Email (optional)</label>
              <input name="shop_email" class="input" value="${esc(s.shop_email)}" />
            </div>
            <div class="field col-span-2">
              <label>Bank Details (printed on A4 bill)</label>
              <input name="bank_details" class="input" value="${esc(s.bank_details)}" />
            </div>
            <div class="field col-span-2">
              <label>Bill Terms & Footer Notes</label>
              <textarea name="invoice_terms" class="textarea">${esc(s.invoice_terms)}</textarea>
            </div>
          </form>
          <div style="margin-top:14px;">
            <button class="btn btn-primary" onclick="app.saveSettings()">Save Settings</button>
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;">
        <div class="card">
          <div class="card-header"><h3 class="card-title">Backup & Restore Data</h3></div>
          <div class="card-body">
            <p class="text-sm muted" style="margin-top:0;">All bills, customers, stock & reports are saved safely in your local SQLite database inside the <code>data/</code> folder. Download a backup regularly for safety.</p>
            <div style="display:grid;gap:9px;">
              <a class="btn btn-success" href="/api/backup">⬇ Download Full Backup (JSON)</a>
              <label class="btn btn-outline" style="cursor:pointer;">
                ⬆ Restore From Backup File
                <input type="file" accept=".json,application/json" style="display:none;" onchange="app.restoreBackup(event)" />
              </label>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3 class="card-title">Quick CSV / Excel Exports</h3></div>
          <div class="card-body" style="display:grid;gap:8px;">
            <a class="btn btn-outline btn-sm" href="/api/csv/invoices">📄 Export All Invoices (CSV)</a>
            <a class="btn btn-outline btn-sm" href="/api/csv/customers">👥 Export Customers (CSV)</a>
            <a class="btn btn-outline btn-sm" href="/api/csv/products">📦 Export Inventory / Stock (CSV)</a>
            <a class="btn btn-outline btn-sm" href="/api/csv/customer-wise">📊 Export Customer-wise Report (CSV)</a>
            <a class="btn btn-outline btn-sm" href="/api/csv/stock-movements">🧾 Export Stock Ledger (CSV)</a>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveSettings() {
  const data = Object.fromEntries(new FormData(document.getElementById('settingsForm')).entries());
  try {
    await api('/api/settings', { method: 'PUT', body: data });
    await refreshSettings();
    toast('Shop settings saved successfully!');
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function restoreBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!confirm('Restoring a backup will REPLACE all current data with the backup file. Continue?')) {
    event.target.value = '';
    return;
  }
  try {
    const text = await file.text();
    const json = JSON.parse(text);
    await api('/api/restore', { method: 'POST', body: json });
    toast('Backup restored successfully!');
    await refreshSettings();
    await refreshMasters();
    navigate('dashboard');
  } catch (err) {
    toast('Restore failed: ' + err.message, 'error');
  } finally {
    event.target.value = '';
  }
}

/* ==================== PRINTABLE INVOICES & REPORTS ==================== */
async function openInvoicePrint(id) {
  try {
    const inv = await api(`/api/invoices/${id}`);
    showInvoiceModal(inv);
  } catch (err) {
    toast(err.message, 'error');
  }
}

function showInvoiceModal(inv) {
  window._activePrintInvoice = inv;
  const html = state.printFormat === 'thermal' ? buildThermalHtml(inv) : buildA4Html(inv);
  openModal({
    title: `Print Bill — ${inv.invoice_no}`,
    size: 'wide',
    body: `
      <div class="toolbar" style="margin-bottom:10px;">
        <div class="tabs">
          <button class="tab-btn ${state.printFormat === 'a4' ? 'active' : ''}" onclick="app.switchPrintFormat('a4')">A4 Tax Invoice</button>
          <button class="tab-btn ${state.printFormat === 'thermal' ? 'active' : ''}" onclick="app.switchPrintFormat('thermal')">80mm Thermal Receipt</button>
        </div>
        <button class="btn btn-primary" onclick="app.triggerInvoicePrint()">🖨 Print Bill Now</button>
      </div>
      <div class="preview-sheet-frame" id="invoicePreviewFrame">${html}</div>
    `,
    footer: `
      <button class="btn btn-outline" onclick="app.closeModal()">Close</button>
      <button class="btn btn-primary" onclick="app.triggerInvoicePrint()">🖨 Print Now</button>
    `
  });
}

function switchPrintFormat(fmt) {
  state.printFormat = fmt;
  if (window._activePrintInvoice) showInvoiceModal(window._activePrintInvoice);
}

function triggerInvoicePrint() {
  const inv = window._activePrintInvoice;
  if (!inv) return;
  const area = document.getElementById('printArea');
  area.innerHTML = state.printFormat === 'thermal' ? buildThermalHtml(inv) : buildA4Html(inv);
  window.print();
}

function buildA4Html(inv) {
  const s = state.settings;
  const isGst = inv.bill_type === 'GST';
  const totalDueAfter = round2((inv.previous_due || 0) + (inv.status === 'ACTIVE' ? inv.due_amount : 0));
  const termsLines = String(s.invoice_terms || '').split('\n').filter(Boolean);

  return `
    <div class="invoice-a4">
      <div class="inv-head">
        <div>
          <div class="inv-shop-title">${esc(s.shop_name || 'Senthur Velan Agro Services')}</div>
          <div class="inv-shop-tag">${esc(s.shop_tagline || '')}</div>
          <div style="margin-top:4px;color:#2c4239;">${esc(s.shop_address || '')}</div>
          <div style="color:#2c4239;">Phone: <strong>${esc(s.shop_phone || '')}</strong>${s.shop_email ? ' • ' + esc(s.shop_email) : ''}</div>
          <div style="margin-top:3px;font-size:10.5px;color:#2c4239;">
            ${s.shop_gstin ? `GSTIN: <strong>${esc(s.shop_gstin)}</strong> &nbsp;|&nbsp; ` : ''}
            ${s.fertilizer_license ? `Fert. Lic: <strong>${esc(s.fertilizer_license)}</strong> &nbsp;|&nbsp; ` : ''}
            ${s.pesticide_license ? `Pest. Lic: <strong>${esc(s.pesticide_license)}</strong>` : ''}
          </div>
        </div>
        <div class="inv-meta-right">
          <div class="inv-doc-badge">${isGst ? 'TAX INVOICE' : 'CASH BILL / ESTIMATE'}</div>
          <div>Bill No: <strong class="mono">${esc(inv.invoice_no)}</strong></div>
          <div>Date: <strong>${fmtDate(inv.invoice_date)}</strong></div>
          <div>Payment: <strong>${esc(inv.payment_mode)}</strong></div>
          <div>Status: <strong>${esc(inv.payment_status)}</strong></div>
          ${inv.status === 'CANCELLED' ? '<div class="inv-cancelled-stamp">CANCELLED</div>' : ''}
        </div>
      </div>

      <div class="inv-parties">
        <div class="inv-party-cell">
          <div class="inv-label">Billed To (Customer Details)</div>
          <div style="font-size:13px;font-weight:700;">${esc(inv.customer_name)}</div>
          <div>Customer ID: <strong class="mono">${esc(inv.customer_code)}</strong></div>
          ${inv.customer_phone ? `<div>Phone: ${esc(inv.customer_phone)}</div>` : ''}
          ${inv.customer_village || (inv.customer && inv.customer.address) ? `<div>Address: ${esc((inv.customer && inv.customer.address) || inv.customer_village)}</div>` : ''}
          ${inv.customer && inv.customer.gstin ? `<div>GSTIN: <strong class="mono">${esc(inv.customer.gstin)}</strong></div>` : ''}
        </div>
        <div class="inv-party-cell">
          <div class="inv-label">Account & Tax Info</div>
          <div>Tax Mode: <strong>${isGst ? (inv.tax_mode === 'exclusive' ? 'GST Exclusive' : 'GST Inclusive') : 'Non-GST Bill'}</strong></div>
          ${inv.customer_id ? `
            <div>Previous Balance Due: <strong>${money(inv.previous_due)}</strong></div>
            <div>Current Bill Due: <strong>${money(inv.due_amount)}</strong></div>
            <div>Total Account Due: <strong style="color:${totalDueAfter > 0 ? '#b91c1c' : '#15803d'};">${money(totalDueAfter)}</strong></div>
          ` : `<div>Walk-in Cash Sale</div>`}
          ${inv.notes ? `<div style="margin-top:3px;">Note: ${esc(inv.notes)}</div>` : ''}
        </div>
      </div>

      <table class="inv-table">
        <thead>
          <tr>
            <th style="width:26px;">#</th>
            <th style="text-align:left;">Product Description</th>
            <th>HSN</th>
            <th>Batch / Exp</th>
            <th class="num">Qty</th>
            <th class="num">Rate</th>
            <th class="num">Disc</th>
            ${isGst ? '<th class="num">GST %</th>' : ''}
            <th class="num">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          ${inv.items.map((it, i) => `
            <tr>
              <td style="text-align:center;">${i + 1}</td>
              <td>
                <strong>${esc(it.product_name)}</strong>
                <div style="font-size:10px;color:#52635b;">${esc(it.brand || '')} ${it.unit ? '• ' + esc(it.unit) : ''}</div>
              </td>
              <td style="text-align:center;" class="mono">${esc(it.hsn_code || '—')}</td>
              <td style="text-align:center;font-size:10px;">${esc(it.batch_no || '—')}${it.expiry_date ? '<br/>Exp: ' + fmtDate(it.expiry_date) : ''}</td>
              <td class="num"><strong>${numFmt(it.qty)}</strong></td>
              <td class="num">${Number(it.unit_price).toFixed(2)}</td>
              <td class="num">${it.discount_pct > 0 ? it.discount_pct + '%' : '—'}</td>
              ${isGst ? `<td class="num">${it.gst_rate}%</td>` : ''}
              <td class="num"><strong>${Number(it.line_total).toFixed(2)}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="inv-bottom-grid">
        <div class="inv-bottom-left">
          <div class="inv-label">Amount in Words</div>
          <div style="font-weight:700;margin-bottom:8px;">${numberToIndianWords(inv.grand_total)}</div>
          ${s.bank_details ? `<div class="inv-label">Bank Details</div><div style="font-size:10.5px;margin-bottom:5px;">${esc(s.bank_details)}</div>` : ''}
          ${s.upi_id ? `<div style="font-size:10.5px;">UPI ID: <strong>${esc(s.upi_id)}</strong></div>` : ''}
        </div>
        <div>
          <table class="inv-totals-tbl">
            <tr><td>Subtotal</td><td class="num">${money(inv.subtotal)}</td></tr>
            ${inv.discount_amount > 0 ? `<tr><td>Total Discount</td><td class="num">− ${money(inv.discount_amount)}</td></tr>` : ''}
            ${isGst ? `
              <tr><td>Taxable Value</td><td class="num">${money(inv.taxable_amount)}</td></tr>
              <tr><td>CGST</td><td class="num">${money(inv.cgst_amount)}</td></tr>
              <tr><td>SGST</td><td class="num">${money(inv.sgst_amount)}</td></tr>
            ` : ''}
            ${inv.round_off !== 0 ? `<tr><td>Round Off</td><td class="num">${inv.round_off > 0 ? '+' : ''}${inv.round_off.toFixed(2)}</td></tr>` : ''}
            <tr class="grand"><td>GRAND TOTAL</td><td class="num">${money(inv.grand_total)}</td></tr>
            <tr><td>Paid Amount</td><td class="num"><strong>${money(inv.paid_amount)}</strong></td></tr>
            <tr><td>Balance Due</td><td class="num"><strong style="color:${inv.due_amount > 0 ? '#b91c1c' : '#15803d'};">${money(inv.due_amount)}</strong></td></tr>
          </table>
        </div>
      </div>

      <div class="inv-sign-row">
        <div>
          <div class="inv-label">Terms & Conditions</div>
          ${termsLines.map((l) => `<div>${esc(l)}</div>`).join('')}
        </div>
        <div class="inv-sign-box">
          <div style="font-weight:700;color:#0f3f31;">For ${esc(s.shop_name || 'Senthur Velan Agro Services')}</div>
          <div style="font-size:10.5px;color:#52635b;border-top:1px solid #9ab0a6;padding-top:4px;margin-top:26px;">Authorized Signatory</div>
        </div>
      </div>
    </div>
  `;
}

function buildThermalHtml(inv) {
  const s = state.settings;
  const isGst = inv.bill_type === 'GST';
  return `
    <div class="receipt-thermal">
      <div class="rc-center">
        <div class="rc-title">${esc(s.shop_name || 'Senthur Velan Agro Services')}</div>
        <div style="font-size:10px;">${esc(s.shop_address || '')}</div>
        <div>Ph: ${esc(s.shop_phone || '')}</div>
        ${s.shop_gstin ? `<div>GSTIN: ${esc(s.shop_gstin)}</div>` : ''}
        ${s.fertilizer_license ? `<div style="font-size:10px;">Lic: ${esc(s.fertilizer_license)}</div>` : ''}
      </div>
      <div class="rc-dash"></div>
      <div class="rc-row"><span>Bill: <strong>${esc(inv.invoice_no)}</strong></span><span>${fmtDate(inv.invoice_date)}</span></div>
      <div>Cust: <strong>${esc(inv.customer_name)}</strong> (${esc(inv.customer_code)})</div>
      ${inv.customer_phone ? `<div>Ph: ${esc(inv.customer_phone)}</div>` : ''}
      <div class="rc-dash"></div>
      <table class="rc-table">
        <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amt</th></tr></thead>
        <tbody>
          ${inv.items.map((it) => `
            <tr>
              <td colspan="4">${esc(it.product_name)} ${it.batch_no ? '[' + esc(it.batch_no) + ']' : ''}</td>
            </tr>
            <tr>
              <td class="muted" style="font-size:10px;">${esc(it.unit)}${isGst ? ' • GST ' + it.gst_rate + '%' : ''}</td>
              <td class="num">${numFmt(it.qty)}</td>
              <td class="num">${Number(it.unit_price).toFixed(2)}</td>
              <td class="num"><strong>${Number(it.line_total).toFixed(2)}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="rc-dash"></div>
      <div class="rc-row"><span>Subtotal:</span><span>${Number(inv.subtotal).toFixed(2)}</span></div>
      ${inv.discount_amount > 0 ? `<div class="rc-row"><span>Discount:</span><span>-${Number(inv.discount_amount).toFixed(2)}</span></div>` : ''}
      ${isGst ? `<div class="rc-row"><span>CGST + SGST:</span><span>${Number(inv.tax_amount).toFixed(2)}</span></div>` : ''}
      <div class="rc-dash"></div>
      <div class="rc-row" style="font-size:14px;font-weight:800;"><span>TOTAL:</span><span>${money(inv.grand_total)}</span></div>
      <div class="rc-row"><span>Paid (${esc(inv.payment_mode)}):</span><span>${money(inv.paid_amount)}</span></div>
      ${inv.due_amount > 0 ? `<div class="rc-row"><strong>BALANCE DUE:</strong><strong>${money(inv.due_amount)}</strong></div>` : ''}
      <div class="rc-dash"></div>
      <div class="rc-center" style="font-size:10.5px;">Thank you for your business!<br/>Visit Again — ${esc(s.shop_name || 'Senthur Velan Agro Services')}</div>
    </div>
  `;
}

function printReportSheet(title, subtitle, bodyHtml) {
  const s = state.settings;
  document.getElementById('printArea').innerHTML = `
    <div class="report-print-sheet">
      <div class="report-print-header">
        <div>
          <div style="font-size:18px;font-weight:800;color:#0f3f31;">${esc(s.shop_name || 'Senthur Velan Agro Services')}</div>
          <div style="font-size:11px;color:#52635b;">${esc(s.shop_address || '')} • Ph: ${esc(s.shop_phone || '')}</div>
          ${s.shop_gstin ? `<div style="font-size:10.5px;color:#52635b;">GSTIN: ${esc(s.shop_gstin)} | Fert. Lic: ${esc(s.fertilizer_license || '')}</div>` : ''}
        </div>
        <div style="text-align:right;">
          <div style="font-size:14px;font-weight:700;color:#0f3f31;">${esc(title)}</div>
          <div style="font-size:11px;color:#52635b;">${esc(subtitle)}</div>
          <div style="font-size:10px;color:#7a8a82;">Printed: ${fmtDateTime(new Date().toISOString())}</div>
        </div>
      </div>
      ${bodyHtml}
    </div>
  `;
  window.print();
}

function printMonthlyReport() {
  const r = window._lastMonthlyReport;
  if (!r) return;
  const html = `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px;">
      <div style="border:1px solid #ccc;padding:8px;"><strong>Total Sales</strong><div style="font-size:16px;font-weight:800;">${money(r.summary.grand_total)}</div><div>${r.summary.bill_count} bills</div></div>
      <div style="border:1px solid #ccc;padding:8px;"><strong>Collected</strong><div style="font-size:16px;font-weight:800;">${money(r.summary.paid_amount)}</div></div>
      <div style="border:1px solid #ccc;padding:8px;"><strong>Credit Due</strong><div style="font-size:16px;font-weight:800;">${money(r.summary.due_amount)}</div></div>
      <div style="border:1px solid #ccc;padding:8px;"><strong>Total GST</strong><div style="font-size:16px;font-weight:800;">${money(r.summary.tax_amount)}</div></div>
    </div>
    <h4 style="margin:10px 0 4px;">Invoices</h4>
    <table class="inv-table" style="border:1px solid #ccc;">
      <thead><tr><th>Bill No</th><th>Date</th><th>Customer</th><th>Mode</th><th class="num">Taxable</th><th class="num">GST</th><th class="num">Total</th><th class="num">Paid</th><th class="num">Due</th></tr></thead>
      <tbody>
        ${r.invoices.filter((i) => i.status === 'ACTIVE').map((i) => `
          <tr><td>${esc(i.invoice_no)}</td><td>${fmtDate(i.invoice_date)}</td><td>${esc(i.customer_name)}</td><td>${esc(i.payment_mode)}</td><td class="num">${money(i.taxable_amount)}</td><td class="num">${money(i.tax_amount)}</td><td class="num">${money(i.grand_total)}</td><td class="num">${money(i.paid_amount)}</td><td class="num">${money(i.due_amount)}</td></tr>
        `).join('')}
      </tbody>
    </table>
  `;
  printReportSheet('Monthly Sales Report', `${monthName(r.month)} ${r.year}`, html);
}

function printCustomerReport() {
  const r = window._lastCustReport;
  if (!r) return;
  const html = `
    <table class="inv-table" style="border:1px solid #ccc;">
      <thead><tr><th>Cust ID</th><th>Name</th><th>Phone / Village</th><th class="num">Bills</th><th class="num">Total Sales</th><th class="num">Paid</th><th class="num">Current Due</th></tr></thead>
      <tbody>
        ${r.rows.map((c) => `
          <tr><td>${esc(c.cust_code)}</td><td>${esc(c.name)}</td><td>${esc(c.phone)} ${esc(c.village)}</td><td class="num">${c.bill_count}</td><td class="num">${money(c.total_sales)}</td><td class="num">${money(c.total_paid)}</td><td class="num">${money(c.due_balance)}</td></tr>
        `).join('')}
      </tbody>
    </table>
  `;
  printReportSheet('Customer-wise Sales Report', r.from || r.to ? `${r.from || 'Start'} to ${r.to || 'Today'}` : 'All Time', html);
}

function printCustomerStatement() {
  const d = window._lastLedgerData;
  if (!d) return;
  const c = d.customer;
  const html = `
    <div style="margin-bottom:10px;">
      <strong>${esc(c.name)} (${esc(c.cust_code)})</strong> • Ph: ${esc(c.phone || '—')} • ${esc(c.village || '')}<br/>
      Total Purchased: <strong>${money(d.summary.total_sales)}</strong> | Paid: <strong>${money(d.summary.total_paid)}</strong> | Current Due: <strong>${money(d.summary.current_balance)}</strong>
    </div>
    <table class="inv-table" style="border:1px solid #ccc;">
      <thead><tr><th>Bill No</th><th>Date</th><th class="num">Total</th><th class="num">Paid</th><th class="num">Due</th><th>Status</th></tr></thead>
      <tbody>
        ${d.invoices.map((i) => `
          <tr><td>${esc(i.invoice_no)}</td><td>${fmtDate(i.invoice_date)}</td><td class="num">${money(i.grand_total)}</td><td class="num">${money(i.paid_amount)}</td><td class="num">${money(i.due_amount)}</td><td>${esc(i.payment_status)}</td></tr>
        `).join('')}
      </tbody>
    </table>
  `;
  printReportSheet('Customer Account Statement', `${c.name} (${c.cust_code})`, html);
}

function printStockReport() {
  const r = window._lastStockReport;
  if (!r) return;
  const html = `
    <div style="margin-bottom:10px;">Products: <strong>${r.totals.product_count}</strong> | Cost Value: <strong>${money(r.totals.cost_value)}</strong> | Potential Sale Value: <strong>${money(r.totals.sale_value)}</strong></div>
    <table class="inv-table" style="border:1px solid #ccc;">
      <thead><tr><th>SKU</th><th>Product</th><th>Batch / Exp</th><th class="num">Qty</th><th class="num">Buy</th><th class="num">Sell</th><th class="num">Cost Val</th></tr></thead>
      <tbody>
        ${r.items.map((p) => `
          <tr><td>${esc(p.sku)}</td><td>${esc(p.name)} (${esc(p.unit)})</td><td>${esc(p.batch_no || '—')} ${p.expiry_date ? '/ ' + fmtDate(p.expiry_date) : ''}</td><td class="num">${numFmt(p.stock_qty)}</td><td class="num">${money(p.purchase_price)}</td><td class="num">${money(p.selling_price)}</td><td class="num">${money(p.cost_value)}</td></tr>
        `).join('')}
      </tbody>
    </table>
  `;
  printReportSheet('Inventory & Stock Valuation Report', `As of ${fmtDate(todayStr())}`, html);
}

/* Global Keyboard Shortcuts & Boot */
function initIcons() {
  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = ICONS[el.dataset.icon] || '';
  });
}

function startClock() {
  const el = document.getElementById('liveClock');
  const tick = () => {
    el.textContent = new Date().toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };
  tick();
  setInterval(tick, 30000);
}

window.app = {
  navigate,
  closeModal,
  selectPosCustomer,
  clearPosCustomer,
  setWalkin: (k, v) => { state.pos[k] = v; },
  addPosProduct,
  updateCartItem,
  removeCartItem,
  clearPosCart,
  setPosPaidFull: () => {
    const c = computeCartTotals();
    state.pos.paid_manual = true;
    state.pos.paid_amount = c.grandTotal;
    const inp = document.getElementById('posPaidAmount');
    if (inp) inp.value = c.grandTotal;
    updatePosDuePreview();
  },
  setPosPaidZero: () => {
    state.pos.paid_manual = true;
    state.pos.paid_amount = 0;
    state.pos.payment_mode = 'Credit';
    const pm = document.getElementById('posPayMode');
    if (pm) pm.value = 'Credit';
    const inp = document.getElementById('posPaidAmount');
    if (inp) inp.value = 0;
    updatePosDuePreview();
  },
  submitBill,
  applyInvoiceFilter,
  resetInvoiceFilter,
  cancelInvoicePrompt,
  confirmCancelInvoice,
  applyStockFilter,
  openProductModal,
  saveProduct,
  openStockAdjustModal,
  saveStockAdjust,
  deleteProduct,
  markBulkChange,
  discardBulkChanges,
  saveBulkChanges,
  applyCustomerFilter,
  billCustomer,
  openCustomerModal,
  saveCustomer,
  deleteCustomer,
  openPaymentModal,
  savePayment,
  openCustomerLedger,
  switchReportTab,
  loadMonthlyReport,
  applyCustReport,
  applyProdReport,
  saveSettings,
  restoreBackup,
  openInvoicePrint,
  switchPrintFormat,
  triggerInvoicePrint,
  printMonthlyReport,
  printCustomerReport,
  printCustomerStatement,
  printStockReport
};

document.addEventListener('DOMContentLoaded', async () => {
  initIcons();
  startClock();

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });
  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'F2') {
      e.preventDefault();
      navigate('billing');
    }
    if (e.key === 'F4') {
      e.preventDefault();
      if (state.view !== 'billing') navigate('billing').then(() => document.getElementById('posCustSearch')?.focus());
      else document.getElementById('posCustSearch')?.focus();
    }
  });

  await refreshSettings();
  await navigate('dashboard');
});
