import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users } from 'lucide-react';
import api from '../../api/axios';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const location = useLocation();

  useEffect(() => {
    setLoading(true);
    api.get(`/dashboard/admin/users?page=${page}&limit=20`)
      .then(({ data }) => { setUsers(data.users); setPagination(data.pagination); })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#1A1A1A] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Administration</p>
          <h1 className="font-serif text-4xl text-white">Users</h1>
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
        <div className="bg-white border border-[#E8E2DA] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F5F0EB] border-b border-[#E8E2DA]">
                {['User', 'Email', 'Mobile', 'Role', 'Joined'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-medium tracking-wide uppercase text-[#9A9A9A]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-[#E8E2DA] animate-pulse">
                    {[...Array(5)].map((_, j) => <td key={j} className="px-5 py-4"><div className="h-4 bg-[#F5F0EB] w-24" /></td>)}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-[#9A9A9A]">No users found.</td></tr>
              ) : (
                users.map((user, i) => (
                  <tr key={user.id} className={`hover:bg-[#FAFAF9] transition-colors ${i < users.length - 1 ? 'border-b border-[#E8E2DA]' : ''}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#F5F0EB] flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-semibold text-[#C9A96E]">{user.name?.charAt(0).toUpperCase()}</span>
                        </div>
                        <span className="font-medium text-sm text-[#1A1A1A]">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#3D3D3D]">{user.email}</td>
                    <td className="px-5 py-4 text-sm text-[#9A9A9A]">{user.mobile || '—'}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-sm ${
                        user.role === 'admin' ? 'bg-[#1A1A1A] text-white' : 'bg-[#F5F0EB] text-[#3D3D3D]'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#9A9A9A]">
                      {new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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
