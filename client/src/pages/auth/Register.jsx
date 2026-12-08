import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import loginImg from '../../assets/images/login-img.jpg';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', mobile: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Full name is required.');
    if (!form.email.trim()) return toast.error('Email is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return toast.error('Invalid email format.');
    if (!form.password) return toast.error('Password is required.');
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters.');

    setLoading(true);
    try {
      const data = await register(form.name, form.email, form.password, form.mobile);
      toast.success('Account created! Welcome to Navia.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 8) return { label: 'Too short', color: '#E05252' };
    if (p.length < 10) return { label: 'Weak', color: '#E09052' };
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) return { label: 'Strong', color: '#4CAF7D' };
    return { label: 'Medium', color: '#C9A96E' };
  };

  const strength = passwordStrength();

  return (
    <div className="h-screen overflow-hidden flex page-enter">
      {/* Left — image panel */}
      <div
        className="hidden lg:block lg:w-1/2 xl:w-3/5 relative"
        style={{
          backgroundImage: `url(${loginImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <span className="font-serif text-4xl font-semibold text-white tracking-widest mb-3">NAVIA</span>
          <p className="text-white/80 text-sm max-w-xs">Curated fashion for the discerning wardrobe.</p>
        </div>
      </div>

      {/* Right — form panel */}
      <div className="flex-1 bg-[#FAFAF9] overflow-y-auto flex items-center justify-center px-6 py-6">
        <div className="w-full max-w-md">
          {/* Back to Home */}
          <div className="mb-4">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#9A9A9A] hover:text-[#1A1A1A] transition-colors">
              <ArrowLeft size={15} />
              Back to Home
            </Link>
          </div>

          <div className="text-center mb-6">
            <Link to="/" className="inline-block mb-3 lg:hidden">
              <span className="font-serif text-3xl font-semibold text-[#1A1A1A]">NAVIA</span>
            </Link>
            <h1 className="font-serif text-2xl text-[#1A1A1A] mb-1">Create Account</h1>
            <p className="text-sm text-[#9A9A9A]">Join Navia to start shopping</p>
          </div>

          <div className="bg-white border border-[#E8E2DA] px-8 py-6 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-1.5">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className="w-full border border-[#E8E2DA] px-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-1.5">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full border border-[#E8E2DA] px-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-1.5">Mobile (optional)</label>
                <input
                  type="tel"
                  name="mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full border border-[#E8E2DA] px-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-1.5">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 8 characters"
                    className="w-full border border-[#E8E2DA] px-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#C9C3BB] transition-all pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A9A9A] hover:text-[#1A1A1A]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {strength && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1 bg-[#E8E2DA] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: strength.label === 'Too short' ? '25%' : strength.label === 'Weak' ? '50%' : strength.label === 'Medium' ? '75%' : '100%',
                          backgroundColor: strength.color
                        }}
                      />
                    </div>
                    <span className="text-xs" style={{ color: strength.color }}>{strength.label}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-gold py-3 text-sm font-medium tracking-widest uppercase disabled:opacity-60 mt-1"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          </div>

          <p className="text-center text-sm text-[#9A9A9A] mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-[#1A1A1A] font-medium hover:text-[#C9A96E]">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
