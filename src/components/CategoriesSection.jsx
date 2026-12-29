import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { localizeCategory } from '../data/translations';

export default function CategoriesSection({ categories = [] }) {
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  return (
    <section id="categories-section" className="section section--tinted">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Layers size={15} />
            {t('categoriesSection.eyebrow')}
          </span>
          <h2 className="section-title">{t('categoriesSection.title')}</h2>
          <p className="section-subtitle">{t('categoriesSection.subtitle')}</p>
        </div>

        <div className="categories-grid">
          {categories.map((rawCategory) => {
            const category = localizeCategory(rawCategory, language);
            const targetUrl = `/products?category=${category.slug}`;

            return (
              <article
                key={category.id}
                className="category-card"
                onClick={() => navigate(targetUrl)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(targetUrl);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`${category.name} - ${t('categoriesSection.viewProducts')}`}
              >
                <div className="category-card__media">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="category-card__image"
                    loading="lazy"
                  />
                  <span className="category-card__tag">
                    {category.productCount}{' '}
                    {category.productCount === 1
                      ? t('categoriesSection.productSingular')
                      : t('categoriesSection.productPlural')}
                  </span>
                </div>

                <div className="category-card__body">
                  <h3 className="category-card__title">{category.name}</h3>
                  <p className="category-card__desc">{category.shortDescription}</p>
                  <Link
                    to={targetUrl}
                    className="category-card__btn"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>{t('categoriesSection.viewProducts')}</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
