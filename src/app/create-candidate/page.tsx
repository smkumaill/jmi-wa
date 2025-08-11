"use client";

import { useState, useEffect } from 'react';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store, type RootState, type AppDispatch } from '../store';
import { fetchDuplicationCandidates, fetchCandidateFullDetails, saveCandidateProfile, fetchSkills } from '../candidatesSlice';
import type { Candidate } from '../CandidateTable';

interface Skill {
  name: string;
}

interface Company {
  name: string;
}

interface Country {
  name: string;
}

interface Industry {
  name: string;
}

interface AreaOfExpertise {
  professional_discipline: string;
  years_of_experience_in_expertise: number;
  covered_region: string;
  skills: Skill[];
  companies: Company[];
  countries_of_focus: Country[];
  industry: Industry;
}

interface Education {
  institute: string;
  degree: string;
  subject: string;
}

interface Language {
  language: string;
  proficiency_level: string;
}

interface Location {
  current_location: string;
  preferred_location: string;
}

interface CandidateForm {
  full_name: string;
  years_of_experience: number;
  gender: string;
  date_of_birth: string;
  visa_status: string;
  license: string;
  areas_of_expertise: AreaOfExpertise[];
  educations: Education[];
  languages: Language[];
  location: Location;
}

function CreateCandidate() {
  const dispatch = useDispatch<AppDispatch>();
  const candidatesState = useSelector((state: RootState) => state.candidates);
  const { selectedCandidateDetails, loadingDetails, detailsError, saving, saveError, saveSuccess, skills, skillsLoading, skillsError, duplicationCandidates, duplicationLoading, duplicationError } = candidatesState;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Load existing candidates for duplication on component mount
  useEffect(() => {
    if (duplicationCandidates.length === 0) {
      // Fetch candidates specifically for duplication from the detailed API endpoint
      dispatch(fetchDuplicationCandidates());
    }
  }, [dispatch, duplicationCandidates.length]);

  // Watch for successful candidate details fetch
  useEffect(() => {
    if (selectedCandidateDetails && !loadingDetails) {
      console.log('Candidate details loaded successfully:', selectedCandidateDetails);
    }
  }, [selectedCandidateDetails, loadingDetails]);

  // Reset success message after 5 seconds
  useEffect(() => {
    if (saveSuccess) {
      const timer = setTimeout(() => {
        // You might want to add a reset action to your slice if needed
        console.log('Success message auto-cleared');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [saveSuccess]);

  const [formData, setFormData] = useState<CandidateForm>({
    full_name: '',
    years_of_experience: 0,
    gender: '',
    date_of_birth: '',
    visa_status: '',
    license: '',
    areas_of_expertise: [{
      professional_discipline: '',
      years_of_experience_in_expertise: 0,
      covered_region: '',
      skills: [{ name: '' }],
      companies: [{ name: '' }],
      countries_of_focus: [{ name: '' }],
      industry: { name: '' }
    }],
    educations: [{
      institute: '',
      degree: '',
      subject: ''
    }],
    languages: [{
      language: '',
      proficiency_level: ''
    }],
    location: {
      current_location: '',
      preferred_location: ''
    }
  });

  const handleInputChange = (field: keyof CandidateForm, value: string | number | Location) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addAreaOfExpertise = () => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: [...prev.areas_of_expertise, {
        professional_discipline: '',
        years_of_experience_in_expertise: 0,
        covered_region: '',
        skills: [{ name: '' }],
        companies: [{ name: '' }],
        countries_of_focus: [{ name: '' }],
        industry: { name: '' }
      }]
    }));
  };

  const removeAreaOfExpertise = (index: number) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.filter((_, i) => i !== index)
    }));
  };

  const updateAreaOfExpertise = (index: number, field: keyof AreaOfExpertise, value: string | number | Skill[] | Company[] | Country[] | Industry) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === index ? { ...area, [field]: value } : area
      )
    }));
    
    // Fetch skills when professional discipline is set
    if (field === 'professional_discipline' && typeof value === 'string' && value) {
      dispatch(fetchSkills(value));
    }
  };

  const addSkill = (expertiseIndex: number) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { ...area, skills: [...area.skills, { name: '' }] } : area
      )
    }));
    
    // Fetch skills based on the current professional discipline
    const currentArea = formData.areas_of_expertise[expertiseIndex];
    if (currentArea && currentArea.professional_discipline) {
      dispatch(fetchSkills(currentArea.professional_discipline));
    }
  };

  const removeSkill = (expertiseIndex: number, skillIndex: number) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { ...area, skills: area.skills.filter((_, si) => si !== skillIndex) } : area
      )
    }));
  };

  const updateSkill = (expertiseIndex: number, skillIndex: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { 
          ...area, 
          skills: area.skills.map((skill, si) => 
            si === skillIndex ? { name: value } : skill
          )
        } : area
      )
    }));
  };

  const addCompany = (expertiseIndex: number) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { ...area, companies: [...area.companies, { name: '' }] } : area
      )
    }));
  };

  const removeCompany = (expertiseIndex: number, companyIndex: number) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { ...area, companies: area.companies.filter((_, ci) => ci !== companyIndex) } : area
      )
    }));
  };

  const updateCompany = (expertiseIndex: number, companyIndex: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { 
          ...area, 
          companies: area.companies.map((company, ci) => 
            ci === companyIndex ? { name: value } : company
          )
        } : area
      )
    }));
  };

  const addCountry = (expertiseIndex: number) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { ...area, countries_of_focus: [...area.countries_of_focus, { name: '' }] } : area
      )
    }));
  };

  const removeCountry = (expertiseIndex: number, countryIndex: number) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { ...area, countries_of_focus: area.countries_of_focus.filter((_, ci) => ci !== countryIndex) } : area
      )
    }));
  };

  const updateCountry = (expertiseIndex: number, countryIndex: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      areas_of_expertise: prev.areas_of_expertise.map((area, i) => 
        i === expertiseIndex ? { 
          ...area, 
          countries_of_focus: area.countries_of_focus.map((country, ci) => 
            ci === countryIndex ? { name: value } : country
          )
        } : area
      )
    }));
  };

  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      educations: [...prev.educations, { institute: '', degree: '', subject: '' }]
    }));
  };

  const removeEducation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      educations: prev.educations.filter((_, i) => i !== index)
    }));
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    setFormData(prev => ({
      ...prev,
      educations: prev.educations.map((edu, i) => 
        i === index ? { ...edu, [field]: value } : edu
      )
    }));
  };

  const addLanguage = () => {
    setFormData(prev => ({
      ...prev,
      languages: [...prev.languages, { language: '', proficiency_level: '' }]
    }));
  };

  const removeLanguage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index)
    }));
  };

  const updateLanguage = (index: number, field: keyof Language, value: string) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.map((lang, i) => 
        i === index ? { ...lang, [field]: value } : lang
      )
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Log the complete candidate data structure for API reference
    console.log('=== COMPLETE CANDIDATE OBJECT FOR API ENDPOINT ===');
    console.log('Copy this entire object structure for your backend endpoint:');
    console.log('');
    console.log(JSON.stringify(formData, null, 2));
    console.log('');
    console.log('=== RAW JAVASCRIPT OBJECT ===');
    console.log(formData);
    console.log('');
    console.log('=== ENDPOINT STRUCTURE REFERENCE ===');
    console.log('POST /api/candidates');
    console.log('Content-Type: application/json');
    console.log('Body structure should match the object above');
    console.log('=== END REFERENCE ===');
    
    // Save the candidate to the backend
    try {
      const result = await dispatch(saveCandidateProfile(formData));
      if (result.type === 'candidates/saveCandidateProfile/fulfilled') {
        console.log('✅ Candidate saved successfully!');
        // Optionally reset form or redirect
        // setFormData(/* reset to initial state */);
      }
    } catch (error) {
      console.error('❌ Error saving candidate:', error);
    }
  };

  // Function to duplicate a candidate into the form
  const duplicateCandidate = async (candidate: Candidate) => {
    try {
      // Fetch full details using the candidate ID
      const candidateId = candidate.id?.toString();
      if (!candidateId) {
        console.error('Candidate ID is missing');
        return;
      }

      // Dispatch the action to fetch full details
      const result = await dispatch(fetchCandidateFullDetails(candidateId));
      
      if (result.type === 'candidates/fetchCandidateFullDetails/fulfilled') {
        const fullDetails = result.payload;
        
        // Convert the full details to our form structure
        const duplicatedFormData: CandidateForm = {
          full_name: (fullDetails.full_name || '') + ' (Copy)',
          years_of_experience: fullDetails.years_of_experience || 0,
          gender: fullDetails.gender || '',
          date_of_birth: fullDetails.date_of_birth || '',
          visa_status: fullDetails.visa_status || '',
          license: fullDetails.license || '',
          areas_of_expertise: fullDetails.areas_of_expertise?.map((area: {
            professional_discipline: string;
            years_of_experience_in_expertise: string | number;
            covered_region: string;
            skills: { name: string }[];
            companies: { name: string }[];
            countries_of_focus: { name: string }[];
            industry: { name: string };
          }) => ({
            professional_discipline: area.professional_discipline || '',
            years_of_experience_in_expertise: parseInt(area.years_of_experience_in_expertise.toString()) || 0,
            covered_region: area.covered_region || '',
            skills: area.skills?.map((skill) => ({ name: skill.name })) || [{ name: '' }],
            companies: area.companies?.map((company) => ({ name: company.name })) || [{ name: '' }],
            countries_of_focus: area.countries_of_focus?.map((country) => ({ name: country.name })) || [{ name: '' }],
            industry: { name: area.industry?.name || '' }
          })) || [{
            professional_discipline: '',
            years_of_experience_in_expertise: 0,
            covered_region: '',
            skills: [{ name: '' }],
            companies: [{ name: '' }],
            countries_of_focus: [{ name: '' }],
            industry: { name: '' }
          }],
          educations: fullDetails.educations?.map((edu: { institute: string; degree: string; subject: string }) => ({
            institute: edu.institute || '',
            degree: edu.degree || '',
            subject: edu.subject || ''
          })) || [{ institute: '', degree: '', subject: '' }],
          languages: fullDetails.languages?.map((lang: { language: string; proficiency_level: string }) => ({
            language: lang.language || '',
            proficiency_level: lang.proficiency_level || ''
          })) || [{ language: '', proficiency_level: '' }],
          location: {
            current_location: fullDetails.location?.current_location || '',
            preferred_location: fullDetails.location?.preferred_location || ''
          }
        };

        setFormData(duplicatedFormData);
        setSidebarOpen(false);
      } else {
        console.error('Failed to fetch candidate details');
      }
    } catch (error) {
      console.error('Error duplicating candidate:', error);
    }
  };

  return (
    <div className="font-sans min-h-screen flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-900 shadow-lg transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">Select Candidate to Duplicate</h2>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            ✕
          </button>
        </div>
        
        <div className="p-4 h-full overflow-y-auto">
          {duplicationLoading && (
            <div className="flex items-center justify-center py-8">
              <span className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900 dark:border-white mr-2"></span>
              <span>Loading candidates...</span>
            </div>
          )}
          
          {loadingDetails && (
            <div className="flex items-center justify-center py-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg mb-4">
              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></span>
              <span className="text-blue-600 dark:text-blue-400">Loading candidate details...</span>
            </div>
          )}
          
          {detailsError && (
            <div className="text-red-500 text-center py-4 bg-red-50 dark:bg-red-900/20 rounded-lg mb-4">
              Error loading details: {detailsError}
            </div>
          )}
          
          {duplicationError && (
            <div className="text-red-500 text-center py-4">
              Error: {duplicationError}
            </div>
          )}
          
          {duplicationCandidates.length === 0 && !duplicationLoading && (
            <div className="text-gray-500 text-center py-8">
              No candidates found
            </div>
          )}
          
          <div className="space-y-3">
            {duplicationCandidates.map((candidate, index) => {
              const candidateName = candidate.name || candidate.full_name || '';
              const candidateSkills = candidate.key_skills || Object.values(candidate.mustHave || {}).flat();
              
              return (
                <div
                  key={candidate.id || index}
                  onClick={() => !loadingDetails && duplicateCandidate(candidate)}
                  className={`p-3 border rounded-lg transition-colors ${
                    loadingDetails 
                      ? 'cursor-not-allowed opacity-50' 
                      : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-sm">{candidateName}</div>
                    {loadingDetails && (
                      <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></span>
                    )}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    {candidate.gender} • {candidate.visa_status}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Skills: {candidateSkills.slice(0, 2).join(', ')}
                    {candidateSkills.length > 2 && '...'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sidebar Toggle Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed left-4 top-20 z-40 bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition-colors"
        title="Select candidate to duplicate"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.239" />
        </svg>
      </button>

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-8">
        <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">Create Candidate</h1>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white/80 dark:bg-black/30 p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => handleInputChange('full_name', e.target.value)}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Years of Experience</label>
                <input
                  type="number"
                  value={formData.years_of_experience}
                  onChange={(e) => handleInputChange('years_of_experience', parseInt(e.target.value) || 0)}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => handleInputChange('gender', e.target.value)}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Visa Status</label>
                <select
                  value={formData.visa_status}
                  onChange={(e) => handleInputChange('visa_status', e.target.value)}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  required
                >
                  <option value="">Select Visa Status</option>
                  <option value="Citizen">Citizen</option>
                  <option value="Permanent Resident">Permanent Resident</option>
                  <option value="Work Visa">Work Visa</option>
                  <option value="Student Visa">Student Visa</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">License (Optional)</label>
                <input
                  type="text"
                  value={formData.license}
                  onChange={(e) => handleInputChange('license', e.target.value)}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  placeholder="Professional license if any"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="bg-white/80 dark:bg-black/30 p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Location</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Current Location</label>
                <input
                  type="text"
                  value={formData.location.current_location}
                  onChange={(e) => handleInputChange('location', { ...formData.location, current_location: e.target.value })}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  placeholder="e.g., Dubai, UAE"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Preferred Location</label>
                <input
                  type="text"
                  value={formData.location.preferred_location}
                  onChange={(e) => handleInputChange('location', { ...formData.location, preferred_location: e.target.value })}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  placeholder="e.g., Dubai"
                  required
                />
              </div>
            </div>
          </div>

          {/* Areas of Expertise */}
          <div className="bg-white/80 dark:bg-black/30 p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Areas of Expertise</h2>
              <button
                type="button"
                onClick={addAreaOfExpertise}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Add Area
              </button>
            </div>
            
            {formData.areas_of_expertise.map((area, index) => (
              <div key={index} className="border p-4 rounded-md mb-4 relative">
                <button
                  type="button"
                  onClick={() => removeAreaOfExpertise(index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                >
                  ✕
                </button>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Professional Discipline</label>
                    <select
                      value={area.professional_discipline}
                      onChange={(e) => updateAreaOfExpertise(index, 'professional_discipline', e.target.value)}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      required
                    >
                      <option value="">Select a discipline</option>
                      <option value="Communication">Communication</option>
                      <option value="Sales">Sales</option>
                      <option value="Marketing Communication">Marketing Communication</option>
                      <option value="Marketing">Marketing</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Years of Experience in This Area</label>
                    <input
                      type="number"
                      value={area.years_of_experience_in_expertise}
                      onChange={(e) => updateAreaOfExpertise(index, 'years_of_experience_in_expertise', parseInt(e.target.value) || 0)}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Covered Region</label>
                    <input
                      type="text"
                      value={area.covered_region}
                      onChange={(e) => updateAreaOfExpertise(index, 'covered_region', e.target.value)}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      placeholder="e.g., Middle East"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Industry</label>
                    <input
                      type="text"
                      value={area.industry.name}
                      onChange={(e) => updateAreaOfExpertise(index, 'industry', { name: e.target.value })}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      placeholder="e.g., Advertising"
                      required
                    />
                  </div>
                </div>

                {/* Skills */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium">
                      Skills 
                      {skillsLoading && <span className="text-sm text-gray-500 ml-2">(Loading skills...)</span>}
                      {skillsError && <span className="text-sm text-red-500 ml-2">(Error loading skills)</span>}
                    </label>
                    <button
                      type="button"
                      onClick={() => addSkill(index)}
                      className="px-2 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      disabled={skillsLoading || !area.professional_discipline}
                      title={!area.professional_discipline ? "Select a professional discipline first" : ""}
                    >
                      Add Skill
                    </button>
                  </div>
                  {area.skills.map((skill, skillIndex) => {
                    // Create a combined list of available skills and current skill (if not in the list)
                    const availableSkills = [...skills];
                    if (skill.name && !availableSkills.includes(skill.name)) {
                      availableSkills.unshift(skill.name); // Add current skill to the beginning
                    }
                    
                    // Remove duplicates to prevent duplicate keys
                    const uniqueSkills = [...new Set(availableSkills)];
                    
                    const hasNoDiscipline = !area.professional_discipline;
                    
                    return (
                      <div key={skillIndex} className="flex gap-2 mb-2">
                        <select
                          value={skill.name}
                          onChange={(e) => updateSkill(index, skillIndex, e.target.value)}
                          className="flex-1 p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                          required
                          disabled={hasNoDiscipline}
                        >
                          <option value="">
                            {hasNoDiscipline ? "Select professional discipline first" : "Select a skill"}
                          </option>
                          {uniqueSkills.map((skillOption, optionIndex) => (
                            <option key={`skill-${skillIndex}-${optionIndex}`} value={skillOption}>
                              {skillOption}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => removeSkill(index, skillIndex)}
                          className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Companies */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium">Companies</label>
                    <button
                      type="button"
                      onClick={() => addCompany(index)}
                      className="px-2 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                    >
                      Add Company
                    </button>
                  </div>
                  {area.companies.map((company, companyIndex) => (
                    <div key={companyIndex} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={company.name}
                        onChange={(e) => updateCompany(index, companyIndex, e.target.value)}
                        className="flex-1 p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                        placeholder="e.g., Artistic Minds Agency"
                      />
                      <button
                        type="button"
                        onClick={() => removeCompany(index, companyIndex)}
                        className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                {/* Countries of Focus */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium">Countries of Focus</label>
                    <button
                      type="button"
                      onClick={() => addCountry(index)}
                      className="px-2 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                    >
                      Add Country
                    </button>
                  </div>
                  {area.countries_of_focus.map((country, countryIndex) => (
                    <div key={countryIndex} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={country.name}
                        onChange={(e) => updateCountry(index, countryIndex, e.target.value)}
                        className="flex-1 p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                        placeholder="e.g., United Arab Emirates"
                      />
                      <button
                        type="button"
                        onClick={() => removeCountry(index, countryIndex)}
                        className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Education */}
          <div className="bg-white/80 dark:bg-black/30 p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Education</h2>
              <button
                type="button"
                onClick={addEducation}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Add Education
              </button>
            </div>
            
            {formData.educations.map((education, index) => (
              <div key={index} className="border p-4 rounded-md mb-4 relative">
                <button
                  type="button"
                  onClick={() => removeEducation(index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                >
                  ✕
                </button>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Institute</label>
                    <input
                      type="text"
                      value={education.institute}
                      onChange={(e) => updateEducation(index, 'institute', e.target.value)}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      placeholder="e.g., University College London"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Degree</label>
                    <input
                      type="text"
                      value={education.degree}
                      onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      placeholder="e.g., Bachelor of Arts"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Subject</label>
                    <input
                      type="text"
                      value={education.subject}
                      onChange={(e) => updateEducation(index, 'subject', e.target.value)}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      placeholder="e.g., Graphic Design"
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Languages */}
          <div className="bg-white/80 dark:bg-black/30 p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Languages</h2>
              <button
                type="button"
                onClick={addLanguage}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Add Language
              </button>
            </div>
            
            {formData.languages.map((language, index) => (
              <div key={index} className="border p-4 rounded-md mb-4 relative">
                <button
                  type="button"
                  onClick={() => removeLanguage(index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                >
                  ✕
                </button>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Language</label>
                    <input
                      type="text"
                      value={language.language}
                      onChange={(e) => updateLanguage(index, 'language', e.target.value)}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      placeholder="e.g., English"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Proficiency Level</label>
                    <select
                      value={language.proficiency_level}
                      onChange={(e) => updateLanguage(index, 'proficiency_level', e.target.value)}
                      className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                      required
                    >
                      <option value="">Select Proficiency</option>
                      <option value="beginner">Beginner</option>
                      <option value="elementary">Elementary</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="upper-intermediate">Upper Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="native">Native</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <div className="flex flex-col items-center space-y-4">
            {/* Success Message */}
            {saveSuccess && (
              <div className="text-green-600 bg-green-50 dark:bg-green-900/20 px-4 py-2 rounded-lg">
                ✅ Candidate saved successfully!
              </div>
            )}
            
            {/* Error Message */}
            {saveError && (
              <div className="text-red-600 bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-lg">
                ❌ Error: {saveError}
              </div>
            )}
            
            <button
              type="submit"
              disabled={saving}
              className={`px-8 py-3 rounded-lg font-semibold transition-colors ${
                saving 
                  ? 'bg-gray-400 cursor-not-allowed text-gray-200' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {saving ? (
                <div className="flex items-center">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                  Saving Candidate...
                </div>
              ) : (
                'Create Candidate'
              )}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}

function CreateCandidateWithProvider() {
  return (
    <Provider store={store}>
      <CreateCandidate />
    </Provider>
  );
}

export default CreateCandidateWithProvider;
