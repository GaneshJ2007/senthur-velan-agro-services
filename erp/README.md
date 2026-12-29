# Senthur Velan Agro Services — Billing & Inventory ERP

A complete offline-ready Billing, Inventory, Customer Ledger, Printing, and Reporting ERP built specifically for **Senthur Velan Agro Services**.

## How to Start
1. Double-click **`Start-ERP.bat`** (opens automatically in your browser at `http://127.0.0.1:3456`).
2. Or run in terminal:
   ```powershell
   npm start
   ```
   *(Zero external npm packages needed — uses built-in Node.js + SQLite!)*

## Key Features
- **Fast Billing / POS (`F2`)**:
  - Search existing customers by **Customer Name, Cust ID (`CUST-0001`), Phone, or Village (`F4`)**.
  - Register a new customer directly inside the billing screen (`+ New`) without losing your cart.
  - Supports **GST Tax Invoice** (Inclusive or Exclusive, auto CGST/SGST split) and **Cash Bill / Estimate**.
  - Payment modes: Cash, UPI / GPay, Card / Bank, Credit (Udhaar), and Partial Payments with automatic due balance tracking.
  - Cancelling/returning a bill automatically restores stock back to inventory and reverses the due balance.
- **Bill Printing**:
  - Switch between **A4 Tax Invoice** (with HSN, Batch, Expiry, GST summary, Amount in Words, Shop License Nos., Previous/Current Due, Signature) and **80mm Thermal Receipt**.
- **Inventory & Easy Stock Updates**:
  - Add, edit, delete products (Fertilizers, NPK, Pesticides, Fungicides, Herbicides, Seeds, Micronutrients, Bio-Fertilizers).
  - **`± Stock`** modal on every product row for quick Stock In / Out / Set Exact Qty / Damage + Price, Batch & Expiry update.
  - **Quick Stock & Price Updater** spreadsheet screen to edit dozens of stocks, purchase prices, selling prices, MRPs & batches at once and save in one click.
  - Full **Stock Movement Ledger** audit trail and Low Stock / Out of Stock / Expiring Soon (60 days) alerts.
- **Customer Registry & Ledger**:
  - Auto-generated Customer ID (`CUST-0001`, `CUST-0002`, ...).
  - Customer Statement with full bill history, payment receipts, printable statement, and **Pay Due** settlement.
- **Reports & Exports**:
  - **Monthly Sales Report** (day-by-day, payment mode, GST slab summary, category profit, invoice register, yearly trend, Print & CSV).
  - **Customer-wise Report** (date range, pending due filter, clickable statement, Print & CSV).
  - **Stock Valuation Report** (cost & sale value by category, reorder watch, Print & CSV).
  - **Product Profit Report** (revenue, cost, estimated profit & margin %).
- **Shop Settings & Backup**:
  - Update Shop Address, Phone, GSTIN, Fertilizer License No., Pesticide License No., UPI ID, Bank Details & Invoice Terms.
  - One-click **Full JSON Backup & Restore** and **CSV Exports** (opens directly in Excel).

## Data Location
All data is stored persistently inside `data/senthur-velan-erp.db` (SQLite database).
> Tip: The software starts with realistic sample agro products, customers, and bills so you can explore right away. You can edit or delete them anytime from the UI.
