import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import { formatPrice } from '../../utils/format';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, loading } = useCart();
  const navigate = useNavigate();

  const handleQuantityChange = async (itemId, newQty) => {
    if (newQty < 1) return;
    try {
      await updateQuantity(itemId, newQty);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update quantity.');
    }
  };

  const handleRemove = async (itemId, name) => {
    try {
      await removeFromCart(itemId);
      toast.success(`${name} removed from cart.`);
    } catch (err) {
      toast.error('Could not remove item.');
    }
  };

  if (loading) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#C9A96E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[#9A9A9A]">Loading cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#F5F0EB] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Your Bag</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A]">Shopping Cart</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {cart.items.length === 0 ? (
          <div className="text-center py-24">
            <ShoppingBag size={40} className="mx-auto text-[#E8E2DA] mb-6" />
            <h2 className="font-serif text-2xl text-[#1A1A1A] mb-3">Your cart is empty</h2>
            <p className="text-[#9A9A9A] text-sm mb-8">Add some pieces you love to get started.</p>
            <Link to="/shop" className="btn-gold px-10 py-3.5 inline-block text-sm tracking-widest uppercase">
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Cart items */}
            <div className="lg:col-span-2 space-y-0">
              {cart.items.map((item, index) => (
                <div
                  key={item.id}
                  className={`flex gap-5 py-6 ${index < cart.items.length - 1 ? 'border-b border-[#E8E2DA]' : ''}`}
                >
                  {/* Image */}
                  <Link to={`/product/${item.product_id}`} className="flex-shrink-0">
                    <div className="w-24 h-32 bg-[#F5F0EB] overflow-hidden">
                      <img
                        src={item.image || '/placeholder.svg'}
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                        onError={(e) => { e.target.src = '/placeholder.svg'; }}
                      />
                    </div>
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.product_id}`}>
                      <h3 className="font-medium text-[#1A1A1A] hover:text-[#C9A96E] transition-colors mb-1 text-sm leading-snug">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-[#9A9A9A] mb-3">Size: {item.size}</p>

                    <div className="flex items-center justify-between flex-wrap gap-3">
                      {/* Quantity control */}
                      <div className="inline-flex items-center border border-[#E8E2DA]">
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-2 text-[#9A9A9A] hover:bg-[#F5F0EB] hover:text-[#1A1A1A] transition-colors disabled:opacity-30"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="px-4 py-1.5 text-sm font-medium text-[#1A1A1A] min-w-[36px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="p-2 text-[#9A9A9A] hover:bg-[#F5F0EB] hover:text-[#1A1A1A] transition-colors disabled:opacity-30"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-semibold text-[#1A1A1A]">{formatPrice(item.subtotal)}</span>
                        <button
                          onClick={() => handleRemove(item.id, item.name)}
                          className="text-[#9A9A9A] hover:text-[#E05252] transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Stock warning */}
                    {item.stock <= 5 && item.stock > 0 && (
                      <p className="text-xs text-[#C9A96E] mt-2">Only {item.stock} left in stock</p>
                    )}
                    {item.is_active === 0 && (
                      <p className="text-xs text-[#E05252] mt-2">This product is no longer available</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div className="bg-[#F5F0EB] p-6 sticky top-24">
                <h3 className="font-serif text-xl text-[#1A1A1A] mb-6">Order Summary</h3>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#9A9A9A]">Subtotal ({cart.count} {cart.count === 1 ? 'item' : 'items'})</span>
                    <span className="font-medium text-[#1A1A1A]">{formatPrice(cart.total)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#9A9A9A]">Shipping</span>
                    <span className="font-medium text-[#4CAF7D]">Free</span>
                  </div>
                </div>
                <div className="border-t border-[#E8E2DA] pt-4 mb-6">
                  <div className="flex justify-between">
                    <span className="font-medium text-[#1A1A1A]">Total</span>
                    <span className="font-semibold text-xl text-[#1A1A1A]">{formatPrice(cart.total)}</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full btn-gold py-4 flex items-center justify-center gap-2"
                >
                  <span className="text-sm font-medium tracking-widest uppercase">Checkout</span>
                  <ArrowRight size={15} />
                </button>
                <Link to="/shop" className="block text-center text-xs text-[#9A9A9A] mt-4 hover:text-[#1A1A1A] transition-colors">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
