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
  const [loadingCart, setLoadingCart] = useState(false);

  const loadCart = async () => {
    const token = localStorage.getItem("token");

    if (!isLoggedIn || !token) {
      setCart(emptyCart);
      return;
    }

    try {
      setLoadingCart(true);

      const data = await cartService.getCart();

      console.log("LOAD CART THÀNH CÔNG:", data);

      setCart(data || emptyCart);
    } catch (error) {
      console.error("Lỗi tải giỏ hàng:", error);

      setCart(emptyCart);
    } finally {
      setLoadingCart(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [isLoggedIn, user?.id]);

  const addToCart = async (productId, quantity = 1) => {
    const token = localStorage.getItem("token");

    console.log("CART CONTEXT ADD:", {
      productId,
      quantity,
      hasToken: !!token,
      isLoggedIn,
      user,
    });

    if (!token) {
      throw new Error("Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.");
    }

    const data = await cartService.addItem(
      Number(productId),
      Number(quantity),
    );

    console.log("ADD CART THÀNH CÔNG:", data);

    setCart(data || emptyCart);

    return data;
  };

  const updateQuantity = async (cartItemId, quantity) => {
    const data = await cartService.updateItem(
      cartItemId,
      Number(quantity),
    );

    setCart(data || emptyCart);

    return data;
  };

  const removeFromCart = async (cartItemId) => {
    const data = await cartService.removeItem(cartItemId);

    setCart(data || emptyCart);

    return data;
  };

  const clearCart = async () => {
    const data = await cartService.clearCart();

    setCart(data || emptyCart);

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