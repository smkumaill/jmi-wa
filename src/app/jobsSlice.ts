import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export interface JobPosting {
  id: number;
  title: string;
  description: string;
  company: string;
  location: string;
  experience_years: number;
  industry: string;
  years_percentage: number;
  nice_to_have_percentage: number;
  skill_requirements: any[];
  education_requirements: string[];
  subject_requirements: string[];
}

export interface JobsState {
  jobPostings: JobPosting[];
  selectedJob: JobPosting | null;
  loading: boolean;
  error: string | null;
  lastCreatedJob: JobPosting | null;
}

const initialState: JobsState = {
  jobPostings: [],
  selectedJob: null,
  loading: false,
  error: null,
  lastCreatedJob: null,
};

// Fetch all job postings
export const fetchJobPostings = createAsyncThunk(
  'jobs/fetchJobPostings',
  async (params?: { skip?: number; limit?: number; title?: string; company?: string; location?: string; industry?: string }) => {
    const queryParams = new URLSearchParams();
    
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params?.title) queryParams.append('title', params.title);
    if (params?.company) queryParams.append('company', params.company);
    if (params?.location) queryParams.append('location', params.location);
    if (params?.industry) queryParams.append('industry', params.industry);

    const url = `http://localhost:8000/api/v1/job-postings${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch job postings');
    }
    
    return await response.json();
  }
);

// Fetch a specific job posting by ID
export const fetchJobPostingById = createAsyncThunk(
  'jobs/fetchJobPostingById',
  async (jobId: number) => {
    const response = await fetch(`http://localhost:8000/api/v1/job-posting/${jobId}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch job posting');
    }
    
    return await response.json();
  }
);

// Create a new job posting
export const createJobPosting = createAsyncThunk(
  'jobs/createJobPosting',
  async (jobData: any) => {
    console.log('Sending job data:', JSON.stringify(jobData, null, 2)); // Better debug log
    
    const response = await fetch('http://localhost:8000/api/v1/job-posting', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(jobData),
    });
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    console.log('Response text:', responseText);
    
    if (!response.ok) {
      console.error('API Error:', response.status, responseText);
      let errorMessage = `Failed to create job posting: ${response.status}`;
      
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.detail || errorMessage;
      } catch {
        errorMessage = responseText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }
    
    try {
      return JSON.parse(responseText);
    } catch {
      return responseText;
    }
  }
);

// Update a job posting
export const updateJobPosting = createAsyncThunk(
  'jobs/updateJobPosting',
  async ({ jobId, jobData }: { jobId: number; jobData: any }) => {
    console.log('Updating job:', jobId, JSON.stringify(jobData, null, 2));
    
    const response = await fetch(`http://localhost:8000/api/v1/job-posting/${jobId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(jobData),
    });
    
    const responseText = await response.text();
    console.log('Update response status:', response.status);
    console.log('Update response text:', responseText);
    
    if (!response.ok) {
      console.error('API Error:', response.status, responseText);
      let errorMessage = `Failed to update job posting: ${response.status}`;
      
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.detail || errorMessage;
      } catch {
        errorMessage = responseText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }
    
    try {
      return JSON.parse(responseText);
    } catch {
      return responseText;
    }
  }
);

// Delete a job posting
export const deleteJobPosting = createAsyncThunk(
  'jobs/deleteJobPosting',
  async (jobId: number) => {
    const response = await fetch(`http://localhost:8000/api/v1/job-posting/${jobId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete job posting');
    }
    
    return jobId;
  }
);

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    clearSelectedJob: (state) => {
      state.selectedJob = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearLastCreatedJob: (state) => {
      state.lastCreatedJob = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch job postings
      .addCase(fetchJobPostings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobPostings.fulfilled, (state, action) => {
        state.loading = false;
        state.jobPostings = action.payload;
      })
      .addCase(fetchJobPostings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch job postings';
      })
      // Fetch job posting by ID
      .addCase(fetchJobPostingById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobPostingById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedJob = action.payload;
      })
      .addCase(fetchJobPostingById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch job posting';
      })
      // Create job posting
      .addCase(createJobPosting.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.lastCreatedJob = null;
      })
      .addCase(createJobPosting.fulfilled, (state, action) => {
        state.loading = false;
        state.jobPostings.push(action.payload);
        state.lastCreatedJob = action.payload;
      })
      .addCase(createJobPosting.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create job posting';
      })
      // Update job posting
      .addCase(updateJobPosting.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateJobPosting.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedJob = action.payload;
        // Update the job in the jobPostings array
        const index = state.jobPostings.findIndex(job => job.id === action.payload.id);
        if (index !== -1) {
          state.jobPostings[index] = action.payload;
        }
      })
      .addCase(updateJobPosting.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to update job posting';
      })
      // Delete job posting
      .addCase(deleteJobPosting.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteJobPosting.fulfilled, (state, action) => {
        state.loading = false;
        state.jobPostings = state.jobPostings.filter(job => job.id !== action.payload);
        if (state.selectedJob && state.selectedJob.id === action.payload) {
          state.selectedJob = null;
        }
      })
      .addCase(deleteJobPosting.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to delete job posting';
      });
  },
});

export const { clearSelectedJob, clearError, clearLastCreatedJob } = jobsSlice.actions;
export default jobsSlice.reducer;
