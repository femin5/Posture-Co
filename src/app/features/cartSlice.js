
import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: [],

  reducers: {
    addToCart(state, action) {
      const product = action.payload;

      if (!product) return;

      const stock = Number(product.stock);

      if (!Number.isInteger(stock) || stock <= 0) {
        return;
      }

      const existingItem = state.find(
        (item) => String(item.id) === String(product.id)
      );

      const quantityToAdd = Number.isInteger(product.quantity)
        ? product.quantity
        : 1;

      if (quantityToAdd <= 0) return;

      if (existingItem) {
        existingItem.stock = stock;

        existingItem.quantity = Math.min(
          existingItem.quantity + quantityToAdd,
          stock
        );
      } else {
        state.push({
          ...product,
          stock,
          quantity: Math.min(quantityToAdd, stock),
        });
      }
    },

    updateQuantity(state, action) {
      const { id, quantity } = action.payload;

      const item = state.find(
        (product) => String(product.id) === String(id)
      );

      if (!item) return;

      if (!Number.isInteger(quantity) || quantity <= 0) {
        return state.filter(
          (product) => String(product.id) !== String(id)
        );
      }

      const stock = Number(item.stock);

      if (!Number.isInteger(stock) || stock <= 0) {
        return state.filter(
          (product) => String(product.id) !== String(id)
        );
      }

      item.quantity = Math.min(quantity, stock);
    },

    removeFromCart(state, action) {
      return state.filter(
        (product) =>
          String(product.id) !== String(action.payload)
      );
    },

    clearCart() {
      return [];
    },

    restoreCart(state, action) {
      return Array.isArray(action.payload)
        ? action.payload
        : [];
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  restoreCart,
} = cartSlice.actions;

export default cartSlice.reducer;
