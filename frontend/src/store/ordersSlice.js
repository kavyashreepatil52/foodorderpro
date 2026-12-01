import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { errorText } from "../api";

export const fetchOrders = createAsyncThunk("orders/fetch", async (status) => {
  const { data } = await api.get("/orders/", { params: status ? { status } : {} });
  return data;
});

export const placeOrder = createAsyncThunk("orders/place", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/orders/", payload);
    return data;
  } catch (e) {
    return rejectWithValue(errorText(e));
  }
});

export const updateStatus = createAsyncThunk("orders/status", async ({ id, status }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/orders/${id}/status/`, { status });
    return data;
  } catch (e) {
    return rejectWithValue(errorText(e));
  }
});

export const cancelOrder = createAsyncThunk("orders/cancel", async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/orders/${id}/cancel/`);
    return data;
  } catch (e) {
    return rejectWithValue(errorText(e));
  }
});

const replace = (s, o) => { s.list = s.list.map((x) => (x.id === o.id ? o : x)); };

const ordersSlice = createSlice({
  name: "orders",
  initialState: { list: [], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchOrders.pending, (s) => { s.loading = s.list.length === 0; })
      .addCase(fetchOrders.fulfilled, (s, a) => { s.loading = false; s.list = a.payload; })
      .addCase(fetchOrders.rejected, (s) => { s.loading = false; })
      .addCase(placeOrder.fulfilled, (s, a) => { s.list.unshift(a.payload); })
      .addCase(updateStatus.fulfilled, (s, a) => replace(s, a.payload))
      .addCase(cancelOrder.fulfilled, (s, a) => replace(s, a.payload));
  },
});

export default ordersSlice.reducer;
