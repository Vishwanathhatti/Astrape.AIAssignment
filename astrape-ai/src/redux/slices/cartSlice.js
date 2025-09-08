import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest } from '../../utils/api';

const initialState = {
  items: [],
  totalQuantity: 0,
  totalAmount: 0,
  isLoading: false,
  error: null,
};

function adaptCart(apiCart) {
  if (!apiCart) return { items: [], totalQuantity: 0, totalAmount: 0 };
  const items = (apiCart.items || []).map((entry) => {
    const product = entry.item || {};
    const quantity = entry.quantity || 0;
    const price = product.price || 0;
    return {
      id: product._id || product.id,
      _id: product._id || product.id,
      name: product.name,
      description: product.description,
      price,
      image: product.image,
      category: product.category,
      stock: product.stock,
      quantity,
      totalPrice: price * quantity,
    };
  });
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce((sum, i) => sum + i.totalPrice, 0);
  return { items, totalQuantity, totalAmount };
}

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const data = await apiRequest({ method: 'get', url: '/cart' });
    return data;
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Failed to fetch cart');
  }
});

export const addToCartServer = createAsyncThunk('cart/add', async ({ itemId, quantity = 1 }, { rejectWithValue }) => {
  try {
    const data = await apiRequest({ method: 'post', url: '/cart/add', data: { itemId, quantity } });
    return data;
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Failed to add to cart');
  }
});

export const updateCartItemServer = createAsyncThunk('cart/update', async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const data = await apiRequest({ method: 'put', url: `/cart/update/${itemId}`, data: { quantity } });
    return data;
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Failed to update cart item');
  }
});

export const removeCartItemServer = createAsyncThunk('cart/remove', async (itemId, { rejectWithValue }) => {
  try {
    const data = await apiRequest({ method: 'delete', url: `/cart/remove/${itemId}` });
    return data;
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Failed to remove cart item');
  }
});

export const clearCartServer = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  try {
    const data = await apiRequest({ method: 'delete', url: '/cart/clear' });
    return data;
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Failed to clear cart');
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        const adapted = adaptCart(action.payload);
        state.items = adapted.items;
        state.totalQuantity = adapted.totalQuantity;
        state.totalAmount = adapted.totalAmount;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(addToCartServer.fulfilled, (state, action) => {
        const adapted = adaptCart(action.payload);
        state.items = adapted.items;
        state.totalQuantity = adapted.totalQuantity;
        state.totalAmount = adapted.totalAmount;
      })
      .addCase(updateCartItemServer.fulfilled, (state, action) => {
        const adapted = adaptCart(action.payload);
        state.items = adapted.items;
        state.totalQuantity = adapted.totalQuantity;
        state.totalAmount = adapted.totalAmount;
      })
      .addCase(removeCartItemServer.fulfilled, (state, action) => {
        const adapted = adaptCart(action.payload);
        state.items = adapted.items;
        state.totalQuantity = adapted.totalQuantity;
        state.totalAmount = adapted.totalAmount;
      })
      .addCase(clearCartServer.fulfilled, (state) => {
        state.items = [];
        state.totalQuantity = 0;
        state.totalAmount = 0;
      });
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
