
import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./features/cartSlice";
import authReducer from "./features/authSlice";

const CART_STORAGE_KEY = "postureco-cart";

// Restore and validate the saved cart
function loadCart() {
  try {
    const savedCart = globalThis.localStorage.getItem(
      CART_STORAGE_KEY
    );

    if (!savedCart) {
      return [];
    }

    const cart = JSON.parse(savedCart);

    const isValidCart =
      Array.isArray(cart) &&
      cart.every(
        (item) =>
          item !== null &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.image === "string" &&
          Number.isFinite(item.price) &&
          item.price >= 0 &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
      );

    if (!isValidCart) {
      throw new TypeError(
        "Saved cart data has an invalid structure."
      );
    }

    return cart;
  } catch (error) {
    console.error(
      "Could not restore the saved cart:",
      error
    );

    return [];
  }
}

// Create the Redux store
export const store = configureStore({
  reducer: {
    cart: cartReducer,
    auth: authReducer,
  },

  preloadedState: {
    cart: loadCart(),
  },
});

// Automatically save cart changes
store.subscribe(() => {
  try {
    globalThis.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(store.getState().cart)
    );
  } catch (error) {
    console.error(
      "Could not save the cart:",
      error
    );
  }
});
