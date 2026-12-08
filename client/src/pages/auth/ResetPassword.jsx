import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Guard: without a token this page can never succeed — show a friendly error
  // instead of letting the request fail server-side (edge case: direct URL visit).
  if (!token) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center px-4 page-enter">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Link to="/" className="inline-block mb-6">
              <span className="font-serif text-3xl font-semibold text-[#1A1A1A]">NAVIA</span>
            </Link>
            <h1 className="font-serif text-2xl text-[#1A1A1A] mb-2">Invalid Reset Link</h1>
          </div>
          <div className="bg-white border border-[#E8E2DA] p-8 shadow-sm text-center">
            <p className="text-sm text-[#9A9A9A] mb-6">
              This password reset link is missing or invalid. Reset links expire after 1 hour.
            </p>
            <Link to="/forgot-password" className="btn-gold inline-block px-8 py-3 text-sm font-medium tracking-widest uppercase">
              Request a New Link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return toast.error('Reset link is invalid or missing.');
    if (!form.password || form.password.length < 8) return toast.error('Password must be at least 8 characters.');
    if (form.password !== form.confirm) return toast.error('Passwords do not match.');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password: form.password });
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. Link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center px-4 page-enter">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link to="/" className="inline-block mb-6">
            <span className="font-serif text-3xl font-semibold text-[#1A1A1A]">NAVIA</span>
          </Link>
          <h1 className="font-serif text-2xl text-[#1A1A1A] mb-2">New Password</h1>
          <p className="text-sm text-[#9A9A9A]">Choose a strong password for your account</p>
        </div>

        <div className="bg-white border border-[#E8E2DA] p-8 shadow-sm">
          {!token ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-[#F5F0EB] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">!</span>
              </div>
              <h3 className="font-serif text-lg text-[#1A1A1A] mb-2">Invalid Reset Link</h3>
              <p className="text-sm text-[#9A9A9A] mb-6">
                This page requires a valid reset token. Please request a new reset link.
              </p>
              <Link to="/forgot-password" className="text-sm font-medium text-[#C9A96E] hover:underline">
                Request a new link
              </Link>
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Min. 8 characters"
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all pr-11"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A9A9A]">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Confirm Password</label>
              <input
                type="password"
                value={form.confirm}
                onChange={(e) => setForm(f => ({ ...f, confirm: e.target.value }))}
                placeholder="Repeat your password"
                className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
              />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-gold py-3.5 text-sm font-medium tracking-widest uppercase disabled:opacity-60">
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
          )}
        </div>
      </div>
    </div>
  );
}
