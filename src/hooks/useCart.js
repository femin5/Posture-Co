
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} from "../app/features/cartSlice";

function useCart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  const cartItems = useSelector((state) => state.cart);

  const addItem = (product) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    dispatch(addToCart(product));
  };

  const updateItemQuantity = (id, quantity) => {
    const item = cartItems.find(
      (product) => product.id === id
    );

    if (!item || !Number.isInteger(quantity)) return;

    if (quantity <= 0) {
      dispatch(removeFromCart(id));
      return;
    }

    const stock = Number(item.stock);

    if (Number.isFinite(stock)) {
      if (stock <= 0) return;
      quantity = Math.min(quantity, stock);
    }

    dispatch(updateQuantity({ id, quantity }));
  };

  const removeItem = (id) => {
    dispatch(removeFromCart(id));
  };

  const emptyCart = () => {
    dispatch(clearCart());
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const uniqueItemCount = cartItems.length;

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const isCartEmpty = cartItems.length === 0;

  return {
    cartItems,
    cartCount,
    uniqueItemCount,
    cartTotal,
    isCartEmpty,
    addItem,
    updateItemQuantity,
    removeItem,
    emptyCart,
  };
}

export default useCart;
