import { configureStore } from '@reduxjs/toolkit';
import skillsReducer from './skillsSlice';
import candidatesReducer from './candidatesSlice';
import jobsReducer from './jobsSlice';
import industriesReducer from './industriesSlice';
import educationLevelsReducer from './educationLevelsSlice';
import professionalDisciplinesReducer from './professionalDisciplinesSlice';

export const store = configureStore({
  reducer: {
    skills: skillsReducer,
    candidates: candidatesReducer,
    jobs: jobsReducer,
    industries: industriesReducer,
    educationLevels: educationLevelsReducer,
    professionalDisciplines: professionalDisciplinesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
