import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, LogOut, LayoutDashboard, ClipboardList, Heart } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#E8E2DA] shadow-[0_2px_16px_rgba(0,0,0,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="font-serif text-2xl font-semibold tracking-wide text-[#1A1A1A]">
              NAVIA
            </span>
            <span className="text-xs text-[#C9A96E] tracking-widest uppercase font-medium hidden sm:block">
              Boutique
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors ${isActive('/') ? 'text-[#C9A96E]' : 'text-[#3D3D3D] hover:text-[#1A1A1A]'}`}
            >
              Home
            </Link>
            {!isAdmin && (
              <Link
                to="/shop"
                className={`text-sm font-medium transition-colors ${isActive('/shop') ? 'text-[#C9A96E]' : 'text-[#3D3D3D] hover:text-[#1A1A1A]'}`}
              >
                Shop
              </Link>
            )}
            {user && !isAdmin && (
              <>
                <Link
                  to="/dashboard"
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isActive('/dashboard') ? 'text-[#C9A96E]' : 'text-[#3D3D3D] hover:text-[#1A1A1A]'}`}
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </Link>
                <Link
                  to="/orders"
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isActive('/orders') ? 'text-[#C9A96E]' : 'text-[#3D3D3D] hover:text-[#1A1A1A]'}`}
                >
                  <ClipboardList size={15} />
                  My Orders
                </Link>
              </>
            )}
            {isAdmin && (
              <>
                <Link
                  to="/admin"
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${location.pathname.startsWith('/admin') ? 'text-[#C9A96E]' : 'text-[#3D3D3D] hover:text-[#1A1A1A]'}`}
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </Link>
              </>
            )}
          </div>

          {/* Right side icons */}
          <div className="flex items-center gap-4">
            {/* Wishlist */}
            {user && !isAdmin && (
              <Link to="/wishlist" className="relative p-2 text-[#3D3D3D] hover:text-[#1A1A1A] transition-colors">
                <Heart size={22} />
                {wishlist.count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#C9A96E] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                    {wishlist.count > 9 ? '9+' : wishlist.count}
                  </span>
                )}
              </Link>
            )}

            {/* Cart */}
            {user && !isAdmin && (
              <Link to="/cart" className="relative p-2 text-[#3D3D3D] hover:text-[#1A1A1A] transition-colors">
                <ShoppingBag size={22} />
                {cart.count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#C9A96E] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                    {cart.count > 9 ? '9+' : cart.count}
                  </span>
                )}
              </Link>
            )}

            {/* User menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 text-[#3D3D3D] hover:text-[#1A1A1A] transition-colors"
                >
                  <div className="w-8 h-8 bg-[#F5F0EB] rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-[#C9A96E]">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-[#E8E2DA] shadow-lg rounded-sm py-1 z-50">
                    <div className="px-4 py-2 border-b border-[#E8E2DA]">
                      <p className="text-sm font-medium text-[#1A1A1A]">{user.name}</p>
                      <p className="text-xs text-[#9A9A9A]">{user.email}</p>
                    </div>
                    {isAdmin ? (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors"
                      >
                        <LayoutDashboard size={15} /> Dashboard
                      </Link>
                    ) : (
                      <>
                        <Link
                          to="/dashboard"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors"
                        >
                          <LayoutDashboard size={15} /> Dashboard
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors"
                        >
                          <ShoppingBag size={15} /> My Orders
                        </Link>
                        <Link
                          to="/wishlist"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors"
                        >
                          <Heart size={15} /> Wishlist
                          {wishlist.count > 0 && (
                            <span className="ml-auto text-xs text-[#C9A96E] font-medium">{wishlist.count}</span>
                          )}
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#3D3D3D] hover:bg-[#F5F0EB] transition-colors"
                        >
                          <User size={15} /> Profile
                        </Link>
                      </>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#E05252] hover:bg-[#F5F0EB] transition-colors border-t border-[#E8E2DA]"
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-3">
                <Link to="/login" className="text-sm font-medium text-[#3D3D3D] hover:text-[#1A1A1A]">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium bg-[#1A1A1A] text-white px-5 py-2 hover:bg-[#C9A96E] transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 text-[#3D3D3D]"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-[#E8E2DA] px-4 py-4 space-y-3">
          <Link to="/" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>Home</Link>
          {!isAdmin && (
            <Link to="/shop" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>Shop</Link>
          )}
          {user ? (
            <>
              {isAdmin ? (
                <Link to="/admin" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>Admin Dashboard</Link>
              ) : (
                <>
                  <Link to="/dashboard" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                  <Link to="/orders" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>My Orders</Link>
                  <Link to="/wishlist" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>
                    Wishlist {wishlist.count > 0 && <span className="text-[#C9A96E]">({wishlist.count})</span>}
                  </Link>
                  <Link to="/cart" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>
                    Cart {cart.count > 0 && <span className="text-[#C9A96E]">({cart.count})</span>}
                  </Link>
                  <Link to="/profile" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>Profile</Link>
                </>
              )}
              <button onClick={handleLogout} className="block text-sm font-medium text-[#E05252] py-2">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link to="/register" className="block text-sm font-medium text-[#3D3D3D] py-2" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}

      {/* Overlay to close user menu */}
      {userMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
      )}
    </nav>
  );
}
