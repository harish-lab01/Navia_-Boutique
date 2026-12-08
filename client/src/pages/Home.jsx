import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import heroImage from '../assets/images/hero-1.jpg';

const categories = [
  {
    name: 'Women',
    desc: 'Dresses, blazers & more',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 mx-auto text-[#C9A96E]">
        <path d="M12 2a3 3 0 0 1 3 3v1l3 4v12H6V10l3-4V5a3 3 0 0 1 3-3z"/>
        <path d="M9 6c0 1.5-3 2-3 2m9-2c0 1.5 3 2 3 2"/>
      </svg>
    ),
  },
  {
    name: 'Men',
    desc: 'Shirts, trousers & knitwear',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 mx-auto text-[#C9A96E]">
        <path d="M20 7l-4-4-2 2a2 2 0 0 1-4 0L8 3 4 7l3 2v12h10V9l3-2z"/>
      </svg>
    ),
  },
  {
    name: 'Accessories',
    desc: 'Bags, scarves & jewellery',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 mx-auto text-[#C9A96E]">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 0 1-8 0"/>
      </svg>
    ),
  },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products?limit=8').then(({ data }) => {
      setFeatured(data.products || []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="pt-16 min-h-[88vh] flex overflow-hidden bg-[#F5F0EB]">
        {/* Left — text content */}
        <div className="flex-1 flex items-center px-8 sm:px-12 lg:px-20 py-20">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-6 font-medium">New Collection 2026</p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold text-[#1A1A1A] leading-tight mb-6">
              Effortless<br />
              <em className="font-normal">Style,</em><br />
              Curated for You
            </h1>
            <p className="text-[#3D3D3D] text-lg leading-relaxed mb-10 max-w-md">
              Thoughtfully selected pieces for the modern wardrobe. Quality fabrics, timeless silhouettes, effortless elegance.
            </p>
            <div className="flex items-center gap-6">
              <Link
                to="/shop"
                className="inline-flex items-center gap-3 bg-[#1A1A1A] text-white text-sm font-medium tracking-widest uppercase px-8 py-4 hover:bg-[#C9A96E] transition-colors"
              >
                Shop Now <ArrowRight size={16} />
              </Link>
              <Link
                to="/shop"
                className="text-sm font-medium text-[#1A1A1A] border-b border-[#1A1A1A] pb-0.5 hover:text-[#C9A96E] hover:border-[#C9A96E] transition-colors"
              >
                New Arrivals
              </Link>
            </div>
          </div>
        </div>

        {/* Right — full-bleed image panel */}
        <div className="hidden lg:block w-[52%] relative">
          <img
            src={heroImage}
            alt="New Collection"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* Subtle left-edge feather so the image blends into the cream background */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F5F0EB] via-transparent to-transparent w-24" />
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-3 font-medium">Explore</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A]">Shop by Category</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {categories.map(cat => (
            <Link
              key={cat.name}
              to={`/shop?category=${cat.name}`}
              className="group relative bg-[#F5F0EB] p-10 hover:bg-[#EDE5DA] transition-colors text-center"
            >
              <div className="flex justify-center mb-5">{cat.icon}</div>
              <h3 className="font-serif text-xl text-[#1A1A1A] mb-1">{cat.name}</h3>
              <p className="text-sm text-[#9A9A9A]">{cat.desc}</p>
              <div className="mt-5 inline-flex items-center gap-1 text-xs font-medium tracking-wide uppercase text-[#C9A96E] group-hover:gap-2 transition-all">
                Browse <ArrowRight size={12} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-20">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-3 font-medium">Handpicked</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A]">Featured Pieces</h2>
          </div>
          <Link
            to="/shop"
            className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-[#1A1A1A] hover:text-[#C9A96E] transition-colors"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-[#F5F0EB] aspect-[3/4] mb-3" />
                <div className="bg-[#F5F0EB] h-3 w-3/4 mb-2" />
                <div className="bg-[#F5F0EB] h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link to="/shop" className="inline-flex items-center gap-2 btn-gold px-10 py-4">
            View All Products <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Brand strip */}
      <section className="bg-[#1A1A1A] py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl text-white mb-4">
            Crafted with Intention
          </h2>
          <p className="text-[#9A9A9A] text-base leading-relaxed max-w-xl mx-auto">
            Every piece in our collection is selected for quality, longevity, and versatility. We believe great style is built on fewer, better things.
          </p>
        </div>
      </section>
    </div>
  );
}
