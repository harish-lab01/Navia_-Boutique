import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
import { useState } from 'react';

const shopLinks = [
  { label: 'Women',       path: '/shop?category=Women' },
  { label: 'Men',         path: '/shop?category=Men' },
  { label: 'Accessories', path: '/shop?category=Accessories' },
  { label: 'All Products',path: '/shop' },
];

const helpLinks = [
  { label: 'About Us',         path: '/' },
  { label: 'Contact Us',       path: '/' },
  { label: 'Shipping Policy',  path: '/' },
  { label: 'Returns & Exchanges', path: '/' },
  { label: 'Size Guide',       path: '/' },
  { label: 'FAQs',             path: '/' },
];

const accountLinks = [
  { label: 'My Account',  path: '/profile' },
  { label: 'My Orders',   path: '/orders' },
  { label: 'Dashboard',   path: '/dashboard' },
  { label: 'Shopping Cart', path: '/cart' },
  { label: 'Sign In',     path: '/login' },
  { label: 'Register',    path: '/register' },
];

const socials = [
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="15" height="15">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <circle cx="12" cy="12" r="4"/>
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://facebook.com',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
      </svg>
    ),
  },
  {
    label: 'Twitter / X',
    href: 'https://twitter.com',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
        <polygon fill="#1A1A1A" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/>
      </svg>
    ),
  },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-[#1A1A1A] text-white mt-24">

      {/* Newsletter strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-1 font-medium">Stay in the loop</p>
            <h3 className="font-serif text-xl text-white">Subscribe to our newsletter</h3>
            <p className="text-sm text-[#9A9A9A] mt-1">Exclusive offers, new arrivals and style inspiration.</p>
          </div>
          {subscribed ? (
            <p className="text-sm text-[#C9A96E] font-medium">Thanks for subscribing!</p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex w-full md:w-auto gap-0">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="bg-white/5 border border-white/20 text-white placeholder-[#9A9A9A] text-sm px-4 py-3 w-full md:w-72 outline-none focus:border-[#C9A96E] transition-colors"
              />
              <button
                type="submit"
                className="bg-[#C9A96E] hover:bg-[#b8954f] text-white px-5 py-3 transition-colors flex items-center gap-2 text-sm font-medium tracking-wide whitespace-nowrap"
              >
                Subscribe <ArrowRight size={15} />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <span className="font-serif text-2xl font-semibold tracking-widest">NAVIA</span>
              <span className="block text-[0.6rem] tracking-[0.4em] uppercase text-[#C9A96E] mt-0.5">Boutique</span>
            </Link>
            <p className="text-[#9A9A9A] text-sm leading-relaxed mb-6">
              A curated boutique for effortless, elevated style. Thoughtfully selected pieces for the modern wardrobe.
            </p>

            {/* Contact */}
            <ul className="space-y-2.5 mb-6">
              <li className="flex items-center gap-2.5 text-sm text-[#9A9A9A]">
                <Mail size={14} className="text-[#C9A96E] shrink-0" />
                hello@naviaboutique.com
              </li>
              <li className="flex items-center gap-2.5 text-sm text-[#9A9A9A]">
                <Phone size={14} className="text-[#C9A96E] shrink-0" />
                +91 98765 43210
              </li>
              <li className="flex items-center gap-2.5 text-sm text-[#9A9A9A]">
                <MapPin size={14} className="text-[#C9A96E] shrink-0" />
                Mumbai, Maharashtra, India
              </li>
            </ul>

            {/* Socials */}
            <div className="flex gap-3">
              {socials.map(({ svg, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 border border-white/20 flex items-center justify-center text-[#9A9A9A] hover:border-[#C9A96E] hover:text-[#C9A96E] transition-colors"
                >
                  {svg}
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-5 font-medium">Shop</h4>
            <ul className="space-y-3">
              {shopLinks.map(({ label, path }) => (
                <li key={label}>
                  <Link
                    to={path}
                    className="text-sm text-[#9A9A9A] hover:text-white transition-colors hover:pl-1 inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-5 font-medium">Help</h4>
            <ul className="space-y-3">
              {helpLinks.map(({ label, path }) => (
                <li key={label}>
                  <Link
                    to={path}
                    className="text-sm text-[#9A9A9A] hover:text-white transition-colors hover:pl-1 inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase text-[#C9A96E] mb-5 font-medium">Account</h4>
            <ul className="space-y-3">
              {accountLinks.map(({ label, path }) => (
                <li key={label}>
                  <Link
                    to={path}
                    className="text-sm text-[#9A9A9A] hover:text-white transition-colors hover:pl-1 inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#9A9A9A]">© 2026 Navia Boutique. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/" className="text-xs text-[#9A9A9A] hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/" className="text-xs text-[#9A9A9A] hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/" className="text-xs text-[#9A9A9A] hover:text-white transition-colors">Cookie Policy</Link>
          </div>
        </div>
      </div>

    </footer>
  );
}
