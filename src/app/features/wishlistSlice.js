
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,

  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload;

      if (!product) return;

      const existingProduct = state.items.find(
        (item) => String(item.id) === String(product.id)
      );

      if (existingProduct) {
        state.items = state.items.filter(
          (item) => String(item.id) !== String(product.id)
        );
      } else {
        state.items.push(product);
      }
    },

    removeFromWishlist: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    clearWishlist: (state) => {
      state.items = [];
    },

    restoreWishlist: (state, action) => {
      state.items = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
  },
});

export const {
  toggleWishlist,
  removeFromWishlist,
  clearWishlist,
  restoreWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
