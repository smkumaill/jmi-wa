"use client";

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { fetchSkills, Skill } from '../skillsSlice';
import { fetchJobPostings, fetchJobPostingById, createJobPosting, clearSelectedJob, clearError, clearLastCreatedJob } from '../jobsSlice';
import { fetchIndustries } from '../industriesSlice';
import { fetchProfessionalDisciplines } from '../professionalDisciplinesSlice';
import MultiSelectDropdown from '../components/MultiSelectDropdown';
import { useEducationLevelsData } from '../hooks/useEducationLevelsData';
import { useSubjectAreasData } from '../hooks/useSubjectAreasData';
import { useIndustriesData } from '../hooks/useIndustriesData';

interface SkillArea {
  id: string;
  areaId: string | number;
  areaName: string;
  years: number;
  mustHaveSkills: (string | number)[];
  niceToHaveSkills: (string | number)[];
}

export default function CreateJob() {
  const dispatch = useDispatch();
  const { mustHave, niceToHave, loading: skillsLoading } = useSelector((state: RootState) => state.skills);
  const { jobPostings, selectedJob, loading: jobsLoading, error: jobsError, lastCreatedJob } = useSelector((state: RootState) => state.jobs);
  const { disciplines, loading: disciplinesLoading } = useSelector((state: RootState) => state.professionalDisciplines);
  const { fetchEducationLevels } = useEducationLevelsData();
  const { fetchSubjectAreas } = useSubjectAreasData();
  const { fetchIndustries } = useIndustriesData();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    jobTitle: '',
    company: '',
    location: '',
    minExperience: 1,
    description: '',
    industries: [] as (string | number)[],
    educationLevels: [] as (string | number)[],
    subjectAreas: [] as (string | number)[],
    experienceTolerance: 100,
    niceToHaveImportance: 100
  });

  const [skillAreas, setSkillAreas] = useState<SkillArea[]>([
    {
      id: '1',
      areaId: '',
      areaName: '',
      years: 1,
      mustHaveSkills: [],
      niceToHaveSkills: []
    }
  ]);

  useEffect(() => {
    // Fetch professional disciplines and job postings
    dispatch(fetchProfessionalDisciplines() as any);
    dispatch(fetchJobPostings() as any);
  }, [dispatch]);

  // Fetch skills when disciplines are loaded and set default skill area
  useEffect(() => {
    if (disciplines.length > 0 && (!skillAreas[0].areaId || skillAreas[0].areaId === '')) {
      const firstDiscipline = disciplines[0];
      // Update the default skill area with the first discipline
      setSkillAreas(prev => prev.map((area, index) => 
        index === 0 ? {
          ...area,
          areaId: firstDiscipline.id,
          areaName: firstDiscipline.name
        } : area
      ));
      // Fetch skills for the first discipline
      dispatch(fetchSkills(firstDiscipline.id) as any);
    }
  }, [disciplines, dispatch]);

  // Handle selected job data population
  useEffect(() => {
    if (selectedJob) {
      setFormData({
        jobTitle: selectedJob.title || '',
        company: selectedJob.company || '',
        location: selectedJob.location || '',
        minExperience: selectedJob.experience_years || 1,
        description: selectedJob.description || '',
        industries: selectedJob.industry ? [selectedJob.industry] : [],
        educationLevels: selectedJob.education_requirements || [],
        subjectAreas: selectedJob.subject_requirements || [],
        experienceTolerance: selectedJob.years_percentage || 100,
        niceToHaveImportance: selectedJob.nice_to_have_percentage || 100
      });

      // Convert skill requirements to skillAreas format
      if (selectedJob.skill_requirements && selectedJob.skill_requirements.length > 0) {
        const convertedSkillAreas = selectedJob.skill_requirements.map((skill: any, index: number) => ({
          id: (index + 1).toString(),
          areaId: skill.skill_area_id || 1,
          areaName: skill.skill_area || 'Marketing Communication',
          years: skill.years || 1,
          mustHaveSkills: skill.must_have_skills || [],
          niceToHaveSkills: skill.nice_to_have_skills || []
        }));
        setSkillAreas(convertedSkillAreas);
      }
    }
  }, [selectedJob]);

  // Handle success state after job creation
  useEffect(() => {
    if (!jobsLoading && !jobsError && jobPostings.length > 0) {
      // Check if we just created a new job (you might want to add a success flag to the state)
      // For now, we'll assume success if we're not loading and have no errors
    }
  }, [jobsLoading, jobsError, jobPostings]);

  // Show success message when job is created
  useEffect(() => {
    if (lastCreatedJob) {
      setSuccessMessage(`Job posting "${lastCreatedJob.title}" created successfully!`);
      setTimeout(() => {
        setSuccessMessage(null);
        dispatch(clearLastCreatedJob());
      }, 5000);
    }
  }, [lastCreatedJob, dispatch]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSkillAreaChange = (index: number, field: string, value: any) => {
    setSkillAreas(prev => prev.map((area, i) => {
      if (i === index) {
        if (field === 'areaId') {
          const selectedArea = disciplines.find(discipline => discipline.id === value);
          return { 
            ...area, 
            areaId: value,
            areaName: selectedArea?.name || ''
          };
        }
        return { ...area, [field]: value };
      }
      return area;
    }));
    
    if (field === 'areaId') {
      const selectedArea = disciplines.find(discipline => discipline.id === value);
      if (selectedArea) {
        dispatch(fetchSkills(value) as any); // Use the ID directly
      }
    }
  };

  const addSkillArea = () => {
    const firstDiscipline = disciplines.length > 0 ? disciplines[0] : null;
    setSkillAreas(prev => [...prev, {
      id: Date.now().toString(),
      areaId: firstDiscipline?.id || '',
      areaName: firstDiscipline?.name || '',
      years: 1,
      mustHaveSkills: [],
      niceToHaveSkills: []
    }]);
  };

  const removeSkillArea = (index: number) => {
    if (skillAreas.length > 1) { // Ensure at least one skill area remains
      setSkillAreas(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.jobTitle || !formData.company || !formData.location || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }
    
    // Convert skillAreas to the format expected by the API
    const skill_requirements = skillAreas.map(area => ({
      skillAreaId: area.areaId,
      skillArea: area.areaName,
      years: area.years,
      must_have_skills: area.mustHaveSkills,
      nice_to_have_skills: area.niceToHaveSkills
    }));

    // Test with minimal data first
    const jobData = {
      title: formData.jobTitle,
      description: formData.description,
      company: formData.company,
      location: formData.location,
      experience_years: formData.minExperience,
      industries: formData.industries || [],
      yearsPercentage: formData.experienceTolerance || 0,
      niceToHavePercentage: formData.niceToHaveImportance || 0,
      skill_requirements: skill_requirements || [],
      education_requirements: formData.educationLevels || [],
      subject_requirements: formData.subjectAreas || []
    };

    // Log the job data being sent to backend
    console.log('Job data to be sent to backend:', JSON.stringify(jobData, null, 2));
    console.log('Skill areas with IDs:', skillAreas);
    console.log('Available skills (with IDs):', currentSkills);
    
    // Submit the job data to the backend
    dispatch(createJobPosting(jobData) as any);
  };

  const handleDuplicateJob = (jobId: number) => {
    // Fetch the specific job posting and set it as selected
    dispatch(fetchJobPostingById(jobId) as any);
    setSidebarOpen(false);
  };

  const currentSkills = mustHave || [];

  return (
    <div className="min-h-screen bg-[#121212] flex">
      {/* Sliding Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-[#1a1a1a] shadow-lg transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex justify-between items-center p-4 border-b border-[#333]">
          <h2 className="text-lg font-semibold text-white">Select Job to Duplicate</h2>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-1 hover:bg-[#333] rounded text-gray-400 hover:text-[#ABD405] transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="p-4 h-full overflow-y-auto">
          {jobsLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Loading job postings...</p>
            </div>
          ) : jobPostings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">No job postings found.</p>
              <p className="text-sm text-gray-500 mt-2">Create your first job posting below!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {jobPostings.map((job) => (
                <div
                  key={job.id}
                  onClick={() => handleDuplicateJob(job.id)}
                  className="p-3 bg-[#2a2a2a] rounded-lg cursor-pointer hover:bg-[#333] transition-colors border border-[#333] hover:border-[#ABD405]"
                >
                  <h3 className="font-medium text-white text-sm">{job.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{job.company}</p>
                  <p className="text-xs text-gray-500">{job.location}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs bg-[#ABD405] text-[#121212] px-2 py-1 rounded font-medium">
                      {job.experience_years}+ years
                    </span>
                    <span className="text-xs text-gray-500">#{job.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed left-4 top-20 z-40 bg-[#ABD405] hover:bg-[#9bc204] text-[#121212] p-3 rounded-full shadow-lg transition-colors font-bold"
        title="Select job to duplicate"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
        </svg>
      </button>

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center mb-8 text-white">
            Create Job Profile
          </h1>
          
          {/* Success/Error Messages */}
          {successMessage && (
            <div className="mb-4 p-4 bg-[#ABD405]/20 border border-[#ABD405] rounded-md">
              <p className="text-[#ABD405] text-sm">{successMessage}</p>
            </div>
          )}

          {jobsError && (
            <div className="mb-4 p-4 bg-red-900/20 border border-red-500 rounded-md">
              <p className="text-red-400 text-sm">{jobsError}</p>
              <button
                onClick={() => dispatch(clearError())}
                className="text-red-300 hover:text-red-100 text-xs mt-1"
              >
                Dismiss
              </button>
            </div>
          )}

          {selectedJob && (
            <div className="mb-4 p-4 bg-[#ABD405]/10 border border-[#ABD405]/50 rounded-md">
              <p className="text-[#ABD405] text-sm">
                Form populated with data from: <strong>{selectedJob.title}</strong>
              </p>
              <button
                onClick={() => dispatch(clearSelectedJob())}
                className="text-[#ABD405] hover:text-white text-xs mt-1"
              >
                Clear and start fresh
              </button>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="bg-[#1a1a1a] rounded-lg shadow-lg p-8 space-y-8 border border-[#333]">
            {/* Job Information Section */}
            <section>
              <h2 className="text-xl font-semibold mb-4 text-[#ABD405]">Job Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white placeholder-gray-500"
                    placeholder="e.g., Senior Marketing Manager"
                    required
                    value={formData.jobTitle}
                    onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Company *
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white placeholder-gray-500"
                    placeholder="e.g., Acme Corporation"
                    required
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Location *
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white placeholder-gray-500"
                    placeholder="e.g., Dubai, UAE"
                    required
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Minimum Experience (years) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white"
                    value={formData.minExperience}
                    onChange={(e) => handleInputChange('minExperience', parseInt(e.target.value))}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2 text-gray-300">
                  Job Description *
                </label>
                <textarea
                  rows={4}
                  className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white placeholder-gray-500"
                  placeholder="Describe the role, responsibilities, and requirements..."
                  required
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                />
              </div>
            </section>

            {/* Skill Requirements Section */}
            <section>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-[#ABD405]">Skill Requirements</h2>
                <button
                  type="button"
                  onClick={addSkillArea}
                  className="px-4 py-2 bg-[#ABD405] text-[#121212] rounded-md hover:bg-[#9bc204] transition-colors font-medium"
                >
                  Add Skill Area
                </button>
              </div>

              {skillAreas.map((skillArea, index) => (
                <div key={skillArea.id} className="border border-[#333] rounded-lg p-6 mb-4 relative bg-[#2a2a2a]">
                  {/* Remove Button */}
                  {skillAreas.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSkillArea(index)}
                      className="absolute top-4 right-4 p-1 text-gray-400 hover:text-[#ABD405] transition-colors"
                      title="Remove skill area"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-300">
                        Skill Area
                      </label>
                      <select
                        className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white"
                        value={skillArea.areaId}
                        onChange={(e) => handleSkillAreaChange(index, 'areaId', parseInt(e.target.value))}
                        disabled={disciplinesLoading}
                      >
                        {disciplinesLoading ? (
                          <option value="">Loading disciplines...</option>
                        ) : disciplines.length === 0 ? (
                          <option value="">No disciplines available</option>
                        ) : (
                          <>
                            {!skillArea.areaId && <option value="">Select a discipline</option>}
                            {disciplines.map(discipline => (
                              <option key={discipline.id} value={discipline.id}>{discipline.name}</option>
                            ))}
                          </>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-300">
                        Years in this Area
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white"
                        value={skillArea.years}
                        onChange={(e) => handleSkillAreaChange(index, 'years', parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  {/* Must Have Skills */}
                  <div className="mb-4">
                    <MultiSelectDropdown
                      values={skillArea.mustHaveSkills}
                      onChange={(values) => {
                        setSkillAreas(prev => prev.map((area, i) => 
                          i === index ? { ...area, mustHaveSkills: values } : area
                        ));
                      }}
                      fetchData={(searchTerm: string, page: number) => {
                        const filteredSkills = currentSkills.filter(skill =>
                          skill.name.toLowerCase().includes(searchTerm.toLowerCase())
                        );
                        const itemsPerPage = 20;
                        const start = (page - 1) * itemsPerPage;
                        const end = start + itemsPerPage;
                        const paginatedSkills = filteredSkills.slice(start, end);
                        
                        return Promise.resolve({
                          items: paginatedSkills,
                          total: filteredSkills.length,
                          page: page,
                          pages: Math.ceil(filteredSkills.length / itemsPerPage),
                          per_page: itemsPerPage
                        });
                      }}
                      label="Must Have Skills"
                      placeholder="Select must have skills"
                      className=""
                    />
                  </div>

                  {/* Nice to Have Skills */}
                  <div className="mb-4">
                    <MultiSelectDropdown
                      values={skillArea.niceToHaveSkills}
                      onChange={(values) => {
                        setSkillAreas(prev => prev.map((area, i) => 
                          i === index ? { ...area, niceToHaveSkills: values } : area
                        ));
                      }}
                      fetchData={(searchTerm: string, page: number) => {
                        const filteredSkills = currentSkills.filter(skill =>
                          skill.name.toLowerCase().includes(searchTerm.toLowerCase())
                        );
                        const itemsPerPage = 20;
                        const start = (page - 1) * itemsPerPage;
                        const end = start + itemsPerPage;
                        const paginatedSkills = filteredSkills.slice(start, end);
                        
                        return Promise.resolve({
                          items: paginatedSkills,
                          total: filteredSkills.length,
                          page: page,
                          pages: Math.ceil(filteredSkills.length / itemsPerPage),
                          per_page: itemsPerPage
                        });
                      }}
                      label="Nice to Have Skills"
                      placeholder="Select nice to have skills"
                      className=""
                    />
                  </div>
                </div>
              ))}

              {/* Tolerance Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Years Experience Tolerance: <span className="text-[#ABD405] font-bold">{formData.experienceTolerance}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    className="w-full accent-[#ABD405]"
                    value={formData.experienceTolerance}
                    onChange={(e) => handleInputChange('experienceTolerance', parseInt(e.target.value))}
                  />
                  <div className="text-xs text-gray-400">
                    How strict should the years requirement be? (100% = exact match)
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Nice-to-Have Importance: <span className="text-[#ABD405] font-bold">{formData.niceToHaveImportance}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    className="w-full accent-[#ABD405]"
                    value={formData.niceToHaveImportance}
                    onChange={(e) => handleInputChange('niceToHaveImportance', parseInt(e.target.value))}
                  />
                  <div className="text-xs text-gray-400">
                    How important are nice-to-have skills? (100% = very important)
                  </div>
                </div>
              </div>
            </section>

            {/* Additional Requirements Section */}
            <section>
              <h2 className="text-xl font-semibold mb-4 text-[#ABD405]">Additional Requirements</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <MultiSelectDropdown
                    values={formData.industries}
                    onChange={(values) => handleInputChange('industries', values)}
                    fetchData={fetchIndustries}
                    label="Industry"
                    placeholder="Select industries"
                    className=""
                  />
                </div>
                <div>
                  <MultiSelectDropdown
                    values={formData.educationLevels}
                    onChange={(values) => handleInputChange('educationLevels', values)}
                    fetchData={fetchEducationLevels}
                    label="Education Level"
                    placeholder="Select education levels"
                    className=""
                  />
                </div>
                <div>
                  <MultiSelectDropdown
                    values={formData.subjectAreas}
                    onChange={(values) => handleInputChange('subjectAreas', values)}
                    fetchData={fetchSubjectAreas}
                    label="Subject Areas"
                    placeholder="Select subject areas"
                    className=""
                  />
                </div>
              </div>
            </section>

            {/* Submit Button */}
            <div className="flex justify-center pt-6">
              <button
                type="submit"
                disabled={jobsLoading}
                className={`px-8 py-3 rounded-md font-medium transition-colors focus:ring-2 focus:ring-[#ABD405] focus:ring-offset-2 focus:ring-offset-[#121212] ${
                  jobsLoading
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    : 'bg-[#ABD405] text-[#121212] hover:bg-[#9bc204] shadow-lg'
                }`}
              >
                {jobsLoading ? 'Creating Job...' : 'Create Job Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
