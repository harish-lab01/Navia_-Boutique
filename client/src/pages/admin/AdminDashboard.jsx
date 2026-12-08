import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, Package, ShoppingBag, DollarSign, AlertTriangle, ChevronRight } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/format';

const STATUS_COLORS = {
  Pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  Delivered: 'bg-green-50 text-green-700 border-green-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function AdminDashboard() {
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin')
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};

  const statCards = [
    { label: 'Total Users', value: stats.total_users ?? '—', icon: Users, link: '/admin/users' },
    { label: 'Products', value: stats.total_products ?? '—', icon: Package, link: '/admin/products' },
    { label: 'Total Orders', value: stats.total_orders ?? '—', icon: ShoppingBag, link: '/admin/orders' },
    { label: 'Revenue', value: stats.revenue ? formatPrice(stats.revenue) : '—', icon: DollarSign, link: null },
  ];

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#1A1A1A] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Administration</p>
          <h1 className="font-serif text-4xl text-white">Admin Dashboard</h1>
        </div>
      </div>

      {/* Admin nav */}
      <div className="bg-white border-b border-[#E8E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-0">
            {[
              { label: 'Overview', path: '/admin' },
              { label: 'Products', path: '/admin/products' },
              { label: 'Orders', path: '/admin/orders' },
              { label: 'Users', path: '/admin/users' },
            ].map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-5 py-3.5 text-sm font-medium border-b-2 transition-colors ${
                  location.pathname === item.path
                    ? 'border-[#C9A96E] text-[#1A1A1A]'
                    : 'border-transparent text-[#9A9A9A] hover:text-[#1A1A1A]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {statCards.map(card => (
            <div key={card.label} className="bg-white border border-[#E8E2DA] p-6 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-[#F5F0EB] rounded-full flex items-center justify-center">
                  <card.icon size={18} className="text-[#C9A96E]" />
                </div>
                {card.link && (
                  <Link to={card.link} className="text-xs text-[#C9A96E] hover:underline">View</Link>
                )}
              </div>
              {loading ? (
                <div className="h-8 bg-[#F5F0EB] animate-pulse w-20 mb-1" />
              ) : (
                <p className="font-serif text-3xl text-[#1A1A1A] mb-1">{card.value}</p>
              )}
              <p className="text-xs text-[#9A9A9A] font-medium">{card.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Low stock alert */}
          <div className="bg-white border border-[#E8E2DA]">
            <div className="flex items-center gap-2 p-5 border-b border-[#E8E2DA]">
              <AlertTriangle size={16} className="text-[#C9A96E]" />
              <h2 className="font-medium text-[#1A1A1A] text-sm">Low Stock Alert</h2>
              <span className="ml-auto text-xs bg-[#FFF3CD] text-yellow-700 px-2 py-0.5 rounded-sm font-medium">
                {data?.low_stock_products?.length || 0}
              </span>
            </div>
            {loading ? (
              <div className="p-5 space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-10 bg-[#F5F0EB] animate-pulse" />
                ))}
              </div>
            ) : (data?.low_stock_products || []).length === 0 ? (
              <p className="p-5 text-sm text-[#9A9A9A]">All products well stocked.</p>
            ) : (
              <div>
                {data.low_stock_products.map((product, i) => (
                  <Link
                    key={product.id}
                    to={`/admin/products/edit/${product.id}`}
                    className={`flex items-center justify-between p-4 hover:bg-[#FAFAF9] transition-colors ${
                      i < data.low_stock_products.length - 1 ? 'border-b border-[#E8E2DA]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-[#F5F0EB] overflow-hidden flex-shrink-0">
                        <img
                          src={product.image || '/placeholder.svg'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = '/placeholder.svg'; }}
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#1A1A1A] leading-snug">{product.name}</p>
                        <p className="text-xs text-[#9A9A9A]">{product.category}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-semibold ${product.stock === 0 ? 'text-[#E05252]' : 'text-[#C9A96E]'}`}>
                      {product.stock} left
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent orders */}
          <div className="lg:col-span-2 bg-white border border-[#E8E2DA]">
            <div className="flex items-center justify-between p-5 border-b border-[#E8E2DA]">
              <h2 className="font-medium text-[#1A1A1A] text-sm">Recent Orders</h2>
              <Link to="/admin/orders" className="text-xs text-[#C9A96E] hover:underline">View all</Link>
            </div>
            {loading ? (
              <div className="p-5 space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-10 bg-[#F5F0EB] animate-pulse" />
                ))}
              </div>
            ) : (
              <div>
                {(data?.recent_orders || []).map((order, i) => (
                  <Link
                    key={order.id}
                    to={`/admin/orders/${order.id}`}
                    className={`flex items-center justify-between p-4 hover:bg-[#FAFAF9] transition-colors group ${
                      i < (data?.recent_orders?.length - 1) ? 'border-b border-[#E8E2DA]' : ''
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-[#1A1A1A]">
                        ORD-{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-[#9A9A9A] mt-0.5">{order.customer_name}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold text-sm text-[#1A1A1A]">
                        {formatPrice(order.total)}
                      </span>
                      <span className={`text-xs font-medium px-2 py-1 border rounded-sm ${STATUS_COLORS[order.status]}`}>
                        {order.status}
                      </span>
                      <ChevronRight size={14} className="text-[#9A9A9A] group-hover:text-[#C9A96E] transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
