import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState({ items: [], count: 0 });
  // Set of product_ids for O(1) "is wishlisted?" checks in every ProductCard
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    // Requirement 4: clear all wishlist state when no user is logged in,
    // so hearts and the navbar badge reset between sessions.
    if (!user) {
      setWishlist({ items: [], count: 0 });
      setWishlistIds(new Set());
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get('/wishlist');
      setWishlist({ items: data.items, count: data.count });
      setWishlistIds(new Set(data.items.map(i => i.product_id)));
    } catch (err) {
      console.error('Wishlist fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Re-run whenever the logged-in user changes (login, logout, or tab switch)
  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const addToWishlist = async (productId) => {
    await api.post('/wishlist', { product_id: productId });
    await fetchWishlist();
  };

  const removeFromWishlist = async (productId) => {
    await api.delete(`/wishlist/${productId}`);
    await fetchWishlist();
  };

  // Toggle — used by ProductCard and ProductDetail.
  // Requirement 3: a 409 from POST means the item is already in the wishlist;
  // treat it as "already wishlisted" rather than an error so callers never
  // need to show an error toast for it.
  const toggleWishlist = async (productId) => {
    if (wishlistIds.has(productId)) {
      await removeFromWishlist(productId);
    } else {
      try {
        await addToWishlist(productId);
      } catch (err) {
        if (err.response?.status === 409) {
          // Already in wishlist — sync state silently
          await fetchWishlist();
        } else {
          throw err;
        }
      }
    }
  };

  const isWishlisted = (productId) => wishlistIds.has(productId);

  return (
    <WishlistContext.Provider value={{
      wishlist,
      wishlistIds,
      loading,
      fetchWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isWishlisted
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
