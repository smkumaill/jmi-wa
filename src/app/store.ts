import { configureStore } from '@reduxjs/toolkit';
import skillsReducer from './skillsSlice';
import candidatesReducer from './candidatesSlice';
import jobsReducer from './jobsSlice';

export const store = configureStore({
  reducer: {
    skills: skillsReducer,
    candidates: candidatesReducer,
    jobs: jobsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
