import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import CategoriesSection from '../components/CategoriesSection';
import { getCategories } from '../services/productService';
import { useLanguage } from '../context/LanguageContext';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const { t } = useLanguage();

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data));
  }, []);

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
