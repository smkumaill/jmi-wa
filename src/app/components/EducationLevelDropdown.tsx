"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchEducationLevels, loadMoreEducationLevels, resetPagination, setSearchTerm } from '../educationLevelsSlice';

interface EducationLevelDropdownProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function EducationLevelDropdown({ 
  value, 
  onChange, 
  placeholder = "Select Education Level",
  className = ""
}: EducationLevelDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const dispatch = useDispatch<AppDispatch>();
  const { 
    educationLevels, 
    loading, 
    loadingMore, 
    hasMore, 
    error 
  } = useSelector((state: RootState) => state.educationLevels);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue]);

  // Fetch education levels when search changes
  useEffect(() => {
    dispatch(resetPagination());
    dispatch(setSearchTerm(debouncedSearch));
    dispatch(fetchEducationLevels(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  // Load more education levels with Intersection Observer
  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      dispatch(loadMoreEducationLevels());
    }
  }, [dispatch, loadingMore, hasMore]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 1.0 }
    );

    const currentSentinel = sentinelRef.current;
    if (currentSentinel && isOpen) {
      observer.observe(currentSentinel);
    }

    return () => {
      if (currentSentinel) {
        observer.unobserve(currentSentinel);
      }
    };
  }, [loadMore, isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (educationLevel: { id: number; name: string }) => {
    onChange(educationLevel.name);
    setIsOpen(false);
    setSearchValue('');
  };

  const displayValue = value || placeholder;
  const isPlaceholder = !value;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-left flex items-center justify-between transition-colors ${
          isPlaceholder ? 'text-gray-400' : 'text-white'
        }`}
      >
        <span className="truncate">{displayValue}</span>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-[#2a2a2a] border border-[#333] rounded-md shadow-lg max-h-60 overflow-hidden">
          {/* Search Input */}
          <div className="p-2 border-b border-[#333]">
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search education levels..."
              className="w-full p-2 bg-[#1a1a1a] text-white border border-[#333] rounded focus:ring-1 focus:ring-[#ABD405] focus:border-[#ABD405] text-sm"
            />
          </div>

          {/* Options List */}
          <div className="overflow-y-auto max-h-48">
            {loading && educationLevels.length === 0 ? (
              <div className="p-3 text-center text-gray-400">
                <div className="animate-spin w-5 h-5 border-2 border-[#ABD405] border-t-transparent rounded-full mx-auto mb-2"></div>
                Loading education levels...
              </div>
            ) : error ? (
              <div className="p-3 text-center text-red-400">
                Error: {error}
              </div>
            ) : educationLevels.length === 0 ? (
              <div className="p-3 text-center text-gray-400">
                No education levels found
              </div>
            ) : (
              <>
                {/* Clear Selection Option */}
                {value && (
                  <button
                    type="button"
                    onClick={() => handleSelect({ id: 0, name: '' })}
                    className="w-full text-left p-3 hover:bg-[#3a3a3a] text-gray-400 border-b border-[#333] text-sm italic"
                  >
                    Clear selection
                  </button>
                )}

                {/* Education Level Options */}
                {educationLevels.map((educationLevel, index) => (
                  <button
                    key={`${educationLevel.id}-${index}`}
                    type="button"
                    onClick={() => handleSelect(educationLevel)}
                    className={`w-full text-left p-3 hover:bg-[#3a3a3a] transition-colors text-white ${
                      value === educationLevel.name ? 'bg-[#ABD405] bg-opacity-20 text-[#ABD405]' : ''
                    }`}
                  >
                    {educationLevel.name}
                  </button>
                ))}

                {/* Loading More Indicator */}
                {loadingMore && (
                  <div className="p-3 text-center text-gray-400">
                    <div className="animate-spin w-4 h-4 border-2 border-[#ABD405] border-t-transparent rounded-full mx-auto mb-1"></div>
                    <span className="text-xs">Loading more...</span>
                  </div>
                )}

                {/* Intersection Observer Sentinel */}
                {hasMore && !loadingMore && (
                  <div ref={sentinelRef} className="h-1" />
                )}

                {/* End of Results */}
                {!hasMore && educationLevels.length > 0 && (
                  <div className="p-2 text-center text-xs text-gray-500 border-t border-[#333]">
                    All education levels loaded
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
