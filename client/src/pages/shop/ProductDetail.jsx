import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Minus, Plus, Heart } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice } from '../../utils/format';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`).then(({ data }) => {
      setProduct(data.product);
      if (data.product.sizes?.length) setSelectedSize(data.product.sizes[0]);
    }).catch(() => navigate('/shop'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    if (!selectedSize) return toast.error('Please select a size.');
    if (product.stock === 0) return toast.error('This product is out of stock.');

    setAdding(true);
    try {
      await addToCart(product.id, selectedSize, quantity);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to cart.');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!user) { navigate('/login'); return; }
    setTogglingWishlist(true);
    try {
      const wasWishlisted = isWishlisted(product.id);
      await toggleWishlist(product.id);
      // Requirement 3: 409 absorbed in context — always show appropriate success
      toast.success(wasWishlisted ? 'Removed from wishlist.' : 'Added to wishlist!');
    } catch (err) {
      toast.error('Could not update wishlist.');
    } finally {
      setTogglingWishlist(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-16 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-pulse">
            <div className="bg-[#F5F0EB] aspect-[3/4]" />
            <div className="space-y-4 pt-8">
              <div className="bg-[#F5F0EB] h-4 w-1/4" />
              <div className="bg-[#F5F0EB] h-8 w-3/4" />
              <div className="bg-[#F5F0EB] h-6 w-1/4" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const isOutOfStock = product.stock === 0;

  return (
    <div className="pt-16 page-enter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Back link */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-[#9A9A9A] hover:text-[#1A1A1A] mb-8 transition-colors"
        >
          <ArrowLeft size={15} /> Back
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
          {/* Product image */}
          <div className="relative bg-[#F5F0EB] aspect-[3/4] overflow-hidden">
            <img
              src={product.image || '/placeholder.svg'}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = '/placeholder.svg'; }}
            />
            {isOutOfStock && (
              <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                <span className="text-sm font-medium tracking-widest uppercase text-[#9A9A9A] bg-white px-4 py-2 border border-[#E8E2DA]">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="py-4">
            <p className="text-xs tracking-widest uppercase text-[#C9A96E] mb-3 font-medium">{product.category}</p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mb-4 leading-tight">{product.name}</h1>

            {/* Price + Wishlist row */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-2xl font-semibold text-[#1A1A1A]">{formatPrice(product.price)}</p>
              {!isAdmin && (
                <button
                  onClick={handleWishlist}
                  disabled={togglingWishlist}
                  className={`flex items-center gap-2 px-4 py-2 border text-sm font-medium transition-all duration-200 disabled:opacity-60
                    ${isWishlisted(product.id)
                      ? 'border-[#C9A96E] bg-[#C9A96E] text-white'
                      : 'border-[#E8E2DA] text-[#9A9A9A] hover:border-[#C9A96E] hover:text-[#C9A96E]'
                    }`}
                  title={isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart
                    size={15}
                    fill={isWishlisted(product.id) ? 'currentColor' : 'none'}
                  />
                  {isWishlisted(product.id) ? 'Wishlisted' : 'Wishlist'}
                </button>
              )}
            </div>
            {/* Stock indicator */}
            <div className="mb-6">
              {isOutOfStock ? (
                <span className="text-sm text-[#E05252]">Out of stock</span>
              ) : product.stock <= 5 ? (
                <span className="text-sm text-[#C9A96E]">Only {product.stock} left in stock</span>
              ) : (
                <span className="text-sm text-[#4CAF7D]">In stock</span>
              )}
            </div>

            {/* Size selector */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-3">Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => !isAdmin && setSelectedSize(size)}
                      className={`px-4 py-2 text-sm font-medium border transition-colors ${
                        selectedSize === size
                          ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                          : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'
                      } ${isAdmin ? 'cursor-default' : ''}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            {!isOutOfStock && !isAdmin && (
              <div className="mb-8">
                <p className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-3">Quantity</p>
                <div className="inline-flex items-center border border-[#E8E2DA]">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="p-3 text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="px-5 py-2 text-sm font-medium text-[#1A1A1A] min-w-[50px] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    className="p-3 text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* Add to cart button — hidden for admin */}
            {!isAdmin && (
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || adding}
                className="w-full btn-gold py-4 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingBag size={18} />
                <span className="text-sm font-medium tracking-widest uppercase">
                  {isOutOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
                </span>
              </button>
            )}

            {/* Divider */}
            <div className="border-t border-[#E8E2DA] my-8" />

            {/* Description */}
            {product.description && (
              <div>
                <p className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-3">Description</p>
                <p className="text-sm text-[#3D3D3D] leading-relaxed">{product.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
