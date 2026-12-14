import React from "react";
import { SearchField } from "../filters/SearchField";

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  searchTerm,
  onSearchChange,
  placeholder = "搜索日报标题或标签…",
}) => <SearchField placeholder={placeholder} value={searchTerm} onChange={onSearchChange} />;
