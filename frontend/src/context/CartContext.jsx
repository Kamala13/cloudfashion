import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { cartApi } from "../api/endpoints";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0 });
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({ items: [], subtotal: 0 });
      return;
    }
    setLoading(true);
    try {
      const { data } = await cartApi.get();
      setCart(data);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function addItem(productId, quantity = 1) {
    const existing = cart.items.find((i) => i.product.id === productId);
    const newQty = (existing?.quantity || 0) + quantity;
    const { data } = await cartApi.upsertItem(productId, newQty);
    setCart(data);
  }

  async function setQuantity(productId, quantity) {
    if (quantity <= 0) return removeItem(productId);
    const { data } = await cartApi.upsertItem(productId, quantity);
    setCart(data);
  }

  async function removeItem(productId) {
    const { data } = await cartApi.removeItem(productId);
    setCart(data);
  }

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, loading, itemCount, addItem, setQuantity, removeItem, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
