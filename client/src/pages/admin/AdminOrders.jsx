import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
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

const STATUSES = ['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [updating, setUpdating] = useState(null);
  const location = useLocation();

  const fetchOrders = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (statusFilter !== 'All') params.set('status', statusFilter);
    api.get(`/orders?${params}`)
      .then(({ data }) => { setOrders(data.orders); setPagination(data.pagination); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [statusFilter, page]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order updated to ${newStatus}.`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#1A1A1A] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Administration</p>
          <h1 className="font-serif text-4xl text-white">All Orders</h1>
        </div>
      </div>

      <div className="bg-white border-b border-[#E8E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-0">
          {[{ label: 'Overview', path: '/admin' }, { label: 'Products', path: '/admin/products' }, { label: 'Orders', path: '/admin/orders' }, { label: 'Users', path: '/admin/users' }].map(item => (
            <Link key={item.path} to={item.path} className={`px-5 py-3.5 text-sm font-medium border-b-2 transition-colors ${location.pathname === item.path ? 'border-[#C9A96E] text-[#1A1A1A]' : 'border-transparent text-[#9A9A9A] hover:text-[#1A1A1A]'}`}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status filter pills */}
        <div className="flex gap-2 flex-wrap mb-6">
          {STATUSES.map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-4 py-2 text-sm font-medium border transition-colors ${statusFilter === s ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'}`}>
              {s}
            </button>
          ))}
        </div>

        {/* Orders table */}
        <div className="bg-white border border-[#E8E2DA] overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="bg-[#F5F0EB] border-b border-[#E8E2DA]">
                {['Order ID', 'Customer', 'Items', 'Total', 'Date', 'Status', 'Update Status'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-medium tracking-wide uppercase text-[#9A9A9A]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-[#E8E2DA] animate-pulse">
                    {[...Array(7)].map((_, j) => <td key={j} className="px-5 py-4"><div className="h-4 bg-[#F5F0EB] w-20" /></td>)}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-[#9A9A9A]">No orders found.</td></tr>
              ) : (
                orders.map((order, i) => (
                  <tr key={order.id} className={`hover:bg-[#FAFAF9] transition-colors ${i < orders.length - 1 ? 'border-b border-[#E8E2DA]' : ''}`}>
                    <td className="px-5 py-4">
                      <Link to={`/admin/orders/${order.id}`} className="text-sm font-medium text-[#C9A96E] hover:underline">
                        ORD-{order.id.slice(0, 8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-[#1A1A1A]">{order.customer_name || '—'}</p>
                      <p className="text-xs text-[#9A9A9A]">{order.customer_email || ''}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#3D3D3D]">{order.items?.length || 0}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-[#1A1A1A]">{formatPrice(order.total)}</td>
                    <td className="px-5 py-4 text-xs text-[#9A9A9A]">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-medium px-2 py-1 border rounded-sm ${STATUS_COLORS[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {order.status !== 'Delivered' && order.status !== 'Cancelled' ? (
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          disabled={updating === order.id}
                          className="border border-[#E8E2DA] px-2 py-1.5 text-xs text-[#1A1A1A] bg-white disabled:opacity-50 cursor-pointer"
                        >
                          {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-[#9A9A9A]">Final</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {[...Array(pagination.pages)].map((_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                className={`w-10 h-10 text-sm font-medium border transition-colors ${page === i + 1 ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'bg-white text-[#3D3D3D] border-[#E8E2DA] hover:border-[#1A1A1A]'}`}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
