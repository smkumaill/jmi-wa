"use client";

import { useState, useEffect, useRef, useCallback } from 'react';

export interface MultiSelectOption {
  id: number | string;
  name: string;
}

export interface MultiSelectResponse<T extends MultiSelectOption> {
  items: T[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
}

interface MultiSelectDropdownProps<T extends MultiSelectOption> {
  values: (string | number)[];
  onChange: (values: (string | number)[]) => void;
  placeholder?: string;
  className?: string;
  fetchData: (searchTerm: string, page: number) => Promise<MultiSelectResponse<T>>;
  label?: string;
  maxHeight?: string;
}

export default function MultiSelectDropdown<T extends MultiSelectOption>({
  values,
  onChange,
  placeholder = "Select options",
  className = "",
  fetchData,
  label,
  maxHeight = "max-h-60"
}: MultiSelectDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [options, setOptions] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const loadingTriggerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue]);

  // Fetch data when search changes (reset pagination)
  useEffect(() => {
    const loadData = async () => {
      console.log('Initial data load', { debouncedSearch });
      setLoading(true);
      setError(null);
      setCurrentPage(1);
      setHasMore(true);
      
      try {
        const response = await fetchData(debouncedSearch, 1);
        console.log('Initial data response:', response);
        setOptions(response.items);
        setHasMore(response.page < response.pages);
        setCurrentPage(response.page);
        console.log('hasMore set to:', response.page < response.pages, 'page:', response.page, 'pages:', response.pages);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
        setOptions([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [debouncedSearch, fetchData]);

  // Load more data for pagination
  const loadMore = useCallback(async () => {
    console.log('loadMore called', { loadingMore, hasMore, currentPage });
    if (loadingMore || !hasMore) return;

    console.log('Loading more data for page:', currentPage + 1);
    setLoadingMore(true);
    setError(null);

    try {
      const response = await fetchData(debouncedSearch, currentPage + 1);
      console.log('loadMore response:', response);
      setOptions(prev => [...prev, ...response.items]);
      setHasMore(response.page < response.pages);
      setCurrentPage(response.page);
    } catch (err) {
      console.error('loadMore error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load more data');
    } finally {
      setLoadingMore(false);
    }
  }, [fetchData, debouncedSearch, currentPage, loadingMore, hasMore]);

  // Set up intersection observer for infinite scroll
  useEffect(() => {
    if (!isOpen) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        console.log('Intersection observer triggered', target.isIntersecting, target.intersectionRatio);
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
      console.log('Observing loading trigger element');
      observerRef.current.observe(loadingTriggerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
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

  const handleToggleOption = (optionId: string | number) => {
    const newValues = values.includes(optionId)
      ? values.filter(v => v !== optionId)
      : [...values, optionId];
    onChange(newValues);
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const displayText = values.length === 0 
    ? placeholder 
    : values.length === 1 
      ? options.find(opt => opt.id === values[0])?.name || `${values.length} selected`
      : `${values.length} selected`;

  const isPlaceholder = values.length === 0;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium mb-2 text-gray-300">
          {label}
        </label>
      )}
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-left flex items-center justify-between transition-colors ${
          isPlaceholder ? 'text-gray-400' : 'text-white'
        }`}
      >
        <span className="truncate">{displayText}</span>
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
        <div className={`absolute z-50 w-full mt-1 bg-[#2a2a2a] border border-[#333] rounded-md shadow-lg ${maxHeight} overflow-hidden`}>
          {/* Search Input */}
          <div className="p-2 border-b border-[#333]">
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search options..."
              className="w-full p-2 bg-[#1a1a1a] text-white border border-[#333] rounded focus:ring-1 focus:ring-[#ABD405] focus:border-[#ABD405] text-sm"
            />
          </div>

          {/* Clear All Button */}
          {values.length > 0 && (
            <div className="p-2 border-b border-[#333]">
              <button
                type="button"
                onClick={handleClearAll}
                className="w-full text-left p-2 text-red-400 hover:bg-[#3a3a3a] rounded text-sm"
              >
                Clear all selections ({values.length})
              </button>
            </div>
          )}

          {/* Options List */}
          <div className="overflow-y-auto max-h-48">
            {loading && options.length === 0 ? (
              <div className="p-3 text-center text-gray-400">
                <div className="animate-spin w-5 h-5 border-2 border-[#ABD405] border-t-transparent rounded-full mx-auto mb-2"></div>
                Loading options...
              </div>
            ) : error ? (
              <div className="p-3 text-center text-red-400">
                Error: {error}
              </div>
            ) : options.length === 0 ? (
              <div className="p-3 text-center text-gray-400">
                No options found
              </div>
            ) : (
              <>
                {/* Options */}
                {options.map((option, index) => {
                  const isSelected = values.includes(option.id);
                  return (
                    <button
                      key={`${option.id}-${index}`}
                      type="button"
                      onClick={() => handleToggleOption(option.id)}
                      className={`w-full text-left p-3 hover:bg-[#3a3a3a] transition-colors flex items-center space-x-3 ${
                        isSelected ? 'bg-[#ABD405] bg-opacity-20' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <div className={`w-4 h-4 border-2 rounded flex items-center justify-center ${
                        isSelected 
                          ? 'border-[#ABD405] bg-[#ABD405]' 
                          : 'border-gray-400'
                      }`}>
                        {isSelected && (
                          <svg
                            className="w-3 h-3 text-black"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                      
                      {/* Option Text */}
                      <span className={`text-white ${isSelected ? 'text-[#ABD405]' : ''}`}>
                        {option.name}
                      </span>
                    </button>
                  );
                })}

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

                {/* End of Results */}
                {!hasMore && options.length > 0 && (
                  <div className="p-2 text-center text-xs text-gray-500 border-t border-[#333]">
                    All options loaded
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
      
      {/* Selected Count Display */}
      {values.length > 0 && (
        <div className="text-xs text-gray-400 mt-1">
          {values.length} selected
        </div>
      )}
    </div>
  );
}
