const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'senthur-velan-erp.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cust_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      village TEXT DEFAULT '',
      address TEXT DEFAULT '',
      gstin TEXT DEFAULT '',
      crops TEXT DEFAULT '',
      credit_limit REAL DEFAULT 0,
      due_balance REAL DEFAULT 0,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      brand TEXT DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Fertilizer',
      unit TEXT NOT NULL DEFAULT '50kg Bag',
      batch_no TEXT DEFAULT '',
      expiry_date TEXT DEFAULT '',
      hsn_code TEXT DEFAULT '',
      gst_rate REAL DEFAULT 5,
      purchase_price REAL DEFAULT 0,
      selling_price REAL NOT NULL,
      mrp REAL DEFAULT 0,
      stock_qty REAL NOT NULL DEFAULT 0,
      min_stock REAL NOT NULL DEFAULT 5,
      rack_location TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      category_slug TEXT DEFAULT '',
      crop_suitability TEXT DEFAULT '',
      dosage TEXT DEFAULT '',
      description TEXT DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_no TEXT UNIQUE NOT NULL,
      invoice_date TEXT NOT NULL,
      customer_id INTEGER,
      customer_code TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT DEFAULT '',
      customer_village TEXT DEFAULT '',
      bill_type TEXT NOT NULL DEFAULT 'GST',
      tax_mode TEXT NOT NULL DEFAULT 'inclusive',
      subtotal REAL NOT NULL DEFAULT 0,
      discount_amount REAL NOT NULL DEFAULT 0,
      taxable_amount REAL NOT NULL DEFAULT 0,
      cgst_amount REAL NOT NULL DEFAULT 0,
      sgst_amount REAL NOT NULL DEFAULT 0,
      tax_amount REAL NOT NULL DEFAULT 0,
      round_off REAL NOT NULL DEFAULT 0,
      grand_total REAL NOT NULL DEFAULT 0,
      paid_amount REAL NOT NULL DEFAULT 0,
      due_amount REAL NOT NULL DEFAULT 0,
      previous_due REAL NOT NULL DEFAULT 0,
      payment_mode TEXT NOT NULL DEFAULT 'Cash',
      payment_status TEXT NOT NULL DEFAULT 'Paid',
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      notes TEXT DEFAULT '',
      cancel_reason TEXT DEFAULT '',
      cancelled_at TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS invoice_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER NOT NULL,
      product_id INTEGER,
      sku TEXT DEFAULT '',
      product_name TEXT NOT NULL,
      brand TEXT DEFAULT '',
      category TEXT DEFAULT '',
      unit TEXT DEFAULT '',
      batch_no TEXT DEFAULT '',
      expiry_date TEXT DEFAULT '',
      hsn_code TEXT DEFAULT '',
      qty REAL NOT NULL,
      purchase_price REAL NOT NULL DEFAULT 0,
      unit_price REAL NOT NULL,
      discount_pct REAL NOT NULL DEFAULT 0,
      discount_amount REAL NOT NULL DEFAULT 0,
      gst_rate REAL NOT NULL DEFAULT 0,
      taxable_amount REAL NOT NULL DEFAULT 0,
      cgst_amount REAL NOT NULL DEFAULT 0,
      sgst_amount REAL NOT NULL DEFAULT 0,
      line_total REAL NOT NULL,
      FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      sku TEXT NOT NULL,
      product_name TEXT NOT NULL,
      movement_type TEXT NOT NULL,
      qty_change REAL NOT NULL,
      prev_qty REAL NOT NULL,
      new_qty REAL NOT NULL,
      unit_cost REAL DEFAULT 0,
      reference_type TEXT DEFAULT '',
      reference_id TEXT DEFAULT '',
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      invoice_id INTEGER,
      payment_date TEXT NOT NULL,
      amount REAL NOT NULL,
      payment_mode TEXT NOT NULL DEFAULT 'Cash',
      reference_no TEXT DEFAULT '',
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
      FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(invoice_date);
    CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
    CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice ON invoice_items(invoice_id);
    CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements(product_id);
    CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id);
    CREATE INDEX IF NOT EXISTS idx_customers_code ON customers(cust_code);
    CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
  `);

  const prodCols = new Set(db.prepare('PRAGMA table_info(products)').all().map((c) => c.name));
  const extraProductCols = [
    ['image_url', "TEXT DEFAULT ''"],
    ['category_slug', "TEXT DEFAULT ''"],
    ['crop_suitability', "TEXT DEFAULT ''"],
    ['dosage', "TEXT DEFAULT ''"],
    ['description', "TEXT DEFAULT ''"],
    ['featured', 'INTEGER NOT NULL DEFAULT 0']
  ];
  for (const [colName, colDef] of extraProductCols) {
    if (!prodCols.has(colName)) {
      db.exec(`ALTER TABLE products ADD COLUMN ${colName} ${colDef}`);
    }
  }
}

function nowISO() {
  return new Date().toISOString();
}

function todayDate() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getAllSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const out = {};
  for (const r of rows) out[r.key] = r.value;
  return out;
}

function setSetting(key, value) {
  db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(key, String(value ?? ''));
}

function seedDefaults() {
  const defaults = {
    shop_name: 'Senthur Velan Agro Services',
    shop_tagline: 'Fertilizers • Pesticides • Seeds • Micronutrients & Farm Solutions',
    shop_address: '5/94, Malaisinapuram, Seenapuram, Perundurai, Erode (Dt) - 638057, Tamil Nadu',
    shop_phone: '+91 80726 00642, +91 90036 90050',
    shop_email: 'senthurvelan642@gmail.com',
    shop_gstin: '33XXXXX0000X1Z5',
    fertilizer_license: 'TN/FERT/2025/00124',
    pesticide_license: 'TN/PEST/2025/00089',
    invoice_prefix: 'SVA',
    financial_year: '2026-27',
    default_tax_mode: 'inclusive',
    default_bill_type: 'GST',
    allow_negative_stock: 'false',
    upi_id: 'senthurvelanagro@upi',
    bank_details: 'State Bank of India • A/C: 00000000000 • IFSC: SBIN0000000',
    invoice_terms: '1. Goods once sold will not be taken back without original bill.\n2. Store fertilizers & pesticides in a cool, dry place away from children.\n3. Check batch no. & expiry date before use. Subject to local jurisdiction.'
  };

  const insert = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(defaults)) {
    insert.run(k, v);
  }
}

function generateNextCustomerCode() {
  const rows = db.prepare("SELECT cust_code FROM customers WHERE cust_code LIKE 'CUST-%'").all();
  let max = 0;
  for (const r of rows) {
    const m = /^CUST-(\d+)$/.exec(r.cust_code);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `CUST-${String(max + 1).padStart(4, '0')}`;
}

function generateNextProductSku() {
  const rows = db.prepare("SELECT sku FROM products WHERE sku LIKE 'SVA-%' OR sku LIKE 'PRD-%'").all();
  let max = 0;
  for (const r of rows) {
    const m = /^(?:SVA|PRD)-(\d+)$/.exec(r.sku);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `SVA-${String(max + 1).padStart(3, '0')}`;
}

function generateNextInvoiceNo(invoiceDate) {
  const settings = getAllSettings();
  const prefix = (settings.invoice_prefix || 'SVA').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '') || 'SVA';
  const dateObj = invoiceDate ? new Date(`${invoiceDate}T00:00:00`) : new Date();
  const yr = dateObj.getFullYear();
  const mo = dateObj.getMonth() + 1;
  const fyStart = mo >= 4 ? yr : yr - 1;
  const fyLabel = `${String(fyStart).slice(-2)}${String(fyStart + 1).slice(-2)}`;
  const pattern = `${prefix}-${fyLabel}-%`;
  const rows = db.prepare('SELECT invoice_no FROM invoices WHERE invoice_no LIKE ?').all(pattern);
  let max = 0;
  const re = new RegExp(`^${prefix}-${fyLabel}-(\\d+)$`);
  for (const r of rows) {
    const m = re.exec(r.invoice_no);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}-${fyLabel}-${String(max + 1).padStart(4, '0')}`;
}

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function runInTransaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function seedSampleData() {
  const prodCount = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
  const custCount = db.prepare('SELECT COUNT(*) AS c FROM customers').get().c;
  if (prodCount > 0 || custCount > 0) return;

  const ts = nowISO();
  const seedProducts = require('./seedProducts.json');
  const defaultGstForCategory = (cat) => {
    const c = String(cat || '').toLowerCase();
    if (c.includes('herbicide') || c.includes('insecticide') || c.includes('fungicide') || c.includes('trap')) {
      return 18;
    }
    return 5;
  };
  const defaultHsnForCategory = (cat) => {
    const c = String(cat || '').toLowerCase();
    if (c.includes('herbicide') || c.includes('insecticide') || c.includes('fungicide')) {
      return '3808';
    }
    return '3105';
  };

  const insertProd = db.prepare(`
    INSERT INTO products (
      sku, name, brand, category, unit, batch_no, expiry_date, hsn_code, gst_rate,
      purchase_price, selling_price, mrp, stock_qty, min_stock, rack_location,
      image_url, category_slug, crop_suitability, dosage, description, featured,
      is_active, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);
  const insertMove = db.prepare(`
    INSERT INTO stock_movements (
      product_id, sku, product_name, movement_type, qty_change, prev_qty, new_qty,
      unit_cost, reference_type, reference_id, note, created_at
    ) VALUES (?, ?, ?, 'OPENING', ?, 0, ?, ?, 'INIT', 'OPENING', 'Opening stock entry', ?)
  `);

  for (let i = 0; i < seedProducts.length; i++) {
    const p = seedProducts[i];
    const sellingPrice = round2(Number(p.price) || 0);
    const purchasePrice = round2(Math.round(sellingPrice * 0.82));
    const stockQty = Math.max(0, Number(p.stockCount) || 0);
    const info = insertProd.run(
      p.sku || `SVA-${String(i + 1).padStart(3, '0')}`,
      p.name,
      p.npkRatio || 'Agro Formulation',
      p.category || 'Fertilizer',
      p.unit || '100gm / 100ml',
      `B26-${String(i + 1).padStart(2, '0')}`,
      '2028-06-30',
      defaultHsnForCategory(p.category),
      defaultGstForCategory(p.category),
      purchasePrice,
      sellingPrice,
      sellingPrice,
      stockQty,
      2,
      `Shelf ${String.fromCharCode(65 + (i % 4))}${(i % 6) + 1}`,
      p.image || '',
      p.categorySlug || '',
      p.cropSuitability || '',
      p.dosage || '',
      p.description || '',
      p.featured ? 1 : 0,
      ts,
      ts
    );
    if (stockQty > 0) {
      insertMove.run(info.lastInsertRowid, p.sku, p.name, stockQty, stockQty, purchasePrice, ts);
    }
  }

  const sampleCustomers = [
    ['CUST-0001', 'Murugesan K', '98421 11223', 'Keelapalur', 'North Street, Keelapalur', '', 'Paddy, Sugarcane', 25000, 'Regular wholesale farmer'],
    ['CUST-0002', 'Selvaraj P', '94431 44556', 'Melakottai', 'Main Road, Melakottai', '', 'Banana, Paddy', 20000, 'Prefers Coromandel complex'],
    ['CUST-0003', 'Lakshmi Narayanan', '97890 66778', 'Sengulam', 'East Agraharam, Sengulam', '', 'Cotton, Groundnut', 15000, ''],
    ['CUST-0004', 'Karthikeyan R', '98654 22334', 'Pudupatti', 'Kovil Street, Pudupatti', '33ABCDE1234F1Z5', 'Paddy, Coconut', 50000, 'Estate bulk buyer'],
    ['CUST-0005', 'Anbuchelvan M', '94422 88990', 'Thirupathur', 'West Colony, Thirupathur', '', 'Turmeric, Maize', 10000, ''],
    ['CUST-0006', 'Valliappan S', '99440 55112', 'Kallakurichi', 'Bazaar Road, Kallakurichi', '', 'Sugarcane', 30000, '']
  ];

  const insertCust = db.prepare(`
    INSERT INTO customers (
      cust_code, name, phone, village, address, gstin, crops, credit_limit,
      due_balance, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
  `);
  for (const c of sampleCustomers) {
    insertCust.run(...c, ts, ts);
  }

  // Create a few sample invoices spanning last month and this month so reports look alive immediately
  const now = new Date();
  const fmt = (daysAgo) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const lastMonthDate = (day) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 1, Math.min(day, 28));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const sampleBills = [
    {
      date: lastMonthDate(8),
      customer_id: 1,
      payment_mode: 'Cash',
      paid_ratio: 1,
      items: [
        { sku: 'SVA-003', qty: 2 },
        { sku: 'SVA-007', qty: 2 }
      ]
    },
    {
      date: lastMonthDate(19),
      customer_id: 4,
      payment_mode: 'UPI / GPay',
      paid_ratio: 0.75,
      items: [
        { sku: 'SVA-012', qty: 3 },
        { sku: 'SVA-038', qty: 4 },
        { sku: 'SVA-039', qty: 2 }
      ]
    },
    {
      date: fmt(5),
      customer_id: 2,
      payment_mode: 'UPI / GPay',
      paid_ratio: 1,
      items: [
        { sku: 'SVA-014', qty: 3 },
        { sku: 'SVA-043', qty: 4 },
        { sku: 'SVA-045', qty: 3 }
      ]
    },
    {
      date: fmt(2),
      customer_id: 3,
      payment_mode: 'Credit',
      paid_ratio: 0.4,
      items: [
        { sku: 'SVA-007', qty: 2 },
        { sku: 'SVA-038', qty: 3 },
        { sku: 'SVA-045', qty: 4 }
      ]
    },
    {
      date: fmt(0),
      customer_id: 1,
      payment_mode: 'Cash',
      paid_ratio: 1,
      items: [
        { sku: 'SVA-012', qty: 2 },
        { sku: 'SVA-039', qty: 2 },
        { sku: 'SVA-043', qty: 3 }
      ]
    }
  ];

  for (const b of sampleBills) {
    const cust = db.prepare('SELECT * FROM customers WHERE id = ?').get(b.customer_id);
    const invItems = [];
    for (const it of b.items) {
      const prod = db.prepare('SELECT * FROM products WHERE sku = ?').get(it.sku);
      if (prod) {
        invItems.push({
          product_id: prod.id,
          qty: it.qty,
          unit_price: prod.selling_price,
          discount_pct: 0,
          gst_rate: prod.gst_rate
        });
      }
    }
    const calc = calculateInvoiceTotals(invItems, 'GST', 'inclusive');
    const paid = b.paid_ratio === 1 ? calc.grand_total : Math.floor((calc.grand_total * b.paid_ratio) / 100) * 100;
    createInvoiceRecord({
      invoice_date: b.date,
      customer_id: cust.id,
      bill_type: 'GST',
      tax_mode: 'inclusive',
      payment_mode: b.payment_mode,
      paid_amount: paid,
      notes: 'Sample opening bill',
      items: invItems
    });
  }
}

function calculateInvoiceTotals(items, billType = 'GST', taxMode = 'inclusive') {
  let subtotal = 0;
  let discountAmount = 0;
  let taxableAmount = 0;
  let cgstAmount = 0;
  let sgstAmount = 0;
  let rawTotal = 0;

  const computedItems = items.map((it) => {
    const qty = Number(it.qty) || 0;
    const unitPrice = Number(it.unit_price) || 0;
    const discPct = Math.min(Math.max(Number(it.discount_pct) || 0, 0), 100);
    const gstRate = billType === 'GST' ? (Number(it.gst_rate) || 0) : 0;

    const gross = round2(qty * unitPrice);
    const lineDisc = round2(gross * (discPct / 100));
    const afterDisc = round2(gross - lineDisc);

    let taxable = 0;
    let lineTax = 0;
    let lineTotal = 0;

    if (billType !== 'GST' || gstRate === 0) {
      taxable = afterDisc;
      lineTax = 0;
      lineTotal = afterDisc;
    } else if (taxMode === 'exclusive') {
      taxable = afterDisc;
      lineTax = round2(taxable * (gstRate / 100));
      lineTotal = round2(taxable + lineTax);
    } else {
      taxable = round2(afterDisc / (1 + gstRate / 100));
      lineTax = round2(afterDisc - taxable);
      lineTotal = afterDisc;
    }

    const cgst = round2(lineTax / 2);
    const sgst = round2(lineTax - cgst);

    subtotal = round2(subtotal + gross);
    discountAmount = round2(discountAmount + lineDisc);
    taxableAmount = round2(taxableAmount + taxable);
    cgstAmount = round2(cgstAmount + cgst);
    sgstAmount = round2(sgstAmount + sgst);
    rawTotal = round2(rawTotal + lineTotal);

    return {
      ...it,
      qty,
      unit_price: unitPrice,
      discount_pct: discPct,
      discount_amount: lineDisc,
      gst_rate: gstRate,
      taxable_amount: taxable,
      cgst_amount: cgst,
      sgst_amount: sgst,
      line_total: lineTotal
    };
  });

  const taxAmount = round2(cgstAmount + sgstAmount);
  const grandTotal = Math.round(rawTotal);
  const roundOff = round2(grandTotal - rawTotal);

  return {
    items: computedItems,
    subtotal,
    discount_amount: discountAmount,
    taxable_amount: taxableAmount,
    cgst_amount: cgstAmount,
    sgst_amount: sgstAmount,
    tax_amount: taxAmount,
    round_off: roundOff,
    grand_total: grandTotal
  };
}

function createInvoiceRecord(payload) {
  return runInTransaction(() => {
    const settings = getAllSettings();
    const allowNeg = settings.allow_negative_stock === 'true';
    const ts = nowISO();
    const invoiceDate = payload.invoice_date || todayDate();
    const billType = payload.bill_type === 'NON_GST' ? 'NON_GST' : 'GST';
    const taxMode = payload.tax_mode === 'exclusive' ? 'exclusive' : 'inclusive';

    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      const err = new Error('Invoice must have at least one product.');
      err.status = 400;
      throw err;
    }

    let customer = null;
    if (payload.customer_id) {
      customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(Number(payload.customer_id));
      if (!customer) {
        const err = new Error('Selected customer not found.');
        err.status = 404;
        throw err;
      }
    }

    const enrichedItems = [];
    for (const raw of payload.items) {
      const qty = Number(raw.qty);
      if (!qty || qty <= 0) {
        const err = new Error('Quantity must be greater than zero for every item.');
        err.status = 400;
        throw err;
      }
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(raw.product_id));
      if (!product) {
        const err = new Error(`Product not found (ID: ${raw.product_id}).`);
        err.status = 404;
        throw err;
      }
      if (!allowNeg && product.stock_qty < qty) {
        const err = new Error(`Insufficient stock for "${product.name}". Available: ${product.stock_qty}, Requested: ${qty}.`);
        err.status = 400;
        throw err;
      }
      enrichedItems.push({
        product_id: product.id,
        sku: product.sku,
        product_name: product.name,
        brand: product.brand,
        category: product.category,
        unit: product.unit,
        batch_no: product.batch_no,
        expiry_date: product.expiry_date,
        hsn_code: product.hsn_code,
        purchase_price: product.purchase_price,
        qty,
        unit_price: raw.unit_price !== undefined ? Number(raw.unit_price) : product.selling_price,
        discount_pct: Number(raw.discount_pct) || 0,
        gst_rate: raw.gst_rate !== undefined ? Number(raw.gst_rate) : product.gst_rate,
        _current_stock: product.stock_qty
      });
    }

    const calc = calculateInvoiceTotals(enrichedItems, billType, taxMode);
    let paidAmount = payload.paid_amount !== undefined ? round2(Math.max(0, Number(payload.paid_amount) || 0)) : calc.grand_total;
    if (paidAmount > calc.grand_total) paidAmount = calc.grand_total;
    const dueAmount = round2(Math.max(0, calc.grand_total - paidAmount));

    let paymentStatus = 'Paid';
    if (dueAmount > 0 && paidAmount > 0) paymentStatus = 'Partial';
    else if (dueAmount > 0 && paidAmount === 0) paymentStatus = 'Credit Due';

    if (dueAmount > 0 && !customer) {
      const err = new Error('Please select or register a customer for Credit / Partial Due bills.');
      err.status = 400;
      throw err;
    }

    const previousDue = customer ? round2(customer.due_balance) : 0;
    const invoiceNo = payload.invoice_no && String(payload.invoice_no).trim()
      ? String(payload.invoice_no).trim()
      : generateNextInvoiceNo(invoiceDate);

    const invInfo = db.prepare(`
      INSERT INTO invoices (
        invoice_no, invoice_date, customer_id, customer_code, customer_name,
        customer_phone, customer_village, bill_type, tax_mode,
        subtotal, discount_amount, taxable_amount, cgst_amount, sgst_amount, tax_amount,
        round_off, grand_total, paid_amount, due_amount, previous_due,
        payment_mode, payment_status, status, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?)
    `).run(
      invoiceNo,
      invoiceDate,
      customer ? customer.id : null,
      customer ? customer.cust_code : 'WALK-IN',
      customer ? customer.name : (payload.walkin_name || 'Cash Customer'),
      customer ? customer.phone : (payload.walkin_phone || ''),
      customer ? customer.village : '',
      billType,
      taxMode,
      calc.subtotal,
      calc.discount_amount,
      calc.taxable_amount,
      calc.cgst_amount,
      calc.sgst_amount,
      calc.tax_amount,
      calc.round_off,
      calc.grand_total,
      paidAmount,
      dueAmount,
      previousDue,
      payload.payment_mode || (dueAmount === calc.grand_total ? 'Credit' : 'Cash'),
      paymentStatus,
      payload.notes || '',
      ts,
      ts
    );

    const invoiceId = Number(invInfo.lastInsertRowid);

    const insertItem = db.prepare(`
      INSERT INTO invoice_items (
        invoice_id, product_id, sku, product_name, brand, category, unit,
        batch_no, expiry_date, hsn_code, qty, purchase_price, unit_price,
        discount_pct, discount_amount, gst_rate, taxable_amount, cgst_amount, sgst_amount, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const updateStock = db.prepare('UPDATE products SET stock_qty = ?, updated_at = ? WHERE id = ?');
    const insertMove = db.prepare(`
      INSERT INTO stock_movements (
        product_id, sku, product_name, movement_type, qty_change, prev_qty, new_qty,
        unit_cost, reference_type, reference_id, note, created_at
      ) VALUES (?, ?, ?, 'SALE', ?, ?, ?, ?, 'INVOICE', ?, ?, ?)
    `);

    for (const item of calc.items) {
      insertItem.run(
        invoiceId, item.product_id, item.sku, item.product_name, item.brand, item.category,
        item.unit, item.batch_no, item.expiry_date, item.hsn_code, item.qty, item.purchase_price,
        item.unit_price, item.discount_pct, item.discount_amount, item.gst_rate,
        item.taxable_amount, item.cgst_amount, item.sgst_amount, item.line_total
      );

      const newQty = round2(item._current_stock - item.qty);
      updateStock.run(newQty, ts, item.product_id);
      insertMove.run(
        item.product_id, item.sku, item.product_name, -item.qty, item._current_stock, newQty,
        item.unit_price, invoiceNo, `Sold to ${customer ? customer.name : 'Cash Customer'}`, ts
      );
    }

    if (customer && dueAmount > 0) {
      const newDue = round2(customer.due_balance + dueAmount);
      db.prepare('UPDATE customers SET due_balance = ?, updated_at = ? WHERE id = ?').run(newDue, ts, customer.id);
    }

    if (customer && paidAmount > 0) {
      db.prepare(`
        INSERT INTO payments (customer_id, invoice_id, payment_date, amount, payment_mode, reference_no, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        customer.id, invoiceId, invoiceDate, paidAmount,
        payload.payment_mode || 'Cash', invoiceNo, `Payment for Bill ${invoiceNo}`, ts
      );
    }

    return getInvoiceById(invoiceId);
  });
}

function getInvoiceById(id) {
  const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(Number(id));
  if (!invoice) return null;
  const items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC').all(invoice.id);
  const customer = invoice.customer_id
    ? db.prepare('SELECT * FROM customers WHERE id = ?').get(invoice.customer_id)
    : null;
  return { ...invoice, items, customer };
}

initSchema();
seedDefaults();
seedSampleData();

module.exports = {
  db,
  DB_PATH,
  DATA_DIR,
  nowISO,
  todayDate,
  round2,
  getAllSettings,
  setSetting,
  generateNextCustomerCode,
  generateNextProductSku,
  generateNextInvoiceNo,
  runInTransaction,
  calculateInvoiceTotals,
  createInvoiceRecord,
  getInvoiceById
};
