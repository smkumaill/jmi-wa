"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { fetchJobPostingById } from '../../jobsSlice';

export default function JobDetail() {
  const router = useRouter();
  const params = useParams();
  const dispatch = useDispatch();
  const { selectedJob, loading } = useSelector((state: RootState) => state.jobs);
  
  const jobId = params.id as string;

  useEffect(() => {
    if (jobId) {
      dispatch(fetchJobPostingById(parseInt(jobId)) as any);
    }
  }, [dispatch, jobId]);

  const handleBack = () => {
    router.push('/jobs');
  };

  const handleEdit = () => {
    // We'll implement edit functionality later
    router.push(`/create-job?edit=${jobId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ABD405] mx-auto mb-4"></div>
          <p className="text-gray-400">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (!selectedJob) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Job Not Found</h1>
          <p className="text-gray-400 mb-6">The job posting you're looking for doesn't exist.</p>
          <button
            onClick={handleBack}
            className="px-6 py-3 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium"
          >
            Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212]">
      {/* Header */}
      <div className="bg-[#1a1a1a] border-b border-[#333] p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <button
                onClick={handleBack}
                className="text-[#ABD405] hover:underline mb-4 flex items-center gap-2"
              >
                ← Back to Jobs
              </button>
              <h1 className="text-3xl font-bold text-white mb-2">{selectedJob.title}</h1>
              <div className="flex items-center gap-4 text-gray-400">
                <span>{selectedJob.company}</span>
                <span>•</span>
                <span>{selectedJob.location}</span>
                <span>•</span>
                <span className="px-2 py-1 bg-[#ABD405] text-[#121212] rounded text-sm font-medium">
                  {selectedJob.experience_years}+ years experience
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#333] transition-colors border border-[#333]"
              >
                Edit Job
              </button>
              <button className="px-4 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50 transition-colors border border-red-500/30">
                Delete Job
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Job Description */}
            <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
              <h2 className="text-xl font-semibold text-[#ABD405] mb-4">Job Description</h2>
              <div className="text-gray-300 whitespace-pre-wrap">
                {selectedJob.description || 'No description provided.'}
              </div>
            </div>

            {/* Skill Requirements */}
            {selectedJob.skill_requirements && selectedJob.skill_requirements.length > 0 && (
              <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
                <h2 className="text-xl font-semibold text-[#ABD405] mb-4">Skill Requirements</h2>
                <div className="space-y-6">
                  {selectedJob.skill_requirements.map((skillReq: any, index: number) => (
                    <div key={index} className="border-l-4 border-[#ABD405] pl-4">
                      <h3 className="text-white font-medium mb-2">
                        {skillReq.skillArea || skillReq.skill_area} ({skillReq.years} years)
                      </h3>
                      
                      {skillReq.must_have_skills && skillReq.must_have_skills.length > 0 && (
                        <div className="mb-3">
                          <h4 className="text-gray-400 text-sm mb-2">Must Have Skills:</h4>
                          <div className="flex flex-wrap gap-2">
                            {skillReq.must_have_skills.map((skill: string, idx: number) => (
                              <span key={idx} className="px-3 py-1 bg-[#ABD405]/20 text-[#ABD405] rounded-full text-sm">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {skillReq.nice_to_have_skills && skillReq.nice_to_have_skills.length > 0 && (
                        <div>
                          <h4 className="text-gray-400 text-sm mb-2">Nice to Have Skills:</h4>
                          <div className="flex flex-wrap gap-2">
                            {skillReq.nice_to_have_skills.map((skill: string, idx: number) => (
                              <span key={idx} className="px-3 py-1 bg-[#333] text-gray-300 rounded-full text-sm">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Details */}
            <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
              <h3 className="text-lg font-semibold text-[#ABD405] mb-4">Job Details</h3>
              <div className="space-y-3">
                <div>
                  <span className="text-gray-400 text-sm">Industry:</span>
                  <p className="text-white">{selectedJob.industry || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-gray-400 text-sm">Experience Tolerance:</span>
                  <p className="text-white">{selectedJob.years_percentage || 0}%</p>
                </div>
                <div>
                  <span className="text-gray-400 text-sm">Nice-to-Have Importance:</span>
                  <p className="text-white">{selectedJob.nice_to_have_percentage || 0}%</p>
                </div>
              </div>
            </div>

            {/* Education Requirements */}
            {selectedJob.education_requirements && selectedJob.education_requirements.length > 0 && (
              <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
                <h3 className="text-lg font-semibold text-[#ABD405] mb-4">Education Requirements</h3>
                <div className="space-y-2">
                  {selectedJob.education_requirements.map((edu, index) => (
                    <span key={index} className="block px-3 py-2 bg-[#2a2a2a] text-gray-300 rounded">
                      {edu}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Subject Requirements */}
            {selectedJob.subject_requirements && selectedJob.subject_requirements.length > 0 && (
              <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
                <h3 className="text-lg font-semibold text-[#ABD405] mb-4">Subject Areas</h3>
                <div className="space-y-2">
                  {selectedJob.subject_requirements.map((subject, index) => (
                    <span key={index} className="block px-3 py-2 bg-[#2a2a2a] text-gray-300 rounded">
                      {subject}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
              <h3 className="text-lg font-semibold text-[#ABD405] mb-4">Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={handleEdit}
                  className="w-full px-4 py-2 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium"
                >
                  Edit Job Posting
                </button>
                <button className="w-full px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#333] transition-colors border border-[#333]">
                  Duplicate Job
                </button>
                <button className="w-full px-4 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50 transition-colors border border-red-500/30">
                  Archive Job
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
