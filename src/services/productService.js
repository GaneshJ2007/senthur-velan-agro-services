/**
 * Data access layer for Products, Categories, Contact Enquiries, and Auth.
 * Attempts to fetch from Express.js + MySQL API endpoints first and gracefully
 * falls back to local structured sample data when running frontend-only.
 */

import { apiRequest } from './api';
import { CATEGORIES, PRODUCTS } from '../data/mockProducts';
import { PRODUCT_TA_OVERRIDES } from '../data/translations';

export async function getCategories() {
  try {
    const data = await apiRequest('/categories');
    return { data, source: 'api' };
  } catch {
    return { data: CATEGORIES, source: 'mock' };
  }
}

export async function getFeaturedProducts(limit = 4) {
  try {
    const data = await apiRequest(`/products?featured=true&limit=${limit}`);
    return { data, source: 'api' };
  } catch {
    const featured = PRODUCTS.filter((p) => p.featured).slice(0, limit);
    return { data: featured, source: 'mock' };
  }
}

export async function getAllProducts({ category = 'all', search = '', sort = 'featured' } = {}) {
  try {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    if (sort) params.set('sort', sort);
    const data = await apiRequest(`/products?${params.toString()}`);
    return { data, source: 'api' };
  } catch {
    let filtered = [...PRODUCTS];

    if (category && category !== 'all') {
      filtered = filtered.filter((p) => p.categorySlug === category);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter((p) => {
        const ta = PRODUCT_TA_OVERRIDES[p.id];
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.cropSuitability.toLowerCase().includes(q) ||
          (p.npkRatio && p.npkRatio.toLowerCase().includes(q)) ||
          (p.sku && p.sku.toLowerCase().includes(q)) ||
          (ta &&
            (ta.name.toLowerCase().includes(q) ||
              ta.category.toLowerCase().includes(q) ||
              ta.cropSuitability.toLowerCase().includes(q)))
        );
      });
    }

    if (sort === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sort === 'name-asc') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return { data: filtered, source: 'mock' };
  }
}

export async function getProductById(id) {
  try {
    const data = await apiRequest(`/products/${id}`);
    return { data, source: 'api' };
  } catch {
    const numericId = Number(id);
    const product = PRODUCTS.find((p) => p.id === numericId) || null;
    return { data: product, source: 'mock' };
  }
}

export async function submitContactEnquiry(formData) {
  try {
    const data = await apiRequest('/enquiries', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    return { success: true, data, source: 'api' };
  } catch {
    // Graceful local confirmation when backend is not yet connected
    return {
      success: true,
      data: {
        id: Date.now(),
        ...formData,
        status: 'received_demo',
        createdAt: new Date().toISOString(),
      },
      source: 'mock',
    };
  }
}

const DEMO_USERS_KEY = 'sva_agro_registered_users_v1';

function getStoredDemoUsers() {
  try {
    const raw = localStorage.getItem(DEMO_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function formatNameFromEmail(email = '') {
  const prefix = email.split('@')[0]?.trim() || 'Valued Farmer';
  return prefix.charAt(0).toUpperCase() + prefix.slice(1);
}

export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin',
  emails: ['senthurvelan642@gmail.com', 'admin@senthurvelanagro.com'],
};

export function isAdminIdentifier(identifier = '') {
  const normalized = identifier.trim().toLowerCase();
  return (
    normalized === ADMIN_CREDENTIALS.username ||
    ADMIN_CREDENTIALS.emails.includes(normalized)
  );
}

export async function loginAccount(credentials) {
  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    return { success: true, user: data.user, token: data.token, source: 'api' };
  } catch {
    const rawIdentifier = (credentials.email || '').trim();
    const normalized = rawIdentifier.toLowerCase();
    const isAdmin = isAdminIdentifier(normalized);

    if (isAdmin) {
      if (credentials.password !== ADMIN_CREDENTIALS.password) {
        throw new Error('Invalid admin username or password.');
      }
      return {
        success: true,
        user: {
          id: 0,
          name: 'Admin',
          email: rawIdentifier.includes('@')
            ? rawIdentifier
            : 'senthurvelan642@gmail.com',
          username: 'admin',
          role: 'admin',
        },
        token: 'demo-admin-token',
        source: 'mock',
      };
    }

    const existingUsers = getStoredDemoUsers();
    const matched = existingUsers.find(
      (u) => u.email.toLowerCase() === normalized
    );

    const user = matched || {
      id: 1,
      name: formatNameFromEmail(rawIdentifier),
      email: rawIdentifier,
      role: 'customer',
    };

    return {
      success: true,
      user,
      token: 'demo-session-token',
      source: 'mock',
    };
  }
}

export async function registerAccount(payload) {
  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { success: true, user: data.user, token: data.token, source: 'api' };
  } catch {
    const newUser = {
      id: Date.now(),
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone?.trim() || '',
      role: 'customer',
    };

    try {
      const existingUsers = getStoredDemoUsers().filter(
        (u) => u.email.toLowerCase() !== newUser.email.toLowerCase()
      );
      localStorage.setItem(
        DEMO_USERS_KEY,
        JSON.stringify([...existingUsers, newUser])
      );
    } catch {
      // Ignore storage errors
    }

    return {
      success: true,
      user: newUser,
      token: 'demo-session-token',
      source: 'mock',
    };
  }
}
