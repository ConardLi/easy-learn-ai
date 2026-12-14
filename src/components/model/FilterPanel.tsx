import React from "react";
import { CatalogFilters } from "../filters/CatalogFilters";
import { ModelFilters } from "../../types/model";

interface FilterPanelProps {
  filters: ModelFilters;
  allCompanies: string[];
  allTags: string[];
  allOpenSourceStatuses: string[];
  onFiltersChange: (filters: Partial<ModelFilters>) => void;
  totalCount: number;
  filteredCount: number;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters, allCompanies, allTags, allOpenSourceStatuses, onFiltersChange, totalCount, filteredCount,
}) => (
  <CatalogFilters
    summary={`${filteredCount} / ${totalCount} 个模型`}
    onClear={() => onFiltersChange({ selectedOpenSourceStatus: [], selectedTags: [], selectedCompanies: [], verifiedAt: undefined })}
    groups={[
      {
        title: "开源状态",
        items: allOpenSourceStatuses,
        selected: filters.selectedOpenSourceStatus,
        onChange: (selectedOpenSourceStatus) => onFiltersChange({ selectedOpenSourceStatus }),
      },
      {
        title: "标签",
        items: allTags,
        selected: filters.selectedTags,
        onChange: (selectedTags) => onFiltersChange({ selectedTags }),
      },
      {
        title: "公司",
        items: allCompanies,
        selected: filters.selectedCompanies,
        onChange: (selectedCompanies) => onFiltersChange({ selectedCompanies }),
      },
    ]}
  />
);
