import { configureStore } from '@reduxjs/toolkit';
import skillsReducer from './skillsSlice';
import candidatesReducer from './candidatesSlice';

export const store = configureStore({
  reducer: {
    skills: skillsReducer,
    candidates: candidatesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
