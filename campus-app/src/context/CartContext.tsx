import { createContext, useContext, useState, type PropsWithChildren } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextValue = {
  cartItems: readonly CartItem[];
  totalItems: number;
  totalAmount: number;
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: PropsWithChildren) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const totalItems = cartItems.reduce((sum, item) => sum + item.count, 0);
  // Sum in paise so fractional rupees don't accumulate rounding errors.
  const totalPaise = cartItems.reduce(
    (sum, { product, count }) => sum + Math.round(product.price * 100) * count,
    0
  );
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

  function getProductCount(productId: string) {
    return cartItems.find((item) => item.product.id === productId)?.count ?? 0;
  }

  return (
    <CartContext.Provider
      value={{ cartItems, totalItems, totalAmount, addToCart, decrementQuantity, getProductCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider.');
  return cart;
}
