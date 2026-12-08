import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/format';

const STATUS_COLORS = {
  Pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  Delivered: 'bg-green-50 text-green-700 border-green-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.get(`/orders?page=${page}&limit=10`)
      .then(({ data }) => {
        setOrders(data.orders);
        setPagination(data.pagination);
      })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#F5F0EB] py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Account</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A]">My Orders</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse border border-[#E8E2DA] p-6">
                <div className="h-4 bg-[#F5F0EB] w-1/3 mb-3" />
                <div className="h-3 bg-[#F5F0EB] w-1/4" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24">
            <Package size={40} className="mx-auto text-[#E8E2DA] mb-6" />
            <h2 className="font-serif text-2xl text-[#1A1A1A] mb-3">No orders yet</h2>
            <p className="text-[#9A9A9A] text-sm mb-8">Your order history will appear here once you make a purchase.</p>
            <Link to="/shop" className="btn-gold px-10 py-3.5 inline-block text-sm tracking-widest uppercase">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="block border border-[#E8E2DA] p-5 hover:border-[#C9A96E] hover:shadow-sm transition-all group"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="text-xs text-[#9A9A9A] mb-1">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <p className="font-medium text-[#1A1A1A] text-sm mb-2">
                      ORD-{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-[#9A9A9A]">
                      {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold text-[#1A1A1A]">{formatPrice(order.total)}</p>
                      <span className={`inline-block mt-1 text-xs font-medium px-2.5 py-1 border rounded-sm ${STATUS_COLORS[order.status]}`}>
                        {order.status}
                      </span>
                    </div>
                    <ChevronRight size={16} className="text-[#9A9A9A] group-hover:text-[#C9A96E] transition-colors" />
                  </div>
                </div>

                {/* Item thumbnails */}
                {order.items?.length > 0 && (
                  <div className="flex gap-2 mt-4 pt-4 border-t border-[#E8E2DA]">
                    {order.items.slice(0, 4).map(item => (
                      <div key={item.id} className="w-12 h-14 bg-[#F5F0EB] overflow-hidden flex-shrink-0">
                        <img
                          src={item.product_image || '/placeholder.svg'}
                          alt={item.product_name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = '/placeholder.svg'; }}
                        />
                      </div>
                    ))}
                    {order.items.length > 4 && (
                      <div className="w-12 h-14 bg-[#F5F0EB] flex items-center justify-center">
                        <span className="text-xs text-[#9A9A9A]">+{order.items.length - 4}</span>
                      </div>
                    )}
                  </div>
                )}
              </Link>
            ))}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 pt-6">
                {[...Array(pagination.pages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-10 h-10 text-sm font-medium border transition-colors ${
                      page === i + 1 ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
