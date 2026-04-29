import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);

  const fetchWishlist = useCallback(async () => {
    try { const res = await api.getWishlist(); setWishlist(res.data); } catch (e) { console.error(e); }
  }, []);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const addToWishlist = async (productId) => {
    await api.addToWishlist(productId); await fetchWishlist();
  };
  const removeFromWishlist = async (productId) => {
    await api.removeFromWishlist(productId); await fetchWishlist();
  };
  const isInWishlist = (productId) => wishlist.some((p) => p.id === productId);

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
