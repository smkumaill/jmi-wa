import { useCallback } from 'react';
import { MultiSelectOption, MultiSelectResponse } from '../components/MultiSelectDropdown';

export interface IndustryOption extends MultiSelectOption {
  id: number;
  name: string;
}

export const useIndustriesData = () => {
  const fetchIndustries = useCallback(async (searchTerm: string, page: number): Promise<MultiSelectResponse<IndustryOption>> => {
    const url = new URL('http://localhost:8000/api/v1/industries');
    if (searchTerm) {
      url.searchParams.append('search', searchTerm);
    }
    url.searchParams.append('page', page.toString());
    url.searchParams.append('per_page', '20');

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Failed to fetch industries');
    }
    
    const data = await response.json();
    return {
      items: data.items.map((item: any) => ({
        id: item.id,
        name: item.name
      })),
      total: data.total,
      page: data.page,
      pages: data.pages,
      per_page: data.per_page
    };
  }, []);

  return { fetchIndustries };
};
