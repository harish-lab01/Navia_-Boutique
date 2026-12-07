import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export default function ProductCard({ product }) {
  const imageUrl = product.image || '/placeholder.svg';

  return (
    <Link to={`/product/${product.id}`} className="product-card block group">
      {/* Image container */}
      <div className="relative overflow-hidden bg-[#F5F0EB] aspect-[3/4]">
        <img
          src={imageUrl}
          alt={product.name}
          className="product-image w-full h-full object-cover"
          onError={(e) => { e.target.src = '/placeholder.svg'; }}
        />

        {/* Out of stock overlay */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="text-xs font-medium tracking-widest uppercase text-[#9A9A9A] bg-white px-3 py-1.5 border border-[#E8E2DA]">
              Out of Stock
            </span>
          </div>
        )}

        {/* Low stock badge */}
        {product.stock > 0 && product.stock <= 5 && (
          <div className="absolute top-3 left-3">
            <span className="text-xs font-medium tracking-wide text-white bg-[#C9A96E] px-2 py-1">
              Only {product.stock} left
            </span>
          </div>
        )}

        {/* Quick add overlay on hover */}
        {product.stock > 0 && (
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-[#1A1A1A] py-3 flex items-center justify-center gap-2">
            <ShoppingBag size={15} className="text-white" />
            <span className="text-xs font-medium tracking-widest uppercase text-white">View Details</span>
          </div>
        )}
      </div>

      {/* Product info */}
      <div className="pt-3 pb-1">
        <p className="text-xs text-[#9A9A9A] tracking-wide uppercase mb-1">{product.category}</p>
        <h3 className="font-medium text-[#1A1A1A] text-sm leading-snug line-clamp-2 mb-2">{product.name}</h3>
        <p className="font-semibold text-[#1A1A1A]">${parseFloat(product.price).toFixed(2)}</p>
      </div>
    </Link>
  );
}
