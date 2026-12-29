import { useMemo } from 'react';
import HeroSection from '../components/HeroSection';
import CategoriesSection from '../components/CategoriesSection';
import FeaturedProducts from '../components/FeaturedProducts';
import AboutSection from '../components/AboutSection';
import WhyChooseUs from '../components/WhyChooseUs';
import ContactSection from '../components/ContactSection';
import { useCatalog } from '../context/CatalogContext';
import '../styles/Home.css';

export default function HomePage() {
  const { categories, products } = useCatalog();

  const featuredProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    return (featured.length >= 4 ? featured : products).slice(0, 4);
  }, [products]);

  return (
    <div className="home-page">
      <HeroSection />
      <CategoriesSection categories={categories} />
      <FeaturedProducts products={featuredProducts} isLoading={false} />
      <AboutSection />
      <WhyChooseUs />
      <ContactSection />
    </div>
  );
}
