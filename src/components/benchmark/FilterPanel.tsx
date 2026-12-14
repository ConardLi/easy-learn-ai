import React from "react";
import { CatalogFilters } from "../filters/CatalogFilters";
import { BenchmarkFilters } from "../../types/benchmark";

interface FilterPanelProps {
  filters: BenchmarkFilters;
  allTypes: string[];
  allYears: string[];
  allLicenses: string[];
  onFilterChange: (filters: Partial<BenchmarkFilters>) => void;
  totalCount: number;
  filteredCount: number;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters, allTypes, allYears, allLicenses, onFilterChange, totalCount, filteredCount,
}) => (
  <CatalogFilters
    summary={`${filteredCount} / ${totalCount} 个基准`}
    onClear={() => onFilterChange({ selectedTypes: [], selectedYears: [], selectedLicenses: [] })}
    groups={[
      {
        title: "类型",
        items: allTypes,
        selected: filters.selectedTypes,
        onChange: (selectedTypes) => onFilterChange({ selectedTypes }),
      },
      {
        title: "年份",
        items: allYears,
        selected: filters.selectedYears,
        onChange: (selectedYears) => onFilterChange({ selectedYears }),
      },
      {
        title: "许可证",
        items: allLicenses,
        selected: filters.selectedLicenses,
        onChange: (selectedLicenses) => onFilterChange({ selectedLicenses }),
      },
    ]}
  />
);
