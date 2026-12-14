import React from "react";
import { SearchField } from "../filters/SearchField";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "搜索基准名称或类型…",
  ...props
}) => <SearchField placeholder={placeholder} {...props} />;
