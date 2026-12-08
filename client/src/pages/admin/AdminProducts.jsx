import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { formatPrice } from '../../utils/format';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const navigate = useNavigate();
  const location = useLocation();

  const fetchProducts = () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: 100 });
    if (search) params.set('search', search);
    if (category !== 'All') params.set('category', category);
    api.get(`/products?${params}`)
      .then(({ data }) => setProducts(data.products))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, [search, category]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove "${name}" from the catalog?`)) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product removed.');
      fetchProducts();
    } catch (err) {
      toast.error('Could not remove product.');
    }
  };

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#1A1A1A] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Administration</p>
            <h1 className="font-serif text-4xl text-white">Products</h1>
          </div>
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 bg-[#C9A96E] text-white px-5 py-3 text-sm font-medium hover:bg-[#B8924A] transition-colors"
          >
            <Plus size={16} /> Add Product
          </Link>
        </div>
      </div>

      {/* Admin nav */}
      <div className="bg-white border-b border-[#E8E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-0">
          {[{ label: 'Overview', path: '/admin' }, { label: 'Products', path: '/admin/products' }, { label: 'Orders', path: '/admin/orders' }, { label: 'Users', path: '/admin/users' }].map(item => (
            <Link key={item.path} to={item.path} className={`px-5 py-3.5 text-sm font-medium border-b-2 transition-colors ${location.pathname === item.path ? 'border-[#C9A96E] text-[#1A1A1A]' : 'border-transparent text-[#9A9A9A] hover:text-[#1A1A1A]'}`}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search + filter */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A9A9A]" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full border border-[#E8E2DA] pl-9 pr-4 py-2.5 text-sm text-[#1A1A1A] transition-all"
            />
          </div>
          {['All', 'Women', 'Men', 'Accessories'].map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`px-4 py-2.5 text-sm font-medium border transition-colors ${category === cat ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Products table */}
        <div className="bg-white border border-[#E8E2DA] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F5F0EB] border-b border-[#E8E2DA]">
                <th className="text-left px-5 py-3.5 text-xs font-medium tracking-wide uppercase text-[#9A9A9A]">Product</th>
                <th className="text-left px-5 py-3.5 text-xs font-medium tracking-wide uppercase text-[#9A9A9A] hidden sm:table-cell">Category</th>
                <th className="text-left px-5 py-3.5 text-xs font-medium tracking-wide uppercase text-[#9A9A9A]">Price</th>
                <th className="text-left px-5 py-3.5 text-xs font-medium tracking-wide uppercase text-[#9A9A9A]">Stock</th>
                <th className="text-right px-5 py-3.5 text-xs font-medium tracking-wide uppercase text-[#9A9A9A]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="border-b border-[#E8E2DA] animate-pulse">
                    <td className="px-5 py-4"><div className="h-4 bg-[#F5F0EB] w-40" /></td>
                    <td className="px-5 py-4 hidden sm:table-cell"><div className="h-4 bg-[#F5F0EB] w-20" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-[#F5F0EB] w-16" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-[#F5F0EB] w-10" /></td>
                    <td className="px-5 py-4" />
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-[#9A9A9A]">No products found.</td>
                </tr>
              ) : (
                products.map((product, i) => (
                  <tr key={product.id} className={`hover:bg-[#FAFAF9] transition-colors ${i < products.length - 1 ? 'border-b border-[#E8E2DA]' : ''}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-12 bg-[#F5F0EB] flex-shrink-0 overflow-hidden">
                          <img
                            src={product.image || '/placeholder.svg'}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = '/placeholder.svg'; }}
                          />
                        </div>
                        <span className="font-medium text-sm text-[#1A1A1A]">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="text-xs font-medium bg-[#F5F0EB] text-[#3D3D3D] px-2 py-1">{product.category}</span>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-[#1A1A1A]">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-sm font-semibold ${product.stock === 0 ? 'text-[#E05252]' : product.stock <= 5 ? 'text-[#C9A96E]' : 'text-[#4CAF7D]'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/products/edit/${product.id}`}
                          className="p-2 text-[#9A9A9A] hover:text-[#1A1A1A] hover:bg-[#F5F0EB] transition-colors rounded"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          className="p-2 text-[#9A9A9A] hover:text-[#E05252] hover:bg-red-50 transition-colors rounded"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-[#9A9A9A] mt-3">{products.length} products total</p>
      </div>
    </div>
  );
}
