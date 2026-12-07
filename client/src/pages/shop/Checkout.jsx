import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    shipping_name: user?.name || '',
    shipping_phone: '',
    shipping_address: '',
    shipping_city: '',
    shipping_pincode: ''
  });

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.items.length === 0) return toast.error('Your cart is empty.');
    if (!form.shipping_name || !form.shipping_phone || !form.shipping_address || !form.shipping_city || !form.shipping_pincode) {
      return toast.error('All shipping fields are required.');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/orders', form);
      await fetchCart();
      navigate(`/order-confirmation/${data.orderId}`, { state: { orderNumber: data.orderNumber } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed. Please try again.');
      if (err.response?.data?.errors) {
        err.response.data.errors.forEach(e => toast.error(e));
      }
      await fetchCart(); // Refresh cart in case stock changed
    } finally {
      setLoading(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-serif text-2xl text-[#1A1A1A] mb-4">Your cart is empty</h2>
          <button onClick={() => navigate('/shop')} className="btn-gold px-8 py-3">Shop Now</button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#F5F0EB] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Almost There</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A]">Checkout</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Shipping form */}
          <div className="lg:col-span-2">
            <h2 className="font-serif text-2xl text-[#1A1A1A] mb-8">Delivery Details</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Full Name *</label>
                  <input name="shipping_name" value={form.shipping_name} onChange={handleChange}
                    className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                    placeholder="Your full name" />
                </div>
                <div>
                  <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Phone *</label>
                  <input name="shipping_phone" value={form.shipping_phone} onChange={handleChange}
                    className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                    placeholder="+91 98765 43210" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Address *</label>
                <input name="shipping_address" value={form.shipping_address} onChange={handleChange}
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                  placeholder="House no., Street name" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">City *</label>
                  <input name="shipping_city" value={form.shipping_city} onChange={handleChange}
                    className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                    placeholder="City" />
                </div>
                <div>
                  <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Pincode *</label>
                  <input name="shipping_pincode" value={form.shipping_pincode} onChange={handleChange}
                    className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                    placeholder="600001" />
                </div>
              </div>

              {/* Notice */}
              <div className="bg-[#F5F0EB] border border-[#E8E2DA] p-4">
                <p className="text-xs text-[#9A9A9A]">
                  <strong className="text-[#1A1A1A]">Payment:</strong> This is a demo application. No real payment is processed. Orders are placed directly on submission.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-gold py-4 text-sm font-medium tracking-widest uppercase disabled:opacity-60"
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </div>

          {/* Order summary */}
          <div>
            <h2 className="font-serif text-2xl text-[#1A1A1A] mb-6">Your Order</h2>
            <div className="bg-[#F5F0EB] p-6">
              <div className="space-y-4 mb-6">
                {cart.items.map(item => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-16 h-20 bg-[#E8E2DA] flex-shrink-0 overflow-hidden">
                      <img
                        src={item.image || '/placeholder.svg'}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.src = '/placeholder.svg'; }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1A1A1A] leading-snug line-clamp-2">{item.name}</p>
                      <p className="text-xs text-[#9A9A9A] mt-1">Size: {item.size} · Qty: {item.quantity}</p>
                      <p className="text-sm font-semibold text-[#1A1A1A] mt-1">${item.subtotal.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#E8E2DA] pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#9A9A9A]">Subtotal</span>
                  <span>${cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#9A9A9A]">Shipping</span>
                  <span className="text-[#4CAF7D]">Free</span>
                </div>
                <div className="flex justify-between font-semibold text-[#1A1A1A] pt-2 border-t border-[#E8E2DA]">
                  <span>Total</span>
                  <span>${cart.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
