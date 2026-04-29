import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], itemCount: 0, total: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const res = await api.getCart();
      setCart(res.data);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
    }
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    setLoading(true);
    try {
      await api.addToCart(productId, quantity);
      await fetchCart();
    } finally { setLoading(false); }
  };

  const updateQuantity = async (productId, quantity) => {
    setLoading(true);
    try {
      await api.updateCartItem(productId, quantity);
      await fetchCart();
    } finally { setLoading(false); }
  };

  const removeItem = async (productId) => {
    setLoading(true);
    try {
      await api.removeFromCart(productId);
      await fetchCart();
    } finally { setLoading(false); }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      await api.clearCart();
      await fetchCart();
    } finally { setLoading(false); }
  };

  const placeOrder = async (details) => {
    const res = await api.placeOrder(details);
    await fetchCart();
    return res.data;
  };

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateQuantity, removeItem, clearCart, placeOrder, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
