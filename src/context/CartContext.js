import React, { createContext, useState, useContext, useCallback } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("nb_cart")) || []; } catch { return []; }
  });

  const sync = (items) => {
    setCart(items);
    localStorage.setItem("nb_cart", JSON.stringify(items));
  };

  const addToCart = useCallback((product, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      const updated = existing
        ? prev.map(i => i.id === product.id ? { ...i, qty: i.qty + qty } : i)
        : [...prev, { ...product, qty }];
      localStorage.setItem("nb_cart", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart(prev => {
      const updated = prev.filter(i => i.id !== id);
      localStorage.setItem("nb_cart", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const changeQty = useCallback((id, delta) => {
    setCart(prev => {
      const updated = prev
        .map(i => i.id === id ? { ...i, qty: i.qty + delta } : i)
        .filter(i => i.qty > 0);
      localStorage.setItem("nb_cart", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    localStorage.removeItem("nb_cart");
  }, []);

  const cartCount   = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal   = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartSavings = cart.reduce((s, i) => s + ((i.originalPrice || i.price) - i.price) * i.qty, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, changeQty, clearCart, cartCount, cartTotal, cartSavings }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
