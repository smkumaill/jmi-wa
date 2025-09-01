import { useCallback } from 'react';
import { MultiSelectOption, MultiSelectResponse } from '../components/MultiSelectDropdown';

export interface StaticOption extends MultiSelectOption {
  id: string;
  name: string;
}

interface UseStaticOptionsProps {
  options: string[];
}

export const useStaticOptions = ({ options }: UseStaticOptionsProps) => {
  const fetchStaticOptions = useCallback(async (searchTerm: string, page: number): Promise<MultiSelectResponse<StaticOption>> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Filter options based on search term
    const filteredOptions = options
      .filter(option => 
        searchTerm === '' || 
        option.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .map((option, index) => ({
        id: `static-${index}`,
        name: option
      }));

    // Implement pagination
    const perPage = 20;
    const startIndex = (page - 1) * perPage;
    const endIndex = startIndex + perPage;
    const paginatedOptions = filteredOptions.slice(startIndex, endIndex);
    
    const totalPages = Math.ceil(filteredOptions.length / perPage);

    return {
      items: paginatedOptions,
      total: filteredOptions.length,
      page,
      pages: totalPages,
      per_page: perPage
    };
  }, [options]);

  return { fetchStaticOptions };
};
