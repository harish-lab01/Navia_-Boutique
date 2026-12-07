import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#1A1A1A] text-white mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <h3 className="font-serif text-2xl font-semibold mb-3">NAVIA</h3>
            <p className="text-[#9A9A9A] text-sm leading-relaxed">
              A curated boutique for effortless, elevated style. Thoughtfully selected pieces for the modern wardrobe.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-[#C9A96E] mb-5 font-medium">Shop</h4>
            <ul className="space-y-3">
              {['Women', 'Men', 'Accessories', 'New Arrivals'].map(cat => (
                <li key={cat}>
                  <Link to={`/shop?category=${cat}`} className="text-sm text-[#9A9A9A] hover:text-white transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-[#C9A96E] mb-5 font-medium">Account</h4>
            <ul className="space-y-3">
              {[{ label: 'My Account', path: '/profile' }, { label: 'Orders', path: '/orders' }, { label: 'Dashboard', path: '/dashboard' }].map(item => (
                <li key={item.label}>
                  <Link to={item.path} className="text-sm text-[#9A9A9A] hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#9A9A9A]">© 2026 Navia Boutique. All rights reserved.</p>
          <p className="text-xs text-[#9A9A9A]">Crafted for the Navia Markets Assessment</p>
        </div>
      </div>
    </footer>
  );
}
