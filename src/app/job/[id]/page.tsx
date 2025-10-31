"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { fetchJobPostingById, updateJobPosting, deleteJobPosting } from '../../jobsSlice';
import { fetchCandidates } from '../../candidatesSlice';
import { fetchSkills, Skill } from '../../skillsSlice';

interface SkillArea {
  id: string;
  areaId: string | number;
  areaName: string;
  years: number;
  mustHaveSkills: (string | number)[];
  niceToHaveSkills: (string | number)[];
}

export default function JobDetail() {
  const router = useRouter();
  const params = useParams();
  const dispatch = useDispatch();
  const { selectedJob, loading } = useSelector((state: RootState) => state.jobs);
  const { candidates, loading: candidatesLoading } = useSelector((state: RootState) => state.candidates);
  const { mustHave, niceToHave, loading: skillsLoading } = useSelector((state: RootState) => state.skills);
  
  const jobId = params.id as string;
  const [isEditing, setIsEditing] = useState(false);
  const [showCandidates, setShowCandidates] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Form data for editing
  const [formData, setFormData] = useState({
    jobTitle: '',
    company: '',
    location: '',
    minExperience: 1,
    description: '',
    industry: '',
    experienceTolerance: 100,
    niceToHaveImportance: 100
  });

  const [skillAreas, setSkillAreas] = useState<SkillArea[]>([]);
  const [openDropdowns, setOpenDropdowns] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    if (jobId) {
      dispatch(fetchJobPostingById(parseInt(jobId)) as any);
    }
  }, [dispatch, jobId]);

  // Populate form data when job is loaded
  useEffect(() => {
    if (selectedJob) {
      setFormData({
        jobTitle: selectedJob.title || '',
        company: selectedJob.company || '',
        location: selectedJob.location || '',
        minExperience: selectedJob.experience_years || 1,
        description: selectedJob.description || '',
        industry: selectedJob.industry || '',
        experienceTolerance: selectedJob.years_percentage || 100,
        niceToHaveImportance: selectedJob.nice_to_have_percentage || 100
      });

      // Convert skill requirements to skillAreas format
      if (selectedJob.skill_requirements && selectedJob.skill_requirements.length > 0) {
        const convertedSkillAreas = selectedJob.skill_requirements.map((skill: any, index: number) => ({
          id: (index + 1).toString(),
          areaId: skill.skill_area_id || 1,
          areaName: skill.skill_area || skill.skillArea || 'Marketing Communication',
          years: skill.years || 1,
          mustHaveSkills: skill.must_have_skills || [],
          niceToHaveSkills: skill.nice_to_have_skills || []
        }));
        setSkillAreas(convertedSkillAreas);
      } else {
        setSkillAreas([{
          id: '1',
          areaId: 1,
          areaName: 'Marketing Communication',
          years: 1,
          mustHaveSkills: [],
          niceToHaveSkills: []
        }]);
      }
    }
  }, [selectedJob]);

  const handleBack = () => {
    router.push('/jobs');
  };

  const handleEdit = () => {
    setIsEditing(true);
    // Fetch skills for the first skill area
    if (skillAreas.length > 0) {
      dispatch(fetchSkills(skillAreas[0].areaId as number) as any);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset form data
    if (selectedJob) {
      setFormData({
        jobTitle: selectedJob.title || '',
        company: selectedJob.company || '',
        location: selectedJob.location || '',
        minExperience: selectedJob.experience_years || 1,
        description: selectedJob.description || '',
        industry: selectedJob.industry || '',
        experienceTolerance: selectedJob.years_percentage || 100,
        niceToHaveImportance: selectedJob.nice_to_have_percentage || 100
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!selectedJob) return;
    
    // Convert skillAreas to the format expected by the API
    const skill_requirements = skillAreas.map(area => ({
      skillAreaId: area.areaId,
      skillArea: area.areaName,
      years: area.years,
      must_have_skills: area.mustHaveSkills,
      nice_to_have_skills: area.niceToHaveSkills
    }));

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
      education_requirements: selectedJob.education_requirements || [],
      subject_requirements: selectedJob.subject_requirements || []
    };

    try {
      await dispatch(updateJobPosting({ jobId: selectedJob.id, jobData }) as any);
      setIsEditing(false);
      setSuccessMessage('Job posting updated successfully!');
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (error) {
      console.error('Failed to update job:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedJob) return;
    
    if (confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) {
      try {
        await dispatch(deleteJobPosting(selectedJob.id) as any);
        router.push('/jobs');
      } catch (error) {
        console.error('Failed to delete job:', error);
      }
    }
  };

  const handleFindCandidates = () => {
    if (!selectedJob) return;
    
    // Convert job requirements to candidate search format
    const searchInputs = selectedJob.skill_requirements?.map((skill: any) => ({
      skillArea: skill.skill_area || skill.skillArea || 'Marketing Communication',
      mustHave: skill.must_have_skills || [],
      niceToHave: skill.nice_to_have_skills || [],
      years: skill.years || 1
    })) || [];

    const searchParams = {
      years: selectedJob.experience_years || 1,
      searchInputs,
      yearsPercentage: selectedJob.years_percentage || 100,
      niceToHavePercentage: selectedJob.nice_to_have_percentage || 100
    };

    dispatch(fetchCandidates(searchParams) as any);
    setShowCandidates(true);
  };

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
          const selectedArea = skillAreaOptions.find(opt => opt.id === value);
          return { 
            ...area, 
            areaId: value,
            areaName: selectedArea?.name || 'Marketing Communication'
          };
        }
        return { ...area, [field]: value };
      }
      return area;
    }));
    
    if (field === 'areaId') {
      dispatch(fetchSkills(value) as any);
    }
  };

  const addSkillArea = () => {
    setSkillAreas(prev => [...prev, {
      id: Date.now().toString(),
      areaId: 1,
      areaName: 'Marketing Communication',
      years: 1,
      mustHaveSkills: [],
      niceToHaveSkills: []
    }]);
  };

  const removeSkillArea = (index: number) => {
    if (skillAreas.length > 1) {
      setSkillAreas(prev => prev.filter((_, i) => i !== index));
    }
  };

  const toggleSkillSelection = (areaIndex: number, skillType: 'mustHaveSkills' | 'niceToHaveSkills', skillId: number) => {
    setSkillAreas(prev => prev.map((area, i) => {
      if (i === areaIndex) {
        const currentSkills = area[skillType];
        const updatedSkills = currentSkills.includes(skillId)
          ? currentSkills.filter(id => id !== skillId)
          : [...currentSkills, skillId];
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

  const skillAreaOptions = [
    { id: 1, name: 'Marketing Communication' },
    { id: 2, name: 'Sales' },
    { id: 3, name: 'Marketing' },
    { id: 4, name: 'Communication' }
  ];
  const currentSkills = mustHave || [];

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
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <button
                onClick={handleBack}
                className="text-[#ABD405] hover:underline mb-4 flex items-center gap-2"
              >
                ← Back to Jobs
              </button>
              
              {/* Success Message */}
              {successMessage && (
                <div className="mb-4 p-3 bg-[#ABD405]/20 border border-[#ABD405] rounded-md">
                  <p className="text-[#ABD405] text-sm">{successMessage}</p>
                </div>
              )}
              
              {isEditing ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={formData.jobTitle}
                    onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                    className="text-3xl font-bold bg-[#2a2a2a] text-white border border-[#333] rounded-md p-3 w-full focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
                    placeholder="Job Title"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => handleInputChange('company', e.target.value)}
                      className="bg-[#2a2a2a] text-gray-300 border border-[#333] rounded-md p-2 focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
                      placeholder="Company"
                    />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="bg-[#2a2a2a] text-gray-300 border border-[#333] rounded-md p-2 focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
                      placeholder="Location"
                    />
                  </div>
                </div>
              ) : (
                <>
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
                </>
              )}
            </div>
            
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSaveEdit}
                    className="px-4 py-2 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#333] transition-colors border border-[#333]"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleEdit}
                    className="px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#333] transition-colors border border-[#333]"
                  >
                    Edit Job
                  </button>
                  <button
                    onClick={handleFindCandidates}
                    className="px-4 py-2 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium"
                  >
                    Find Candidates
                  </button>
                  <button 
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50 transition-colors border border-red-500/30"
                  >
                    Delete Job
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-6">
        {/* Toggle between Job Details and Candidates */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setShowCandidates(false)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              !showCandidates 
                ? 'bg-[#ABD405] text-[#121212]' 
                : 'bg-[#2a2a2a] text-gray-300 hover:bg-[#333]'
            }`}
          >
            Job Details
          </button>
          <button
            onClick={() => setShowCandidates(true)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              showCandidates 
                ? 'bg-[#ABD405] text-[#121212]' 
                : 'bg-[#2a2a2a] text-gray-300 hover:bg-[#333]'
            }`}
          >
            Matching Candidates {candidates.length > 0 && `(${candidates.length})`}
          </button>
        </div>

        {!showCandidates ? (
          /* Job Details View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Job Description */}
              <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
                <h2 className="text-xl font-semibold text-[#ABD405] mb-4">Job Description</h2>
                {isEditing ? (
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={6}
                    className="w-full bg-[#2a2a2a] text-white border border-[#333] rounded-md p-3 focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
                    placeholder="Describe the role, responsibilities, and requirements..."
                  />
                ) : (
                  <div className="text-gray-300 whitespace-pre-wrap">
                    {selectedJob.description || 'No description provided.'}
                  </div>
                )}
              </div>

              {/* Skill Requirements */}
              <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-[#ABD405]">Skill Requirements</h2>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={addSkillArea}
                      className="px-3 py-1 bg-[#ABD405] text-[#121212] rounded-md hover:bg-[#9bc204] transition-colors text-sm font-medium"
                    >
                      Add Skill Area
                    </button>
                  )}
                </div>

                {isEditing ? (
                  /* Editing Mode - Skill Areas */
                  <div className="space-y-6">
                    {skillAreas.map((skillArea, index) => (
                      <div key={skillArea.id} className="border border-[#333] rounded-lg p-4 relative bg-[#2a2a2a]">
                        {skillAreas.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSkillArea(index)}
                            className="absolute top-3 right-3 p-1 text-gray-400 hover:text-[#ABD405] transition-colors"
                            title="Remove skill area"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium mb-2 text-gray-300">Skill Area</label>
                            <select
                              className="w-full p-2 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#333] text-white"
                              value={skillArea.areaId}
                              onChange={(e) => handleSkillAreaChange(index, 'areaId', parseInt(e.target.value))}
                            >
                              {skillAreaOptions.map(option => (
                                <option key={option.id} value={option.id}>{option.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2 text-gray-300">Years Experience</label>
                            <input
                              type="number"
                              min="0"
                              className="w-full p-2 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#333] text-white"
                              value={skillArea.years}
                              onChange={(e) => handleSkillAreaChange(index, 'years', parseInt(e.target.value))}
                            />
                          </div>
                        </div>

                        {/* Must Have Skills */}
                        <div className="mb-4">
                          <label className="block text-sm font-medium mb-2 text-gray-300">Must Have Skills</label>
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => toggleDropdown(`mustHave-${index}`)}
                              className="w-full p-2 border border-[#333] rounded-md text-left flex justify-between items-center bg-[#333] text-white hover:border-[#ABD405] transition-colors"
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
                              <div className="absolute z-10 w-full mt-1 bg-[#333] border border-[#333] rounded-md shadow-lg max-h-48 overflow-y-auto">
                                {currentSkills.map((skill: Skill) => (
                                  <label key={skill.id} className="flex items-center p-2 hover:bg-[#2a2a2a] cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={skillArea.mustHaveSkills.includes(skill.id)}
                                      onChange={() => toggleSkillSelection(index, 'mustHaveSkills', skill.id)}
                                      className="mr-2 accent-[#ABD405]"
                                    />
                                    <span className="text-gray-300">{skill.name}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Nice to Have Skills */}
                        <div>
                          <label className="block text-sm font-medium mb-2 text-gray-300">Nice to Have Skills</label>
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => toggleDropdown(`niceToHave-${index}`)}
                              className="w-full p-2 border border-[#333] rounded-md text-left flex justify-between items-center bg-[#333] text-white hover:border-[#ABD405] transition-colors"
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
                              <div className="absolute z-10 w-full mt-1 bg-[#333] border border-[#333] rounded-md shadow-lg max-h-48 overflow-y-auto">
                                {currentSkills.map((skill: Skill) => (
                                  <label key={skill.id} className="flex items-center p-2 hover:bg-[#2a2a2a] cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={skillArea.niceToHaveSkills.includes(skill.id)}
                                      onChange={() => toggleSkillSelection(index, 'niceToHaveSkills', skill.id)}
                                      className="mr-2 accent-[#ABD405]"
                                    />
                                    <span className="text-gray-300">{skill.name}</span>
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Tolerance Settings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 p-4 bg-[#2a2a2a] rounded-lg">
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
                      </div>
                    </div>
                  </div>
                ) : (
                  /* View Mode - Skill Requirements */
                  selectedJob.skill_requirements && selectedJob.skill_requirements.length > 0 ? (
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
                  ) : (
                    <p className="text-gray-400">No skill requirements specified.</p>
                  )
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Job Details */}
              <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
                <h3 className="text-lg font-semibold text-[#ABD405] mb-4">Job Details</h3>
                <div className="space-y-3">
                  <div>
                    <span className="text-gray-400 text-sm">Industry:</span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.industry}
                        onChange={(e) => handleInputChange('industry', e.target.value)}
                        className="block w-full mt-1 bg-[#2a2a2a] text-white border border-[#333] rounded-md p-2 focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
                        placeholder="Industry"
                      />
                    ) : (
                      <p className="text-white">{selectedJob.industry || 'Not specified'}</p>
                    )}
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm">Experience Required:</span>
                    {isEditing ? (
                      <input
                        type="number"
                        min="0"
                        value={formData.minExperience}
                        onChange={(e) => handleInputChange('minExperience', parseInt(e.target.value))}
                        className="block w-full mt-1 bg-[#2a2a2a] text-white border border-[#333] rounded-md p-2 focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
                      />
                    ) : (
                      <p className="text-white">{selectedJob.experience_years}+ years</p>
                    )}
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm">Experience Tolerance:</span>
                    <p className="text-white">{isEditing ? formData.experienceTolerance : selectedJob.years_percentage || 0}%</p>
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm">Nice-to-Have Importance:</span>
                    <p className="text-white">{isEditing ? formData.niceToHaveImportance : selectedJob.nice_to_have_percentage || 0}%</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              {!isEditing && (
                <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333]">
                  <h3 className="text-lg font-semibold text-[#ABD405] mb-4">Actions</h3>
                  <div className="space-y-3">
                    <button
                      onClick={handleEdit}
                      className="w-full px-4 py-2 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium"
                    >
                      Edit Job Posting
                    </button>
                    <button 
                      onClick={handleFindCandidates}
                      className="w-full px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#333] transition-colors border border-[#333]"
                    >
                      Find Matching Candidates
                    </button>
                    <button 
                      onClick={handleDelete}
                      className="w-full px-4 py-2 bg-red-900/30 text-red-400 rounded-lg hover:bg-red-900/50 transition-colors border border-red-500/30"
                    >
                      Delete Job
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Candidates View */
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Matching Candidates</h2>
              <button
                onClick={handleFindCandidates}
                disabled={candidatesLoading}
                className="px-4 py-2 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium disabled:opacity-50"
              >
                {candidatesLoading ? 'Searching...' : 'Refresh Search'}
              </button>
            </div>

            {candidatesLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ABD405] mx-auto mb-4"></div>
                <p className="text-gray-400">Finding matching candidates...</p>
              </div>
            ) : candidates.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400 mb-4">No matching candidates found.</p>
                <p className="text-gray-500 text-sm">Try adjusting the job requirements or tolerance settings.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {candidates.map((candidate: any, index: number) => (
                  <div key={index} className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333] hover:border-[#ABD405] transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{candidate.name || 'Candidate'}</h3>
                        <p className="text-gray-400 text-sm">{candidate.location || 'Location not specified'}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[#ABD405] font-bold text-lg">{candidate.score || 0}%</span>
                        <p className="text-gray-400 text-xs">Match Score</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <span className="text-gray-400 text-sm">Experience:</span>
                        <p className="text-white">{candidate.experience_years || 0} years</p>
                      </div>
                      
                      {candidate.skills && candidate.skills.length > 0 && (
                        <div>
                          <span className="text-gray-400 text-sm">Top Skills:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {candidate.skills.slice(0, 3).map((skill: string, idx: number) => (
                              <span key={idx} className="px-2 py-1 bg-[#ABD405]/20 text-[#ABD405] rounded text-xs">
                                {skill}
                              </span>
                            ))}
                            {candidate.skills.length > 3 && (
                              <span className="px-2 py-1 bg-[#333] text-gray-300 rounded text-xs">
                                +{candidate.skills.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <button 
                        onClick={() => {/* We'll implement candidate details later */}}
                        className="w-full mt-4 px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#333] transition-colors border border-[#333] text-sm"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
