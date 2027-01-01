import { createContext, useContext, useState, type PropsWithChildren } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextValue = {
  cartItems: readonly CartItem[];
  addToCart: (product: Product) => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: PropsWithChildren) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  function addToCart(product: Product) {
    setCartItems((items) => {
      const existing = items.find((item) => item.product.id === product.id);
      if (!existing) return [...items, { product, count: 1 }];

      return items.map((item) =>
        item.product.id === product.id ? { ...item, count: item.count + 1 } : item
      );
    });
  }

  function getProductCount(productId: string) {
    return cartItems.find((item) => item.product.id === productId)?.count ?? 0;
  }

  return (
    <CartContext.Provider value={{ cartItems, addToCart, getProductCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider.');
  return cart;
}
