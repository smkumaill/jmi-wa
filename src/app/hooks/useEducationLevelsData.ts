import { useCallback } from 'react';
import { MultiSelectOption, MultiSelectResponse } from '../components/MultiSelectDropdown';

export interface EducationLevelOption extends MultiSelectOption {
  id: number;
  name: string;
}

export const useEducationLevelsData = () => {
  const fetchEducationLevels = useCallback(async (searchTerm: string, page: number): Promise<MultiSelectResponse<EducationLevelOption>> => {
    const url = new URL('http://localhost:8000/api/v1/education/education-levels');
    if (searchTerm) {
      url.searchParams.append('search', searchTerm);
    }
    url.searchParams.append('page', page.toString());
    url.searchParams.append('per_page', '20');

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Failed to fetch education levels');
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

  return { fetchEducationLevels };
};
