import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export interface SkillsState {
  mustHave: string[];
  niceToHave: string[];
  loading: boolean;
  error: string | null;
}

const initialState: SkillsState = {
  mustHave: [],
  niceToHave: [],
  loading: false,
  error: null,
};

// Fetch skills from backend
export const fetchSkills = createAsyncThunk(
  'skills/fetchSkills',
  async (type: string) => {
    const res = await fetch(`http://localhost:8000/api/v1/options/skills/${type}`);
    if (!res.ok) throw new Error('Failed to fetch skills');
    const skills = await res.json(); // returns a list of strings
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
