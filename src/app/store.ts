import { configureStore } from '@reduxjs/toolkit';
import skillsReducer from './skillsSlice';
import candidatesReducer from './candidatesSlice';
import jobsReducer from './jobsSlice';
import industriesReducer from './industriesSlice';
import educationLevelsReducer from './educationLevelsSlice';

export const store = configureStore({
  reducer: {
    skills: skillsReducer,
    candidates: candidatesReducer,
    jobs: jobsReducer,
    industries: industriesReducer,
    educationLevels: educationLevelsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
