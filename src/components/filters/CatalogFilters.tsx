import React, { useState } from "react";
import { Check, ChevronDown, Filter } from "lucide-react";
import { FilterDialog } from "./FilterDialog";

interface FilterGroup {
  title: string;
  items: string[];
  selected: string[];
  onChange: (selection: string[]) => void;
}

interface CatalogFiltersProps {
  groups: FilterGroup[];
  summary: string;
  onClear: () => void;
}

export function CatalogFilters({ groups, summary, onClear }: CatalogFiltersProps) {
  return (
    <FilterDialog
      label="筛选"
      icon={<Filter className="w-4 h-4" aria-hidden />}
      count={groups.reduce((sum, group) => sum + group.selected.length, 0)}
      title="筛选条件"
      summary={summary}
      onClear={onClear}
    >
      {() => groups.map((group) => <FilterSection key={group.title} {...group} />)}
    </FilterDialog>
  );
}

function FilterSection({ title, items, selected, onChange }: FilterGroup) {
  const [expanded, setExpanded] = useState(true);
  const [showAll, setShowAll] = useState(false);
  // 收起长列表后仍展示已选项，方便撤销。
  const preview = items.filter((item, index) => index < 20 || selected.includes(item));

  return (
    <section className="border-b border-ink/15 last:border-0">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-4 py-3 text-[15px] font-bold hover:bg-cream/50 transition-colors"
      >
        {title}
        {selected.length > 0 && (
          <span className="bg-butter rounded-full text-xs px-1.5 tabular-nums">{selected.length}</span>
        )}
        <ChevronDown className={`ml-auto w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>
      {expanded && (
        <div className="flex flex-wrap gap-2 px-4 pb-4">
          {(showAll ? items : preview).map((item) => {
            const active = selected.includes(item);
            return (
              <button
                type="button"
                key={item}
                aria-pressed={active}
                onClick={() => onChange(active ? selected.filter((v) => v !== item) : [...selected, item])}
                className={`relative max-w-full min-h-11 sm:min-h-9 rounded-full px-3 py-1 border-2 text-[13px] font-semibold [overflow-wrap:anywhere] transition-colors ${
                  active
                    ? "bg-butter text-ink border-ink"
                    : "bg-white text-ink-secondary border-ink/20 hover:border-ink hover:bg-cream"
                }`}
              >
                {item}
                {active && <Check className="absolute -right-1 -top-1 w-4 h-4 p-0.5 bg-ink text-white rounded-full" strokeWidth={3} />}
              </button>
            );
          })}
          {items.length > preview.length && (
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll(!showAll)}
              className="min-h-11 sm:min-h-9 px-3 text-[13px] font-semibold underline underline-offset-4"
            >
              {showAll ? "收起" : `更多 (${items.length - preview.length})`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
