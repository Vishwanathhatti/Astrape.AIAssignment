import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { apiRequest } from "../../utils/api";
import { clearCartServer, clearCart } from "./cartSlice";

const initialState = {
  isLoading: false,
  user: null,
  error: null,
  isAuthenticated: false,
};

export const signupUser = createAsyncThunk(
  "auth/signup",
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: "post", url: "/auth/signup", data: { name, email, password } });
      if (data?.token) localStorage.setItem("token", data.token);
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || "Signup failed";
      return rejectWithValue(message);
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: "post", url: "/auth/login", data: { email, password } });
      if (data?.token) localStorage.setItem("token", data.token);
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || "Login failed";
      return rejectWithValue(message);
    }
  }
);

export const fetchMe = createAsyncThunk(
  "auth/me",
  async (_, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: "get", url: "/auth/me" });
      return data || null;
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to fetch profile";
      return rejectWithValue(message);
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { dispatch }) => {
    localStorage.removeItem("token");
    dispatch(clearCart());
    dispatch(clearCartServer());
    return null;
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signupUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = { _id: action.payload._id, name: action.payload.name, email: action.payload.email, role: action.payload.role };
        state.isAuthenticated = !!action.payload?._id;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = { _id: action.payload._id, name: action.payload.name, email: action.payload.email, role: action.payload.role };
        state.isAuthenticated = !!action.payload?._id;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchMe.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
        state.isLoading = false;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
  