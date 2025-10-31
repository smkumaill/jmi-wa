import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export interface Skill {
  id: number;
  name: string;
}

export interface SkillsState {
  mustHave: Skill[];
  niceToHave: Skill[];
  loading: boolean;
  error: string | null;
}

const initialState: SkillsState = {
  mustHave: [],
  niceToHave: [],
  loading: false,
  error: null,
};

// Fetch skills from backend using skill area ID
export const fetchSkills = createAsyncThunk(
  'skills/fetchSkills',
  async (skillAreaId: number) => {
    const res = await fetch(`http://localhost:8000/api/v1/skills/by-discipline/${skillAreaId}/lazy?limit=200`);
    if (!res.ok) throw new Error('Failed to fetch skills');
    const response = await res.json();
    const skills = response.data?.skills || []; // Extract skills from the lazy endpoint response
    return {
      mustHave: skills,
      niceToHave: skills,
    };
  }
);

const skillsSlice = createSlice({
  name: 'skills',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSkills.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSkills.fulfilled, (state, action) => {
        state.loading = false;
        state.mustHave = action.payload.mustHave;
        state.niceToHave = action.payload.niceToHave;
      })
      .addCase(fetchSkills.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch skills';
      });
  },
});

export default skillsSlice.reducer;
