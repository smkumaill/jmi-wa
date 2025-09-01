import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface EducationLevel {
  id: number;
  name: string;
}

export interface EducationLevelListResponse {
  items: EducationLevel[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
}

interface EducationLevelsState {
  educationLevels: EducationLevel[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
  searchTerm: string;
}

const initialState: EducationLevelsState = {
  educationLevels: [],
  loading: false,
  loadingMore: false,
  error: null,
  currentPage: 0,
  totalPages: 0,
  hasMore: true,
  searchTerm: '',
};

// Async thunk for fetching education levels (initial load or new search)
export const fetchEducationLevels = createAsyncThunk(
  'educationLevels/fetchEducationLevels',
  async (searchTerm?: string) => {
    const url = new URL('http://localhost:8000/api/v1/education/education-levels');
    if (searchTerm) {
      url.searchParams.append('search', searchTerm);
    }
    url.searchParams.append('page', '1');
    url.searchParams.append('per_page', '20');

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Failed to fetch education levels');
    }
    const data: EducationLevelListResponse = await response.json();
    return { data, searchTerm: searchTerm || '' };
  }
);

// Async thunk for loading more education levels (pagination)
export const loadMoreEducationLevels = createAsyncThunk(
  'educationLevels/loadMoreEducationLevels',
  async (_, { getState }) => {
    const state = getState() as { educationLevels: EducationLevelsState };
    const { currentPage, searchTerm } = state.educationLevels;
    
    const url = new URL('http://localhost:8000/api/v1/education/education-levels');
    if (searchTerm) {
      url.searchParams.append('search', searchTerm);
    }
    url.searchParams.append('page', (currentPage + 1).toString());
    url.searchParams.append('per_page', '20');

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Failed to load more education levels');
    }
    const data: EducationLevelListResponse = await response.json();
    return data;
  }
);

const educationLevelsSlice = createSlice({
  name: 'educationLevels',
  initialState,
  reducers: {
    resetPagination: (state) => {
      state.currentPage = 0;
      state.hasMore = true;
      state.educationLevels = [];
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch education levels (initial load or new search)
      .addCase(fetchEducationLevels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEducationLevels.fulfilled, (state, action) => {
        state.loading = false;
        state.educationLevels = action.payload.data.items;
        state.currentPage = action.payload.data.page;
        state.totalPages = action.payload.data.pages;
        state.hasMore = action.payload.data.page < action.payload.data.pages;
        state.searchTerm = action.payload.searchTerm;
      })
      .addCase(fetchEducationLevels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch education levels';
      })
      // Load more education levels (pagination)
      .addCase(loadMoreEducationLevels.pending, (state) => {
        state.loadingMore = true;
        state.error = null;
      })
      .addCase(loadMoreEducationLevels.fulfilled, (state, action) => {
        state.loadingMore = false;
        // Append new education levels to existing ones
        state.educationLevels = [...state.educationLevels, ...action.payload.items];
        state.currentPage = action.payload.page;
        state.totalPages = action.payload.pages;
        state.hasMore = action.payload.page < action.payload.pages;
      })
      .addCase(loadMoreEducationLevels.rejected, (state, action) => {
        state.loadingMore = false;
        state.error = action.error.message || 'Failed to load more education levels';
      });
  },
});

export const { resetPagination, setSearchTerm } = educationLevelsSlice.actions;
export default educationLevelsSlice.reducer;
