import {configureStore} from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';

/**
 * Redux Store Configuration
 * Combines all reducers
 */
const store = configureStore({
  reducer: {
    auth: authReducer,
    // Add more reducers here as needed
    // user: userReducer,
    // posts: postsReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false, // Disable for AsyncStorage
    }),
});

export default store;