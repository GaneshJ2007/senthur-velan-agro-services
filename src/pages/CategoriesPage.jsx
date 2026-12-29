import { Layers } from 'lucide-react';
import CategoriesSection from '../components/CategoriesSection';
import { useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';

export default function CategoriesPage() {
  const { categories } = useCatalog();
  const { t } = useLanguage();

  return (
    <section className="page-section">
      <div className="page-banner">
        <div className="container">
          <span className="section-eyebrow section-eyebrow--light">
            <Layers size={15} />
            {t('categoriesPage.eyebrow')}
          </span>
          <h1 className="page-banner__title">{t('categoriesPage.title')}</h1>
          <p className="page-banner__subtitle">{t('categoriesPage.subtitle')}</p>
        </div>
      </div>

      <CategoriesSection categories={categories} />
    </section>
  );
}
