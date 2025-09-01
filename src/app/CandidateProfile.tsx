"use client";

import React from "react";
import type { Candidate } from './CandidateTable';

interface CandidateProfileProps {
  candidate: Candidate | null;
  open: boolean;
  onClose: () => void;
}

export default function CandidateProfile({ candidate, open, onClose }: CandidateProfileProps) {
  if (!candidate) {
    return (
      <div className="flex items-center justify-center h-full text-lg text-gray-400">
        No candidate selected
      </div>
    );
  }

  return (
    <div
      className={`fixed top-0 right-0 h-full w-full max-w-lg bg-[#1a1a1a] shadow-lg z-50 transform transition-transform duration-300 border-l border-[#333] ${open ? 'translate-x-0' : 'translate-x-full'}`}
      style={{ minHeight: '100vh' }}
    >
      <button
        className="absolute top-4 right-4 text-gray-400 hover:text-[#ABD405] text-2xl"
        onClick={onClose}
      >
        ×
      </button>
      <div className="flex items-center gap-4 mb-6 p-8">
        <div>
          <h2 className="text-2xl font-bold mb-1 text-white">{candidate.name || candidate.full_name || 'Unknown'}</h2>
          <div className="text-gray-300">{candidate.gender}, {typeof candidate.date_of_birth === 'string' ? candidate.date_of_birth : candidate.date_of_birth?.toString()}</div>
          <div className="text-gray-300">Visa: {candidate.visa_status}</div>
        </div>
      </div>
      <div className="mb-4 px-8">
        <h3 className="text-lg font-semibold mb-2 text-[#ABD405]">Skills</h3>
        {candidate.key_skills && candidate.key_skills.length > 0 ? (
          <div className="mb-4">
            <div className="font-bold mb-1 text-gray-300">Key Skills</div>
            <div className="text-gray-400">{candidate.key_skills.join(', ')}</div>
          </div>
        ) : candidate.mustHave ? (
          Object.entries(candidate.mustHave).map(([area, skills]) => (
            <div key={area} className="mb-4">
              <div className="font-bold mb-1 text-gray-300">{area}</div>
              <div className="text-gray-400">{skills.length ? skills.join(', ') : 'None'}</div>
            </div>
          ))
        ) : (
          <div className="text-gray-500">No skills listed</div>
        )}
      </div>
      {candidate.niceToHave && Object.keys(candidate.niceToHave).length > 0 && (
        <div className="mb-4 px-8">
          <h3 className="text-lg font-semibold mb-2 text-[#ABD405]">Nice To Have Skills</h3>
          {Object.entries(candidate.niceToHave).map(([area, skills]) => (
            <div key={area} className="mb-4">
              <div className="font-bold mb-1 text-gray-300">{area}</div>
              <div className="text-gray-400">{skills.length ? skills.join(', ') : 'None'}</div>
            </div>
          ))}
        </div>
      )}
      <div className="px-8 mb-4">
        {Array.isArray(candidate.education) && candidate.education.length > 0 ? (
          <>
            <div className="font-bold mb-1 text-gray-300">Education</div>
            <div className="mb-2 text-gray-400">
              {candidate.education.map((edu, idx) => (
                <div key={edu.id ?? idx} className="mb-1">
                  {edu.degree}{edu.subject ? `, ${edu.subject}` : ''} @ {edu.institute}
                </div>
              ))}
            </div>
          </>
        ) : null}
        {candidate.license && (
          <>
            <div className="font-bold mb-1 text-gray-300">License</div>
            <div className="mb-2 text-gray-400">{candidate.license}</div>
          </>
        )}
        {candidate.current_location && (
          <>
            <div className="font-bold mb-1 text-gray-300">Current Location</div>
            <div className="text-gray-400">{candidate.current_location}</div>
          </>
        )}
      </div>
    </div>
  );
}
