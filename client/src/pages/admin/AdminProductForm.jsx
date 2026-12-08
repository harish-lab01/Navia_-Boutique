import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { formatPrice } from '../../utils/format';

const CATEGORIES = ['Women', 'Men', 'Accessories'];
const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [form, setForm] = useState({
    name: '', price: '', category: 'Women', sizes: ['S', 'M', 'L'],
    stock: '', description: ''
  });

  useEffect(() => {
    if (isEdit) {
      api.get(`/products/${id}`).then(({ data }) => {
        const p = data.product;
        setForm({
          name: p.name, price: p.price, category: p.category,
          sizes: p.sizes, stock: p.stock, description: p.description || ''
        });
        if (p.image) setImagePreview(p.image);
      }).catch(() => navigate('/admin/products'));
    }
  }, [id]);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const toggleSize = (size) => {
    setForm(f => ({
      ...f,
      sizes: f.sizes.includes(size) ? f.sizes.filter(s => s !== size) : [...f.sizes, size]
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Product name is required.');
    if (form.price === '' || parseFloat(form.price) < 0) return toast.error('Valid price is required (0 or more).');
    if (!form.category) return toast.error('Category is required.');
    if (form.sizes.length === 0) return toast.error('Select at least one size.');
    if (form.stock === '' || parseInt(form.stock) < 0) return toast.error('Valid stock quantity is required.');

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('price', parseFloat(form.price));
      formData.append('category', form.category);
      formData.append('sizes', JSON.stringify(form.sizes));
      formData.append('stock', parseInt(form.stock));
      formData.append('description', form.description.trim());
      if (imageFile) formData.append('image', imageFile);

      if (isEdit) {
        await api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated.');
      } else {
        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product added.');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#1A1A1A] py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button onClick={() => navigate('/admin/products')} className="inline-flex items-center gap-2 text-sm text-[#9A9A9A] hover:text-white mb-4 transition-colors">
            <ArrowLeft size={14} /> Back to Products
          </button>
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Administration</p>
          <h1 className="font-serif text-4xl text-white">{isEdit ? 'Edit Product' : 'Add Product'}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Image upload */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-3">Product Image</label>
            <label className="relative cursor-pointer block">
              <div className="aspect-[3/4] bg-[#F5F0EB] border-2 border-dashed border-[#E8E2DA] hover:border-[#C9A96E] transition-colors flex items-center justify-center overflow-hidden">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.target.src = '/placeholder.svg'; }} />
                ) : (
                  <div className="text-center p-6">
                    <Upload size={24} className="mx-auto text-[#9A9A9A] mb-2" />
                    <p className="text-xs text-[#9A9A9A]">Click to upload image</p>
                    <p className="text-xs text-[#C9C3BB] mt-1">JPG, PNG, WebP · Max 5MB</p>
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" onChange={handleImageChange} className="sr-only" />
            </label>
            {imagePreview && (
              <button type="button" onClick={() => { setImagePreview(''); setImageFile(null); }} className="text-xs text-[#E05252] hover:underline mt-2">
                Remove image
              </button>
            )}
          </div>

          {/* Form fields */}
          <div className="lg:col-span-2 space-y-5">
            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange}
                className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                placeholder="e.g. Ivory Linen Blazer" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Price (₹) *</label>
                <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange}
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                  placeholder="0.00" />
              </div>
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Stock *</label>
                <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange}
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                  placeholder="0" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Category *</label>
              <select name="category" value={form.category} onChange={handleChange}
                className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] bg-white transition-all">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-3">Sizes *</label>
              <div className="flex flex-wrap gap-2">
                {SIZE_OPTIONS.map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`px-4 py-2 text-sm font-medium border transition-colors ${
                      form.sizes.includes(size)
                        ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                        : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={4}
                className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all resize-none"
                placeholder="Product description..." />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading}
                className="btn-gold px-8 py-3.5 text-sm font-medium tracking-widest uppercase disabled:opacity-60">
                {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
              </button>
              <button type="button" onClick={() => navigate('/admin/products')}
                className="px-8 py-3.5 text-sm font-medium border border-[#E8E2DA] text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
