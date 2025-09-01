"use client";

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { fetchSkills } from '../skillsSlice';
import { fetchJobPostings, fetchJobPostingById, createJobPosting, clearSelectedJob, clearError, clearLastCreatedJob } from '../jobsSlice';

interface SkillArea {
  id: string;
  area: string;
  years: number;
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
}

export default function CreateJob() {
  const dispatch = useDispatch();
  const { mustHave, niceToHave, loading: skillsLoading } = useSelector((state: RootState) => state.skills);
  const { jobPostings, selectedJob, loading: jobsLoading, error: jobsError, lastCreatedJob } = useSelector((state: RootState) => state.jobs);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    jobTitle: '',
    company: '',
    location: '',
    minExperience: 1,
    description: '',
    industry: '',
    educationLevels: [] as string[],
    subjectAreas: [] as string[],
    experienceTolerance: 100,
    niceToHaveImportance: 100
  });

  const [skillAreas, setSkillAreas] = useState<SkillArea[]>([
    {
      id: '1',
      area: 'Marketing Communication',
      years: 1,
      mustHaveSkills: [],
      niceToHaveSkills: []
    }
  ]);

  const [openDropdowns, setOpenDropdowns] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    // Fetch skills for the default skill area
    dispatch(fetchSkills('Marketing Communication') as any);
    // Fetch all job postings for the sidebar
    dispatch(fetchJobPostings() as any);
  }, [dispatch]);

  // Handle selected job data population
  useEffect(() => {
    if (selectedJob) {
      setFormData({
        jobTitle: selectedJob.title || '',
        company: selectedJob.company || '',
        location: selectedJob.location || '',
        minExperience: selectedJob.experience_years || 1,
        description: selectedJob.description || '',
        industry: selectedJob.industry || '',
        educationLevels: selectedJob.education_requirements || [],
        subjectAreas: selectedJob.subject_requirements || [],
        experienceTolerance: selectedJob.years_percentage || 100,
        niceToHaveImportance: selectedJob.nice_to_have_percentage || 100
      });

      // Convert skill requirements to skillAreas format
      if (selectedJob.skill_requirements && selectedJob.skill_requirements.length > 0) {
        const convertedSkillAreas = selectedJob.skill_requirements.map((skill: any, index: number) => ({
          id: (index + 1).toString(),
          area: skill.skill_area || 'Marketing Communication',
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
    setSkillAreas(prev => prev.map((area, i) => 
      i === index ? { ...area, [field]: value } : area
    ));
    
    if (field === 'area') {
      dispatch(fetchSkills(value) as any);
    }
  };

  const addSkillArea = () => {
    setSkillAreas(prev => [...prev, {
      id: Date.now().toString(),
      area: 'Marketing Communication',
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

  const toggleSkillSelection = (areaIndex: number, skillType: 'mustHaveSkills' | 'niceToHaveSkills', skill: string) => {
    setSkillAreas(prev => prev.map((area, i) => {
      if (i === areaIndex) {
        const currentSkills = area[skillType];
        const updatedSkills = currentSkills.includes(skill)
          ? currentSkills.filter(s => s !== skill)
          : [...currentSkills, skill];
        return { ...area, [skillType]: updatedSkills };
      }
      return area;
    }));
  };

  const toggleDropdown = (key: string) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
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
      skillArea: area.area,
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
      industry: formData.industry || '',
      yearsPercentage: formData.experienceTolerance || 0,
      niceToHavePercentage: formData.niceToHaveImportance || 0,
      skill_requirements: skill_requirements || [],
      education_requirements: formData.educationLevels || [],
      subject_requirements: formData.subjectAreas || []
    };

    console.log('Frontend - Submitting job data:', JSON.stringify(jobData, null, 2));
    console.log('Frontend - Skill areas:', skillAreas);
    console.log('Frontend - Form data:', formData);
    dispatch(createJobPosting(jobData) as any);
  };

  const handleDuplicateJob = (jobId: number) => {
    // Fetch the specific job posting and set it as selected
    dispatch(fetchJobPostingById(jobId) as any);
    setSidebarOpen(false);
  };

  const skillAreaOptions = ['Marketing Communication', 'Sales', 'Marketing', 'Communication'];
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
                        value={skillArea.area}
                        onChange={(e) => handleSkillAreaChange(index, 'area', e.target.value)}
                      >
                        {skillAreaOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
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
                    <label className="block text-sm font-medium mb-2 text-gray-300">
                      Must Have Skills
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => toggleDropdown(`mustHave-${index}`)}
                        className="w-full p-3 border border-[#333] rounded-md text-left flex justify-between items-center bg-[#2a2a2a] text-white hover:border-[#ABD405] transition-colors"
                        disabled={skillsLoading}
                      >
                        <span>
                          {skillsLoading ? 'Loading skills...' : 
                           skillArea.mustHaveSkills.length > 0 ? 
                           `${skillArea.mustHaveSkills.length} skills selected` : 
                           'Select skills'}
                        </span>
                        <span className="text-[#ABD405]">▼</span>
                      </button>
                      {openDropdowns[`mustHave-${index}`] && !skillsLoading && (
                        <div className="absolute z-10 w-full mt-1 bg-[#2a2a2a] border border-[#333] rounded-md shadow-lg max-h-48 overflow-y-auto">
                          {currentSkills.map((skill: string) => (
                            <label key={skill} className="flex items-center p-2 hover:bg-[#333] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={skillArea.mustHaveSkills.includes(skill)}
                                onChange={() => toggleSkillSelection(index, 'mustHaveSkills', skill)}
                                className="mr-2 accent-[#ABD405]"
                              />
                              <span className="text-gray-300">{skill}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Nice to Have Skills */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-2 text-gray-300">
                      Nice to Have Skills
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => toggleDropdown(`niceToHave-${index}`)}
                        className="w-full p-3 border border-[#333] rounded-md text-left flex justify-between items-center bg-[#2a2a2a] text-white hover:border-[#ABD405] transition-colors"
                        disabled={skillsLoading}
                      >
                        <span>
                          {skillsLoading ? 'Loading skills...' : 
                           skillArea.niceToHaveSkills.length > 0 ? 
                           `${skillArea.niceToHaveSkills.length} skills selected` : 
                           'Select skills'}
                        </span>
                        <span className="text-[#ABD405]">▼</span>
                      </button>
                      {openDropdowns[`niceToHave-${index}`] && !skillsLoading && (
                        <div className="absolute z-10 w-full mt-1 bg-[#2a2a2a] border border-[#333] rounded-md shadow-lg max-h-48 overflow-y-auto">
                          {currentSkills.map((skill: string) => (
                            <label key={skill} className="flex items-center p-2 hover:bg-[#333] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={skillArea.niceToHaveSkills.includes(skill)}
                                onChange={() => toggleSkillSelection(index, 'niceToHaveSkills', skill)}
                                className="mr-2 accent-[#ABD405]"
                              />
                              <span className="text-gray-300">{skill}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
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
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Industry
                  </label>
                  <select
                    className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white"
                    value={formData.industry}
                    onChange={(e) => handleInputChange('industry', e.target.value)}
                  >
                    <option value="">Any Industry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Education Level
                  </label>
                  <select
                    multiple
                    className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white"
                    size={3}
                    value={formData.educationLevels}
                    onChange={(e) => handleInputChange('educationLevels', Array.from(e.target.selectedOptions, option => option.value))}
                  >
                  </select>
                  <div className="text-xs text-gray-400 mt-1">
                    Hold Ctrl/Cmd to select multiple
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Subject Areas
                  </label>
                  <select
                    multiple
                    className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white"
                    size={3}
                    value={formData.subjectAreas}
                    onChange={(e) => handleInputChange('subjectAreas', Array.from(e.target.selectedOptions, option => option.value))}
                  >
                  </select>
                  <div className="text-xs text-gray-400 mt-1">
                    Hold Ctrl/Cmd to select multiple
                  </div>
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
