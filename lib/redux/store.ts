import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { authReducer } from './auth.slice';
import { userReducer } from './user.slice';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

// Auth persist config
// Key bumped so sessions written by the old mock login are discarded.
const authPersistConfig = {
  key: 'auth-v2',
  version: 1,
  storage,
  whitelist: ['token', 'refreshToken', 'user', 'role', 'isAuthenticated'],
};

// User persist config
const userPersistConfig = {
  key: 'user',
  version: 1,
  storage,
  whitelist: ['profile', 'skills', 'portfolio', 'savedJobs', 'recentlyViewed'],
};

export const store = configureStore({
  reducer: {
    auth: persistReducer(authPersistConfig, authReducer),
    user: persistReducer(userPersistConfig, userReducer),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Export typed useHooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T,>(selector: (state: RootState) => T) => useSelector(selector);

/** True once the persisted session has been loaded from storage. */
export const useAuthHydrated = () =>
  useSelector((state: RootState) => Boolean((state.auth as any)?._persist?.rehydrated));
