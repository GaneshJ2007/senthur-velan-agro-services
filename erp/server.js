const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const {
  db,
  nowISO,
  todayDate,
  round2,
  getAllSettings,
  setSetting,
  generateNextCustomerCode,
  generateNextProductSku,
  generateNextInvoiceNo,
  runInTransaction,
  createInvoiceRecord,
  getInvoiceById
} = require('./db');

const PORT = Number(process.env.PORT) || 3456;
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.csv': 'text/csv; charset=utf-8'
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function sendError(res, err) {
  const status = err.status || (String(err.message || '').includes('UNIQUE constraint') ? 409 : 500);
  const message = String(err.message || 'Internal server error').includes('UNIQUE constraint')
    ? 'A record with that unique code/number already exists.'
    : (err.message || 'Internal server error');
  sendJson(res, status, { error: message });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 20 * 1024 * 1024) {
        const err = new Error('Payload too large.');
        err.status = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('Invalid JSON body.');
        err.status = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function csvCell(v) {
  const s = String(v ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function sendCsv(res, filename, headers, rows) {
  const lines = [
    headers.map(csvCell).join(','),
    ...rows.map((r) => r.map(csvCell).join(','))
  ];
  res.writeHead(200, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Cache-Control': 'no-store'
  });
  res.end('\uFEFF' + lines.join('\r\n'));
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function handleApi(req, res, url) {
  const pathname = url.pathname;
  const method = req.method;
  const q = url.searchParams;

  // Settings
  if (pathname === '/api/settings' && method === 'GET') {
    return sendJson(res, 200, getAllSettings());
  }
  if (pathname === '/api/settings' && method === 'PUT') {
    return readBody(req).then((body) => {
      runInTransaction(() => {
        for (const [k, v] of Object.entries(body || {})) {
          if (/^[a-z0-9_]+$/.test(k)) setSetting(k, v);
        }
      });
      sendJson(res, 200, getAllSettings());
    }).catch((err) => sendError(res, err));
  }

  // Next codes preview
  if (pathname === '/api/next-codes' && method === 'GET') {
    return sendJson(res, 200, {
      cust_code: generateNextCustomerCode(),
      sku: generateNextProductSku(),
      invoice_no: generateNextInvoiceNo(q.get('date') || todayDate())
    });
  }

  // Dashboard
  if (pathname === '/api/dashboard' && method === 'GET') {
    const today = todayDate();
    const currentMonth = today.slice(0, 7);
    const soonDate = addDays(today, 60);

    const todayStats = db.prepare(`
      SELECT COUNT(*) AS bill_count,
             COALESCE(SUM(grand_total), 0) AS total_sales,
             COALESCE(SUM(paid_amount), 0) AS total_collected,
             COALESCE(SUM(due_amount), 0) AS total_due
      FROM invoices
      WHERE status = 'ACTIVE' AND invoice_date = ?
    `).get(today);

    const monthStats = db.prepare(`
      SELECT COUNT(*) AS bill_count,
             COALESCE(SUM(grand_total), 0) AS total_sales,
             COALESCE(SUM(paid_amount), 0) AS total_collected,
             COALESCE(SUM(due_amount), 0) AS total_due,
             COALESCE(SUM(tax_amount), 0) AS total_tax
      FROM invoices
      WHERE status = 'ACTIVE' AND substr(invoice_date, 1, 7) = ?
    `).get(currentMonth);

    const monthProfit = db.prepare(`
      SELECT COALESCE(SUM(ii.taxable_amount - (ii.qty * ii.purchase_price)), 0) AS est_profit
      FROM invoice_items ii
      JOIN invoices i ON i.id = ii.invoice_id
      WHERE i.status = 'ACTIVE' AND substr(i.invoice_date, 1, 7) = ?
    `).get(currentMonth);

    const customerStats = db.prepare(`
      SELECT COUNT(*) AS total_customers,
             COALESCE(SUM(CASE WHEN due_balance > 0 THEN due_balance ELSE 0 END), 0) AS total_receivables,
             SUM(CASE WHEN due_balance > 0 THEN 1 ELSE 0 END) AS due_customers
      FROM customers
    `).get();

    const inventoryStats = db.prepare(`
      SELECT COUNT(*) AS total_products,
             COALESCE(SUM(stock_qty), 0) AS total_units,
             COALESCE(SUM(stock_qty * purchase_price), 0) AS cost_value,
             COALESCE(SUM(stock_qty * selling_price), 0) AS sale_value,
             SUM(CASE WHEN stock_qty <= 0 THEN 1 ELSE 0 END) AS out_of_stock,
             SUM(CASE WHEN stock_qty > 0 AND stock_qty <= min_stock THEN 1 ELSE 0 END) AS low_stock,
             SUM(CASE WHEN expiry_date != '' AND expiry_date <= ? AND stock_qty > 0 THEN 1 ELSE 0 END) AS expiring_soon
      FROM products
      WHERE is_active = 1
    `).get(soonDate);

    // Last 6 months sales series
    const monthlySeries = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
      const row = db.prepare(`
        SELECT COALESCE(SUM(grand_total), 0) AS sales,
               COALESCE(SUM(paid_amount), 0) AS collected,
               COUNT(*) AS bills
        FROM invoices
        WHERE status = 'ACTIVE' AND substr(invoice_date, 1, 7) = ?
      `).get(ym);
      monthlySeries.push({ ym, label, sales: round2(row.sales), collected: round2(row.collected), bills: row.bills });
    }

    const recentInvoices = db.prepare(`
      SELECT id, invoice_no, invoice_date, customer_code, customer_name, grand_total, paid_amount, due_amount, payment_mode, payment_status, status
      FROM invoices
      ORDER BY invoice_date DESC, id DESC
      LIMIT 8
    `).all();

    const lowStockProducts = db.prepare(`
      SELECT id, sku, name, brand, unit, stock_qty, min_stock, selling_price
      FROM products
      WHERE is_active = 1 AND stock_qty <= min_stock
      ORDER BY stock_qty ASC, name ASC
      LIMIT 10
    `).all();

    const expiringProducts = db.prepare(`
      SELECT id, sku, name, brand, batch_no, expiry_date, stock_qty, unit
      FROM products
      WHERE is_active = 1 AND expiry_date != '' AND expiry_date <= ? AND stock_qty > 0
      ORDER BY expiry_date ASC
      LIMIT 8
    `).all(soonDate);

    const topProducts = db.prepare(`
      SELECT ii.product_name, ii.sku, ii.unit,
             SUM(ii.qty) AS total_qty,
             SUM(ii.line_total) AS total_revenue
      FROM invoice_items ii
      JOIN invoices i ON i.id = ii.invoice_id
      WHERE i.status = 'ACTIVE' AND substr(i.invoice_date, 1, 7) = ?
      GROUP BY ii.product_id, ii.product_name
      ORDER BY total_revenue DESC
      LIMIT 6
    `).all(currentMonth);

    return sendJson(res, 200, {
      today,
      currentMonth,
      todayStats,
      monthStats: { ...monthStats, est_profit: round2(monthProfit.est_profit) },
      customerStats,
      inventoryStats,
      monthlySeries,
      recentInvoices,
      lowStockProducts,
      expiringProducts,
      topProducts
    });
  }

  // Customers CRUD & Ledger
  if (pathname === '/api/customers' && method === 'GET') {
    const search = (q.get('search') || '').trim();
    const filter = q.get('filter') || 'all';
    const clauses = [];
    const params = [];

    if (search) {
      clauses.push('(cust_code LIKE ? OR name LIKE ? OR phone LIKE ? OR village LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (filter === 'due') {
      clauses.push('due_balance > 0');
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db.prepare(`
      SELECT c.*,
             (SELECT COUNT(*) FROM invoices i WHERE i.customer_id = c.id AND i.status = 'ACTIVE') AS bill_count,
             (SELECT COALESCE(SUM(i.grand_total), 0) FROM invoices i WHERE i.customer_id = c.id AND i.status = 'ACTIVE') AS total_purchased,
             (SELECT MAX(i.invoice_date) FROM invoices i WHERE i.customer_id = c.id AND i.status = 'ACTIVE') AS last_bill_date
      FROM customers c
      ${where}
      ORDER BY c.id DESC
    `).all(...params);
    return sendJson(res, 200, rows);
  }

  if (pathname === '/api/customers' && method === 'POST') {
    return readBody(req).then((body) => {
      const name = String(body.name || '').trim();
      if (!name) {
        const err = new Error('Customer name is required.');
        err.status = 400;
        throw err;
      }
      const ts = nowISO();
      const custCode = String(body.cust_code || '').trim().toUpperCase() || generateNextCustomerCode();
      const info = db.prepare(`
        INSERT INTO customers (
          cust_code, name, phone, village, address, gstin, crops, credit_limit,
          due_balance, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        custCode,
        name,
        String(body.phone || '').trim(),
        String(body.village || '').trim(),
        String(body.address || '').trim(),
        String(body.gstin || '').trim().toUpperCase(),
        String(body.crops || '').trim(),
        round2(Math.max(0, Number(body.credit_limit) || 0)),
        round2(Math.max(0, Number(body.due_balance) || 0)),
        String(body.notes || '').trim(),
        ts,
        ts
      );
      const created = db.prepare('SELECT * FROM customers WHERE id = ?').get(info.lastInsertRowid);
      sendJson(res, 201, created);
    }).catch((err) => sendError(res, err));
  }

  const custMatch = /^\/api\/customers\/(\d+)$/.exec(pathname);
  if (custMatch && method === 'GET') {
    const id = Number(custMatch[1]);
    const cust = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
    if (!cust) return sendJson(res, 404, { error: 'Customer not found.' });
    return sendJson(res, 200, cust);
  }
  if (custMatch && method === 'PUT') {
    const id = Number(custMatch[1]);
    return readBody(req).then((body) => {
      const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
      if (!existing) {
        const err = new Error('Customer not found.');
        err.status = 404;
        throw err;
      }
      const name = String(body.name ?? existing.name).trim();
      if (!name) {
        const err = new Error('Customer name is required.');
        err.status = 400;
        throw err;
      }
      db.prepare(`
        UPDATE customers
        SET name = ?, phone = ?, village = ?, address = ?, gstin = ?, crops = ?,
            credit_limit = ?, notes = ?, updated_at = ?
        WHERE id = ?
      `).run(
        name,
        String(body.phone ?? existing.phone).trim(),
        String(body.village ?? existing.village).trim(),
        String(body.address ?? existing.address).trim(),
        String(body.gstin ?? existing.gstin).trim().toUpperCase(),
        String(body.crops ?? existing.crops).trim(),
        round2(Math.max(0, Number(body.credit_limit ?? existing.credit_limit) || 0)),
        String(body.notes ?? existing.notes).trim(),
        nowISO(),
        id
      );
      sendJson(res, 200, db.prepare('SELECT * FROM customers WHERE id = ?').get(id));
    }).catch((err) => sendError(res, err));
  }
  if (custMatch && method === 'DELETE') {
    const id = Number(custMatch[1]);
    const invCount = db.prepare('SELECT COUNT(*) AS c FROM invoices WHERE customer_id = ?').get(id).c;
    if (invCount > 0) {
      return sendJson(res, 400, { error: `Cannot delete customer with ${invCount} existing bill(s). Keep record for report history.` });
    }
    const info = db.prepare('DELETE FROM customers WHERE id = ?').run(id);
    if (!info.changes) return sendJson(res, 404, { error: 'Customer not found.' });
    return sendJson(res, 200, { deleted: true });
  }

  const custLedgerMatch = /^\/api\/customers\/(\d+)\/ledger$/.exec(pathname);
  if (custLedgerMatch && method === 'GET') {
    const id = Number(custLedgerMatch[1]);
    const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
    if (!customer) return sendJson(res, 404, { error: 'Customer not found.' });

    const from = q.get('from') || '';
    const to = q.get('to') || '';
    const invClauses = ['customer_id = ?'];
    const invParams = [id];
    const payClauses = ['p.customer_id = ?'];
    const payParams = [id];

    if (from) {
      invClauses.push('invoice_date >= ?');
      invParams.push(from);
      payClauses.push('p.payment_date >= ?');
      payParams.push(from);
    }
    if (to) {
      invClauses.push('invoice_date <= ?');
      invParams.push(to);
      payClauses.push('p.payment_date <= ?');
      payParams.push(to);
    }

    const invoices = db.prepare(`
      SELECT * FROM invoices
      WHERE ${invClauses.join(' AND ')}
      ORDER BY invoice_date DESC, id DESC
    `).all(...invParams);

    const payments = db.prepare(`
      SELECT p.*, i.invoice_no
      FROM payments p
      LEFT JOIN invoices i ON i.id = p.invoice_id
      WHERE ${payClauses.join(' AND ')}
      ORDER BY p.payment_date DESC, p.id DESC
    `).all(...payParams);

    const activeInvoices = invoices.filter((i) => i.status === 'ACTIVE');
    const summary = {
      bill_count: activeInvoices.length,
      total_sales: round2(activeInvoices.reduce((a, b) => a + b.grand_total, 0)),
      total_paid: round2(activeInvoices.reduce((a, b) => a + b.paid_amount, 0)),
      invoice_due: round2(activeInvoices.reduce((a, b) => a + b.due_amount, 0)),
      current_balance: round2(customer.due_balance)
    };

    return sendJson(res, 200, { customer, summary, invoices, payments });
  }

  const custPayMatch = /^\/api\/customers\/(\d+)\/payments$/.exec(pathname);
  if (custPayMatch && method === 'POST') {
    const id = Number(custPayMatch[1]);
    return readBody(req).then((body) => {
      const amount = round2(Number(body.amount) || 0);
      if (amount <= 0) {
        const err = new Error('Payment amount must be greater than zero.');
        err.status = 400;
        throw err;
      }
      const result = runInTransaction(() => {
        const cust = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
        if (!cust) {
          const err = new Error('Customer not found.');
          err.status = 404;
          throw err;
        }
        const ts = nowISO();
        const payDate = body.payment_date || todayDate();
        const mode = body.payment_mode || 'Cash';
        const refNo = String(body.reference_no || '').trim();
        const note = String(body.note || '').trim() || 'Due balance payment received';

        let remaining = amount;
        // Allocate payment to oldest due invoices first (or a specific invoice_id)
        const dueInvoices = body.invoice_id
          ? db.prepare("SELECT * FROM invoices WHERE id = ? AND customer_id = ? AND status = 'ACTIVE' AND due_amount > 0").all(Number(body.invoice_id), id)
          : db.prepare("SELECT * FROM invoices WHERE customer_id = ? AND status = 'ACTIVE' AND due_amount > 0 ORDER BY invoice_date ASC, id ASC").all(id);

        for (const inv of dueInvoices) {
          if (remaining <= 0) break;
          const apply = round2(Math.min(remaining, inv.due_amount));
          const newPaid = round2(inv.paid_amount + apply);
          const newDue = round2(Math.max(0, inv.due_amount - apply));
          const status = newDue === 0 ? 'Paid' : 'Partial';
          db.prepare('UPDATE invoices SET paid_amount = ?, due_amount = ?, payment_status = ?, updated_at = ? WHERE id = ?')
            .run(newPaid, newDue, status, ts, inv.id);
          db.prepare(`
            INSERT INTO payments (customer_id, invoice_id, payment_date, amount, payment_mode, reference_no, note, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `).run(id, inv.id, payDate, apply, mode, refNo || inv.invoice_no, note, ts);
          remaining = round2(remaining - apply);
        }

        // If extra amount went against opening balance (no invoice left)
        if (remaining > 0) {
          db.prepare(`
            INSERT INTO payments (customer_id, invoice_id, payment_date, amount, payment_mode, reference_no, note, created_at)
            VALUES (?, NULL, ?, ?, ?, ?, ?, ?)
          `).run(id, payDate, remaining, mode, refNo, note, ts);
        }

        const newBalance = round2(Math.max(0, cust.due_balance - amount));
        db.prepare('UPDATE customers SET due_balance = ?, updated_at = ? WHERE id = ?').run(newBalance, ts, id);
        return db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
      });
      sendJson(res, 200, result);
    }).catch((err) => sendError(res, err));
  }

  // Products / Inventory CRUD & Quick Stock Updates
  if (pathname === '/api/products' && method === 'GET') {
    const search = (q.get('search') || '').trim();
    const category = (q.get('category') || '').trim();
    const filter = q.get('filter') || 'all';
    const soonDate = addDays(todayDate(), 60);

    const clauses = ['is_active = 1'];
    const params = [];
    if (search) {
      clauses.push('(sku LIKE ? OR name LIKE ? OR brand LIKE ? OR batch_no LIKE ? OR hsn_code LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like, like);
    }
    if (category && category !== 'All') {
      clauses.push('category = ?');
      params.push(category);
    }
    if (filter === 'low') {
      clauses.push('stock_qty > 0 AND stock_qty <= min_stock');
    } else if (filter === 'out') {
      clauses.push('stock_qty <= 0');
    } else if (filter === 'alert') {
      clauses.push('stock_qty <= min_stock');
    } else if (filter === 'expiring') {
      clauses.push("expiry_date != '' AND expiry_date <= ? AND stock_qty > 0");
      params.push(soonDate);
    }

    const rows = db.prepare(`
      SELECT * FROM products
      WHERE ${clauses.join(' AND ')}
      ORDER BY name ASC
    `).all(...params);
    return sendJson(res, 200, rows);
  }

  if (pathname === '/api/products' && method === 'POST') {
    return readBody(req).then((body) => {
      const name = String(body.name || '').trim();
      if (!name) {
        const err = new Error('Product name is required.');
        err.status = 400;
        throw err;
      }
      const sellingPrice = round2(Number(body.selling_price));
      if (isNaN(sellingPrice) || sellingPrice < 0) {
        const err = new Error('Valid selling price is required.');
        err.status = 400;
        throw err;
      }

function inferCategorySlug(category, explicitSlug) {
  if (explicitSlug && String(explicitSlug).trim()) return String(explicitSlug).trim();
  const c = String(category || '').toLowerCase();
  if (c.includes('herbicide') || c.includes('weedicide')) return 'herbicides-weedicides';
  if (c.includes('insecticide') || c.includes('pesticide')) return 'insecticides';
  if (c.includes('fungicide') || c.includes('seed')) return 'fungicides-seed-treatment';
  if (c.includes('trap') || c.includes('adjuvant') || c.includes('lure')) return 'traps-adjuvants';
  if (c.includes('growth') || c.includes('stimulant') || c.includes('regulator') || c.includes('organic')) {
    return 'plant-growth-regulators';
  }
  return 'micronutrients-soil-health';
}

function defaultImageForSlug(slug) {
  const map = {
    'plant-growth-regulators': '/images/cat_urea.jpg',
    'micronutrients-soil-health': '/images/cat_micronutrients.jpg',
    'herbicides-weedicides': '/images/cat_npk.jpg',
    insecticides: '/images/cat_dap.jpg',
    'fungicides-seed-treatment': '/images/cat_organic.jpg',
    'traps-adjuvants': '/images/cat_liquid.jpg',
  };
  return map[slug] || '/images/cat_micronutrients.jpg';
}

      const created = runInTransaction(() => {
        const ts = nowISO();
        const sku = String(body.sku || '').trim().toUpperCase() || generateNextProductSku();
        const qty = round2(Math.max(0, Number(body.stock_qty) || 0));
        const purchasePrice = round2(Math.max(0, Number(body.purchase_price) || 0));
        const mrp = round2(Math.max(0, Number(body.mrp) || sellingPrice));
        const categoryName = String(body.category || 'Fertilizer').trim();
        const categorySlug = inferCategorySlug(categoryName, body.category_slug);
        const imageUrl = String(body.image_url || body.image || '').trim() || defaultImageForSlug(categorySlug);
        const cropSuitability = String(body.crop_suitability || body.cropSuitability || '').trim();
        const dosage = String(body.dosage || '').trim();
        const description = String(body.description || '').trim();
        const featured = body.featured ? 1 : 0;
        const info = db.prepare(`
          INSERT INTO products (
            sku, name, brand, category, unit, batch_no, expiry_date, hsn_code, gst_rate,
            purchase_price, selling_price, mrp, stock_qty, min_stock, rack_location,
            image_url, category_slug, crop_suitability, dosage, description, featured,
            is_active, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
        `).run(
          sku,
          name,
          String(body.brand || '').trim(),
          categoryName,
          String(body.unit || '50kg Bag').trim(),
          String(body.batch_no || '').trim(),
          String(body.expiry_date || '').trim(),
          String(body.hsn_code || '').trim(),
          Number(body.gst_rate ?? 5) || 0,
          purchasePrice,
          sellingPrice,
          mrp,
          qty,
          round2(Math.max(0, Number(body.min_stock) || 5)),
          String(body.rack_location || '').trim(),
          imageUrl,
          categorySlug,
          cropSuitability,
          dosage,
          description,
          featured,
          ts,
          ts
        );
        const prodId = Number(info.lastInsertRowid);
        if (qty > 0) {
          db.prepare(`
            INSERT INTO stock_movements (
              product_id, sku, product_name, movement_type, qty_change, prev_qty, new_qty,
              unit_cost, reference_type, reference_id, note, created_at
            ) VALUES (?, ?, ?, 'OPENING', ?, 0, ?, ?, 'PRODUCT', ?, 'Initial stock on product creation', ?)
          `).run(prodId, sku, name, qty, qty, purchasePrice, sku, ts);
        }
        return db.prepare('SELECT * FROM products WHERE id = ?').get(prodId);
      });
      sendJson(res, 201, created);
    }).catch((err) => sendError(res, err));
  }

  if (pathname === '/api/products/movements' && method === 'GET') {
    const productId = q.get('product_id');
    const limit = Math.min(Math.max(Number(q.get('limit')) || 150, 1), 1000);
    const rows = productId
      ? db.prepare('SELECT * FROM stock_movements WHERE product_id = ? ORDER BY id DESC LIMIT ?').all(Number(productId), limit)
      : db.prepare('SELECT * FROM stock_movements ORDER BY id DESC LIMIT ?').all(limit);
    return sendJson(res, 200, rows);
  }

  if (pathname === '/api/products/bulk-update' && method === 'POST') {
    return readBody(req).then((body) => {
      const updates = Array.isArray(body.updates) ? body.updates : [];
      if (!updates.length) {
        const err = new Error('No product changes provided.');
        err.status = 400;
        throw err;
      }
      const updatedCount = runInTransaction(() => {
        const ts = nowISO();
        let count = 0;
        for (const u of updates) {
          const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(u.id));
          if (!prod) continue;
          const newQty = u.stock_qty !== undefined ? round2(Math.max(0, Number(u.stock_qty) || 0)) : prod.stock_qty;
          const newPurchase = u.purchase_price !== undefined ? round2(Math.max(0, Number(u.purchase_price) || 0)) : prod.purchase_price;
          const newSelling = u.selling_price !== undefined ? round2(Math.max(0, Number(u.selling_price) || 0)) : prod.selling_price;
          const newMrp = u.mrp !== undefined ? round2(Math.max(0, Number(u.mrp) || 0)) : prod.mrp;
          const newBatch = u.batch_no !== undefined ? String(u.batch_no).trim() : prod.batch_no;
          const newExpiry = u.expiry_date !== undefined ? String(u.expiry_date).trim() : prod.expiry_date;

          const changed = newQty !== prod.stock_qty || newPurchase !== prod.purchase_price ||
            newSelling !== prod.selling_price || newMrp !== prod.mrp ||
            newBatch !== prod.batch_no || newExpiry !== prod.expiry_date;
          if (!changed) continue;

          db.prepare(`
            UPDATE products
            SET stock_qty = ?, purchase_price = ?, selling_price = ?, mrp = ?, batch_no = ?, expiry_date = ?, updated_at = ?
            WHERE id = ?
          `).run(newQty, newPurchase, newSelling, newMrp, newBatch, newExpiry, ts, prod.id);

          if (newQty !== prod.stock_qty) {
            const delta = round2(newQty - prod.stock_qty);
            db.prepare(`
              INSERT INTO stock_movements (
                product_id, sku, product_name, movement_type, qty_change, prev_qty, new_qty,
                unit_cost, reference_type, reference_id, note, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'BULK_UPDATE', ?, ?, ?)
            `).run(
              prod.id, prod.sku, prod.name,
              delta > 0 ? 'STOCK_IN' : 'ADJUSTMENT',
              delta, prod.stock_qty, newQty, newPurchase, prod.sku,
              body.note || 'Quick bulk stock & price update', ts
            );
          }
          count++;
        }
        return count;
      });
      sendJson(res, 200, { updated: updatedCount });
    }).catch((err) => sendError(res, err));
  }

  const prodStockMatch = /^\/api\/products\/(\d+)\/stock-adjust$/.exec(pathname);
  if (prodStockMatch && method === 'POST') {
    const id = Number(prodStockMatch[1]);
    return readBody(req).then((body) => {
      const updated = runInTransaction(() => {
        const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
        if (!prod) {
          const err = new Error('Product not found.');
          err.status = 404;
          throw err;
        }
        const type = String(body.type || 'STOCK_IN').toUpperCase();
        const rawQty = round2(Number(body.qty) || 0);
        let newQty = prod.stock_qty;
        let delta = 0;

        if (type === 'SET') {
          if (rawQty < 0) {
            const err = new Error('Stock quantity cannot be negative.');
            err.status = 400;
            throw err;
          }
          newQty = rawQty;
          delta = round2(newQty - prod.stock_qty);
        } else if (type === 'STOCK_OUT' || type === 'DAMAGE') {
          if (rawQty <= 0) {
            const err = new Error('Quantity must be greater than zero.');
            err.status = 400;
            throw err;
          }
          newQty = round2(Math.max(0, prod.stock_qty - rawQty));
          delta = round2(newQty - prod.stock_qty);
        } else {
          if (rawQty <= 0) {
            const err = new Error('Quantity must be greater than zero.');
            err.status = 400;
            throw err;
          }
          newQty = round2(prod.stock_qty + rawQty);
          delta = rawQty;
        }

        const newPurchase = body.purchase_price !== undefined && body.purchase_price !== ''
          ? round2(Math.max(0, Number(body.purchase_price) || 0))
          : prod.purchase_price;
        const newSelling = body.selling_price !== undefined && body.selling_price !== ''
          ? round2(Math.max(0, Number(body.selling_price) || 0))
          : prod.selling_price;
        const newBatch = body.batch_no !== undefined && String(body.batch_no).trim() !== ''
          ? String(body.batch_no).trim()
          : prod.batch_no;
        const newExpiry = body.expiry_date !== undefined && String(body.expiry_date).trim() !== ''
          ? String(body.expiry_date).trim()
          : prod.expiry_date;

        const ts = nowISO();
        db.prepare(`
          UPDATE products
          SET stock_qty = ?, purchase_price = ?, selling_price = ?, batch_no = ?, expiry_date = ?, updated_at = ?
          WHERE id = ?
        `).run(newQty, newPurchase, newSelling, newBatch, newExpiry, ts, id);

        db.prepare(`
          INSERT INTO stock_movements (
            product_id, sku, product_name, movement_type, qty_change, prev_qty, new_qty,
            unit_cost, reference_type, reference_id, note, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'MANUAL', ?, ?, ?)
        `).run(
          prod.id, prod.sku, prod.name,
          type === 'STOCK_IN' ? 'STOCK_IN' : (type === 'DAMAGE' ? 'DAMAGE' : 'ADJUSTMENT'),
          delta, prod.stock_qty, newQty, newPurchase, String(body.reference_no || prod.sku),
          String(body.note || '').trim() || `Manual ${type.toLowerCase().replace('_', ' ')}`,
          ts
        );
        return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
      });
      sendJson(res, 200, updated);
    }).catch((err) => sendError(res, err));
  }

  const prodMatch = /^\/api\/products\/(\d+)$/.exec(pathname);
  if (prodMatch && method === 'PUT') {
    const id = Number(prodMatch[1]);
    return readBody(req).then((body) => {
      const updated = runInTransaction(() => {
        const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
        if (!existing) {
          const err = new Error('Product not found.');
          err.status = 404;
          throw err;
        }
        const name = String(body.name ?? existing.name).trim();
        if (!name) {
          const err = new Error('Product name is required.');
          err.status = 400;
          throw err;
        }
        const newQty = body.stock_qty !== undefined ? round2(Math.max(0, Number(body.stock_qty) || 0)) : existing.stock_qty;
        const categoryName = String(body.category ?? existing.category).trim();
        const categorySlug = inferCategorySlug(categoryName, body.category_slug ?? existing.category_slug);
        const imageUrl = String(body.image_url ?? body.image ?? existing.image_url ?? '').trim() || defaultImageForSlug(categorySlug);
        const cropSuitability = String(body.crop_suitability ?? body.cropSuitability ?? existing.crop_suitability ?? '').trim();
        const dosage = String(body.dosage ?? existing.dosage ?? '').trim();
        const description = String(body.description ?? existing.description ?? '').trim();
        const featured = body.featured !== undefined ? (body.featured ? 1 : 0) : (existing.featured ? 1 : 0);
        const ts = nowISO();
        db.prepare(`
          UPDATE products
          SET sku = ?, name = ?, brand = ?, category = ?, unit = ?, batch_no = ?, expiry_date = ?,
              hsn_code = ?, gst_rate = ?, purchase_price = ?, selling_price = ?, mrp = ?,
              stock_qty = ?, min_stock = ?, rack_location = ?,
              image_url = ?, category_slug = ?, crop_suitability = ?, dosage = ?, description = ?, featured = ?,
              updated_at = ?
          WHERE id = ?
        `).run(
          String(body.sku ?? existing.sku).trim().toUpperCase(),
          name,
          String(body.brand ?? existing.brand).trim(),
          categoryName,
          String(body.unit ?? existing.unit).trim(),
          String(body.batch_no ?? existing.batch_no).trim(),
          String(body.expiry_date ?? existing.expiry_date).trim(),
          String(body.hsn_code ?? existing.hsn_code).trim(),
          Number(body.gst_rate ?? existing.gst_rate) || 0,
          round2(Math.max(0, Number(body.purchase_price ?? existing.purchase_price) || 0)),
          round2(Math.max(0, Number(body.selling_price ?? existing.selling_price) || 0)),
          round2(Math.max(0, Number(body.mrp ?? existing.mrp) || 0)),
          newQty,
          round2(Math.max(0, Number(body.min_stock ?? existing.min_stock) || 0)),
          String(body.rack_location ?? existing.rack_location).trim(),
          imageUrl,
          categorySlug,
          cropSuitability,
          dosage,
          description,
          featured,
          ts,
          id
        );
        if (newQty !== existing.stock_qty) {
          const delta = round2(newQty - existing.stock_qty);
          db.prepare(`
            INSERT INTO stock_movements (
              product_id, sku, product_name, movement_type, qty_change, prev_qty, new_qty,
              unit_cost, reference_type, reference_id, note, created_at
            ) VALUES (?, ?, ?, 'ADJUSTMENT', ?, ?, ?, ?, 'PRODUCT_EDIT', ?, 'Updated while editing product', ?)
          `).run(
            id, existing.sku, name, delta, existing.stock_qty, newQty,
            round2(Number(body.purchase_price ?? existing.purchase_price) || 0), existing.sku, ts
          );
        }
        return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
      });
      sendJson(res, 200, updated);
    }).catch((err) => sendError(res, err));
  }

  if (prodMatch && method === 'DELETE') {
    const id = Number(prodMatch[1]);
    const info = db.prepare('UPDATE products SET is_active = 0, updated_at = ? WHERE id = ?').run(nowISO(), id);
    if (!info.changes) return sendJson(res, 404, { error: 'Product not found.' });
    return sendJson(res, 200, { deleted: true });
  }

  // Invoices
  if (pathname === '/api/invoices' && method === 'GET') {
    const search = (q.get('search') || '').trim();
    const from = q.get('from') || '';
    const to = q.get('to') || '';
    const status = q.get('status') || 'all';
    const customerId = q.get('customer_id');

    const clauses = [];
    const params = [];
    if (search) {
      clauses.push('(invoice_no LIKE ? OR customer_name LIKE ? OR customer_code LIKE ? OR customer_phone LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (from) {
      clauses.push('invoice_date >= ?');
      params.push(from);
    }
    if (to) {
      clauses.push('invoice_date <= ?');
      params.push(to);
    }
    if (customerId) {
      clauses.push('customer_id = ?');
      params.push(Number(customerId));
    }
    if (status === 'paid') {
      clauses.push("status = 'ACTIVE' AND payment_status = 'Paid'");
    } else if (status === 'due') {
      clauses.push("status = 'ACTIVE' AND due_amount > 0");
    } else if (status === 'cancelled') {
      clauses.push("status = 'CANCELLED'");
    } else if (status === 'active') {
      clauses.push("status = 'ACTIVE'");
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db.prepare(`
      SELECT *,
             (SELECT COUNT(*) FROM invoice_items ii WHERE ii.invoice_id = invoices.id) AS item_count
      FROM invoices
      ${where}
      ORDER BY invoice_date DESC, id DESC
      LIMIT 500
    `).all(...params);
    return sendJson(res, 200, rows);
  }

  if (pathname === '/api/invoices' && method === 'POST') {
    return readBody(req).then((body) => {
      const invoice = createInvoiceRecord(body);
      sendJson(res, 201, invoice);
    }).catch((err) => sendError(res, err));
  }

  const invMatch = /^\/api\/invoices\/(\d+)$/.exec(pathname);
  if (invMatch && method === 'GET') {
    const inv = getInvoiceById(Number(invMatch[1]));
    if (!inv) return sendJson(res, 404, { error: 'Invoice not found.' });
    return sendJson(res, 200, inv);
  }

  const invCancelMatch = /^\/api\/invoices\/(\d+)\/cancel$/.exec(pathname);
  if (invCancelMatch && method === 'POST') {
    const id = Number(invCancelMatch[1]);
    return readBody(req).then((body) => {
      const result = runInTransaction(() => {
        const inv = db.prepare('SELECT * FROM invoices WHERE id = ?').get(id);
        if (!inv) {
          const err = new Error('Invoice not found.');
          err.status = 404;
          throw err;
        }
        if (inv.status === 'CANCELLED') {
          const err = new Error('Invoice is already cancelled.');
          err.status = 400;
          throw err;
        }
        const ts = nowISO();
        const reason = String(body.reason || 'Cancelled / Returned by shop').trim();
        const items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(id);

        for (const it of items) {
          if (!it.product_id) continue;
          const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(it.product_id);
          if (!prod) continue;
          const newQty = round2(prod.stock_qty + it.qty);
          db.prepare('UPDATE products SET stock_qty = ?, updated_at = ? WHERE id = ?').run(newQty, ts, prod.id);
          db.prepare(`
            INSERT INTO stock_movements (
              product_id, sku, product_name, movement_type, qty_change, prev_qty, new_qty,
              unit_cost, reference_type, reference_id, note, created_at
            ) VALUES (?, ?, ?, 'RETURN', ?, ?, ?, ?, 'CANCEL', ?, ?, ?)
          `).run(prod.id, prod.sku, prod.name, it.qty, prod.stock_qty, newQty, it.unit_price, inv.invoice_no, `Restored from cancelled bill ${inv.invoice_no}`, ts);
        }

        if (inv.customer_id && inv.due_amount > 0) {
          const cust = db.prepare('SELECT * FROM customers WHERE id = ?').get(inv.customer_id);
          if (cust) {
            const newDue = round2(Math.max(0, cust.due_balance - inv.due_amount));
            db.prepare('UPDATE customers SET due_balance = ?, updated_at = ? WHERE id = ?').run(newDue, ts, cust.id);
          }
        }

        db.prepare(`
          UPDATE invoices
          SET status = 'CANCELLED', payment_status = 'Cancelled', cancel_reason = ?, cancelled_at = ?, updated_at = ?
          WHERE id = ?
        `).run(reason, ts, ts, id);

        return getInvoiceById(id);
      });
      sendJson(res, 200, result);
    }).catch((err) => sendError(res, err));
  }

  // Monthly Sales Report
  if (pathname === '/api/reports/monthly' && method === 'GET') {
    const today = todayDate();
    const year = Number(q.get('year')) || Number(today.slice(0, 4));
    const month = q.get('month') ? String(q.get('month')).padStart(2, '0') : today.slice(5, 7);
    const ym = `${year}-${month}`;

    const summary = db.prepare(`
      SELECT COUNT(*) AS bill_count,
             COALESCE(SUM(subtotal), 0) AS subtotal,
             COALESCE(SUM(discount_amount), 0) AS discount_amount,
             COALESCE(SUM(taxable_amount), 0) AS taxable_amount,
             COALESCE(SUM(cgst_amount), 0) AS cgst_amount,
             COALESCE(SUM(sgst_amount), 0) AS sgst_amount,
             COALESCE(SUM(tax_amount), 0) AS tax_amount,
             COALESCE(SUM(grand_total), 0) AS grand_total,
             COALESCE(SUM(paid_amount), 0) AS paid_amount,
             COALESCE(SUM(due_amount), 0) AS due_amount
      FROM invoices
      WHERE status = 'ACTIVE' AND substr(invoice_date, 1, 7) = ?
    `).get(ym);

    const profitRow = db.prepare(`
      SELECT COALESCE(SUM(ii.qty * ii.purchase_price), 0) AS cost_total,
             COALESCE(SUM(ii.taxable_amount - (ii.qty * ii.purchase_price)), 0) AS est_profit
      FROM invoice_items ii
      JOIN invoices i ON i.id = ii.invoice_id
      WHERE i.status = 'ACTIVE' AND substr(i.invoice_date, 1, 7) = ?
    `).get(ym);

    const cancelledRow = db.prepare(`
      SELECT COUNT(*) AS count, COALESCE(SUM(grand_total), 0) AS amount
      FROM invoices
      WHERE status = 'CANCELLED' AND substr(invoice_date, 1, 7) = ?
    `).get(ym);

    const daily = db.prepare(`
      SELECT invoice_date AS date,
             COUNT(*) AS bill_count,
             COALESCE(SUM(taxable_amount), 0) AS taxable,
             COALESCE(SUM(tax_amount), 0) AS tax,
             COALESCE(SUM(grand_total), 0) AS sales,
             COALESCE(SUM(paid_amount), 0) AS collected,
             COALESCE(SUM(due_amount), 0) AS due
      FROM invoices
      WHERE status = 'ACTIVE' AND substr(invoice_date, 1, 7) = ?
      GROUP BY invoice_date
      ORDER BY invoice_date ASC
    `).all(ym);

    const paymentModes = db.prepare(`
      SELECT payment_mode,
             COUNT(*) AS bill_count,
             COALESCE(SUM(grand_total), 0) AS total,
             COALESCE(SUM(paid_amount), 0) AS collected,
             COALESCE(SUM(due_amount), 0) AS due
      FROM invoices
      WHERE status = 'ACTIVE' AND substr(invoice_date, 1, 7) = ?
      GROUP BY payment_mode
      ORDER BY total DESC
    `).all(ym);

    const gstSlabs = db.prepare(`
      SELECT ii.gst_rate,
             COALESCE(SUM(ii.taxable_amount), 0) AS taxable,
             COALESCE(SUM(ii.cgst_amount), 0) AS cgst,
             COALESCE(SUM(ii.sgst_amount), 0) AS sgst,
             COALESCE(SUM(ii.line_total), 0) AS total
      FROM invoice_items ii
      JOIN invoices i ON i.id = ii.invoice_id
      WHERE i.status = 'ACTIVE' AND substr(i.invoice_date, 1, 7) = ?
      GROUP BY ii.gst_rate
      ORDER BY ii.gst_rate ASC
    `).all(ym);

    const categories = db.prepare(`
      SELECT COALESCE(NULLIF(ii.category, ''), 'Others') AS category,
             COALESCE(SUM(ii.qty), 0) AS qty,
             COALESCE(SUM(ii.line_total), 0) AS revenue,
             COALESCE(SUM(ii.taxable_amount - (ii.qty * ii.purchase_price)), 0) AS profit
      FROM invoice_items ii
      JOIN invoices i ON i.id = ii.invoice_id
      WHERE i.status = 'ACTIVE' AND substr(i.invoice_date, 1, 7) = ?
      GROUP BY category
      ORDER BY revenue DESC
    `).all(ym);

    const invoices = db.prepare(`
      SELECT invoice_no, invoice_date, customer_code, customer_name, payment_mode,
             taxable_amount, tax_amount, discount_amount, grand_total, paid_amount, due_amount, payment_status, status
      FROM invoices
      WHERE substr(invoice_date, 1, 7) = ?
      ORDER BY invoice_date ASC, id ASC
    `).all(ym);

    const yearSummary = db.prepare(`
      SELECT substr(invoice_date, 1, 7) AS ym,
             COUNT(*) AS bill_count,
             COALESCE(SUM(grand_total), 0) AS sales,
             COALESCE(SUM(paid_amount), 0) AS collected,
             COALESCE(SUM(due_amount), 0) AS due
      FROM invoices
      WHERE status = 'ACTIVE' AND substr(invoice_date, 1, 4) = ?
      GROUP BY ym
      ORDER BY ym ASC
    `).all(String(year));

    return sendJson(res, 200, {
      year,
      month,
      ym,
      summary: {
        ...summary,
        cost_total: round2(profitRow.cost_total),
        est_profit: round2(profitRow.est_profit),
        cancelled_count: cancelledRow.count,
        cancelled_amount: round2(cancelledRow.amount)
      },
      daily,
      paymentModes,
      gstSlabs,
      categories,
      invoices,
      yearSummary
    });
  }

  // Customer-wise Sales Report
  if (pathname === '/api/reports/customer-wise' && method === 'GET') {
    const from = q.get('from') || '';
    const to = q.get('to') || '';
    const search = (q.get('search') || '').trim();
    const onlyDue = q.get('only_due') === 'true';

    const invDateFilters = ["i.status = 'ACTIVE'"];
    const params = [];
    if (from) {
      invDateFilters.push('i.invoice_date >= ?');
      params.push(from);
    }
    if (to) {
      invDateFilters.push('i.invoice_date <= ?');
      params.push(to);
    }

    const custWhere = [];
    if (search) {
      custWhere.push('(c.cust_code LIKE ? OR c.name LIKE ? OR c.phone LIKE ? OR c.village LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (onlyDue) {
      custWhere.push('c.due_balance > 0');
    }

    const rows = db.prepare(`
      SELECT c.id, c.cust_code, c.name, c.phone, c.village, c.credit_limit, c.due_balance,
             COUNT(i.id) AS bill_count,
             COALESCE(SUM(i.grand_total), 0) AS total_sales,
             COALESCE(SUM(i.paid_amount), 0) AS total_paid,
             COALESCE(SUM(i.due_amount), 0) AS period_due,
             COALESCE(SUM(i.discount_amount), 0) AS total_discount,
             MAX(i.invoice_date) AS last_bill_date
      FROM customers c
      LEFT JOIN invoices i ON i.customer_id = c.id AND ${invDateFilters.join(' AND ')}
      ${custWhere.length ? 'WHERE ' + custWhere.join(' AND ') : ''}
      GROUP BY c.id
      ORDER BY total_sales DESC, c.due_balance DESC, c.name ASC
    `).all(...params);

    // Also include walk-in total for the same period
    const walkinFilters = ["status = 'ACTIVE'", 'customer_id IS NULL'];
    const walkinParams = [];
    if (from) { walkinFilters.push('invoice_date >= ?'); walkinParams.push(from); }
    if (to) { walkinFilters.push('invoice_date <= ?'); walkinParams.push(to); }
    const walkin = !search && !onlyDue
      ? db.prepare(`
          SELECT COUNT(*) AS bill_count,
                 COALESCE(SUM(grand_total), 0) AS total_sales,
                 COALESCE(SUM(paid_amount), 0) AS total_paid
          FROM invoices
          WHERE ${walkinFilters.join(' AND ')}
        `).get(...walkinParams)
      : null;

    return sendJson(res, 200, { from, to, rows, walkin });
  }

  // Stock Valuation Report
  if (pathname === '/api/reports/stock' && method === 'GET') {
    const soonDate = addDays(todayDate(), 60);
    const items = db.prepare(`
      SELECT *,
             ROUND(stock_qty * purchase_price, 2) AS cost_value,
             ROUND(stock_qty * selling_price, 2) AS sale_value
      FROM products
      WHERE is_active = 1
      ORDER BY category ASC, name ASC
    `).all();

    const byCategory = db.prepare(`
      SELECT category,
             COUNT(*) AS product_count,
             COALESCE(SUM(stock_qty), 0) AS total_qty,
             ROUND(COALESCE(SUM(stock_qty * purchase_price), 0), 2) AS cost_value,
             ROUND(COALESCE(SUM(stock_qty * selling_price), 0), 2) AS sale_value
      FROM products
      WHERE is_active = 1
      GROUP BY category
      ORDER BY cost_value DESC
    `).all();

    const totals = {
      product_count: items.length,
      total_units: round2(items.reduce((a, b) => a + b.stock_qty, 0)),
      cost_value: round2(items.reduce((a, b) => a + b.cost_value, 0)),
      sale_value: round2(items.reduce((a, b) => a + b.sale_value, 0)),
      low_stock: items.filter((p) => p.stock_qty > 0 && p.stock_qty <= p.min_stock).length,
      out_of_stock: items.filter((p) => p.stock_qty <= 0).length,
      expiring_soon: items.filter((p) => p.expiry_date && p.expiry_date <= soonDate && p.stock_qty > 0).length
    };

    return sendJson(res, 200, { totals, byCategory, items, soonDate });
  }

  // Product-wise Sales & Profit Report
  if (pathname === '/api/reports/products' && method === 'GET') {
    const from = q.get('from') || '';
    const to = q.get('to') || '';
    const filters = ["i.status = 'ACTIVE'"];
    const params = [];
    if (from) { filters.push('i.invoice_date >= ?'); params.push(from); }
    if (to) { filters.push('i.invoice_date <= ?'); params.push(to); }

    const rows = db.prepare(`
      SELECT ii.sku, ii.product_name, ii.brand, ii.category, ii.unit,
             ROUND(SUM(ii.qty), 2) AS qty_sold,
             ROUND(SUM(ii.line_total), 2) AS revenue,
             ROUND(SUM(ii.taxable_amount), 2) AS taxable_revenue,
             ROUND(SUM(ii.qty * ii.purchase_price), 2) AS total_cost,
             ROUND(SUM(ii.taxable_amount - (ii.qty * ii.purchase_price)), 2) AS est_profit
      FROM invoice_items ii
      JOIN invoices i ON i.id = ii.invoice_id
      WHERE ${filters.join(' AND ')}
      GROUP BY ii.sku, ii.product_name
      ORDER BY revenue DESC
    `).all(...params);
    return sendJson(res, 200, { from, to, rows });
  }

  // CSV Exports
  const csvMatch = /^\/api\/csv\/([a-z-]+)$/.exec(pathname);
  if (csvMatch && method === 'GET') {
    const type = csvMatch[1];
    if (type === 'customers') {
      const rows = db.prepare('SELECT cust_code, name, phone, village, address, gstin, crops, credit_limit, due_balance, created_at FROM customers ORDER BY id ASC').all();
      return sendCsv(res, 'senthur-velan-customers.csv',
        ['Customer ID', 'Name', 'Phone', 'Village', 'Address', 'GSTIN', 'Crops', 'Credit Limit', 'Due Balance', 'Registered At'],
        rows.map((r) => [r.cust_code, r.name, r.phone, r.village, r.address, r.gstin, r.crops, r.credit_limit, r.due_balance, r.created_at]));
    }
    if (type === 'products') {
      const rows = db.prepare('SELECT sku, name, brand, category, unit, batch_no, expiry_date, hsn_code, gst_rate, purchase_price, selling_price, mrp, stock_qty, min_stock, rack_location FROM products WHERE is_active = 1 ORDER BY name ASC').all();
      return sendCsv(res, 'senthur-velan-inventory.csv',
        ['Product Code', 'Product Name', 'Brand', 'Category', 'Unit', 'Batch No', 'Expiry Date', 'HSN', 'GST %', 'Purchase Price', 'Selling Price', 'MRP', 'Stock Qty', 'Low Alert', 'Rack'],
        rows.map((r) => [r.sku, r.name, r.brand, r.category, r.unit, r.batch_no, r.expiry_date, r.hsn_code, r.gst_rate, r.purchase_price, r.selling_price, r.mrp, r.stock_qty, r.min_stock, r.rack_location]));
    }
    if (type === 'invoices') {
      const from = q.get('from') || '';
      const to = q.get('to') || '';
      const clauses = [];
      const params = [];
      if (from) { clauses.push('invoice_date >= ?'); params.push(from); }
      if (to) { clauses.push('invoice_date <= ?'); params.push(to); }
      const rows = db.prepare(`
        SELECT invoice_no, invoice_date, customer_code, customer_name, customer_phone, bill_type,
               subtotal, discount_amount, taxable_amount, cgst_amount, sgst_amount, grand_total,
               paid_amount, due_amount, payment_mode, payment_status, status
        FROM invoices ${clauses.length ? 'WHERE ' + clauses.join(' AND ') : ''}
        ORDER BY invoice_date ASC, id ASC
      `).all(...params);
      return sendCsv(res, `senthur-velan-invoices${from ? '-' + from : ''}.csv`,
        ['Invoice No', 'Date', 'Customer ID', 'Customer Name', 'Phone', 'Bill Type', 'Subtotal', 'Discount', 'Taxable', 'CGST', 'SGST', 'Grand Total', 'Paid', 'Due', 'Mode', 'Pay Status', 'Status'],
        rows.map((r) => [r.invoice_no, r.invoice_date, r.customer_code, r.customer_name, r.customer_phone, r.bill_type, r.subtotal, r.discount_amount, r.taxable_amount, r.cgst_amount, r.sgst_amount, r.grand_total, r.paid_amount, r.due_amount, r.payment_mode, r.payment_status, r.status]));
    }
    if (type === 'monthly') {
      const today = todayDate();
      const year = Number(q.get('year')) || Number(today.slice(0, 4));
      const month = String(q.get('month') || today.slice(5, 7)).padStart(2, '0');
      const ym = `${year}-${month}`;
      const rows = db.prepare(`
        SELECT invoice_no, invoice_date, customer_code, customer_name, payment_mode,
               taxable_amount, cgst_amount, sgst_amount, discount_amount, grand_total, paid_amount, due_amount, payment_status, status
        FROM invoices WHERE substr(invoice_date, 1, 7) = ? ORDER BY invoice_date ASC, id ASC
      `).all(ym);
      return sendCsv(res, `monthly-sales-report-${ym}.csv`,
        ['Invoice No', 'Date', 'Customer ID', 'Customer Name', 'Payment Mode', 'Taxable', 'CGST', 'SGST', 'Discount', 'Grand Total', 'Paid', 'Due', 'Pay Status', 'Status'],
        rows.map((r) => [r.invoice_no, r.invoice_date, r.customer_code, r.customer_name, r.payment_mode, r.taxable_amount, r.cgst_amount, r.sgst_amount, r.discount_amount, r.grand_total, r.paid_amount, r.due_amount, r.payment_status, r.status]));
    }
    if (type === 'customer-wise') {
      const from = q.get('from') || '';
      const to = q.get('to') || '';
      const filters = ["i.status = 'ACTIVE'"];
      const params = [];
      if (from) { filters.push('i.invoice_date >= ?'); params.push(from); }
      if (to) { filters.push('i.invoice_date <= ?'); params.push(to); }
      const rows = db.prepare(`
        SELECT c.cust_code, c.name, c.phone, c.village, COUNT(i.id) AS bill_count,
               COALESCE(SUM(i.grand_total), 0) AS total_sales,
               COALESCE(SUM(i.paid_amount), 0) AS total_paid,
               c.due_balance, MAX(i.invoice_date) AS last_bill_date
        FROM customers c
        LEFT JOIN invoices i ON i.customer_id = c.id AND ${filters.join(' AND ')}
        GROUP BY c.id ORDER BY total_sales DESC
      `).all(...params);
      return sendCsv(res, 'customer-wise-report.csv',
        ['Customer ID', 'Name', 'Phone', 'Village', 'Bills', 'Total Sales', 'Total Paid', 'Current Due Balance', 'Last Purchase'],
        rows.map((r) => [r.cust_code, r.name, r.phone, r.village, r.bill_count, r.total_sales, r.total_paid, r.due_balance, r.last_bill_date || '']));
    }
    if (type === 'stock-movements') {
      const rows = db.prepare('SELECT created_at, sku, product_name, movement_type, prev_qty, qty_change, new_qty, unit_cost, reference_id, note FROM stock_movements ORDER BY id DESC LIMIT 1000').all();
      return sendCsv(res, 'stock-movement-log.csv',
        ['Date/Time', 'SKU', 'Product', 'Type', 'Prev Qty', 'Change', 'New Qty', 'Unit Cost/Price', 'Reference', 'Note'],
        rows.map((r) => [r.created_at, r.sku, r.product_name, r.movement_type, r.prev_qty, r.qty_change, r.new_qty, r.unit_cost, r.reference_id, r.note]));
    }
    return sendJson(res, 404, { error: 'Unknown CSV export type.' });
  }

  // Backup & Restore
  if (pathname === '/api/backup' && method === 'GET') {
    const payload = {
      app: 'Senthur Velan Agro Services ERP',
      exported_at: nowISO(),
      version: 1,
      settings: db.prepare('SELECT * FROM settings').all(),
      customers: db.prepare('SELECT * FROM customers ORDER BY id ASC').all(),
      products: db.prepare('SELECT * FROM products ORDER BY id ASC').all(),
      invoices: db.prepare('SELECT * FROM invoices ORDER BY id ASC').all(),
      invoice_items: db.prepare('SELECT * FROM invoice_items ORDER BY id ASC').all(),
      stock_movements: db.prepare('SELECT * FROM stock_movements ORDER BY id ASC').all(),
      payments: db.prepare('SELECT * FROM payments ORDER BY id ASC').all()
    };
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="senthur-velan-erp-backup-${todayDate()}.json"`,
      'Cache-Control': 'no-store'
    });
    return res.end(JSON.stringify(payload, null, 2));
  }

  if (pathname === '/api/restore' && method === 'POST') {
    return readBody(req).then((data) => {
      if (!data || !Array.isArray(data.products) || !Array.isArray(data.customers) || !Array.isArray(data.invoices)) {
        const err = new Error('Invalid backup file format.');
        err.status = 400;
        throw err;
      }
      runInTransaction(() => {
        db.exec('PRAGMA foreign_keys = OFF;');
        db.exec('DELETE FROM payments; DELETE FROM stock_movements; DELETE FROM invoice_items; DELETE FROM invoices; DELETE FROM products; DELETE FROM customers; DELETE FROM settings;');

        const insSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
        for (const s of data.settings || []) insSetting.run(s.key, s.value);

        const insCust = db.prepare(`INSERT INTO customers (id, cust_code, name, phone, village, address, gstin, crops, credit_limit, due_balance, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        for (const c of data.customers) insCust.run(c.id, c.cust_code, c.name, c.phone, c.village, c.address, c.gstin, c.crops, c.credit_limit, c.due_balance, c.notes, c.created_at, c.updated_at);

        const insProd = db.prepare(`INSERT INTO products (id, sku, name, brand, category, unit, batch_no, expiry_date, hsn_code, gst_rate, purchase_price, selling_price, mrp, stock_qty, min_stock, rack_location, image_url, category_slug, crop_suitability, dosage, description, featured, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        for (const p of data.products) insProd.run(p.id, p.sku, p.name, p.brand, p.category, p.unit, p.batch_no, p.expiry_date, p.hsn_code, p.gst_rate, p.purchase_price, p.selling_price, p.mrp, p.stock_qty, p.min_stock, p.rack_location, p.image_url || '', p.category_slug || '', p.crop_suitability || '', p.dosage || '', p.description || '', p.featured ? 1 : 0, p.is_active, p.created_at, p.updated_at);

        const insInv = db.prepare(`INSERT INTO invoices (id, invoice_no, invoice_date, customer_id, customer_code, customer_name, customer_phone, customer_village, bill_type, tax_mode, subtotal, discount_amount, taxable_amount, cgst_amount, sgst_amount, tax_amount, round_off, grand_total, paid_amount, due_amount, previous_due, payment_mode, payment_status, status, notes, cancel_reason, cancelled_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        for (const i of data.invoices) insInv.run(i.id, i.invoice_no, i.invoice_date, i.customer_id, i.customer_code, i.customer_name, i.customer_phone, i.customer_village, i.bill_type, i.tax_mode, i.subtotal, i.discount_amount, i.taxable_amount, i.cgst_amount, i.sgst_amount, i.tax_amount, i.round_off, i.grand_total, i.paid_amount, i.due_amount, i.previous_due, i.payment_mode, i.payment_status, i.status, i.notes, i.cancel_reason || '', i.cancelled_at || '', i.created_at, i.updated_at);

        const insItem = db.prepare(`INSERT INTO invoice_items (id, invoice_id, product_id, sku, product_name, brand, category, unit, batch_no, expiry_date, hsn_code, qty, purchase_price, unit_price, discount_pct, discount_amount, gst_rate, taxable_amount, cgst_amount, sgst_amount, line_total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        for (const it of data.invoice_items || []) insItem.run(it.id, it.invoice_id, it.product_id, it.sku, it.product_name, it.brand, it.category, it.unit, it.batch_no, it.expiry_date, it.hsn_code, it.qty, it.purchase_price, it.unit_price, it.discount_pct, it.discount_amount, it.gst_rate, it.taxable_amount, it.cgst_amount, it.sgst_amount, it.line_total);

        const insMove = db.prepare(`INSERT INTO stock_movements (id, product_id, sku, product_name, movement_type, qty_change, prev_qty, new_qty, unit_cost, reference_type, reference_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        for (const m of data.stock_movements || []) insMove.run(m.id, m.product_id, m.sku, m.product_name, m.movement_type, m.qty_change, m.prev_qty, m.new_qty, m.unit_cost, m.reference_type, m.reference_id, m.note, m.created_at);

        const insPay = db.prepare(`INSERT INTO payments (id, customer_id, invoice_id, payment_date, amount, payment_mode, reference_no, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        for (const p of data.payments || []) insPay.run(p.id, p.customer_id, p.invoice_id, p.payment_date, p.amount, p.payment_mode, p.reference_no, p.note, p.created_at);

        db.exec('PRAGMA foreign_keys = ON;');
      });
      sendJson(res, 200, { restored: true });
    }).catch((err) => sendError(res, err));
  }

  sendJson(res, 404, { error: 'API endpoint not found.' });
}

function serveStatic(res, urlPath) {
  let rel = decodeURIComponent(urlPath.split('?')[0]);
  if (rel === '/' || rel === '') rel = '/index.html';
  const safePath = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(safePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT' && !path.extname(rel)) {
        fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (err2, indexHtml) => {
          if (err2) {
            res.writeHead(404);
            return res.end('Not found');
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(indexHtml);
        });
        return;
      }
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    return handleApi(req, res, url);
  }
  return serveStatic(res, url.pathname);
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.log(`ERP server already active on http://${HOST}:${PORT}`);
    process.exit(0);
  }
  throw err;
});

server.listen(PORT, HOST, () => {
  console.log(`\n================================================`);
  console.log(`  Senthur Velan Agro Services — Billing ERP`);
  console.log(`  Running at: http://${HOST}:${PORT}`);
  console.log(`================================================\n`);
});
