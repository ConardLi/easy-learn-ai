import React from "react";
import { SearchField } from "../filters/SearchField";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "搜模型、API ID、厂商或标签…",
  ...props
}) => <SearchField placeholder={placeholder} {...props} />;
