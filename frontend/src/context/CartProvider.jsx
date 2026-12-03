import React, { useContext, useEffect, useState } from "react";
import UserContext from "./user.context";
import {
  addItemToCart,
  clearCart,
  getCartByUserId,
  removeItemFromCart,
} from "../services/cart.service";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import CartContext from "./CartContext";

const CartProvider = ({ children }) => {
  const { isLogin, userData } = useContext(UserContext);
  const [cart, setCart] = useState(null);

  const userId = userData?.user?.id || userData?.user?.userId;

  useEffect(() => {
    if (isLogin && userId) {
      loadUserCart(userId);
    } else {
      setCart(null);
    }
  }, [isLogin, userId]);

  const loadUserCart = async (id) => {
    try {
      const data = await getCartByUserId(id);
      setCart({ ...data });
    } catch (error) {
      console.error("Failed to load user cart:", error);
      setCart({ items: [] });
    }
  };

  const addItem = async (quantity, productId, next) => {
    try {
      if (!isLogin || !userId) {
        Swal.fire({
          title: "Not Logged In",
          html: `
            <div class="rounded-lg bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 border border-rose-200">
              Please login to add items to cart
            </div>
          `,
          icon: "error",
        });
        return;
      }

      const result = await addItemToCart(userId, productId, quantity);
      setCart({ ...result });
      if (next) {
        next();
      }
    } catch (error) {
      console.error("Error adding item to cart:", error);
      toast.error(
        error?.response?.data?.message || "Error adding product to cart"
      );
    }
  };

  const removeItem = async (itemId) => {
    if (!userId) return;
    try {
      await removeItemFromCart(userId, itemId);
      setCart((prev) =>
        prev
          ? {
              ...prev,
              items: (prev.items || []).filter(
                (item) => item.cartItemId !== itemId
              ),
            }
          : prev
      );
      toast.success("Item removed from cart");
    } catch (error) {
      console.error("Error removing item from cart:", error);
      toast.error(
        error?.response?.data?.message || "Failed to remove item from cart"
      );
    }
  };

  const clearUserCart = async () => {
    if (!userId) return;
    try {
      await clearCart(userId);
      setCart((prev) => (prev ? { ...prev, items: [] } : { items: [] }));
    } catch (error) {
      console.error("Error clearing cart:", error);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        setCart,
        addItem,
        removeItem,
        clearUserCart,
        refreshCart: () => userId && loadUserCart(userId),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;
