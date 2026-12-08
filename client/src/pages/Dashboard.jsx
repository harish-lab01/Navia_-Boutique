import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, DollarSign, Clock, CheckCircle, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/format';

const STATUS_COLORS = {
  Pending: 'text-yellow-600',
  Confirmed: 'text-blue-600',
  Shipped: 'text-purple-600',
  Delivered: 'text-green-600',
  Cancelled: 'text-red-500',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/customer')
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const recentOrders = data?.recent_orders || [];

  const statCards = [
    {
      label: 'Total Orders',
      value: stats.total_orders || 0,
      icon: ShoppingBag,
      color: 'bg-[#F5F0EB]',
      iconColor: 'text-[#C9A96E]',
    },
    {
      label: 'Total Spent',
      value: formatPrice(stats.total_spent || 0),
      icon: DollarSign,
      color: 'bg-[#F5F0EB]',
      iconColor: 'text-[#C9A96E]',
    },
    {
      label: 'Pending Orders',
      value: stats.pending_orders || 0,
      icon: Clock,
      color: 'bg-[#F5F0EB]',
      iconColor: 'text-[#C9A96E]',
    },
    {
      label: 'Delivered',
      value: stats.delivered_orders || 0,
      icon: CheckCircle,
      color: 'bg-[#F5F0EB]',
      iconColor: 'text-[#C9A96E]',
    },
  ];

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#F5F0EB] py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">My Account</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A]">Welcome, {user?.name?.split(' ')[0]}</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {statCards.map(card => (
            <div key={card.label} className="bg-white border border-[#E8E2DA] p-5 hover:shadow-sm transition-shadow">
              <div className={`w-10 h-10 ${card.color} rounded-full flex items-center justify-center mb-4`}>
                <card.icon size={18} className={card.iconColor} />
              </div>
              {loading ? (
                <div className="h-7 bg-[#F5F0EB] animate-pulse w-16 mb-1" />
              ) : (
                <p className="font-serif text-2xl text-[#1A1A1A] mb-1">{card.value}</p>
              )}
              <p className="text-xs text-[#9A9A9A] font-medium">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Recent orders */}
        <div className="bg-white border border-[#E8E2DA]">
          <div className="flex items-center justify-between p-5 border-b border-[#E8E2DA]">
            <h2 className="font-serif text-xl text-[#1A1A1A]">Recent Purchases</h2>
            <Link to="/orders" className="text-xs font-medium text-[#C9A96E] hover:underline">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="p-5 space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse flex gap-4">
                  <div className="w-12 h-14 bg-[#F5F0EB]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-[#F5F0EB] w-1/2" />
                    <div className="h-3 bg-[#F5F0EB] w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-10 text-center">
              <ShoppingBag size={32} className="mx-auto text-[#E8E2DA] mb-4" />
              <p className="text-[#9A9A9A] text-sm">No orders yet.</p>
              <Link to="/shop" className="text-sm text-[#C9A96E] hover:underline mt-2 inline-block">
                Start shopping
              </Link>
            </div>
          ) : (
            <div>
              {recentOrders.map((order, i) => (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className={`flex items-center gap-4 p-5 hover:bg-[#FAFAF9] transition-colors group ${
                    i < recentOrders.length - 1 ? 'border-b border-[#E8E2DA]' : ''
                  }`}
                >
                  {/* Item thumbnails */}
                  <div className="flex gap-1 flex-shrink-0">
                    {order.items?.slice(0, 2).map(item => (
                      <div key={item.id} className="w-10 h-12 bg-[#F5F0EB] overflow-hidden">
                        <img
                          src={item.product_image || '/placeholder.svg'}
                          alt={item.product_name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = '/placeholder.svg'; }}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1A1A1A]">
                      ORD-{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-[#9A9A9A] mt-0.5">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {' · '}{order.items?.length} {order.items?.length === 1 ? 'item' : 'items'}
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="font-semibold text-sm text-[#1A1A1A]">{formatPrice(order.total)}</p>
                    <p className={`text-xs font-medium mt-0.5 ${STATUS_COLORS[order.status]}`}>{order.status}</p>
                  </div>

                  <ChevronRight size={15} className="text-[#9A9A9A] group-hover:text-[#C9A96E] transition-colors flex-shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <Link to="/shop" className="bg-[#1A1A1A] text-white p-5 hover:bg-[#C9A96E] transition-colors group">
            <ShoppingBag size={20} className="mb-3" />
            <p className="font-medium text-sm">Browse Collection</p>
            <p className="text-xs text-white/60 mt-0.5">Discover new arrivals</p>
          </Link>
          <Link to="/profile" className="bg-[#F5F0EB] text-[#1A1A1A] p-5 hover:bg-[#EDE5DA] transition-colors">
            <div className="w-5 h-5 rounded-full bg-[#C9A96E] mb-3" />
            <p className="font-medium text-sm">My Profile</p>
            <p className="text-xs text-[#9A9A9A] mt-0.5">Update your details</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
