import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext";
import cartService from "../services/cartService";

const CartContext = createContext(null);

const emptyCart = {
  cartId: null,
  items: [],
  totalQuantity: 0,
  totalAmount: 0,
};

export function CartProvider({ children }) {
  const { user, isLoggedIn } = useAuth();

  const [cart, setCart] = useState(emptyCart);
  const [loadingCart, setLoadingCart] =
    useState(false);

  const loadCart = async () => {
    if (!isLoggedIn) {
      setCart(emptyCart);
      return;
    }

    try {
      setLoadingCart(true);

      const data = await cartService.getCart();
      setCart(data);
    } catch (error) {
      console.error("Lỗi tải giỏ hàng:", error);
      setCart(emptyCart);
    } finally {
      setLoadingCart(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [isLoggedIn, user?.userId]);

  const addToCart = async (
    productId,
    quantity = 1,
  ) => {
    const data = await cartService.addItem(
      productId,
      quantity,
    );

    setCart(data);
    return data;
  };

  const updateQuantity = async (
    cartItemId,
    quantity,
  ) => {
    const data = await cartService.updateItem(
      cartItemId,
      quantity,
    );

    setCart(data);
    return data;
  };

  const removeFromCart = async (cartItemId) => {
    const data =
      await cartService.removeItem(cartItemId);

    setCart(data);
    return data;
  };

  const clearCart = async () => {
    const data = await cartService.clearCart();

    setCart(data);
    return data;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loadingCart,
        loadCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}