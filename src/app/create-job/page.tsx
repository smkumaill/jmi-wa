"use client";

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { fetchSkills } from '../skillsSlice';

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
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
  }, [dispatch]);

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
    const jobData = {
      ...formData,
      skillAreas: skillAreas
    };
    console.log('Job Data:', jobData);
    // Here you would dispatch an action to save the job
  };

  const handleDuplicateJob = (job: any) => {
    // Handle job duplication logic
    setSidebarOpen(false);
  };

  const skillAreaOptions = ['Marketing Communication', 'Sales', 'Marketing', 'Communication'];
  const currentSkills = mustHave || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sliding Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-600">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Select Job to Duplicate</h2>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400"
          >
            ✕
          </button>
        </div>
        <div className="p-4 h-full overflow-y-auto">
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">No job postings found.</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">Create your first job posting below!</p>
          </div>
        </div>
      </div>

      {/* Floating Button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed left-4 top-20 z-40 bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition-colors"
        title="Select job to duplicate"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
        </svg>
      </button>

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            Create Job Profile
          </h1>
          
          <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 space-y-8">
            {/* Job Information Section */}
            <section>
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Job Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="e.g., Senior Marketing Manager"
                    required
                    value={formData.jobTitle}
                    onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Company *
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="e.g., Acme Corporation"
                    required
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Location *
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="e.g., Dubai, UAE"
                    required
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Minimum Experience (years) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    value={formData.minExperience}
                    onChange={(e) => handleInputChange('minExperience', parseInt(e.target.value))}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Job Description *
                </label>
                <textarea
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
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
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Skill Requirements</h2>
                <button
                  type="button"
                  onClick={addSkillArea}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Add Skill Area
                </button>
              </div>

              {skillAreas.map((skillArea, index) => (
                <div key={skillArea.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-6 mb-4 relative">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                        Skill Area
                      </label>
                      <select
                        className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={skillArea.area}
                        onChange={(e) => handleSkillAreaChange(index, 'area', e.target.value)}
                      >
                        {skillAreaOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                        Years in this Area
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={skillArea.years}
                        onChange={(e) => handleSkillAreaChange(index, 'years', parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  {/* Must Have Skills */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                      Must Have Skills
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => toggleDropdown(`mustHave-${index}`)}
                        className="w-full p-3 border border-gray-300 rounded-md text-left flex justify-between items-center dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        disabled={skillsLoading}
                      >
                        <span>
                          {skillsLoading ? 'Loading skills...' : 
                           skillArea.mustHaveSkills.length > 0 ? 
                           `${skillArea.mustHaveSkills.length} skills selected` : 
                           'Select skills'}
                        </span>
                        <span className="text-gray-400">▼</span>
                      </button>
                      {openDropdowns[`mustHave-${index}`] && !skillsLoading && (
                        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto">
                          {currentSkills.map((skill: string) => (
                            <label key={skill} className="flex items-center p-2 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={skillArea.mustHaveSkills.includes(skill)}
                                onChange={() => toggleSkillSelection(index, 'mustHaveSkills', skill)}
                                className="mr-2"
                              />
                              <span className="text-gray-700 dark:text-gray-300">{skill}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Nice to Have Skills */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                      Nice to Have Skills
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => toggleDropdown(`niceToHave-${index}`)}
                        className="w-full p-3 border border-gray-300 rounded-md text-left flex justify-between items-center dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        disabled={skillsLoading}
                      >
                        <span>
                          {skillsLoading ? 'Loading skills...' : 
                           skillArea.niceToHaveSkills.length > 0 ? 
                           `${skillArea.niceToHaveSkills.length} skills selected` : 
                           'Select skills'}
                        </span>
                        <span className="text-gray-400">▼</span>
                      </button>
                      {openDropdowns[`niceToHave-${index}`] && !skillsLoading && (
                        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto">
                          {currentSkills.map((skill: string) => (
                            <label key={skill} className="flex items-center p-2 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={skillArea.niceToHaveSkills.includes(skill)}
                                onChange={() => toggleSkillSelection(index, 'niceToHaveSkills', skill)}
                                className="mr-2"
                              />
                              <span className="text-gray-700 dark:text-gray-300">{skill}</span>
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
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Years Experience Tolerance: {formData.experienceTolerance}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    className="w-full"
                    value={formData.experienceTolerance}
                    onChange={(e) => handleInputChange('experienceTolerance', parseInt(e.target.value))}
                  />
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    How strict should the years requirement be? (100% = exact match)
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Nice-to-Have Importance: {formData.niceToHaveImportance}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    className="w-full"
                    value={formData.niceToHaveImportance}
                    onChange={(e) => handleInputChange('niceToHaveImportance', parseInt(e.target.value))}
                  />
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    How important are nice-to-have skills? (100% = very important)
                  </div>
                </div>
              </div>
            </section>

            {/* Additional Requirements Section */}
            <section>
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Additional Requirements</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Industry
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    value={formData.industry}
                    onChange={(e) => handleInputChange('industry', e.target.value)}
                  >
                    <option value="">Any Industry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Education Level
                  </label>
                  <select
                    multiple
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    size={3}
                    value={formData.educationLevels}
                    onChange={(e) => handleInputChange('educationLevels', Array.from(e.target.selectedOptions, option => option.value))}
                  >
                  </select>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Hold Ctrl/Cmd to select multiple
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Subject Areas
                  </label>
                  <select
                    multiple
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    size={3}
                    value={formData.subjectAreas}
                    onChange={(e) => handleInputChange('subjectAreas', Array.from(e.target.selectedOptions, option => option.value))}
                  >
                  </select>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Hold Ctrl/Cmd to select multiple
                  </div>
                </div>
              </div>
            </section>

            {/* Submit Button */}
            <div className="flex justify-center pt-6">
              <button
                type="submit"
                className="px-8 py-3 rounded-md font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Create Job Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
