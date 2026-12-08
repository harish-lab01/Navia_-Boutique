import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { formatPrice } from '../../utils/format';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

const STATUS_COLORS = {
  Pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  Delivered: 'bg-green-50 text-green-700 border-green-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success('Order cancelled successfully.');
      setOrder(o => ({ ...o, status: 'Cancelled' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C9A96E] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) return null;

  const stepIndex = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === 'Cancelled';
  const canCancel = ['Pending', 'Confirmed'].includes(order.status);

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#F5F0EB] py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button onClick={() => navigate('/orders')} className="inline-flex items-center gap-2 text-sm text-[#9A9A9A] hover:text-[#1A1A1A] mb-4 transition-colors">
            <ArrowLeft size={14} /> Back to Orders
          </button>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-1 font-medium">Order</p>
              <h1 className="font-serif text-3xl text-[#1A1A1A]">ORD-{order.id.slice(0, 8).toUpperCase()}</h1>
              <p className="text-sm text-[#9A9A9A] mt-1">
                Placed on {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <span className={`text-sm font-medium px-3 py-1.5 border rounded-sm ${STATUS_COLORS[order.status]}`}>
              {order.status}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Status tracker */}
        {!isCancelled && (
          <div className="bg-white border border-[#E8E2DA] p-6">
            <h3 className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-6">Order Progress</h3>
            <div className="flex items-center">
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      i <= stepIndex ? 'bg-[#C9A96E] border-[#C9A96E]' : 'bg-white border-[#E8E2DA]'
                    }`}>
                      {i <= stepIndex ? (
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-[#E8E2DA]" />
                      )}
                    </div>
                    <span className={`text-xs mt-2 font-medium ${i <= stepIndex ? 'text-[#C9A96E]' : 'text-[#9A9A9A]'}`}>
                      {step}
                    </span>
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-1 ${i < stepIndex ? 'bg-[#C9A96E]' : 'bg-[#E8E2DA]'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Order items */}
        <div className="bg-white border border-[#E8E2DA] p-6">
          <h3 className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-5">Items Ordered</h3>
          <div className="space-y-5">
            {order.items?.map(item => (
              <div key={item.id} className="flex gap-4">
                <div className="w-16 h-20 bg-[#F5F0EB] flex-shrink-0 overflow-hidden">
                  <img
                    src={item.product_image || '/placeholder.svg'}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = '/placeholder.svg'; }}
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-[#1A1A1A] text-sm">{item.product_name}</p>
                  <p className="text-xs text-[#9A9A9A] mt-1">Size: {item.size} · Qty: {item.quantity}</p>
                  <p className="text-sm font-semibold text-[#1A1A1A] mt-2">
                    {formatPrice(item.price * item.quantity)}
                    <span className="text-xs font-normal text-[#9A9A9A] ml-1">({formatPrice(item.price)} each)</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E8E2DA] mt-6 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#9A9A9A]">Shipping</span>
              <span className="text-[#4CAF7D]">Free</span>
            </div>
            <div className="flex justify-between font-semibold text-[#1A1A1A]">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Shipping address */}
        <div className="bg-white border border-[#E8E2DA] p-6">
          <h3 className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-4">Delivery Address</h3>
          <div className="flex items-start gap-3">
            <MapPin size={16} className="text-[#C9A96E] mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-[#1A1A1A] text-sm">{order.shipping_name}</p>
              <p className="text-sm text-[#9A9A9A] mt-1">{order.shipping_phone}</p>
              <p className="text-sm text-[#3D3D3D] mt-1">
                {order.shipping_address}, {order.shipping_city} - {order.shipping_pincode}
              </p>
            </div>
          </div>
        </div>

        {/* Cancel button */}
        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="border border-[#E05252] text-[#E05252] px-6 py-3 text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>
    </div>
  );
}
