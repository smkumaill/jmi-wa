import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export interface Industry {
  id: number;
  name: string;
  description?: string;
}

export interface IndustryListResponse {
  items: Industry[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
}

export interface IndustriesState {
  industries: Industry[];
  selectedIndustry: Industry | null;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  pagination: {
    total: number;
    page: number;
    pages: number;
    per_page: number;
  };
  searchTerm: string;
  hasMore: boolean;
}

const initialState: IndustriesState = {
  industries: [],
  selectedIndustry: null,
  loading: false,
  loadingMore: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    pages: 1,
    per_page: 20,
  },
  searchTerm: '',
  hasMore: true,
};

// Fetch industries with pagination and search
export const fetchIndustries = createAsyncThunk(
  'industries/fetchIndustries',
  async (params?: { page?: number; per_page?: number; search?: string }) => {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
    if (params?.search) queryParams.append('search', params.search);

    const url = `http://localhost:8000/api/v1/industries${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch industries');
    }
    
    const data = await response.json();
    return { ...data, isLoadMore: params?.page && params.page > 1 };
  }
);

// Load more industries (for infinite scroll)
export const loadMoreIndustries = createAsyncThunk(
  'industries/loadMoreIndustries',
  async (params: { page: number; per_page: number; search?: string }) => {
    const queryParams = new URLSearchParams();
    
    queryParams.append('page', params.page.toString());
    queryParams.append('per_page', params.per_page.toString());
    if (params.search) queryParams.append('search', params.search);

    const url = `http://localhost:8000/api/v1/industries?${queryParams.toString()}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to load more industries');
    }
    
    return await response.json();
  }
);

// Fetch a specific industry by ID
export const fetchIndustryById = createAsyncThunk(
  'industries/fetchIndustryById',
  async (industryId: number) => {
    const response = await fetch(`http://localhost:8000/api/v1/industries/${industryId}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch industry');
    }
    
    return await response.json();
  }
);

// Fetch a specific industry by name
export const fetchIndustryByName = createAsyncThunk(
  'industries/fetchIndustryByName',
  async (industryName: string) => {
    const response = await fetch(`http://localhost:8000/api/v1/industries/name/${encodeURIComponent(industryName)}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch industry');
    }
    
    return await response.json();
  }
);

const industriesSlice = createSlice({
  name: 'industries',
  initialState,
  reducers: {
    clearSelectedIndustry: (state) => {
      state.selectedIndustry = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    clearIndustries: (state) => {
      state.industries = [];
      state.pagination = {
        total: 0,
        page: 1,
        pages: 1,
        per_page: 20,
      };
      state.hasMore = true;
    },
    resetPagination: (state) => {
      state.pagination.page = 1;
      state.hasMore = true;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch industries
      .addCase(fetchIndustries.pending, (state, action) => {
        const isLoadMore = action.meta.arg?.page && action.meta.arg.page > 1;
        if (isLoadMore) {
          state.loadingMore = true;
        } else {
          state.loading = true;
          state.industries = []; // Clear existing data for new search
        }
        state.error = null;
      })
      .addCase(fetchIndustries.fulfilled, (state, action) => {
        const isLoadMore = action.meta.arg?.page && action.meta.arg.page > 1;
        
        if (isLoadMore) {
          state.loadingMore = false;
          // Append new industries to existing ones
          state.industries = [...state.industries, ...action.payload.items];
        } else {
          state.loading = false;
          // Replace industries for new search
          state.industries = action.payload.items;
        }
        
        state.pagination = {
          total: action.payload.total,
          page: action.payload.page,
          pages: action.payload.pages,
          per_page: action.payload.per_page,
        };
        
        // Check if there are more pages to load
        state.hasMore = action.payload.page < action.payload.pages;
      })
      .addCase(fetchIndustries.rejected, (state, action) => {
        const isLoadMore = action.meta.arg?.page && action.meta.arg.page > 1;
        if (isLoadMore) {
          state.loadingMore = false;
        } else {
          state.loading = false;
        }
        state.error = action.error.message || 'Failed to fetch industries';
      })
      // Load more industries
      .addCase(loadMoreIndustries.pending, (state) => {
        state.loadingMore = true;
        state.error = null;
      })
      .addCase(loadMoreIndustries.fulfilled, (state, action) => {
        state.loadingMore = false;
        // Append new industries to existing ones
        state.industries = [...state.industries, ...action.payload.items];
        state.pagination = {
          total: action.payload.total,
          page: action.payload.page,
          pages: action.payload.pages,
          per_page: action.payload.per_page,
        };
        // Check if there are more pages to load
        state.hasMore = action.payload.page < action.payload.pages;
      })
      .addCase(loadMoreIndustries.rejected, (state, action) => {
        state.loadingMore = false;
        state.error = action.error.message || 'Failed to load more industries';
      })
      // Fetch industry by ID
      .addCase(fetchIndustryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIndustryById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedIndustry = action.payload;
      })
      .addCase(fetchIndustryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch industry';
      })
      // Fetch industry by name
      .addCase(fetchIndustryByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIndustryByName.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedIndustry = action.payload;
      })
      .addCase(fetchIndustryByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch industry by name';
      });
  },
});

export const { clearSelectedIndustry, clearError, setSearchTerm, clearIndustries, resetPagination } = industriesSlice.actions;
export default industriesSlice.reducer;
