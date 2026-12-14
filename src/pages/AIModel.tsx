import { modelList } from "../utils/modelApi";
import ChapterHeading from "../components/ChapterHeading";
import React, { useMemo } from "react";
import { useListState } from "../hooks/useListState";
import { ArrowUpRight, Check, KeyRound } from "lucide-react";
import {
  useModelFilters,
  useModelSort,
  useModelGroup,
} from "../hooks/useModelData";
import { SearchBar } from "../components/model/SearchBar";
import { FilterPanel } from "../components/model/FilterPanel";
import { SortSelector } from "../components/model/SortSelector";
import { GroupSelector } from "../components/model/GroupSelector";
import { ModelList } from "../components/model/ModelList";
import { ModelTreeView } from "../components/model/ModelTreeView";
import { ViewToggle, ViewMode } from "../components/model/ViewToggle";
import { AppliedFilters } from "../components/filters/AppliedFilters";
import { StatsBar } from "../components/filters/StatsBar";
import { GroupByOption } from "../types/model";

const lastReview = modelList.reduce(
  (latest, model) => model.verifiedAt && model.verifiedAt > latest ? model.verifiedAt : latest,
  "",
);
const reviewCount = modelList.filter(model => model.verifiedAt === lastReview).length;

const AIModel: React.FC = () => {
  const [viewMode, setViewMode] = useListState<ViewMode>("view", "card");
  const [groupBy, setGroupBy] = useListState<GroupByOption>("group", "none");

  const {
    filters,
    filteredModels,
    allCompanies,
    allTags,
    allOpenSourceStatuses,
    updateFilters,
    clearFilters,
    hasActiveFilters,
  } = useModelFilters(modelList);

  const { sortOption, setSortOption, sortedModels } =
    useModelSort(filteredModels);
  const groupedModels = useModelGroup(sortedModels, groupBy);

  const statsExtras = useMemo(() => {
    if (!modelList?.length) return [];
    const companies = new Set<string>();
    const tags = new Set<string>();
    modelList.forEach((m) => {
      companies.add(m.company);
      m.modelTags.forEach((t) => tags.add(t));
    });
    return [
      { label: "供应商", value: companies.size },
      { label: "能力标签", value: tags.size },
    ];
  }, [modelList]);

  return (
    <div className="field-guide field-guide--model relative">
      <section className="chapter-mast">
        <div className="site-width">
          <ChapterHeading art="model">
            查模型能力、上下文和 API 标识，点开卡片看官方资料，切换到族谱查看版本演进。
          </ChapterHeading>
          <TokenPromoCard />
        </div>
      </section>

      {/* ═══════════════════ WORKBAR · cream 工作台 ═══════════════════ */}
      <section className="chapter-tools relative z-20">
        <div className="site-width py-6">
          <div className="flex flex-col justify-between gap-x-4 xl:flex-row xl:items-baseline">
            <StatsBar
              label="收录模型"
              totalCount={modelList.length}
              filteredCount={filteredModels.length}
              hasActiveFilters={hasActiveFilters}
              extras={statsExtras}
            />
            {lastReview && (
              <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-ink-secondary">
                <time dateTime={lastReview}>最近核验 {lastReview}</time>
                <button
                  type="button"
                  aria-pressed={filters.verifiedAt === lastReview}
                  onClick={() => updateFilters({ verifiedAt: filters.verifiedAt ? undefined : lastReview })}
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#87ab98] bg-[#eff5ee] px-3 font-semibold text-[#19563c] hover:border-[#19563c] aria-pressed:bg-[#19563c] aria-pressed:text-white"
                >
                  <span className="inline-grid h-3.5 w-3.5 place-items-center rounded border border-current">
                    {filters.verifiedAt && <Check size={12} strokeWidth={3} />}
                  </span>
                  仅看本次核验的 {reviewCount} 款
                </button>
              </div>
            )}
          </div>
          <div className="catalog-tools flex flex-wrap items-center gap-3">
            <SearchBar
              value={filters.searchQuery}
              onChange={(value) => updateFilters({ searchQuery: value })}
            />
            <ViewToggle mode={viewMode} onChange={setViewMode} />
            <FilterPanel
              filters={filters}
              allCompanies={allCompanies}
              allTags={allTags}
              allOpenSourceStatuses={allOpenSourceStatuses}
              onFiltersChange={updateFilters}
              totalCount={modelList.length}
              filteredCount={filteredModels.length}
            />
            {viewMode === "card" && (
              <>
                <SortSelector value={sortOption} onChange={setSortOption} />
                <GroupSelector value={groupBy} onChange={setGroupBy} />
              </>
            )}
          </div>
          <AppliedFilters
            onClear={clearFilters}
            groups={[
              { values: filters.selectedCompanies, onChange: (selectedCompanies) => updateFilters({ selectedCompanies }) },
              { values: filters.selectedTags, onChange: (selectedTags) => updateFilters({ selectedTags }) },
              { values: filters.selectedOpenSourceStatus, onChange: (selectedOpenSourceStatus) => updateFilters({ selectedOpenSourceStatus }) },
            ]}
          />
          <p className="mt-3 text-xs leading-5 text-ink-secondary">
            “开源”含开放权重的模型，商用和再分发条件请查看各模型许可。API 状态以厂商公告为准。
          </p>
        </div>
      </section>

      {/* ═══════════════════ CONTENT · 白底列表 ═══════════════════ */}
      <section className="reference-grid relative z-10">
        <div className="site-width py-7 lg:py-10">
          {viewMode === "card" ? (
            <ModelList
              models={groupedModels}
              showGroupHeaders={groupBy !== "none"}
            />
          ) : (
            <ModelTreeView models={sortedModels} />
          )}
        </div>
      </section>
    </div>
  );
};

/** API 中转站入口 */
const TokenPromoCard: React.FC = () => {
  const promoUrl =
    "https://token.mmh1.top/?utm_source=easy-ai&utm_medium=model_hero&utm_campaign=api_gateway";

  return (
    <aside>
      <a href={promoUrl} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-xl bg-white py-2.5 px-4 border-2 border-ink shadow-stamp text-sm font-bold hover:bg-cream">
        <KeyRound size={17} /> Token 秘密花园
        <span className="hidden sm:inline font-medium">国内直连多模态模型 API</span>
        <ArrowUpRight size={17} />
      </a>
    </aside>
  );
};

export default AIModel;
