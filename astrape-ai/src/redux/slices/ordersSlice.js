import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest } from '../../utils/api';

const initialState = {
  orders: [],
  currentOrder: null,
  allOrders: [],
  totalOrders: 0,
  currentPage: 1,
  totalPages: 1,
  isLoading: false,
  error: null,
  orderStatuses: ['Pending', 'Shipped', 'Delivered', 'Cancelled'],
  adminOrders: [],
  adminOrdersLoading: false,
  adminOrdersError: null,
  dailyEarnings: [],
  dailyEarningsLoading: false,
  dailyEarningsError: null,
};

export const createOrder = createAsyncThunk(
  'orders/create',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'post', url: '/orders', data: payload });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to place order';
      const code = err?.response?.data?.code;
      return rejectWithValue({ message, code });
    }
  }
);

export const fetchOrders = createAsyncThunk(
  'orders/fetchUser',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'get', url: '/orders', params });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch orders';
      return rejectWithValue(message);
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'get', url: `/orders/${id}` });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch order';
      return rejectWithValue(message);
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'put', url: `/orders/${id}/status`, data: { status } });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to update order status';
      return rejectWithValue(message);
    }
  }
);

export const fetchAllOrders = createAsyncThunk(
  'orders/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'get', url: '/orders/admin', params });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch all orders';
      return rejectWithValue(message);
    }
  }
);

export const fetchDailyEarnings = createAsyncThunk(
  'orders/fetchDailyEarnings',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await apiRequest({ method: 'get', url: '/orders/admin/daily-earnings', params });
      return data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch daily earnings';
      return rejectWithValue(message);
    }
  }
);

function adaptOrder(apiOrder) {
  if (!apiOrder) return apiOrder;
  return {
    id: apiOrder._id || apiOrder.id,
    _id: apiOrder._id || apiOrder.id,
    status: apiOrder.status,
    items: apiOrder.items || [],
    totalAmount: apiOrder.totalAmount,
    shippingAddress: apiOrder.shippingAddress,
    user: apiOrder.user,
    createdAt: apiOrder.createdAt,
    updatedAt: apiOrder.updatedAt,
  };
}

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create order
      .addCase(createOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        const order = adaptOrder(action.payload);
        state.orders.unshift(order);
        state.currentOrder = order;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch user orders
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        const payload = Array.isArray(action.payload) ? action.payload : (action.payload.orders || []);
        state.orders = payload.map(adaptOrder);
        state.totalOrders = state.orders.length;
        state.currentPage = 1;
        state.totalPages = 1;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch order by ID
      .addCase(fetchOrderById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentOrder = adaptOrder(action.payload);
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update order status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const order = adaptOrder(action.payload);
        const matchId = (o) => (o.id ?? o._id) === (order.id ?? order._id);

        const orderIndex = state.orders.findIndex(matchId);
        if (orderIndex !== -1) {
          state.orders[orderIndex] = order;
        }

        if (state.currentOrder && matchId(state.currentOrder)) {
          state.currentOrder = order;
        }
      })
      // Fetch all orders (admin)
      .addCase(fetchAllOrders.pending, (state) => {
        state.adminOrdersLoading = true;
        state.adminOrdersError = null;
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.adminOrdersLoading = false;
        const payload = Array.isArray(action.payload) ? action.payload : (action.payload.orders || []);
        state.adminOrders = payload.map(adaptOrder);
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.adminOrdersLoading = false;
        state.adminOrdersError = action.payload;
      })
      // Fetch daily earnings
      .addCase(fetchDailyEarnings.pending, (state) => {
        state.dailyEarningsLoading = true;
        state.dailyEarningsError = null;
      })
      .addCase(fetchDailyEarnings.fulfilled, (state, action) => {
        state.dailyEarningsLoading = false;
        state.dailyEarnings = action.payload.data || [];
      })
      .addCase(fetchDailyEarnings.rejected, (state, action) => {
        state.dailyEarningsLoading = false;
        state.dailyEarningsError = action.payload;
      });
  },
});

export const { clearCurrentOrder, clearError } = ordersSlice.actions;
export default ordersSlice.reducer;
