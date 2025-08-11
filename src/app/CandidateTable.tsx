"use client";

import React from "react";

export interface Candidate {
  id: number;
  // Support both old and new name fields
  full_name?: string;
  name?: string;
  // Support both old and new experience fields
  years_of_experience?: number;
  gender: string;
  date_of_birth?: Date | string;
  visa_status: string;
  license?: string;
  // Support both old and new location fields
  current_location?: string;
  // Old format skills
  mustHave?: Record<string, string[]>;
  niceToHave?: Record<string, string[]>;
  // New format skills
  key_skills?: string[];
  score?: number;
  education?: { id?: number; degree: string; subject?: string; institute: string }[];
  institute?: string;
  subject?: string;
  industries?: string[];
}

interface CandidateTableProps {
  candidates: Candidate[];
  loading: boolean;
  onRowClick?: (candidate: Candidate) => void;
}

export default function CandidateTable({ candidates, loading, onRowClick }: CandidateTableProps) {
  const safeCandidates = Array.isArray(candidates) ? candidates : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full min-h-[200px]">
        <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white mr-2"></span>
        <span className="text-lg font-medium">Loading candidates...</span>
      </div>
    );
  }
  if (safeCandidates.length === 0) {
    return (
      <div className="flex items-center justify-center h-full w-full min-h-[200px] text-lg text-gray-500">
        No candidates found
      </div>
    );
  }
  return (
    <div className="overflow-x-auto w-full">
      <table className="min-w-[400px] w-full border-collapse">
        <thead>
          <tr className="bg-gray-100 dark:bg-gray-800">
            <th className="p-2 text-left">Name</th>
            <th className="p-2 text-left">Score</th> {/* New Score column */}
            <th className="p-2 text-left">Must Have Skills</th>
            <th className="p-2 text-left">Nice To Have Skills</th>
            <th className="p-2 text-left">Gender</th>
            <th className="p-2 text-left">DOB</th>
            <th className="p-2 text-left">Visa Status</th>
            <th className="p-2 text-left">License</th>
          </tr>
        </thead>
        <tbody>
          {safeCandidates.map((c, idx) => {
            // Handle both old and new skill formats
            const mustHaveSkills = c.key_skills || Object.values(c.mustHave || {}).flat();
            const niceToHaveSkills = Object.values(c.niceToHave || {}).flat();
            // Handle both old and new name formats
            const candidateName = c.name || c.full_name || '';
            return (
              <tr key={c.id || idx} className="border-b hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer" onClick={onRowClick ? () => onRowClick(c) : undefined}>
                <td className="p-2 font-semibold">{candidateName}</td>
                <td className="p-2">{typeof c.score !== 'undefined' ? c.score : '-'}</td> {/* Display score if present */}
                <td className="p-2">{mustHaveSkills.slice(0, 3).join(", ")}</td>
                <td className="p-2">{niceToHaveSkills.slice(0, 3).join(", ")}</td>
                <td className="p-2">{c.gender}</td>
                <td className="p-2">{typeof c.date_of_birth === 'string' ? c.date_of_birth : c.date_of_birth?.toString()}</td>
                <td className="p-2">{c.visa_status}</td>
                <td className="p-2">{c.license}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
