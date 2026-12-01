import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { errorText } from "../api";

const stored = localStorage.getItem("user");
const initialState = { user: stored ? JSON.parse(stored) : null, loading: false, error: null };

export const login = createAsyncThunk("auth/login", async (creds, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/auth/login/", creds);
    localStorage.setItem("access", data.access);
    localStorage.setItem("refresh", data.refresh);
    localStorage.setItem("user", JSON.stringify(data.user));
    return data.user;
  } catch (e) {
    return rejectWithValue(errorText(e));
  }
});

export const register = createAsyncThunk("auth/register", async (form, { dispatch, rejectWithValue }) => {
  try {
    await api.post("/auth/register/", form);
    await dispatch(login({ username: form.username, password: form.password })).unwrap();
  } catch (e) {
    return rejectWithValue(typeof e === "string" ? e : errorText(e));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      localStorage.clear();
      state.user = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(login.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; })
      .addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.payload || "Login failed"; })
      .addCase(register.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(register.fulfilled, (s) => { s.loading = false; })
      .addCase(register.rejected, (s, a) => { s.loading = false; s.error = a.payload || "Registration failed"; });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
