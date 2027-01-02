import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import { supabase } from '../../utils/supabase';

type CartContextValue = {
  cartItems: readonly CartItem[];
  totalItems: number;
  totalAmount: number;
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function lineTotalPaise({ product, count }: CartItem) {
  return Math.round(product.price * 100) * count;
}

export function CartProvider({ children }: PropsWithChildren) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!supabase) return;

    // Keep a guest's basket on sign-in, but never carry it between accounts.
    let previousId: string | undefined;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const nextId = session?.user.id;
      if (event === 'SIGNED_OUT' || (previousId && nextId && previousId !== nextId)) {
        setCartItems([]);
      }
      previousId = nextId;
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const totalItems = cartItems.reduce((sum, item) => sum + item.count, 0);
  // Sum in paise so fractional rupees don't accumulate rounding errors.
  const totalPaise = cartItems.reduce((sum, item) => sum + lineTotalPaise(item), 0);
  const totalAmount = totalPaise / 100;

  function addToCart(product: Product) {
    setCartItems((items) => {
      const existing = items.find((item) => item.product.id === product.id);
      if (!existing) return [...items, { product, count: 1 }];

      return items.map((item) =>
        item.product.id === product.id ? { ...item, count: item.count + 1 } : item
      );
    });
  }

  function decrementQuantity(productId: string) {
    setCartItems((items) => {
      const existing = items.find((item) => item.product.id === productId);
      if (!existing) return items;
      if (existing.count === 1) {
        return items.filter((item) => item.product.id !== productId);
      }

      return items.map((item) =>
        item.product.id === productId ? { ...item, count: item.count - 1 } : item
      );
    });
  }

  function removeFromCart(productId: string) {
    setCartItems((items) => items.filter((item) => item.product.id !== productId));
  }

  function clearCart() {
    setCartItems([]);
  }

  function getProductCount(productId: string) {
    return cartItems.find((item) => item.product.id === productId)?.count ?? 0;
  }

  return (
    <CartContext.Provider
      value={{
        cartItems, totalItems, totalAmount, addToCart, decrementQuantity,
        removeFromCart, clearCart, getProductCount,
      }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider.');
  return cart;
}
