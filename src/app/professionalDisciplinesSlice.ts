import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export interface ProfessionalDiscipline {
  id: number;
  name: string;
  description?: string;
}

interface ProfessionalDisciplinesState {
  disciplines: ProfessionalDiscipline[];
  loading: boolean;
  error: string | null;
}

const initialState: ProfessionalDisciplinesState = {
  disciplines: [],
  loading: false,
  error: null
};

// Async thunk to fetch professional disciplines
export const fetchProfessionalDisciplines = createAsyncThunk(
  'professionalDisciplines/fetchProfessionalDisciplines',
  async (params?: { skip?: number; limit?: number; include_skills?: boolean }) => {
    const { skip = 0, limit = 100, include_skills = false } = params || {};
    const queryParams = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString(),
      include_skills: include_skills.toString()
    });
    
    const response = await fetch(`http://localhost:8000/api/v1/professional-disciplines?${queryParams}`);
    if (!response.ok) {
      throw new Error('Failed to fetch professional disciplines');
    }
    const data = await response.json();
    return data;
  }
);

const professionalDisciplinesSlice = createSlice({
  name: 'professionalDisciplines',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfessionalDisciplines.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProfessionalDisciplines.fulfilled, (state, action) => {
        state.loading = false;
        state.disciplines = action.payload;
      })
      .addCase(fetchProfessionalDisciplines.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch professional disciplines';
      });
  }
});

export const { clearError } = professionalDisciplinesSlice.actions;
export default professionalDisciplinesSlice.reducer;
