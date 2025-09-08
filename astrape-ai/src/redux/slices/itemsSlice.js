import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest } from '../../utils/api';

const initialState = {
  items: [],
  currentItem: null,
  totalItems: 0,
  currentPage: 1,
  totalPages: 1,
  isLoading: false,
  error: null,
  filters: {
    search: '',
    category: '',
    sort: 'newest',
  },
};

export const fetchItems = createAsyncThunk(
  'items/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'get', url: '/items', params });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch items';
      return rejectWithValue(message);
    }
  }
);

export const fetchItemById = createAsyncThunk(
  'items/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'get', url: `/items/${id}` });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch item';
      return rejectWithValue(message);
    }
  }
);

export const createItem = createAsyncThunk(
  'items/create',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'post', url: '/items', data: payload });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to create item';
      return rejectWithValue(message);
    }
  }
);

export const updateItem = createAsyncThunk(
  'items/update',
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'put', url: `/items/${id}` , data: payload });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to update item';
      return rejectWithValue(message);
    }
  }
);

export const deleteItem = createAsyncThunk(
  'items/delete',
  async (id, { rejectWithValue }) => {
    try {
      await apiRequest({ method: 'delete', url: `/items/${id}` });
      return id;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to delete item';
      return rejectWithValue(message);
    }
  }
);

function adaptItem(apiItem) {
  if (!apiItem) return apiItem;
  return {
    id: apiItem._id || apiItem.id,
    _id: apiItem._id || apiItem.id,
    name: apiItem.name,
    description: apiItem.description,
    price: apiItem.price,
    category: apiItem.category,
    image: apiItem.image,
    stock: apiItem.stock,
    featured: apiItem.featured || false,
  };
}

const itemsSlice = createSlice({
  name: 'items',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentItem: (state) => {
      state.currentItem = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch items
      .addCase(fetchItems.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.isLoading = false;
        const payload = Array.isArray(action.payload) ? action.payload : (action.payload.items || []);
        state.items = payload.map(adaptItem);
        state.totalItems = state.items.length;
        state.currentPage = 1;
        state.totalPages = 1;
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch item by ID
      .addCase(fetchItemById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchItemById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentItem = adaptItem(action.payload);
      })
      .addCase(fetchItemById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create item
      .addCase(createItem.fulfilled, (state, action) => {
        state.items.unshift(adaptItem(action.payload));
        state.totalItems += 1;
      })
      // Update item
      .addCase(updateItem.fulfilled, (state, action) => {
        const updated = adaptItem(action.payload);
        const index = state.items.findIndex(item => (item.id || item._id) === (updated.id || updated._id));
        if (index !== -1) {
          state.items[index] = updated;
        }
        if (state.currentItem && (state.currentItem.id === updated.id || state.currentItem._id === updated._id)) {
          state.currentItem = updated;
        }
      })
      // Delete item
      .addCase(deleteItem.fulfilled, (state, action) => {
        state.items = state.items.filter(item => (item.id ?? item._id) !== action.payload);
        state.totalItems = Math.max(0, state.totalItems - 1);
        if (state.currentItem && (state.currentItem.id === action.payload || state.currentItem._id === action.payload)) {
          state.currentItem = null;
        }
      });
  },
});

export const { setFilters, clearCurrentItem, clearError } = itemsSlice.actions;
export default itemsSlice.reducer;
