import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { Candidate } from './CandidateTable';

export interface CandidatesState {
  candidates: Candidate[];
  loading: boolean;
  error: string | null;
  selectedCandidateDetails: unknown | null;
  loadingDetails: boolean;
  detailsError: string | null;
  saving: boolean;
  saveError: string | null;
  saveSuccess: boolean;
}

export interface CandidateSearchParams {
  years: number;
  searchInputs: {
    skillArea: string;
    mustHave: string[];
    niceToHave: string[];
    years: number;
  }[];

  yearsPercentage: number;
  niceToHavePercentage: number;
}

const initialState: CandidatesState = {
  candidates: [],
  loading: false,
  error: null,
  selectedCandidateDetails: null,
  loadingDetails: false,
  detailsError: null,
  saving: false,
  saveError: null,
  saveSuccess: false,
};

export const fetchCandidates = createAsyncThunk(
  'candidates/fetchCandidates',
  async (params: CandidateSearchParams) => {
    console.log('Sending candidate search:', params);
    const response = await fetch('http://localhost:8000/api/v1/match-candidates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!response.ok) throw new Error('Failed to fetch candidates');
    const data = await response.json();
    console.log('Received candidates:', data);
    return data;
  }
);

export const fetchAllCandidates = createAsyncThunk(
  'candidates/fetchAllCandidates',
  async () => {
    console.log('Fetching all candidates from detailed endpoint');
    const response = await fetch('http://localhost:8000/api/v1/candidates/detailed', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error('Failed to fetch all candidates');
    const data = await response.json();
    console.log('Received all candidates:', data);
    return data;
  }
);

export const fetchCandidateFullDetails = createAsyncThunk(
  'candidates/fetchCandidateFullDetails',
  async (candidateId: string) => {
    console.log('Fetching full details for candidate:', candidateId);
    const response = await fetch(`http://localhost:8000/api/v1/candidate/${candidateId}/full-details`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error('Failed to fetch candidate full details');
    const data = await response.json();
    console.log('Received candidate full details:', data);
    return data;
  }
);

export const saveCandidateProfile = createAsyncThunk(
  'candidates/saveCandidateProfile',
  async (candidateData: unknown) => {
    console.log('Saving candidate profile:', candidateData);
    const response = await fetch('http://localhost:8000/api/v1/candidate/save-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(candidateData),
    });
    if (!response.ok) throw new Error('Failed to save candidate profile');
    const data = await response.json();
    console.log('Candidate profile saved successfully:', data);
    return data;
  }
);

const candidatesSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidates.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.candidates = [];
      })
      .addCase(fetchCandidates.fulfilled, (state, action) => {
        state.loading = false;
        state.candidates = action.payload;
      })
      .addCase(fetchCandidates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch candidates';
        state.candidates = [];
      })
      .addCase(fetchAllCandidates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllCandidates.fulfilled, (state, action) => {
        state.loading = false;
        state.candidates = action.payload;
      })
      .addCase(fetchAllCandidates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch all candidates';
        state.candidates = [];
      })
      .addCase(fetchCandidateFullDetails.pending, (state) => {
        state.loadingDetails = true;
        state.detailsError = null;
      })
      .addCase(fetchCandidateFullDetails.fulfilled, (state, action) => {
        state.loadingDetails = false;
        state.selectedCandidateDetails = action.payload;
      })
      .addCase(fetchCandidateFullDetails.rejected, (state, action) => {
        state.loadingDetails = false;
        state.detailsError = action.error.message || 'Failed to fetch candidate details';
        state.selectedCandidateDetails = null;
      })
      .addCase(saveCandidateProfile.pending, (state) => {
        state.saving = true;
        state.saveError = null;
        state.saveSuccess = false;
      })
      .addCase(saveCandidateProfile.fulfilled, (state) => {
        state.saving = false;
        state.saveSuccess = true;
        state.saveError = null;
      })
      .addCase(saveCandidateProfile.rejected, (state, action) => {
        state.saving = false;
        state.saveError = action.error.message || 'Failed to save candidate profile';
        state.saveSuccess = false;
      });
  },
});

export default candidatesSlice.reducer;
