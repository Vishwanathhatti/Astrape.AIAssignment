import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest } from '../../utils/api';

// Async thunks for address operations
export const fetchAddresses = createAsyncThunk(
  'address/fetchAddresses',
  async (_, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'get', url: '/addresses' });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch addresses';
      return rejectWithValue(message);
    }
  }
);

export const createAddress = createAsyncThunk(
  'address/createAddress',
  async (addressData, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'post', url: '/addresses', data: addressData });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to create address';
      return rejectWithValue(message);
    }
  }
);

export const updateAddress = createAsyncThunk(
  'address/updateAddress',
  async ({ id, addressData }, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'put', url: `/addresses/${id}`, data: addressData });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to update address';
      return rejectWithValue(message);
    }
  }
);

export const deleteAddress = createAsyncThunk(
  'address/deleteAddress',
  async (id, { rejectWithValue }) => {
    try {
      await apiRequest({ method: 'delete', url: `/addresses/${id}` });
      return id;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to delete address';
      return rejectWithValue(message);
    }
  }
);

// Helper function to adapt backend address data
const adaptAddress = (address) => ({
  ...address,
  id: address._id || address.id,
});

const initialState = {
  addresses: [],
  defaultAddress: null,
  isLoading: false,
  error: null,
};

const addressSlice = createSlice({
  name: 'address',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearAddresses: (state) => {
      state.addresses = [];
      state.defaultAddress = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch addresses
      .addCase(fetchAddresses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addresses = action.payload.map(adaptAddress);
        state.defaultAddress = state.addresses.find(addr => addr.isDefault) || null;
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create address
      .addCase(createAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        const newAddress = adaptAddress(action.payload);
        state.addresses.push(newAddress);
        if (newAddress.isDefault) {
          state.defaultAddress = newAddress;
        }
      })
      .addCase(createAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Update address
      .addCase(updateAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedAddress = adaptAddress(action.payload);
        const index = state.addresses.findIndex(addr => addr.id === updatedAddress.id);
        if (index !== -1) {
          state.addresses[index] = updatedAddress;
        }
        if (updatedAddress.isDefault) {
          state.defaultAddress = updatedAddress;
        }
      })
      .addCase(updateAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Delete address
      .addCase(deleteAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addresses = state.addresses.filter(addr => addr.id !== action.payload);
        if (state.defaultAddress && state.defaultAddress.id === action.payload) {
          state.defaultAddress = state.addresses.find(addr => addr.isDefault) || null;
        }
      })
      .addCase(deleteAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
  },
});

export const { clearError, clearAddresses } = addressSlice.actions;
export default addressSlice.reducer;
