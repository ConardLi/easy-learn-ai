import ChapterHeading from "../components/ChapterHeading";
import React, { useMemo } from "react";
import { useListState } from "../hooks/useListState";
import { useBenchmarkData } from "../hooks/useBenchmarkData";
import { SearchBar } from "../components/benchmark/SearchBar";
import { FilterPanel } from "../components/benchmark/FilterPanel";
import { BenchmarkList } from "../components/benchmark/BenchmarkList";
import { AppliedFilters } from "../components/filters/AppliedFilters";
import { StatsBar } from "../components/filters/StatsBar";
import { SortSelector } from "../components/benchmark/SortSelector";
import {
  GroupSelector,
  BenchmarkGroupBy,
} from "../components/benchmark/GroupSelector";
import { Benchmark } from "../types/benchmark";

const AIBenchmark: React.FC = () => {
  const {
    benchmarks,
    totalCount,
    filters,
    sortOption,
    allTypes,
    allYears,
    allLicenses,
    updateFilters,
    clearFilters,
    setSortOption,
    hasActiveFilters,
  } = useBenchmarkData();

  /* 分组：默认按年份（新→旧）。"none" 时为平铺。 */
  const [groupBy, setGroupBy] = useListState<BenchmarkGroupBy>("group", "year");

  /**
   * 按 groupBy 把已筛选+已排序的 benchmarks 分组。
   *
   * ⚠️ 重要：返回 Map 而不是 Record / plain object！
   * 因为 V8 引擎会把 plain object 的数字字符串 key（"2024" "2025"）
   * 自动按数字升序排列，会让"年份 desc"分组完全失效（永远变成升序）。
   * Map 严格保持插入顺序，是这个场景唯一正确的容器。
   */
  const groupedBenchmarks = useMemo<
    Map<string, Benchmark[]> | undefined
  >(() => {
    if (groupBy === "none") return undefined;

    const map = new Map<string, Benchmark[]>();
    benchmarks.forEach((b) => {
      let key: string;
      if (groupBy === "year") {
        const y = b.year;
        key = y && y !== "n/a" ? String(y) : "未标注年份";
      } else {
        /* type 分组：用第一个类型 */
        key = b.type[0] || "未分类";
      }
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(b);
    });

    /**
     * 排序分组 key：
     * - groupBy="year" 时，"按年份排序"选项 (year-desc / year-asc) 改用于调整分组顺序方向
     *   默认 year-desc → 新→旧；选 year-asc → 旧→新
     *   选其他排序（examples / name）→ 分组顺序保持默认 desc，组内按所选排序
     * - groupBy="type" 时，分组 key 按字典序
     */
    const entries = Array.from(map.entries());
    if (groupBy === "year") {
      const ascending = sortOption === "year-asc";
      entries.sort(([a], [b]) => {
        const na = Number(a);
        const nb = Number(b);
        const aValid = Number.isFinite(na);
        const bValid = Number.isFinite(nb);
        if (aValid && bValid) return ascending ? na - nb : nb - na;
        if (aValid) return -1;
        if (bValid) return 1;
        return 0;
      });
    } else {
      entries.sort(([a], [b]) => a.localeCompare(b));
    }
    /* 用 Map 而不是 Object.fromEntries，避免数字 key 被 V8 自动升序 */
    return new Map(entries);
  }, [benchmarks, groupBy, sortOption]);

  return (
    <div className="field-guide field-guide--benchmark relative">
      <section className="chapter-mast">
        <div className="site-width">
          <ChapterHeading art="benchmark">
            按领域和年份查找评测基准，查看测试方法、原始论文、代码和数据集。
          </ChapterHeading>
        </div>
      </section>

      {/* ═══════════════════ WORKBAR · cream 工作台 ═══════════════════ */}
      <section className="chapter-tools relative z-20">
        <div className="site-width py-6">
          <StatsBar
            label="收录基准"
            totalCount={totalCount}
            filteredCount={benchmarks.length}
            hasActiveFilters={hasActiveFilters}
            extras={[
              { label: "覆盖领域", value: allTypes.length },
              { label: "跨越年份", value: allYears.length },
            ]}
          />
          <div className="catalog-tools flex flex-wrap items-center gap-3">
            <SearchBar
              value={filters.searchQuery}
              onChange={(value) => updateFilters({ searchQuery: value })}
            />
            <FilterPanel
              filters={filters}
              allTypes={allTypes}
              allYears={allYears}
              allLicenses={allLicenses}
              onFilterChange={updateFilters}
              totalCount={totalCount}
              filteredCount={benchmarks.length}
            />
            <SortSelector value={sortOption} onChange={setSortOption} />
            <GroupSelector value={groupBy} onChange={setGroupBy} />
          </div>
          <AppliedFilters
            onClear={clearFilters}
            groups={[
              { values: filters.selectedTypes, onChange: (selectedTypes) => updateFilters({ selectedTypes }) },
              { values: filters.selectedYears, onChange: (selectedYears) => updateFilters({ selectedYears }) },
              { values: filters.selectedLicenses, onChange: (selectedLicenses) => updateFilters({ selectedLicenses }) },
            ]}
          />
        </div>
      </section>

      {/* ═══════════════════ CONTENT · 白底卡片网格（支持分组渲染） ═══════════════════ */}
      <section className="reference-grid relative z-10">
        <div className="site-width py-7 lg:py-10">
          <BenchmarkList
            benchmarks={benchmarks}
            groups={groupedBenchmarks}
          />
        </div>
      </section>
    </div>
  );
};

export default AIBenchmark;
