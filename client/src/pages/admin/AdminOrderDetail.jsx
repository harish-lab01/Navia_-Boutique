import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { formatPrice } from '../../utils/format';

const STATUS_COLORS = {
  Pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  Delivered: 'bg-green-50 text-green-700 border-green-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function AdminOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => navigate('/admin/orders'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      await api.put(`/orders/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}.`);
      setOrder(o => ({ ...o, status: newStatus }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="pt-16 min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#C9A96E] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!order) return null;

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#1A1A1A] py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button onClick={() => navigate('/admin/orders')} className="inline-flex items-center gap-2 text-sm text-[#9A9A9A] hover:text-white mb-4 transition-colors">
            <ArrowLeft size={14} /> Back to Orders
          </button>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-1 font-medium">Order</p>
              <h1 className="font-serif text-3xl text-white">ORD-{order.id.slice(0, 8).toUpperCase()}</h1>
            </div>
            <span className={`text-sm font-medium px-3 py-1.5 border rounded-sm ${STATUS_COLORS[order.status]}`}>
              {order.status}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Status update */}
        {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
          <div className="bg-white border border-[#E8E2DA] p-5">
            <p className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-3">Update Order Status</p>
            <div className="flex gap-2 flex-wrap">
              {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
                <button key={s} onClick={() => handleStatusChange(s)} disabled={order.status === s || updating}
                  className={`px-4 py-2 text-sm font-medium border transition-colors disabled:opacity-50 ${
                    order.status === s ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'
                  }`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Items */}
        <div className="bg-white border border-[#E8E2DA] p-6">
          <h3 className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-5">Items Ordered</h3>
          <div className="space-y-5">
            {order.items?.map(item => (
              <div key={item.id} className="flex gap-4">
                <div className="w-14 h-18 bg-[#F5F0EB] flex-shrink-0 overflow-hidden" style={{ height: 72 }}>
                  <img src={item.product_image || '/placeholder.svg'} alt={item.product_name}
                    className="w-full h-full object-cover" onError={(e) => { e.target.src = '/placeholder.svg'; }} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm text-[#1A1A1A]">{item.product_name}</p>
                  <p className="text-xs text-[#9A9A9A] mt-1">Size: {item.size} · Qty: {item.quantity}</p>
                  <p className="text-sm font-semibold text-[#1A1A1A] mt-1">{formatPrice(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-[#E8E2DA] mt-5 pt-4 flex justify-between font-semibold text-[#1A1A1A]">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        {/* Shipping */}
        <div className="bg-white border border-[#E8E2DA] p-6">
          <h3 className="text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-4">Delivery Address</h3>
          <div className="flex items-start gap-3">
            <MapPin size={16} className="text-[#C9A96E] mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-sm text-[#1A1A1A]">{order.shipping_name}</p>
              <p className="text-sm text-[#9A9A9A] mt-1">{order.shipping_phone}</p>
              <p className="text-sm text-[#3D3D3D] mt-1">{order.shipping_address}, {order.shipping_city} - {order.shipping_pincode}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
