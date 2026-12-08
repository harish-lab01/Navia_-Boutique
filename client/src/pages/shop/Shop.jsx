import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, X, ArrowLeft } from 'lucide-react';
import api from '../../api/axios';
import ProductCard from '../../components/ProductCard';
import product1 from '../../assets/images/product-1.jpg';

const CATEGORIES = ['All', 'Women', 'Men', 'Accessories'];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  // Derive search and category directly from URL params so the shop page
  // always reflects the URL — clicking category links from Home/Footer works,
  // and the browser Back button restores the correct filter state.
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'All';

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (search) params.set('search', search);
      if (category && category !== 'All') params.set('category', category);
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    const q = e.target.querySelector('input').value.trim();
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (q) next.set('search', q); else next.delete('search');
      next.delete('category');
      return next;
    });
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setPage(1);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val); else next.delete('search');
      return next;
    });
  };

  const handleCategoryChange = (cat) => {
    setPage(1);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (cat && cat !== 'All') next.set('category', cat); else next.delete('category');
      return next;
    });
  };

  const clearSearch = () => {
    setPage(1);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.delete('search');
      return next;
    });
  };

  const clearAll = () => {
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="pt-16 min-h-screen page-enter">
      {/* Hero banner */}
      <div className="relative h-64 sm:h-80 overflow-hidden">
        <img
          src={product1}
          alt="Shop collection"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-3 font-medium drop-shadow">Collection</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-white drop-shadow-lg mb-6">All Products</h1>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-6 py-2.5 bg-white/10 border border-white/60 text-white text-sm font-medium tracking-wide hover:bg-white hover:text-[#1A1A1A] transition-all drop-shadow"
          >
            <ArrowLeft size={15} />
            Back to Home
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9A9A9A]" />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search products..."
              className="w-full border border-[#E8E2DA] pl-10 pr-10 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
            />
            {search && (
              <button type="button" onClick={clearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A9A9A] hover:text-[#1A1A1A]">
                <X size={15} />
              </button>
            )}
          </form>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 flex-wrap mb-8">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-5 py-2 text-sm font-medium border transition-colors ${
                category === cat
                  ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                  : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        <p className="text-sm text-[#9A9A9A] mb-6">
          {loading ? 'Loading...' : `${pagination.total || 0} product${pagination.total !== 1 ? 's' : ''} found`}
          {category !== 'All' && ` in ${category}`}
          {search && ` for "${search}"`}
        </p>

        {/* Products grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-[#F5F0EB] aspect-[3/4] mb-3" />
                <div className="bg-[#F5F0EB] h-3 w-3/4 mb-2" />
                <div className="bg-[#F5F0EB] h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-serif text-2xl text-[#1A1A1A] mb-3">No products found</p>
            <p className="text-[#9A9A9A] text-sm mb-6">Try adjusting your search or filter</p>
            <button onClick={clearAll} className="text-sm font-medium text-[#C9A96E] hover:underline">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-12">
            {[...Array(pagination.pages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 text-sm font-medium border transition-colors ${
                  page === i + 1
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                    : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
