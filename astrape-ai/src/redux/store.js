import { combineReducers, configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import cartSlice from './slices/cartSlice';
import itemsSlice from './slices/itemsSlice';
import ordersSlice from './slices/ordersSlice';
import addressSlice from './slices/addressSlice';
import { persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { FLUSH, PAUSE, PERSIST, persistReducer as persistReducerFunction, PURGE, REGISTER, REHYDRATE } from "redux-persist";



const persistConfig={
  key:"root",
  version:1,
  storage,
}

const rootReducers = combineReducers({
    auth: authSlice,
    cart: cartSlice,
    items: itemsSlice,
    orders: ordersSlice,
    address: addressSlice,
});

const persistedReducer=  persistReducerFunction(persistConfig,rootReducers)

const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});


export default store;
