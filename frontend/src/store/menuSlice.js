import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { errorText } from "../api";

export const fetchMenu = createAsyncThunk("menu/fetch", async () => {
  const [items, cats] = await Promise.all([api.get("/menu/items/"), api.get("/menu/categories/")]);
  return { items: items.data, categories: cats.data };
});

export const saveItem = createAsyncThunk("menu/save", async (item, { dispatch, rejectWithValue }) => {
  try {
    if (item.id) await api.put(`/menu/items/${item.id}/`, item);
    else await api.post("/menu/items/", item);
    dispatch(fetchMenu());
  } catch (e) {
    return rejectWithValue(errorText(e));
  }
});

export const deleteItem = createAsyncThunk("menu/delete", async (id, { dispatch, rejectWithValue }) => {
  try {
    await api.delete(`/menu/items/${id}/`);
    dispatch(fetchMenu());
  } catch (e) {
    return rejectWithValue(errorText(e));
  }
});

export const addCategory = createAsyncThunk("menu/addCategory", async (name, { dispatch, rejectWithValue }) => {
  try {
    await api.post("/menu/categories/", { name });
    dispatch(fetchMenu());
  } catch (e) {
    return rejectWithValue(errorText(e));
  }
});

const menuSlice = createSlice({
  name: "menu",
  initialState: { items: [], categories: [], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchMenu.pending, (s) => { s.loading = true; })
      .addCase(fetchMenu.fulfilled, (s, a) => { s.loading = false; s.items = a.payload.items; s.categories = a.payload.categories; })
      .addCase(fetchMenu.rejected, (s) => { s.loading = false; });
  },
});

export default menuSlice.reducer;
