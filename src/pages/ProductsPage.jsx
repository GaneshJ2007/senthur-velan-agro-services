import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sprout } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeCategory, PRODUCT_TA_OVERRIDES } from '../data/translations';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  const { categories, products: allProducts } = useCatalog();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const { language, t } = useLanguage();

  const products = useMemo(() => {
    let filtered = [...allProducts];

    if (activeCategory && activeCategory !== 'all') {
      filtered = filtered.filter((p) => p.categorySlug === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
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

    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return filtered;
  }, [allProducts, activeCategory, searchQuery, sortBy]);

  const loading = false;

  const handleCategoryChange = (slug) => {
    if (slug === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: slug });
    }
  };

  return (
    <section className="page-section">
      <div className="page-banner">
        <div className="container">
          <span className="section-eyebrow section-eyebrow--light">
            <Sprout size={15} />
            {t('productsPage.eyebrow')}
          </span>
          <h1 className="page-banner__title">{t('productsPage.title')}</h1>
          <p className="page-banner__subtitle">{t('productsPage.subtitle')}</p>
        </div>
      </div>

      <div className="container page-content">
        {/* Filter & Search Toolbar */}
        <div className="catalog-toolbar">
          <div className="catalog-search">
            <Search size={18} />
            <input
              type="text"
              placeholder={t('productsPage.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
            />
          </div>

          <div className="catalog-sort">
            <SlidersHorizontal size={17} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">{t('productsPage.sortFeatured')}</option>
              <option value="price-asc">{t('productsPage.sortPriceAsc')}</option>
              <option value="price-desc">{t('productsPage.sortPriceDesc')}</option>
              <option value="name-asc">{t('productsPage.sortNameAsc')}</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="category-pills" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            className={`category-pill ${
              activeCategory === 'all' ? 'category-pill--active' : ''
            }`}
            onClick={() => handleCategoryChange('all')}
          >
            {t('productsPage.allProducts')}
          </button>
          {categories.map((rawCat) => {
            const cat = localizeCategory(rawCat, language);
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-pill ${
                  activeCategory === cat.slug ? 'category-pill--active' : ''
                }`}
                onClick={() => handleCategoryChange(cat.slug)}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Results */}
        {loading ? (
          <div className="products-grid">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="product-card product-card--skeleton" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>{t('productsPage.emptyTitle')}</h3>
            <p>{t('productsPage.emptyDesc')}</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setSearchQuery('');
                handleCategoryChange('all');
              }}
            >
              {t('productsPage.resetFilters')}
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
