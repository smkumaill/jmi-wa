"use client";

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { RootState } from '../store';
import { fetchJobPostings } from '../jobsSlice';

export default function JobsList() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { jobPostings, loading: jobsLoading, error: jobsError } = useSelector((state: RootState) => state.jobs);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredJobs, setFilteredJobs] = useState(jobPostings);

  useEffect(() => {
    dispatch(fetchJobPostings() as any);
  }, [dispatch]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = jobPostings.filter(job =>
        job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredJobs(filtered);
    } else {
      setFilteredJobs(jobPostings);
    }
  }, [searchTerm, jobPostings]);

  const handleJobClick = (jobId: number) => {
    router.push(`/job/${jobId}`);
  };

  const handleCreateNew = () => {
    router.push('/create-job');
  };

  const handleBackToDashboard = () => {
    router.push('/dashboard');
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-[#121212]">
      {/* Header */}
      <div className="bg-[#1a1a1a] border-b border-[#333] p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white">Job Postings</h1>
              <p className="text-gray-400 mt-1">Manage and view all your job postings</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleBackToDashboard}
                className="px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#333] transition-colors border border-[#333]"
              >
                ← Back to Dashboard
              </button>
              <button
                onClick={handleCreateNew}
                className="px-6 py-2 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium"
              >
                + Create New Job
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search jobs by title, company, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 pl-10 bg-[#2a2a2a] border border-[#333] rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
            />
            <svg
              className="w-5 h-5 text-gray-400 absolute left-3 top-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {jobsError && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-500 rounded-lg">
            <p className="text-red-400">{jobsError}</p>
          </div>
        )}

        {jobsLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ABD405] mx-auto mb-4"></div>
              <p className="text-gray-400">Loading job postings...</p>
            </div>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-12">
            {searchTerm ? (
              <>
                <p className="text-gray-400 text-lg mb-4">No jobs found matching "{searchTerm}"</p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-[#ABD405] hover:underline"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="text-gray-400 text-lg mb-4">No job postings found</p>
                <button
                  onClick={handleCreateNew}
                  className="px-6 py-3 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium"
                >
                  Create Your First Job Posting
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Results Count */}
            <div className="mb-6">
              <p className="text-gray-400">
                {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} found
                {searchTerm && ` for "${searchTerm}"`}
              </p>
            </div>

            {/* Jobs Table */}
            <div className="bg-[#1a1a1a] rounded-lg border border-[#333] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#2a2a2a] border-b border-[#333]">
                    <tr>
                      <th className="text-left p-4 text-[#ABD405] font-semibold">Job Title</th>
                      <th className="text-left p-4 text-[#ABD405] font-semibold">Company</th>
                      <th className="text-left p-4 text-[#ABD405] font-semibold">Location</th>
                      <th className="text-left p-4 text-[#ABD405] font-semibold">Experience</th>
                      <th className="text-left p-4 text-[#ABD405] font-semibold">Created</th>
                      <th className="text-left p-4 text-[#ABD405] font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJobs.map((job, index) => (
                      <tr
                        key={job.id}
                        onClick={() => handleJobClick(job.id)}
                        className={`cursor-pointer hover:bg-[#2a2a2a] transition-colors border-b border-[#333] ${
                          index === filteredJobs.length - 1 ? 'border-b-0' : ''
                        }`}
                      >
                        <td className="p-4">
                          <div>
                            <h3 className="text-white font-medium">{job.title}</h3>
                            {job.description && (
                              <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                                {job.description.length > 100 
                                  ? `${job.description.substring(0, 100)}...` 
                                  : job.description}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-gray-300">{job.company || 'N/A'}</span>
                        </td>
                        <td className="p-4">
                          <span className="text-gray-300">{job.location || 'N/A'}</span>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-1 bg-[#ABD405] text-[#121212] rounded text-sm font-medium">
                            {job.experience_years || 0}+ years
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-gray-400 text-sm">
                            Recently
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded text-xs">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination could be added here in the future */}
          </>
        )}
      </div>
    </div>
  );
}
