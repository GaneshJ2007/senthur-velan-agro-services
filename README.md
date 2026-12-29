# SENTHUR VELAN AGRO SERVICES

A modern, responsive commercial agricultural fertilizer web application built with **React.js (JSX)**, **React Router**, and **Lucide React**, structured for seamless integration with a **Node.js + Express.js + MySQL** backend.

## Features Implemented
- **Sticky Responsive Navbar** with custom SVG brand mark, navigation links (`Home`, `About Us`, `Products`, `Categories`, `Contact Us`), `Login / Register`, live Cart badge, and mobile drawer.
- **Hero Section** with full-bleed farm photography, green readability overlay, primary CTAs, and agricultural trust highlights.
- **6 Product Categories**: Urea Fertilizers, NPK Fertilizers, Organic Fertilizers, DAP Fertilizers, Micronutrients, and Liquid Fertilizers — each linking directly to filtered catalog views.
- **Featured Products Showcase**: 4 featured product cards on the homepage with availability badges, pricing, `View Details`, and `Add to Cart` actions, plus `View All Products`.
- **Full Product Catalog & Product Details**: Search, category filtering, price/name sorting, nutrient grade specs, crop suitability, and dosage guidance.
- **About Us & Why Choose Us**: Two-column shop showcase and 4 value pillars (*Quality Products*, *Fair Pricing*, *Farmer Support*, *Customer Service*).
- **Contact Section & Cart System**: Enquiry form, WhatsApp enquiry integration, Google Maps location card, slide-over Cart Drawer, and full Cart page.

## Running Locally
```bash
npm install
npm run dev
```

## Future Backend Integration (Node.js + Express.js + MySQL)
All data requests go through `src/services/productService.js` and `src/services/api.js`. Set `VITE_API_BASE_URL` in `.env` (see `.env.example`) to point to your Express server:

- `GET /api/categories` — list all fertilizer categories
- `GET /api/products?featured=true&limit=4` — featured homepage products
- `GET /api/products?category=&search=&sort=` — filtered catalog
- `GET /api/products/:id` — single product details
- `POST /api/enquiries` — save contact form enquiries to MySQL
- `POST /api/auth/login` & `POST /api/auth/register` — customer authentication
