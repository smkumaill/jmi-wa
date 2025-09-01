"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function Dashboard() {
  const router = useRouter();
  const [user] = useState({ name: 'John Doe', email: 'john@example.com' }); // Mock user data

  const handleLogout = () => {
    // TODO: Implement logout logic
    router.push('/login');
  };

  const navigateTo = (path: string) => {
    router.push(path);
  };

  return (
    <div className="min-h-screen bg-[#121212]">
      {/* Header */}
      <header className="bg-[#1a1a1a] border-b border-[#333] p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#2a2a2a] rounded-lg flex items-center justify-center border border-[#333]">
              <Image
                src="/logo.png"
                alt="Job Me In Logo"
                width={32}
                height={32}
                className="object-contain"
              />
            </div>
            <h1 className="text-xl font-bold text-white">Job Me In</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-gray-300">Welcome, {user.name}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Dashboard</h2>
          <p className="text-gray-400">Manage your job postings and requirements</p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            onClick={() => navigateTo('/create-job')}
            className="bg-[#1a1a1a] border border-[#333] rounded-lg p-6 cursor-pointer hover:border-[#ABD405] transition-colors group"
          >
            <div className="w-12 h-12 bg-[#ABD405]/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-[#ABD405]/30 transition-colors">
              <svg className="w-6 h-6 text-[#ABD405]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Create Job</h3>
            <p className="text-gray-400">Post a new job opening and define skill requirements</p>
          </div>

          <div
            onClick={() => navigateTo('/jobs')}
            className="bg-[#1a1a1a] border border-[#333] rounded-lg p-6 cursor-pointer hover:border-[#ABD405] transition-colors group"
          >
            <div className="w-12 h-12 bg-[#ABD405]/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-[#ABD405]/30 transition-colors">
              <svg className="w-6 h-6 text-[#ABD405]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">View Jobs</h3>
            <p className="text-gray-400">Browse and manage all your job postings</p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-12">
          <h3 className="text-xl font-semibold text-white mb-6">Quick Stats</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-[#1a1a1a] border border-[#333] rounded-lg p-4">
              <div className="text-2xl font-bold text-[#ABD405] mb-1">24</div>
              <div className="text-gray-400 text-sm">Active Jobs</div>
            </div>
            <div className="bg-[#1a1a1a] border border-[#333] rounded-lg p-4">
              <div className="text-2xl font-bold text-[#ABD405] mb-1">156</div>
              <div className="text-gray-400 text-sm">Total Candidates</div>
            </div>
            <div className="bg-[#1a1a1a] border border-[#333] rounded-lg p-4">
              <div className="text-2xl font-bold text-[#ABD405] mb-1">89</div>
              <div className="text-gray-400 text-sm">Successful Matches</div>
            </div>
            <div className="bg-[#1a1a1a] border border-[#333] rounded-lg p-4">
              <div className="text-2xl font-bold text-[#ABD405] mb-1">12</div>
              <div className="text-gray-400 text-sm">Pending Reviews</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
