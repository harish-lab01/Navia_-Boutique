import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/format';

export default function OrderConfirmation() {
  const { id } = useParams();
  const location = useLocation();
  const orderNumber = location.state?.orderNumber || `ORD-${id?.slice(0, 8).toUpperCase()}`;
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).catch(() => {});
  }, [id]);

  return (
    <div className="pt-16 min-h-screen flex items-center justify-center px-4 page-enter">
      <div className="max-w-lg w-full text-center">
        {/* Success icon */}
        <div className="w-20 h-20 bg-[#F5F0EB] rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-[#4CAF7D]" />
        </div>

        <h1 className="font-serif text-3xl text-[#1A1A1A] mb-3">Order Confirmed!</h1>
        <p className="text-[#9A9A9A] mb-2">Thank you for your purchase.</p>
        <p className="text-sm font-medium text-[#C9A96E] tracking-wide mb-8">
          Order #{orderNumber}
        </p>

        {order && (
          <div className="bg-[#F5F0EB] border border-[#E8E2DA] p-6 text-left mb-8">
            <h3 className="font-medium text-[#1A1A1A] mb-4 text-sm tracking-wide uppercase">Order Summary</h3>
            <div className="space-y-2 mb-4">
              {order.items?.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-[#3D3D3D]">{item.product_name} × {item.quantity} ({item.size})</span>
                  <span className="font-medium text-[#1A1A1A]">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#E8E2DA] pt-3 flex justify-between font-semibold text-[#1A1A1A]">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            <div className="mt-4 pt-4 border-t border-[#E8E2DA]">
              <p className="text-xs text-[#9A9A9A]">Shipping to: {order.shipping_address}, {order.shipping_city} - {order.shipping_pincode}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to={`/orders/${id}`} className="btn-gold px-8 py-3.5 inline-block text-sm tracking-widest uppercase">
            View Order
          </Link>
          <Link to="/shop" className="border border-[#E8E2DA] px-8 py-3.5 inline-block text-sm font-medium text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
