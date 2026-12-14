import React from "react";
import { X } from "lucide-react";

interface Selection {
  values: string[];
  onChange: (next: string[]) => void;
}

interface AppliedFiltersProps {
  groups: Selection[];
  onClear: () => void;
}

// 关键词可直接在搜索框清空。仅在按维度筛选时展开此行。
export function AppliedFilters({ groups, onClear }: AppliedFiltersProps) {
  if (!groups.some(({ values }) => values.length)) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/15 pt-4 text-[13px] font-semibold">
      <span className="text-ink-secondary">已选条件</span>
      {groups.map(({ values, onChange }, group) => (
        <React.Fragment key={group}>
          {values.map((value) => (
            <button
              key={value}
              type="button"
              aria-label={`移除 ${value}`}
              onClick={() => onChange(values.filter((item) => item !== value))}
              className="inline-flex min-h-9 max-w-full items-center gap-2 rounded-full border border-ink bg-butter-tint px-3 hover:bg-butter"
            >
              <span className="truncate">{value}</span>
              <X size={15} aria-hidden />
            </button>
          ))}
        </React.Fragment>
      ))}
      <button type="button" onClick={onClear} className="min-h-9 px-2 underline underline-offset-4">
        清除全部
      </button>
    </div>
  );
}
