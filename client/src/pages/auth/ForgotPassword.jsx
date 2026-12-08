import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error('Email is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return toast.error('Invalid email format.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSent(true);
      if (data.resetToken) setResetToken(data.resetToken); // Demo only
      toast.success('Reset instructions sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong.');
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
          <h1 className="font-serif text-2xl text-[#1A1A1A] mb-2">Reset Password</h1>
          <p className="text-sm text-[#9A9A9A]">Enter your email to receive reset instructions</p>
        </div>

        <div className="bg-white border border-[#E8E2DA] p-8 shadow-sm">
          {sent ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-[#F5F0EB] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✓</span>
              </div>
              <h3 className="font-serif text-lg text-[#1A1A1A] mb-2">Check Your Email</h3>
              <p className="text-sm text-[#9A9A9A] mb-6">
                If <strong>{email}</strong> is registered, a reset link has been sent.
              </p>
              {resetToken && (
                <div className="bg-[#F5F0EB] border border-[#E8E2DA] p-3 rounded text-left mb-6">
                  <p className="text-xs text-[#9A9A9A] mb-1">Demo reset token:</p>
                  <Link to={`/reset-password?token=${resetToken}`} className="text-xs text-[#C9A96E] break-all hover:underline">
                    Click here to reset password
                  </Link>
                </div>
              )}
              <Link to="/login" className="text-sm font-medium text-[#C9A96E] hover:underline">
                Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-gold py-3.5 text-sm font-medium tracking-widest uppercase disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-6">
          <Link to="/login" className="inline-flex items-center gap-1 text-sm text-[#9A9A9A] hover:text-[#1A1A1A]">
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
