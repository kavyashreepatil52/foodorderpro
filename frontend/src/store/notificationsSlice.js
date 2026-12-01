import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../api";

export const fetchNotifications = createAsyncThunk("notifications/fetch", async () => (await api.get("/notifications/")).data);
export const markAllRead = createAsyncThunk("notifications/readAll", async () => { await api.post("/notifications/read-all/"); });

const slice = createSlice({
  name: "notifications",
  initialState: { list: [] },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchNotifications.fulfilled, (s, a) => { s.list = a.payload; })
      .addCase(markAllRead.fulfilled, (s) => { s.list = s.list.map((n) => ({ ...n, is_read: true })); });
  },
});

export default slice.reducer;
