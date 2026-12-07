import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim()) return toast.error('Email is required.');
    if (!form.password) return toast.error('Password is required.');

    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center px-4 page-enter">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <Link to="/" className="inline-block mb-6">
            <span className="font-serif text-3xl font-semibold text-[#1A1A1A]">NAVIA</span>
          </Link>
          <h1 className="font-serif text-2xl text-[#1A1A1A] mb-2">Welcome Back</h1>
          <p className="text-sm text-[#9A9A9A]">Sign in to your account to continue</p>
        </div>

        {/* Form card */}
        <div className="bg-white border border-[#E8E2DA] p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A9A9A] hover:text-[#1A1A1A]"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-[#C9A96E] hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gold py-3.5 text-sm font-medium tracking-widest uppercase disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#9A9A9A] mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#1A1A1A] font-medium hover:text-[#C9A96E]">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
