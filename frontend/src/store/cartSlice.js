import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: { lines: {} }, // { [itemId]: {item, quantity} }
  reducers: {
    addToCart(state, { payload: item }) {
      const line = state.lines[item.id];
      if (line) line.quantity = Math.min(line.quantity + 1, item.stock);
      else state.lines[item.id] = { item, quantity: 1 };
    },
    decrement(state, { payload: id }) {
      const line = state.lines[id];
      if (!line) return;
      line.quantity -= 1;
      if (line.quantity <= 0) delete state.lines[id];
    },
    removeFromCart(state, { payload: id }) {
      delete state.lines[id];
    },
    clearCart(state) {
      state.lines = {};
    },
  },
});

export const { addToCart, decrement, removeFromCart, clearCart } = cartSlice.actions;
export const selectCartCount = (s) => Object.values(s.cart.lines).reduce((n, l) => n + l.quantity, 0);
export const selectCartTotal = (s) => Object.values(s.cart.lines).reduce((n, l) => n + l.quantity * Number(l.item.price), 0);
export default cartSlice.reducer;
