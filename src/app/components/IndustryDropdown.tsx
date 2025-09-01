"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { fetchIndustries, loadMoreIndustries, clearIndustries, resetPagination } from '../industriesSlice';

interface IndustryDropdownProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export default function IndustryDropdown({ value, onChange, disabled, className }: IndustryDropdownProps) {
  const dispatch = useDispatch();
  const { 
    industries, 
    loading, 
    loadingMore,
    pagination, 
    hasMore
  } = useSelector((state: RootState) => state.industries);
  
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingTriggerRef = useRef<HTMLDivElement>(null);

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

  // Load more data when scrolling near bottom
  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore && pagination.page < pagination.pages) {
      dispatch(loadMoreIndustries({
        page: pagination.page + 1,
        per_page: pagination.per_page,
        search: searchTerm || undefined
      }) as any);
    }
  }, [dispatch, loadingMore, hasMore, pagination, searchTerm]);

  // Set up intersection observer for infinite scroll
  useEffect(() => {
    if (!isOpen) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting) {
          loadMore();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px'
      }
    );

    if (loadingTriggerRef.current) {
      observerRef.current.observe(loadingTriggerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMore, isOpen]);

  // Initial load when dropdown opens
  useEffect(() => {
    if (isOpen && industries.length === 0) {
      dispatch(fetchIndustries({ page: 1, per_page: 20 }) as any);
    }
  }, [isOpen, dispatch, industries.length]);

  // Debounced search functionality
  useEffect(() => {
    if (!isOpen) return;

    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      dispatch(resetPagination());
      dispatch(fetchIndustries({ 
        page: 1, 
        per_page: 20, 
        search: searchTerm || undefined 
      }) as any);
    }, 300);

    setSearchTimeout(timeout);

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [searchTerm, dispatch, isOpen]);

  const handleSelect = (industry: any) => {
    onChange(industry.name);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = () => {
    onChange('');
    setIsOpen(false);
    setSearchTerm('');
  };

  const selectedIndustry = industries.find(industry => industry.name === value);

  return (
    <div ref={dropdownRef} className={`relative ${className || ''}`}>
      {/* Dropdown Trigger */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full p-3 border border-[#333] rounded-md text-left flex justify-between items-center bg-[#2a2a2a] text-white hover:border-[#ABD405] transition-colors focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] disabled:opacity-50"
      >
        <span className={value ? 'text-white' : 'text-gray-400'}>
          {disabled && loading ? 'Loading industries...' : 
           value || 'Select Industry'}
        </span>
        <div className="flex items-center gap-2">
          {value && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
              className="text-gray-400 hover:text-[#ABD405] p-1"
            >
              ✕
            </button>
          )}
          <span className={`text-[#ABD405] transition-transform ${isOpen ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-[#2a2a2a] border border-[#333] rounded-md shadow-lg">
          {/* Search Input */}
          <div className="p-3 border-b border-[#333]">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search industries..."
              className="w-full p-2 bg-[#333] border border-[#444] rounded text-white placeholder-gray-400 focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405]"
              autoFocus
            />
          </div>

          {/* Industry List */}
          <div 
            ref={listRef}
            className="max-h-60 overflow-y-auto"
          >
            {loading && industries.length === 0 ? (
              <div className="p-4 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#ABD405] mx-auto mb-2"></div>
                <p className="text-gray-400 text-sm">Loading industries...</p>
              </div>
            ) : industries.length === 0 ? (
              <div className="p-4 text-center">
                <p className="text-gray-400">No industries found</p>
                {searchTerm && (
                  <p className="text-gray-500 text-sm mt-1">Try adjusting your search</p>
                )}
              </div>
            ) : (
              <>
                {industries.map((industry, index) => (
                  <button
                    key={`${industry.id}-${index}`}
                    type="button"
                    onClick={() => handleSelect(industry)}
                    className={`w-full text-left p-3 hover:bg-[#333] transition-colors border-b border-[#333] last:border-b-0 ${
                      industry.name === value ? 'bg-[#ABD405]/20 text-[#ABD405]' : 'text-white'
                    }`}
                  >
                    <div className="font-medium">{industry.name}</div>
                    {industry.description && (
                      <div className="text-xs text-gray-400 mt-1 truncate">
                        {industry.description}
                      </div>
                    )}
                  </button>
                ))}

                {/* Loading trigger for infinite scroll */}
                {hasMore && (
                  <div ref={loadingTriggerRef} className="p-3">
                    {loadingMore && (
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#ABD405] mx-auto mb-1"></div>
                        <p className="text-gray-400 text-xs">Loading more...</p>
                      </div>
                    )}
                  </div>
                )}

                {/* End of results */}
                {!hasMore && industries.length > 10 && (
                  <div className="p-3 text-center border-t border-[#333]">
                    <p className="text-gray-500 text-xs">End of results</p>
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
