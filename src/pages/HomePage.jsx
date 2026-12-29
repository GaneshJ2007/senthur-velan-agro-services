import { useEffect, useState } from 'react';
import HeroSection from '../components/HeroSection';
import CategoriesSection from '../components/CategoriesSection';
import FeaturedProducts from '../components/FeaturedProducts';
import AboutSection from '../components/AboutSection';
import WhyChooseUs from '../components/WhyChooseUs';
import ContactSection from '../components/ContactSection';
import { getCategories, getFeaturedProducts } from '../services/productService';
import '../styles/Home.css';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadHomeData() {
      try {
        const [catRes, prodRes] = await Promise.all([
          getCategories(),
          getFeaturedProducts(4),
        ]);
        if (isMounted) {
          setCategories(catRes.data);
          setFeaturedProducts(prodRes.data);
        }
      } finally {
        if (isMounted) {
          setLoadingProducts(false);
        }
      }
    }

    loadHomeData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="home-page">
      <HeroSection />
      <CategoriesSection categories={categories} />
      <FeaturedProducts
        products={featuredProducts}
        isLoading={loadingProducts}
      />
      <AboutSection />
      <WhyChooseUs />
      <ContactSection />
    </div>
  );
}
