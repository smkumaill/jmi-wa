"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { fetchIndustries, loadMoreIndustries, fetchIndustryById, fetchIndustryByName, clearSelectedIndustry, clearError, setSearchTerm, clearIndustries, resetPagination } from '../industriesSlice';

export default function IndustrySelector() {
  const dispatch = useDispatch();
  const { 
    industries, 
    selectedIndustry, 
    loading, 
    loadingMore,
    error, 
    pagination, 
    searchTerm,
    hasMore
  } = useSelector((state: RootState) => state.industries);
  
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingTriggerRef = useRef<HTMLDivElement>(null);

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
        rootMargin: '100px'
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
  }, [loadMore]);

  useEffect(() => {
    // Fetch initial industries on component mount
    dispatch(fetchIndustries() as any);
  }, [dispatch]);

  // Debounced search functionality
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      if (localSearchTerm !== searchTerm) {
        dispatch(setSearchTerm(localSearchTerm));
        dispatch(resetPagination());
        dispatch(fetchIndustries({ 
          page: 1, 
          per_page: pagination.per_page, 
          search: localSearchTerm || undefined 
        }) as any);
      }
    }, 500);

    setSearchTimeout(timeout);

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [localSearchTerm, dispatch, searchTerm, pagination.per_page]);

  const handlePageChange = (newPage: number) => {
    dispatch(fetchIndustries({ 
      page: newPage, 
      per_page: pagination.per_page, 
      search: searchTerm || undefined 
    }) as any);
  };

  const handleIndustrySelect = (industry: any) => {
    dispatch(fetchIndustryById(industry.id) as any);
  };

  const handleSearchByName = (industryName: string) => {
    if (industryName.trim()) {
      dispatch(fetchIndustryByName(industryName.trim()) as any);
    }
  };

  const handleClearSelection = () => {
    dispatch(clearSelectedIndustry());
  };

  const handleClearError = () => {
    dispatch(clearError());
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-[#1a1a1a] rounded-lg border border-[#333]">
      <h2 className="text-2xl font-bold text-white mb-6">Industry Selector</h2>
      
      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-900/20 border border-red-500 rounded-md">
          <p className="text-red-400 text-sm">{error}</p>
          <button
            onClick={handleClearError}
            className="text-red-300 hover:text-red-100 text-xs mt-1"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Selected Industry Display */}
      {selectedIndustry && (
        <div className="mb-6 p-4 bg-[#ABD405]/10 border border-[#ABD405]/50 rounded-md">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-[#ABD405] font-semibold">Selected Industry:</h3>
              <p className="text-white font-medium">{selectedIndustry.name}</p>
              {selectedIndustry.description && (
                <p className="text-gray-300 text-sm mt-1">{selectedIndustry.description}</p>
              )}
            </div>
            <button
              onClick={handleClearSelection}
              className="text-[#ABD405] hover:text-white text-sm"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Search Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2 text-gray-300">
          Search Industries
        </label>
        <input
          type="text"
          value={localSearchTerm}
          onChange={(e) => setLocalSearchTerm(e.target.value)}
          className="w-full p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white placeholder-gray-500"
          placeholder="Search by industry name..."
        />
      </div>

      {/* Quick Search by Name */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2 text-gray-300">
          Find Specific Industry by Name
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            id="industry-name-search"
            className="flex-1 p-3 border border-[#333] rounded-md focus:ring-2 focus:ring-[#ABD405] focus:border-[#ABD405] bg-[#2a2a2a] text-white placeholder-gray-500"
            placeholder="Enter exact industry name..."
          />
          <button
            onClick={() => {
              const input = document.getElementById('industry-name-search') as HTMLInputElement;
              if (input?.value) handleSearchByName(input.value);
            }}
            disabled={loading}
            className="px-4 py-3 bg-[#ABD405] text-[#121212] rounded-md hover:bg-[#9bc204] transition-colors font-medium disabled:opacity-50"
          >
            Find
          </button>
        </div>
      </div>

      {/* Industries List */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#ABD405] mb-4">
          Industries {pagination.total > 0 && `(${pagination.total} total)`}
        </h3>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ABD405] mx-auto mb-4"></div>
            <p className="text-gray-400">Loading industries...</p>
          </div>
        ) : industries.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400">No industries found.</p>
            {searchTerm && (
              <p className="text-gray-500 text-sm mt-2">
                Try adjusting your search term.
              </p>
            )}
          </div>
        ) : (
          <div 
            ref={containerRef}
            className="max-h-96 overflow-y-auto border border-[#333] rounded-lg"
          >
            <div className="grid grid-cols-1 gap-2 p-4">
              {industries.map((industry, index) => (
                <div
                  key={`${industry.id}-${index}`}
                  onClick={() => handleIndustrySelect(industry)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors border ${
                    selectedIndustry?.id === industry.id
                      ? 'bg-[#ABD405]/20 border-[#ABD405]'
                      : 'bg-[#2a2a2a] border-[#333] hover:border-[#ABD405] hover:bg-[#333]'
                  }`}
                >
                  <h4 className="font-medium text-white mb-1">{industry.name}</h4>
                  {industry.description && (
                    <p className="text-gray-400 text-sm line-clamp-2">{industry.description}</p>
                  )}
                  <div className="mt-2">
                    <span className="text-xs text-gray-500">ID: {industry.id}</span>
                  </div>
                </div>
              ))}
              
              {/* Loading trigger for infinite scroll */}
              {hasMore && (
                <div ref={loadingTriggerRef} className="py-4">
                  {loadingMore && (
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#ABD405] mx-auto mb-2"></div>
                      <p className="text-gray-400 text-sm">Loading more industries...</p>
                    </div>
                  )}
                </div>
              )}
              
              {/* End of results indicator */}
              {!hasMore && industries.length > 0 && (
                <div className="text-center py-4">
                  <p className="text-gray-500 text-sm">No more industries to load</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Manual Load More Button (fallback) */}
      {!loading && hasMore && industries.length > 0 && (
        <div className="text-center mb-6">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="px-6 py-3 bg-[#ABD405] text-[#121212] rounded-lg hover:bg-[#9bc204] transition-colors font-medium disabled:opacity-50"
          >
            {loadingMore ? 'Loading...' : 'Load More Industries'}
          </button>
        </div>
      )}
    </div>
  );
}
