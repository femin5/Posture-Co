
import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",

  initialState: [],

  reducers: {
    addToCart(state, action) {
      const product = action.payload;

      const existingItem = state.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.push({
          ...product,
          quantity: 1,
        });
      }
    },

    updateQuantity(state, action) {
      const { id, quantity } = action.payload;

      const item = state.find(
        (product) => product.id === id
      );

      if (!item) return;

      if (quantity <= 0) {
        return state.filter(
          (product) => product.id !== id
        );
      }

      item.quantity = quantity;
    },

    removeFromCart(state, action) {
      return state.filter(
        (product) => product.id !== action.payload
      );
    },

    clearCart() {
      return [];
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
