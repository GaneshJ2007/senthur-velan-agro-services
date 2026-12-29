import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CATEGORIES as INITIAL_CATEGORIES, PRODUCTS as INITIAL_PRODUCTS } from '../data/mockProducts';

const CatalogContext = createContext(null);
const PRODUCTS_STORAGE_KEY = 'sva_agro_products_v2';

function computeAvailability(stockCount) {
  const qty = Number(stockCount) || 0;
  if (qty <= 0) return 'Out of Stock';
  if (qty <= 2) return 'Low Stock';
  return 'In Stock';
}

function inferCategoryMeta(categoryName, explicitSlug) {
  if (explicitSlug) {
    const bySlug = INITIAL_CATEGORIES.find((c) => c.slug === explicitSlug);
    if (bySlug) return bySlug;
  }
  const lower = String(categoryName || '').toLowerCase();
  const exactName = INITIAL_CATEGORIES.find((c) => c.name.toLowerCase() === lower);
  if (exactName) return exactName;

  if (lower.includes('herbicide') || lower.includes('weedicide')) {
    return INITIAL_CATEGORIES.find((c) => c.slug === 'herbicides-weedicides') || INITIAL_CATEGORIES[0];
  }
  if (lower.includes('insecticide') || lower.includes('pesticide')) {
    return INITIAL_CATEGORIES.find((c) => c.slug === 'insecticides') || INITIAL_CATEGORIES[0];
  }
  if (lower.includes('fungicide') || lower.includes('seed')) {
    return INITIAL_CATEGORIES.find((c) => c.slug === 'fungicides-seed-treatment') || INITIAL_CATEGORIES[0];
  }
  if (lower.includes('trap') || lower.includes('adjuvant') || lower.includes('lure')) {
    return INITIAL_CATEGORIES.find((c) => c.slug === 'traps-adjuvants') || INITIAL_CATEGORIES[0];
  }
  if (
    lower.includes('growth') ||
    lower.includes('stimulant') ||
    lower.includes('regulator') ||
    lower.includes('organic')
  ) {
    return INITIAL_CATEGORIES.find((c) => c.slug === 'plant-growth-regulators') || INITIAL_CATEGORIES[0];
  }
  return INITIAL_CATEGORIES.find((c) => c.slug === 'micronutrients-soil-health') || INITIAL_CATEGORIES[0];
}

function mapErpRowToStoreProduct(row) {
  const fallback =
    INITIAL_PRODUCTS.find((p) => p.sku === row.sku) ||
    INITIAL_PRODUCTS.find((p) => p.id === Number(row.id));
  const matchedCat = inferCategoryMeta(row.category, row.category_slug || fallback?.categorySlug);
  const stockCount = Math.max(0, Number(row.stock_qty) || 0);

  return {
    id: Number(row.id),
    sku: row.sku || fallback?.sku || `SVA-${String(row.id).padStart(3, '0')}`,
    name: row.name,
    category: matchedCat.name,
    erpCategory: row.category || matchedCat.name,
    categorySlug: matchedCat.slug,
    price: Math.max(0, Number(row.selling_price) || 0),
    unit: row.unit || fallback?.unit || '100gm / 100ml',
    availability: computeAvailability(stockCount),
    stockCount,
    featured: row.featured !== undefined ? Boolean(row.featured) : Boolean(fallback?.featured),
    image: row.image_url?.trim() || fallback?.image || matchedCat.image,
    npkRatio: row.brand?.trim() || fallback?.npkRatio || 'Agro Formulation',
    cropSuitability:
      row.crop_suitability?.trim() ||
      fallback?.cropSuitability ||
      'All Field & Horticultural Crops',
    dosage: row.dosage?.trim() || fallback?.dosage || 'As recommended on pack label',
    description:
      row.description?.trim() ||
      fallback?.description ||
      `${row.name} available at Senthur Velan Agro Services.`,
    benefits: fallback?.benefits?.length
      ? fallback.benefits
      : [
          'Genuine stock verified at Senthur Velan Agro Services',
          'Suitable for regional farming requirements',
        ],
  };
}

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fall back to initial catalog
    }
    return INITIAL_PRODUCTS;
  });

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/products', { headers: { Accept: 'application/json' } });
      if (!res.ok) return false;
      const rows = await res.json();
      if (Array.isArray(rows)) {
        const mapped = rows.map(mapErpRowToStoreProduct);
        setProducts(mapped);
        return true;
      }
    } catch {
      // ERP server offline; keep cached / initial products
    }
    return false;
  }, []);

  useEffect(() => {
    refreshCatalog();

    const onFocus = () => {
      refreshCatalog();
    };
    const onMessage = (event) => {
      if (event?.data?.type === 'ERP_PRODUCTS_UPDATED') {
        refreshCatalog();
      }
    };

    window.addEventListener('focus', onFocus);
    window.addEventListener('message', onMessage);

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('sva_erp_sync');
        channel.onmessage = (event) => {
          if (event?.data?.type === 'ERP_PRODUCTS_UPDATED') {
            refreshCatalog();
          }
        };
      }
    } catch {
      // Ignore BroadcastChannel errors
    }

    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('message', onMessage);
      if (channel) channel.close();
    };
  }, [refreshCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage errors
    }
  }, [products]);

  const categories = useMemo(() => {
    return INITIAL_CATEGORIES.map((cat) => ({
      ...cat,
      productCount: products.filter((p) => p.categorySlug === cat.slug).length,
    }));
  }, [products]);

  const addProduct = async (productInput) => {
    const matchedCat =
      INITIAL_CATEGORIES.find((c) => c.slug === productInput.categorySlug) ||
      INITIAL_CATEGORIES[0];

    const stockCount = Math.max(0, Number(productInput.stockCount) || 0);
    const price = Math.max(0, Number(productInput.price) || 0);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sku: productInput.sku?.trim() || undefined,
          name: productInput.name.trim(),
          brand: productInput.npkRatio?.trim() || 'Agro Formulation',
          category: matchedCat.name,
          category_slug: matchedCat.slug,
          unit: productInput.unit?.trim() || '100gm / 100ml',
          selling_price: price,
          mrp: price,
          purchase_price: Math.round(price * 0.82),
          stock_qty: stockCount,
          min_stock: 2,
          image_url: productInput.image?.trim() || matchedCat.image,
          crop_suitability: productInput.cropSuitability?.trim() || '',
          dosage: productInput.dosage?.trim() || '',
          description: productInput.description?.trim() || '',
          featured: Boolean(productInput.featured),
        }),
      });
      if (res.ok) {
        const createdRow = await res.json();
        await refreshCatalog();
        return mapErpRowToStoreProduct(createdRow);
      }
    } catch {
      // Fallback to local state if ERP API offline
    }

    const nextId =
      products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;

    const newProduct = {
      id: nextId,
      sku: productInput.sku?.trim() || `SVA-${String(nextId).padStart(3, '0')}`,
      name: productInput.name.trim(),
      category: matchedCat.name,
      categorySlug: matchedCat.slug,
      price,
      unit: productInput.unit?.trim() || '100gm / 100ml',
      availability: computeAvailability(stockCount),
      stockCount,
      featured: Boolean(productInput.featured),
      image: productInput.image?.trim() || matchedCat.image,
      npkRatio: productInput.npkRatio?.trim() || 'Agro Formulation',
      cropSuitability:
        productInput.cropSuitability?.trim() || 'All Field & Horticultural Crops',
      dosage: productInput.dosage?.trim() || 'As recommended on pack label',
      description:
        productInput.description?.trim() ||
        `${productInput.name.trim()} available at Senthur Velan Agro Services.`,
      benefits: productInput.benefits?.length
        ? productInput.benefits
        : [
            'Genuine stock verified at Senthur Velan Agro Services',
            'Suitable for regional farming requirements',
          ],
    };

    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = async (productId, updates) => {
    try {
      const matchedCat = updates.categorySlug
        ? INITIAL_CATEGORIES.find((c) => c.slug === updates.categorySlug)
        : null;
      const res = await fetch(`/api/products/${Number(productId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(updates.sku !== undefined && { sku: updates.sku }),
          ...(updates.name !== undefined && { name: updates.name }),
          ...(updates.npkRatio !== undefined && { brand: updates.npkRatio }),
          ...(matchedCat && { category: matchedCat.name, category_slug: matchedCat.slug }),
          ...(updates.unit !== undefined && { unit: updates.unit }),
          ...(updates.price !== undefined && { selling_price: Number(updates.price) || 0 }),
          ...(updates.stockCount !== undefined && { stock_qty: Number(updates.stockCount) || 0 }),
          ...(updates.image !== undefined && { image_url: updates.image }),
          ...(updates.featured !== undefined && { featured: Boolean(updates.featured) }),
        }),
      });
      if (res.ok) {
        await refreshCatalog();
        return;
      }
    } catch {
      // Fallback to local state
    }

    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== Number(productId)) return p;
        const matchedCat = updates.categorySlug
          ? INITIAL_CATEGORIES.find((c) => c.slug === updates.categorySlug)
          : null;
        const nextStock =
          updates.stockCount !== undefined
            ? Math.max(0, Number(updates.stockCount) || 0)
            : p.stockCount;

        return {
          ...p,
          ...updates,
          category: matchedCat ? matchedCat.name : p.category,
          categorySlug: matchedCat ? matchedCat.slug : p.categorySlug,
          price:
            updates.price !== undefined
              ? Math.max(0, Number(updates.price) || 0)
              : p.price,
          stockCount: nextStock,
          availability: computeAvailability(nextStock),
        };
      })
    );
  };

  const deleteProduct = async (productId) => {
    try {
      const res = await fetch(`/api/products/${Number(productId)}`, { method: 'DELETE' });
      if (res.ok) {
        await refreshCatalog();
        return;
      }
    } catch {
      // Fallback to local state
    }
    setProducts((prev) => prev.filter((p) => p.id !== Number(productId)));
  };

  const adjustStock = async (productId, delta) => {
    try {
      const type = delta >= 0 ? 'STOCK_IN' : 'STOCK_OUT';
      const res = await fetch(`/api/products/${Number(productId)}/stock-adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, qty: Math.abs(Number(delta) || 0) }),
      });
      if (res.ok) {
        await refreshCatalog();
        return;
      }
    } catch {
      // Fallback
    }
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== Number(productId)) return p;
        const nextStock = Math.max(0, (Number(p.stockCount) || 0) + delta);
        return {
          ...p,
          stockCount: nextStock,
          availability: computeAvailability(nextStock),
        };
      })
    );
  };

  const deductStockBatch = (lineItems) => {
    setProducts((prev) =>
      prev.map((p) => {
        const line = lineItems.find((item) => item.productId === p.id);
        if (!line) return p;
        const nextStock = Math.max(
          0,
          (Number(p.stockCount) || 0) - (Number(line.quantity) || 0)
        );
        return {
          ...p,
          stockCount: nextStock,
          availability: computeAvailability(nextStock),
        };
      })
    );
  };

  const resetCatalog = () => {
    setProducts(INITIAL_PRODUCTS);
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
  };

  return (
    <CatalogContext.Provider
      value={{
        products,
        categories,
        refreshCatalog,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        deductStockBatch,
        resetCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within a CatalogProvider');
  }
  return ctx;
}
