"use client";

import { useState, useEffect } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import CandidateTable, { Candidate } from "../CandidateTable";
import CandidateProfile from "../CandidateProfile";
import { store, RootState, AppDispatch } from "../store";
import { fetchSkills, Skill } from "../skillsSlice";
import { fetchCandidates, fetchAllCandidates } from "../candidatesSlice";
import EducationLevelDropdown from "../components/EducationLevelDropdown";

const skillAreaOptions = [
	{ id: 1, name: 'Marketing Communication' },
	{ id: 2, name: 'Sales' },
	{ id: 3, name: 'Marketing' },
	{ id: 4, name: 'Communication' }
];

// Helper type guard for payload
function isSkillsPayload(payload: unknown): payload is { mustHave: Skill[]; niceToHave: Skill[] } {
	return (
		typeof payload === 'object' &&
		payload !== null &&
		Array.isArray((payload as { mustHave?: unknown }).mustHave) &&
		Array.isArray((payload as { niceToHave?: unknown }).niceToHave)
	);
}

function Match() {
	const [yearsPercentage, setYearsPercentage] = useState(100);
	const [niceToHavePercentage, setNiceToHavePercentage] = useState(100);
	const [searchInputs, setSearchInputs] = useState([
		{
			skillArea: skillAreaOptions[0].id,
			skillAreaName: skillAreaOptions[0].name,
			years: 1,
			mustHave: [] as number[],
			niceToHave: [] as number[],
		},
	]);
	const [profileOpen, setProfileOpen] = useState(false);
	const [selectedCandidate, setSelectedCandidate] = useState<null | (Candidate & { education?: { id?: number; degree: string; subject?: string; institute: string }[]; visaType: string; preferredLocation: string; pictureUrl?: string })>(null);
	const [skillsList, setSkillsList] = useState<{ mustHave: Skill[]; niceToHave: Skill[] }[]>([
		{ mustHave: [] as Skill[], niceToHave: [] as Skill[] }
	]);
	const [skillsLoading, setSkillsLoading] = useState<boolean[]>([true]);
	const [openDropdown, setOpenDropdown] = useState<{ [key: string]: boolean }>({});
	// Add state for skill search per dropdown
	const [skillSearch, setSkillSearch] = useState<{ [key: string]: string }>({});
	const [filterOpen, setFilterOpen] = useState(false);
	const [hasSearched, setHasSearched] = useState(false);
	const [filters, setFilters] = useState({
		visa_status: "",
		license: "",
		education: "",
		institute: "",
		subject: "",
		industry: "",
	});

	const dispatch: AppDispatch = useDispatch();
	// const candidatesState = useSelector((state: RootState) => state.candidates);
	const candidatesState = useSelector((state: RootState) => state.candidates);

	// Fetch initial skills for the first skill area
	useEffect(() => {
		setSkillsLoading([true]);
		dispatch(fetchSkills(skillAreaOptions[0].id)).then((action) => {
			const payload = (action as { payload?: unknown }).payload;
			if (isSkillsPayload(payload)) {
				const mustHave = Array.from(new Set(payload.mustHave));
				const niceToHave = Array.from(new Set(payload.niceToHave));
				setSkillsList([{ mustHave, niceToHave }]);
				setSkillsLoading([false]);
			} else {
				setSkillsList([{ mustHave: [], niceToHave: [] }]);
				setSkillsLoading([false]);
			}
		});
		// Only run on mount
	}, [dispatch]);

	// Fetch all candidates initially to show in the table
	useEffect(() => {
		dispatch(fetchAllCandidates());
	}, [dispatch]);

	const handleInputChange = (idx: number, field: keyof typeof searchInputs[0], value: number | string | number[]) => {
		setSearchInputs((inputs) =>
			inputs.map((input, i) =>
				i === idx ? { ...input, [field]: value } : input
			)
		);

		// If skillArea changed, fetch new skills for that area
		if (field === 'skillArea' && typeof value === 'number') {
			const selectedArea = skillAreaOptions.find(opt => opt.id === value);
			// Update skillAreaName as well
			setSearchInputs((inputs) =>
				inputs.map((input, i) =>
					i === idx ? { ...input, skillAreaName: selectedArea?.name || '' } : input
				)
			);
			
			setSkillsLoading((prev) => {
				const updated = [...prev];
				updated[idx] = true;
				return updated;
			});
			dispatch(fetchSkills(value)).then((action) => {
				const payload = (action as { payload?: unknown }).payload;
				setSkillsList((prev) => {
					const updated = [...prev];
					updated[idx] = isSkillsPayload(payload)
						? {
							mustHave: Array.from(new Set(payload.mustHave)),
							niceToHave: Array.from(new Set(payload.niceToHave)),
						}
						: { mustHave: [], niceToHave: [] };
					return updated;
				});
				setSkillsLoading((prev) => {
					const updated = [...prev];
					updated[idx] = false;
					return updated;
				});
			});
		}
	};

	const handleAddInput = () => {
		// Add new input group
		setSearchInputs((inputs) => [
			...inputs,
			{
				skillArea: skillAreaOptions[0].id,
				skillAreaName: skillAreaOptions[0].name,
				years: 1,
				mustHave: [] as number[],
				niceToHave: [] as number[],
			},
		]);
		// Add placeholder to skillsList and set loading state
		setSkillsList((prev) => [...prev, { mustHave: [], niceToHave: [] }]);
		setSkillsLoading((prev) => [...prev, true]);
		// Fetch skills for the new skill area
		dispatch(fetchSkills(skillAreaOptions[0].id)).then((action) => {
			const payload = (action as { payload?: unknown }).payload;
			setSkillsList((prev) => {
				const updated = [...prev];
				updated[prev.length - 1] = isSkillsPayload(payload)
					? { mustHave: payload.mustHave, niceToHave: payload.niceToHave }
					: { mustHave: [], niceToHave: [] };
				return updated;
			});
			setSkillsLoading((prev) => {
				const updated = [...prev];
				updated[prev.length - 1] = false;
				return updated;
			});
		});
	};

	const handleRemoveInput = (idx: number) => {
		setSearchInputs((inputs) => inputs.filter((_, i) => i !== idx));
		setSkillsList((prev) => prev.filter((_, i) => i !== idx));
		setSkillsLoading((prev) => prev.filter((_, i) => i !== idx));
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		setHasSearched(true);
		
		// Transform searchInputs to use skillAreaName instead of skillArea ID for the backend
		const transformedSearchInputs = searchInputs.map(input => ({
			skillArea: input.skillAreaName,
			years: input.years,
			mustHave: input.mustHave.map(id => {
				const skill = skillsList.find(list => list.mustHave.some(s => s.id === id))?.mustHave.find(s => s.id === id);
				return skill?.name || '';
			}).filter(name => name !== ''),
			niceToHave: input.niceToHave.map(id => {
				const skill = skillsList.find(list => list.niceToHave.some(s => s.id === id))?.niceToHave.find(s => s.id === id);
				return skill?.name || '';
			}).filter(name => name !== '')
		}));
		
		dispatch(fetchCandidates({
			years: searchInputs[0].years,
			searchInputs: transformedSearchInputs,
			yearsPercentage,
			niceToHavePercentage,
		}));
	};

	const handleCandidateClick = (candidate: Candidate) => {
		// Add dummy details for profile
		setSelectedCandidate({
			...candidate,
			education: [
				{
					degree: candidate.full_name === "Alice Smith"
						? "BSc Computer Science"
						: candidate.full_name === "Bob Johnson"
						? "MSc Software Engineering"
						: "BEng Information Systems",
					institute: candidate.full_name === "Alice Smith"
						? "MIT"
						: candidate.full_name === "Bob Johnson"
						? "Stanford"
						: "UCL"
				}
			],
			visaType:
				candidate.full_name === "Alice Smith"
					? "H1B"
					: candidate.full_name === "Bob Johnson"
					? "Green Card"
					: "Citizen",
			preferredLocation:
				candidate.full_name === "Alice Smith"
					? "New York, NY"
					: candidate.full_name === "Bob Johnson"
					? "San Francisco, CA"
					: "London, UK",
			pictureUrl:
				candidate.full_name === "Alice Smith"
					? "/file.svg"
					: candidate.full_name === "Bob Johnson"
					? "/window.svg"
					: "/globe.svg",
		});
		setProfileOpen(true);
	};

	// Collect unique filter options from all candidates
	const visaOptions = Array.from(new Set(candidatesState.candidates.map(c => c.visa_status).filter(Boolean)));
	const licenseOptions = Array.from(new Set(candidatesState.candidates.map(c => c.license).filter(Boolean)));
	const instituteOptions = Array.from(new Set(
		candidatesState.candidates
			.flatMap(c => Array.isArray(c.education) ? c.education.map((e: { institute?: string }) => e.institute) : [])
			.filter(Boolean)
	));
	const subjectOptions = Array.from(new Set(
		candidatesState.candidates
			.flatMap(c => Array.isArray(c.education) ? c.education.map((e: { subject?: string }) => e.subject) : [])
			.filter(Boolean)
	));
	const industryOptions = Array.from(new Set(
		candidatesState.candidates
			.flatMap(c => Array.isArray(c.industries) ? c.industries : [])
			.filter(Boolean)
	));

	// Filter candidates - only show if search has been performed
	const filteredCandidates = hasSearched ? candidatesState.candidates.filter(c => {
		const educationArr = Array.isArray(c.education) ? c.education : [];
		const industriesArr = Array.isArray(c.industries) ? c.industries : [];
		return (
			(!filters.visa_status || c.visa_status === filters.visa_status) &&
			(!filters.license || c.license === filters.license) &&
			(!filters.education || educationArr.some(e => e.degree === filters.education)) &&
			(!filters.institute || educationArr.some(e => e.institute === filters.institute)) &&
			(!filters.subject || educationArr.some(e => e.subject === filters.subject)) &&
			(!filters.industry || industriesArr.includes(filters.industry))
		);
	}) : [];

	return (
		<div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 bg-[#121212]">
			<main className="flex flex-col sm:flex-row gap-[32px] row-start-2 items-start w-full max-w-5xl">
				<section className="w-full sm:w-1/2 max-w-md">
					<h1 className="text-2xl font-bold mb-4 text-white">Candidate Search Form</h1>
					<form
						onSubmit={handleSubmit}
						className="flex flex-col gap-6 w-full bg-[#1a1a1a] p-6 rounded-lg shadow-lg border border-[#333]"
					>
						<div className="flex flex-col gap-1 mb-2">
							<span className="font-medium text-gray-300">Years Percentage: <span className="text-[#ABD405] font-bold">{yearsPercentage}%</span></span>
							<input
								type="range"
								min={0}
								max={100}
								value={yearsPercentage}
								onChange={(e) => setYearsPercentage(Number(e.target.value))}
								className="w-full accent-[#ABD405]"
							/>
						</div>
						<div className="flex flex-col gap-1 mb-2">
							<span className="font-medium text-gray-300">Nice to Have Percentage: <span className="text-[#ABD405] font-bold">{niceToHavePercentage}%</span></span>
							<input
								type="range"
								min={0}
								max={100}
								value={niceToHavePercentage}
								onChange={(e) => setNiceToHavePercentage(Number(e.target.value))}
								className="w-full accent-[#ABD405]"
							/>
						</div>
						{searchInputs.map((input, idx) => (
							<div key={idx} className="border-b border-[#333] pb-6 mb-6">
								<label className="flex flex-col gap-1 mb-2">
									<span className="font-medium text-gray-300">Skill Area</span>
									<select
										value={input.skillArea}
										onChange={(e) => handleInputChange(idx, 'skillArea', parseInt(e.target.value))}
										className="border border-[#333] rounded px-2 py-1 text-white bg-[#2a2a2a] focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
									>
										{skillAreaOptions.map((option) => (
											<option key={option.id} value={option.id} className="text-white">
												{option.name}
											</option>
										))}
									</select>
								</label>
								<label className="flex flex-col gap-1">
									<span className="font-medium text-gray-300">Number of years</span>
									<input
										type="number"
										min={0}
										max={50}
										value={input.years}
										onChange={(e) => handleInputChange(idx, 'years', Number(e.target.value))}
										className="border border-[#333] rounded px-2 py-1 bg-[#2a2a2a] text-white focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
										required
									/>
								</label>
								<label className="flex flex-col gap-1">
									<span className="font-medium text-gray-300">Must have skills</span>
									{skillsLoading[idx] || !skillsList[idx] ? (
										<div className="flex items-center gap-2 text-sm text-gray-400">
											<span className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#ABD405]"></span>
											Loading skills...
										</div>
									) : (
										<div className="relative">
											<button
												type="button"
												className="border border-[#333] rounded px-2 py-1 w-full text-left bg-[#2a2a2a] text-white hover:border-[#ABD405] transition-colors"
												onClick={() => setOpenDropdown((prev) => ({ ...prev, [idx + '-must']: !prev[idx + '-must'] }))}
											>
												{input.mustHave.length > 0
													? input.mustHave.map(id => {
														const skill = skillsList[idx]?.mustHave.find(s => s.id === id);
														return skill?.name || '';
													}).filter(name => name !== '').join(", ")
													: "Select must have skills"}
											</button>
											{openDropdown[idx + '-must'] && (
												<div className="absolute z-10 mt-1 w-full bg-[#2a2a2a] border border-[#333] rounded shadow-lg max-h-48 overflow-y-auto">
													<input
														type="text"
														value={skillSearch[idx + '-must'] || ''}
														onChange={e => setSkillSearch(s => ({ ...s, [idx + '-must']: e.target.value }))}
														placeholder="Search skills..."
														className="w-full px-2 py-1 border-b border-[#333] mb-2 bg-[#2a2a2a] text-white placeholder-gray-500"
													/>
													{skillsList[idx].mustHave.filter(skill =>
														skill.name.toLowerCase().includes((skillSearch[idx + '-must'] || '').toLowerCase())
													).map((skill: Skill) => (
														<label key={skill.id} className="flex items-center gap-2 px-2 py-1 hover:bg-[#333] cursor-pointer">
															<input
																type="checkbox"
																checked={input.mustHave.includes(skill.id)}
																onChange={(e) => {
																	const newSkills = e.target.checked
																		? [...input.mustHave, skill.id]
																		: input.mustHave.filter((id) => id !== skill.id);
																	handleInputChange(idx, 'mustHave', newSkills);
																}}
																className="accent-[#ABD405]"
															/>
															<span className="text-gray-300">{skill.name}</span>
														</label>
													))}
												</div>
											)}
										</div>
									)}
								</label>
								<label className="flex flex-col gap-1">
									<span className="font-medium text-gray-300">Nice to have skills</span>
									{skillsLoading[idx] || !skillsList[idx] ? (
										<div className="flex items-center gap-2 text-sm text-gray-400">
											<span className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#ABD405]"></span>
											Loading skills...
										</div>
									) : (
										<div className="relative">
											<button
												type="button"
												className="border border-[#333] rounded px-2 py-1 w-full text-left bg-[#2a2a2a] text-white hover:border-[#ABD405] transition-colors"
												onClick={() => setOpenDropdown((prev) => ({ ...prev, [idx + '-nice']: !prev[idx + '-nice'] }))}
											>
												{input.niceToHave.length > 0
													? input.niceToHave.map(id => {
														const skill = skillsList[idx]?.niceToHave.find(s => s.id === id);
														return skill?.name || '';
													}).filter(name => name !== '').join(", ")
													: "Select nice to have skills"}
											</button>
											{openDropdown[idx + '-nice'] && (
												<div className="absolute z-10 mt-1 w-full bg-[#2a2a2a] border border-[#333] rounded shadow-lg max-h-48 overflow-y-auto">
													<input
														type="text"
														value={skillSearch[idx + '-nice'] || ''}
														onChange={e => setSkillSearch(s => ({ ...s, [idx + '-nice']: e.target.value }))}
														placeholder="Search skills..."
														className="w-full px-2 py-1 border-b border-[#333] mb-2 bg-[#2a2a2a] text-white placeholder-gray-500"
													/>
													{skillsList[idx].niceToHave.filter(skill =>
														skill.name.toLowerCase().includes((skillSearch[idx + '-nice'] || '').toLowerCase())
													).map((skill: Skill) => (
														<label key={skill.id} className="flex items-center gap-2 px-2 py-1 hover:bg-[#333] cursor-pointer">
															<input
																type="checkbox"
																checked={input.niceToHave.includes(skill.id)}
																onChange={(e) => {
																	const newSkills = e.target.checked
																		? [...input.niceToHave, skill.id]
																		: input.niceToHave.filter((id) => id !== skill.id);
																	handleInputChange(idx, 'niceToHave', newSkills);
																}}
																className="accent-[#ABD405]"
															/>
															<span className="text-gray-300">{skill.name}</span>
														</label>
													))}
												</div>
											)}
										</div>
									)}
								</label>
								<button
									type="button"
									onClick={() => handleRemoveInput(idx)}
									className="rounded bg-red-600 text-white px-3 py-1 font-semibold hover:bg-red-700 transition-colors mt-2 self-end"
								>
									Remove
								</button>
							</div>
						))}
						<button
							type="button"
							onClick={handleAddInput}
							className="rounded bg-[#ABD405] text-[#121212] px-4 py-2 font-semibold hover:bg-[#9bc204] transition-colors mb-4"
						>
							Add Area of Expertise
						</button>
						<button
							type="submit"
							className="rounded bg-[#ABD405] text-[#121212] px-4 py-2 font-semibold hover:bg-[#9bc204] transition-colors"
						>
							Send
						</button>
					</form>
				</section>
				<section className="w-full sm:w-1/2 flex flex-col gap-4">
					<div className="flex items-center justify-between mb-2">
						<h2 className="text-xl font-semibold text-white">Candidates</h2>
						<button
							className="rounded bg-[#2a2a2a] border border-[#333] px-3 py-1 font-semibold hover:bg-[#333] hover:border-[#ABD405] transition-colors text-gray-300"
							onClick={() => setFilterOpen(prev => !prev)}
						>
							Filter
						</button>
					</div>
					{filterOpen && (
						<div className="mb-4 flex gap-4 flex-wrap">
							<div>
								<div className="font-bold mb-1 text-gray-300">Visa Status</div>
								<select
									className="border border-[#333] rounded px-2 py-1 w-full bg-[#2a2a2a] text-white focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
									value={filters.visa_status}
									onChange={e => setFilters(f => ({ ...f, visa_status: e.target.value }))}
								>
									<option value="">All</option>
									{visaOptions.map(opt => (
										<option key={opt} value={opt}>{opt}</option>
									))}
								</select>
							</div>
							<div>
								<div className="font-bold mb-1 text-gray-300">License</div>
								<select
									className="border border-[#333] rounded px-2 py-1 w-full bg-[#2a2a2a] text-white focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
									value={filters.license}
									onChange={e => setFilters(f => ({ ...f, license: e.target.value }))}
								>
									<option value="">All</option>
									{licenseOptions.map(opt => (
										<option key={opt} value={opt}>{opt}</option>
									))}
								</select>
							</div>
							<div>
								<div className="font-bold mb-1 text-gray-300">Education</div>
								<EducationLevelDropdown
									value={filters.education}
									onChange={(value) => setFilters(f => ({ ...f, education: value }))}
									placeholder="All Education Levels"
									className="text-sm"
								/>
							</div>
							<div>
								<div className="font-bold mb-1 text-gray-300">Institute</div>
								<select
									className="border border-[#333] rounded px-2 py-1 w-full bg-[#2a2a2a] text-white focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
									value={filters.institute || ""}
									onChange={e => setFilters(f => ({ ...f, institute: e.target.value }))}
								>
									<option value="">All</option>
									{instituteOptions.map(opt => (
										<option key={opt} value={opt}>{opt}</option>
									))}
								</select>
							</div>
							<div>
								<div className="font-bold mb-1 text-gray-300">Subject</div>
								<select
									className="border border-[#333] rounded px-2 py-1 w-full bg-[#2a2a2a] text-white focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
									value={filters.subject || ""}
									onChange={e => setFilters(f => ({ ...f, subject: e.target.value }))}
								>
									<option value="">All</option>
									{subjectOptions.map(opt => (
										<option key={opt} value={opt}>{opt}</option>
									))}
								</select>
							</div>
							<div>
								<div className="font-bold mb-1 text-gray-300">Industry</div>
								<select
									className="border border-[#333] rounded px-2 py-1 w-full bg-[#2a2a2a] text-white focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
									value={filters.industry || ""}
									onChange={e => setFilters(f => ({ ...f, industry: e.target.value }))}
								>
									<option value="">All</option>
									{industryOptions.map(opt => (
										<option key={opt} value={opt}>{opt}</option>
									))}
								</select>
							</div>
						</div>
					)}
					<CandidateTable
						candidates={filteredCandidates}
						loading={candidatesState.loading}
						onRowClick={handleCandidateClick}
					/>
					
				</section>
			</main>
			<CandidateProfile
				candidate={selectedCandidate}
				open={profileOpen}
				onClose={() => setProfileOpen(false)}
			/>
		</div>
	);
}

// Only export MatchWithProvider as default
export default function MatchWithProvider() {
	return (
		<Provider store={store}>
			<Match />
		</Provider>
	);
}
