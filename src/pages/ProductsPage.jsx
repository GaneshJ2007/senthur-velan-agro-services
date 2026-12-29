import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sprout } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getAllProducts, getCategories } from '../services/productService';
import { useLanguage } from '../context/LanguageContext';
import { localizeCategory } from '../data/translations';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [loading, setLoading] = useState(true);
  const { language, t } = useLanguage();

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getAllProducts({
      category: activeCategory,
      search: searchQuery,
      sort: sortBy,
    }).then((res) => {
      if (isMounted) {
        setProducts(res.data);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [activeCategory, searchQuery, sortBy]);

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
