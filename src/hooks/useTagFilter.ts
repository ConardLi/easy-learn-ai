import { useMemo } from "react";
import { DailyReport } from "../types/daily";
import { useListState } from "./useListState";

const normalize = (tag: string) => tag.replace(/\s+/g, "").toLowerCase();

export const useTagFilter = (dailyList: DailyReport[], requestedTag: string | null) => {
  // 标签列表、详情跳转和筛选按同一规则匹配，避免 AI Agent 和 AIAgent 各漏一部分。
  const tags = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of dailyList) {
      for (const label of item.tags) {
        const tag = label.trim();
        const key = normalize(tag);
        const previous = map.get(key);
        if (key && (!previous || tag.length < previous.length)) map.set(key, tag);
      }
    }
    return map;
  }, [dailyList]);
  const allTags = useMemo(() => Array.from(tags.values()).sort(), [tags]);
  const initialTag = tags.get(normalize(requestedTag || ""));
  const [selectedTags, setSelectedTags] = useListState<string[]>("tags", initialTag ? [initialTag] : []);

  const filteredByTags = useMemo(() => {
    if (!selectedTags.length) return dailyList;
    const selected = new Set(selectedTags.map(normalize));
    return dailyList.filter((item) => item.tags.some((tag) => selected.has(normalize(tag))));
  }, [dailyList, selectedTags]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  };

  return {
    selectedTags,
    allTags,
    filteredByTags,
    hasTagFilter: selectedTags.length > 0,
    toggleTag,
    clearTags: () => setSelectedTags([]),
  };
};
