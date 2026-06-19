import { createContext, useState, useEffect } from "react";
import {
  getCart,
  addToCart as addToCartService,
  removeFromCart as removeFromCartService,
  updateCartItem,
  clearCart as clearServiceCart,
} from "../services/cartService";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const reloadCart = async () => {
    const freshCart = await getCart();
    setCart(freshCart);
    return freshCart;
  };

  useEffect(() => {
    const handleLogin = async () => {
      try {
        await reloadCart();
      } catch (error) {
        console.error("Failed to reload cart after login", error);
      }
    };

    const handleLogout = () => setCart([]);

    window.addEventListener("auth:login", handleLogin);
    window.addEventListener("auth:logout", handleLogout);

    return () => {
      window.removeEventListener("auth:login", handleLogin);
      window.removeEventListener("auth:logout", handleLogout);
    };
  }, []);

  useEffect(() => {
    const loadCart = async () => {
      try {
        await reloadCart();
      } catch (error) {
        console.error("Failed to load cart", error);
      }
    };

    loadCart();
  }, []);

  const addToCart = async (product, quantity = 1) => {
    const updatedCart = await addToCartService(product, quantity);
    setCart(updatedCart);
    return updatedCart;
  };

  const removeFromCart = async (id) => {
    const updatedCart = await removeFromCartService(id);
    setCart(updatedCart);
    return updatedCart;
  };

  const updateQuantity = async (id, quantity) => {
    const updatedCart = await updateCartItem(id, quantity);
    setCart(updatedCart);
    return updatedCart;
  };

  const clearCart = async () => {
    await clearServiceCart();
    setCart([]);
    return [];
  };

  const resetCart = () => {
    setCart([]);
  };

  const cartCount = cart.length;
  const cartSubtotal = cart.reduce(
    (total, item) =>
      total + Number(item.product?.price ?? item.price ?? 0) * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        reloadCart,
        resetCart,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
