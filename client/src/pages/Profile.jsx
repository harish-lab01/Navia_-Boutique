import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { User, Lock } from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ name: '', mobile: '', address: '', city: '', pincode: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/auth/profile').then(({ data }) => {
      setProfile({
        name: data.user.name || '',
        mobile: data.user.mobile || '',
        address: data.user.address || '',
        city: data.user.city || '',
        pincode: data.user.pincode || '',
      });
    });
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) return toast.error('Name is required.');
    setLoading(true);
    try {
      await api.put('/auth/profile', profile);
      updateUser({ name: profile.name });
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) return toast.error('All fields required.');
    if (passwords.newPassword.length < 8) return toast.error('New password must be at least 8 characters.');
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match.');
    setLoading(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      toast.success('Password changed successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-16 min-h-screen page-enter">
      <div className="bg-[#F5F0EB] py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-2 font-medium">Account</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A]">My Profile</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-[#F5F0EB] border-2 border-[#E8E2DA] flex items-center justify-center">
            <span className="font-serif text-2xl text-[#C9A96E]">{user?.name?.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <h2 className="font-medium text-[#1A1A1A]">{user?.name}</h2>
            <p className="text-sm text-[#9A9A9A]">{user?.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#E8E2DA] mb-8">
          {[
            { id: 'profile', label: 'Personal Info', icon: User },
            { id: 'password', label: 'Change Password', icon: Lock },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id ? 'border-[#C9A96E] text-[#1A1A1A]' : 'border-transparent text-[#9A9A9A] hover:text-[#1A1A1A]'
              }`}
            >
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {/* Profile form */}
        {tab === 'profile' && (
          <form onSubmit={handleProfileSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Full Name *</label>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))}
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Mobile</label>
                <input
                  value={profile.mobile}
                  onChange={(e) => setProfile(p => ({ ...p, mobile: e.target.value }))}
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Address</label>
              <input
                value={profile.address}
                onChange={(e) => setProfile(p => ({ ...p, address: e.target.value }))}
                className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                placeholder="Street address"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">City</label>
                <input
                  value={profile.city}
                  onChange={(e) => setProfile(p => ({ ...p, city: e.target.value }))}
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Pincode</label>
                <input
                  value={profile.pincode}
                  onChange={(e) => setProfile(p => ({ ...p, pincode: e.target.value }))}
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                  placeholder="600001"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">Email</label>
              <input
                value={user?.email}
                disabled
                className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#9A9A9A] bg-[#FAFAF9] cursor-not-allowed"
              />
              <p className="text-xs text-[#9A9A9A] mt-1">Email cannot be changed.</p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-gold px-8 py-3.5 text-sm font-medium tracking-widest uppercase disabled:opacity-60"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}

        {/* Password form */}
        {tab === 'password' && (
          <form onSubmit={handlePasswordChange} className="space-y-5 max-w-md">
            {[
              { key: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
              { key: 'newPassword', label: 'New Password', placeholder: 'Min. 8 characters' },
              { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
            ].map(field => (
              <div key={field.key}>
                <label className="block text-xs font-medium tracking-wide uppercase text-[#9A9A9A] mb-2">{field.label}</label>
                <input
                  type="password"
                  value={passwords[field.key]}
                  onChange={(e) => setPasswords(p => ({ ...p, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full border border-[#E8E2DA] px-4 py-3 text-sm text-[#1A1A1A] transition-all"
                />
              </div>
            ))}
            <button
              type="submit"
              disabled={loading}
              className="btn-gold px-8 py-3.5 text-sm font-medium tracking-widests uppercase disabled:opacity-60"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
