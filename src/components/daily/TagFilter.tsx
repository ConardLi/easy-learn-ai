import React, { useMemo, useState } from "react";
import { Check, Tag } from "lucide-react";
import { FilterDialog } from "../filters/FilterDialog";

interface TagFilterProps {
  allTags: string[];
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  onClearTags: () => void;
}

export const TagFilter: React.FC<TagFilterProps> = ({
  allTags,
  selectedTags,
  onTagToggle,
  onClearTags,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredTags = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return q ? allTags.filter((tag) => tag.toLowerCase().includes(q)) : allTags;
  }, [allTags, searchTerm]);

  if (!allTags.length) return null;

  return (
    <FilterDialog
      label="标签筛选"
      icon={<Tag className="w-4 h-4" aria-hidden />}
      count={selectedTags.length}
      title="选择标签"
      summary={`已选 ${selectedTags.length} 个标签`}
      search={{ placeholder: "搜索标签…", value: searchTerm, onChange: setSearchTerm }}
      onClear={onClearTags}
    >
      {() => (
        <div className="p-2">
          {!filteredTags.length && (
            <p role="status" className="py-8 text-center text-sm text-ink-secondary">未找到匹配标签</p>
          )}
          {filteredTags.map((tag) => {
            const selected = selectedTags.includes(tag);
            return (
              <button
                type="button"
                key={tag}
                aria-pressed={selected}
                onClick={() => onTagToggle(tag)}
                className={`w-full min-h-11 flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-sm transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_44px] ${
                  selected ? "bg-butter font-bold" : "hover:bg-cream"
                }`}
              >
                <span className="[overflow-wrap:anywhere]">{tag}</span>
                {selected && <Check className="w-4 h-4 shrink-0" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      )}
    </FilterDialog>
  );
};
