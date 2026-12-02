import { configureStore } from "@reduxjs/toolkit";

import cartReducer, {
  clearCart,
  restoreCart,
} from "./features/cartSlice";

import authReducer from "./features/authSlice";

import wishlistReducer, {
  clearWishlist,
  restoreWishlist,
} from "./features/wishlistSlice";

function getSavedUser() {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

function getUserId(user) {
  return user?.id == null ? null : String(user.id);
}

function getStorageKey(type, userId) {
  return `postureco-${type}-${userId}`;
}

function loadUserData(type, userId) {
  if (!userId) return [];

  try {
    const saved = localStorage.getItem(
      getStorageKey(type, userId)
    );

    const data = saved ? JSON.parse(saved) : [];

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

const savedUser = getSavedUser();
const savedUserId = getUserId(savedUser);

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
  },

  preloadedState: {
    auth: {
      user: savedUser,
      isAuthenticated: Boolean(savedUserId),
    },

    cart: loadUserData("cart", savedUserId),

    wishlist: {
      items: loadUserData("wishlist", savedUserId),
    },
  },
});

let previousUserId = savedUserId;
let handlingUserChange = false;

store.subscribe(() => {
  if (handlingUserChange) return;

  const state = store.getState();

  const currentUserId = state.auth.isAuthenticated
    ? getUserId(state.auth.user)
    : null;

  if (currentUserId !== previousUserId) {
    previousUserId = currentUserId;
    handlingUserChange = true;

    try {
      store.dispatch(clearCart());
      store.dispatch(clearWishlist());

      if (currentUserId) {
        store.dispatch(
          restoreCart(loadUserData("cart", currentUserId))
        );

        store.dispatch(
          restoreWishlist(
            loadUserData("wishlist", currentUserId)
          )
        );
      }
    } finally {
      handlingUserChange = false;
    }

    const updatedState = store.getState();

    if (currentUserId) {
      try {
        localStorage.setItem(
          getStorageKey("cart", currentUserId),
          JSON.stringify(updatedState.cart)
        );

        localStorage.setItem(
          getStorageKey("wishlist", currentUserId),
          JSON.stringify(updatedState.wishlist.items)
        );
      } catch (error) {
        console.error("Could not save user data:", error);
      }
    }

    return;
  }

  if (!currentUserId) return;

  try {
    localStorage.setItem(
      getStorageKey("cart", currentUserId),
      JSON.stringify(state.cart)
    );

    localStorage.setItem(
      getStorageKey("wishlist", currentUserId),
      JSON.stringify(state.wishlist.items)
    );
  } catch (error) {
    console.error("Could not save cart or wishlist:", error);
  }
});