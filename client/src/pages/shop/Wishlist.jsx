import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice } from '../../utils/format';
import toast from 'react-hot-toast';

export default function Wishlist() {
  const { wishlist, removeFromWishlist, loading } = useWishlist();
  const navigate = useNavigate();

  const handleRemove = async (productId, productName) => {
    try {
      await removeFromWishlist(productId);
      toast.success(`${productName} removed from wishlist.`);
    } catch {
      toast.error('Could not remove item.');
    }
  };

  // Requirement 1: never auto-pick a size.
  // Send the user to the product page so they can select a size there.
  // The item is NOT removed from the wishlist here — it stays saved until the
  // user explicitly removes it or completes a cart add from the product page.
  const handleGoToProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  return (
    <div className="pt-16 min-h-screen bg-[#FAFAF9] page-enter">
      {/* Page header */}
      <div className="bg-white border-b border-[#E8E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-3 mb-1">
            <Heart size={22} className="text-[#C9A96E]" />
            <h1 className="font-serif text-3xl text-[#1A1A1A]">My Wishlist</h1>
          </div>
          <p className="text-sm text-[#9A9A9A] ml-9">
            {wishlist.count} {wishlist.count === 1 ? 'item' : 'items'} saved
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white border border-[#E8E2DA] animate-pulse">
                <div className="bg-[#F5F0EB] aspect-[3/4]" />
                <div className="p-4 space-y-2">
                  <div className="bg-[#F5F0EB] h-3 w-1/3" />
                  <div className="bg-[#F5F0EB] h-4 w-2/3" />
                  <div className="bg-[#F5F0EB] h-4 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && wishlist.count === 0 && (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="w-20 h-20 bg-[#F5F0EB] rounded-full flex items-center justify-center mb-6">
              <Heart size={32} className="text-[#E8E2DA]" />
            </div>
            <h2 className="font-serif text-2xl text-[#1A1A1A] mb-3">Your wishlist is empty</h2>
            <p className="text-sm text-[#9A9A9A] mb-8 max-w-xs">
              Save your favourite pieces here and come back to them anytime.
            </p>
            <Link
              to="/shop"
              className="btn-gold px-8 py-3 text-sm font-medium tracking-widest uppercase inline-block"
            >
              Browse Collection
            </Link>
          </div>
        )}

        {/* Wishlist grid */}
        {!loading && wishlist.count > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.items.map(item => {
              // Requirement 2: items are unavailable if the product is inactive OR stock = 0
              const isInactive = item.is_active === false || item.is_active === 0;
              const isOutOfStock = Number(item.stock) === 0;
              const isUnavailable = isInactive || isOutOfStock;

              return (
                <div
                  key={item.id}
                  className={`bg-white border border-[#E8E2DA] group flex flex-col ${isUnavailable ? 'opacity-60' : ''}`}
                >
                  {/* Image */}
                  <div className="relative block overflow-hidden bg-[#F5F0EB] aspect-[3/4]">
                    {/* Only link through to product page when product is active */}
                    {!isInactive ? (
                      <Link to={`/product/${item.product_id}`} className="block w-full h-full">
                        <img
                          src={item.image || '/placeholder.svg'}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={e => { e.target.src = '/placeholder.svg'; }}
                        />
                      </Link>
                    ) : (
                      <img
                        src={item.image || '/placeholder.svg'}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={e => { e.target.src = '/placeholder.svg'; }}
                      />
                    )}

                    {/* Unavailable overlay — covers both inactive and out-of-stock */}
                    {isUnavailable && (
                      <div className="absolute inset-0 bg-white/50 flex items-center justify-center pointer-events-none">
                        <span className="text-xs font-medium tracking-widest uppercase text-[#9A9A9A] bg-white px-3 py-1.5 border border-[#E8E2DA]">
                          Unavailable
                        </span>
                      </div>
                    )}

                    {/* Low stock badge — only shown when item is available */}
                    {!isUnavailable && item.stock <= 5 && (
                      <div className="absolute top-3 left-3">
                        <span className="text-xs font-medium tracking-wide text-white bg-[#C9A96E] px-2 py-1">
                          Only {item.stock} left
                        </span>
                      </div>
                    )}

                    {/* Remove button overlay */}
                    <button
                      onClick={e => { e.preventDefault(); handleRemove(item.product_id, item.name); }}
                      className="absolute top-3 right-3 w-8 h-8 bg-white border border-[#E8E2DA] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#E05252] hover:border-[#E05252] hover:text-white text-[#9A9A9A]"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Info + actions */}
                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-xs text-[#9A9A9A] tracking-wide uppercase mb-1">{item.category}</p>
                    {!isInactive ? (
                      <Link
                        to={`/product/${item.product_id}`}
                        className="font-medium text-[#1A1A1A] text-sm leading-snug line-clamp-2 mb-2 hover:text-[#C9A96E] transition-colors"
                      >
                        {item.name}
                      </Link>
                    ) : (
                      <p className="font-medium text-[#9A9A9A] text-sm leading-snug line-clamp-2 mb-2">
                        {item.name}
                      </p>
                    )}
                    <p className="font-semibold text-[#1A1A1A] mb-4">{formatPrice(item.price)}</p>

                    {/* Sizes available */}
                    {item.sizes?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {item.sizes.map(size => (
                          <span
                            key={size}
                            className="px-2 py-0.5 text-xs border border-[#E8E2DA] text-[#9A9A9A]"
                          >
                            {size}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-auto flex gap-2">
                      {/* Requirement 1: navigate to product page to pick a size.
                          Requirement 2: button disabled when item is unavailable. */}
                      <button
                        onClick={() => !isUnavailable && handleGoToProduct(item.product_id)}
                        disabled={isUnavailable}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium tracking-widest uppercase border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-[#1A1A1A] text-white border-[#1A1A1A] hover:bg-[#C9A96E] hover:border-[#C9A96E]"
                      >
                        <ShoppingBag size={13} />
                        {isUnavailable ? 'Unavailable' : 'Select Size'}
                      </button>
                      <button
                        onClick={() => handleRemove(item.product_id, item.name)}
                        className="w-10 flex items-center justify-center border border-[#E8E2DA] text-[#9A9A9A] hover:bg-[#E05252] hover:border-[#E05252] hover:text-white transition-colors"
                        title="Remove"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
