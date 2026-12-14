import React, { useMemo, useState } from "react";
import { ListChecks } from "lucide-react";
import { AIApplicationItem } from "../../types";
import { FilterDialog } from "../filters/FilterDialog";

interface WorkFilterProps {
  works: AIApplicationItem[];
  numberMap: Map<string, number>;
  onJump: (id: string) => void;
}

export const WorkFilter: React.FC<WorkFilterProps> = ({ works, numberMap, onJump }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredWorks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return works;
    return works.filter((work) =>
      [work.title, work.description, work.category, ...(work.tags || [])].some((text) =>
        text.toLowerCase().includes(q),
      ),
    );
  }, [works, searchTerm]);

  if (!works.length) return null;

  return (
    <FilterDialog
      label="作品索引"
      icon={<ListChecks className="w-4 h-4" aria-hidden />}
      count={works.length}
      title="跳到作品"
      summary={`${filteredWorks.length} / ${works.length} 件作品`}
      search={{ placeholder: "搜索作品名、描述或分类…", value: searchTerm, onChange: setSearchTerm }}
    >
      {(close) => (
        <div className="p-2">
          {!filteredWorks.length && (
            <p role="status" className="py-8 text-center text-sm text-ink-secondary">未找到匹配作品</p>
          )}
          {filteredWorks.map((work) => {
            const num = numberMap.get(work.id);
            return (
              <button
                type="button"
                key={work.id}
                onClick={() => {
                  close();
                  onJump(work.id);
                }}
                className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors hover:bg-cream"
              >
                <span className="shrink-0 grid place-items-center w-10 h-10 bg-cream border border-ink/20 rounded-lg font-mono font-bold text-xs tabular-nums group-hover:bg-butter group-hover:border-ink transition-colors">
                  {num != null ? `№${String(num).padStart(2, "0")}` : "—"}
                </span>
                <span className="flex-1 min-w-0 [overflow-wrap:anywhere]">
                  <span className="block text-sm font-bold">{work.title}</span>
                  <span className="block text-xs text-ink-secondary mt-0.5">
                    {[work.category, ...(work.tags || []).slice(0, 3)].join(" · ")}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </FilterDialog>
  );
};
