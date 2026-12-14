import { scrollToContent } from "../utils/scrollToContent";
import { useListState } from "../hooks/useListState";
import ChapterHeading from "../components/ChapterHeading";
import React, { useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { dailyList } from "../utils/dailyApi";
import { useSearch } from "../hooks/useSearch";
import { useTagFilter } from "../hooks/useTagFilter";
import { DailyList } from "../components/daily/DailyList";
import { SearchBar } from "../components/daily/SearchBar";
import { TagFilter } from "../components/daily/TagFilter";
import { SortSelector, DailySortOption } from "../components/daily/SortSelector";
import {
  GroupSelector,
  DailyGroupBy,
} from "../components/daily/GroupSelector";
import { DailyReport } from "../types/daily";

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"] as const;

const AIDaily: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requestedTag = params.get("tag");
  const [archiveOnly] = useListState("archiveOnly", !!requestedTag);

  const {
    selectedTags,
    allTags,
    filteredByTags,
    hasTagFilter,
    toggleTag,
    clearTags,
  } = useTagFilter(dailyList, requestedTag);
  const { searchTerm, setSearchTerm, filteredList, hasSearch } =
    useSearch(filteredByTags);

  const [sortOption, setSortOption] = useListState<DailySortOption>("sort", "date-desc");
  const [groupBy, setGroupBy] = useListState<DailyGroupBy>("group", "month");

  const archiveRef = useRef<HTMLElement>(null);

  /* 全集 № 编号映射：最新一期 = № 最大 = totalCount */
  const issueNumberMap = useMemo<Map<string, number>>(() => {
    const map = new Map<string, number>();
    const byDateDesc = [...dailyList].sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    const total = byDateDesc.length;
    byDateDesc.forEach((d, i) => {
      map.set(d.date, total - i);
    });
    return map;
  }, [dailyList]);

  /* 今日头条：原始数据中最新的一篇（不受筛选/排序影响） */
  const todayIssue = useMemo<DailyReport | undefined>(() => {
    if (dailyList.length === 0) return undefined;
    return [...dailyList].sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime(),
    )[0];
  }, [dailyList]);

  /* archive 排序后列表 */
  const sortedList = useMemo<DailyReport[]>(() => {
    const arr = [...filteredList];
    arr.sort((a, b) => {
      const ta = new Date(a.date).getTime();
      const tb = new Date(b.date).getTime();
      return sortOption === "date-asc" ? ta - tb : tb - ta;
    });
    return arr;
  }, [filteredList, sortOption]);

  /* 分组 —— Map 保插入顺序 */
  const grouped = useMemo<Map<string, DailyReport[]> | undefined>(() => {
    if (groupBy === "none") return undefined;
    const map = new Map<string, DailyReport[]>();
    sortedList.forEach((d) => {
      const dateObj = new Date(d.date);
      const valid = !Number.isNaN(dateObj.getTime());
      const year = valid ? dateObj.getFullYear() : "未标注";
      const month = valid ? dateObj.getMonth() + 1 : "—";
      const key =
        groupBy === "year" ? `${year} 年` : `${year} 年 ${month} 月`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(d);
    });
    return map;
  }, [sortedList, groupBy]);

  /* 报头 meta：总刊数 / 卷起讫日期 */
  const masthead = useMemo(() => {
    if (dailyList.length === 0)
      return { total: 0, firstDate: "—", lastDate: "—" };
    const dates = dailyList
      .map((d) => new Date(d.date).getTime())
      .filter((t) => !Number.isNaN(t));
    if (dates.length === 0)
      return { total: dailyList.length, firstDate: "—", lastDate: "—" };
    const fmt = (t: number) => {
      const d = new Date(t);
      return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(
        2,
        "0",
      )}`;
    };
    return {
      total: dailyList.length,
      firstDate: fmt(Math.min(...dates)),
      lastDate: fmt(Math.max(...dates)),
    };
  }, [dailyList]);

  const hasActiveFilters = hasSearch || hasTagFilter;
  const clearAll = () => {
    setSearchTerm("");
    clearTags();
  };

  const scrollToArchive = () => {
    scrollToContent(archiveRef.current);
  };

  return (
    <div className="field-guide field-guide--daily relative">
      <section className="chapter-mast">
        <div className="site-width">
          <ChapterHeading art="daily" title="Easy AI 日报">
            从 {masthead.firstDate} 到 {masthead.lastDate}，共 {masthead.total} 期，收录 {allTags.length} 个标签。
          </ChapterHeading>
          {!archiveOnly && (
            <button className="view-archive" onClick={scrollToArchive}>
              查阅往期归档 <ArrowRight size={18} />
            </button>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
       * TODAY · 今日刊（头版头条）
       *
       * 这是 Hero CTA：让用户一进来就能看到 / 点击最新一期。
       * 唯一保留 stamp 大卡，强化"头版"地位。
       * 报纸式排版：mono 印记顶部 + 大字标题 + 标签 dot 链 + coral 主 CTA。
       * ═══════════════════════════════════════════════════════════════ */}
      {!archiveOnly && todayIssue && (
        <section className="bg-white">
          <div className="site-width py-8 lg:py-10">
            <TodayHero
              daily={todayIssue}
              issueNumber={issueNumberMap.get(todayIssue.date) ?? 0}
              onOpen={() => navigate(`/ai-daily/${todayIssue.date}`)}
            />
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════
       * ARCHIVE · 往期目录
       *
       * 工具栏在这里出现（不在最顶部）。
       * 视觉权重比"今日刊"低 ── 用 cream 极淡背景条 + 1px ink/15 rule 上分隔。
       * archive 条目是 hr 分隔行，密度高。
       * ═══════════════════════════════════════════════════════════════ */}
      <section
        ref={archiveRef}
        className="archive relative z-20"
      >
        <div className="site-width pt-7 lg:pt-8 pb-12">
          {/* archive head */}
          <div className="flex items-center gap-3 mb-5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-ink/55">
              § Archive · 往期目录
            </span>
            <span className="flex-1 border-t border-ink/15" />
            <span className="font-mono text-[11px] font-semibold text-ink/55 tabular-nums">
              {hasActiveFilters
                ? `${sortedList.length} / ${masthead.total}`
                : `${masthead.total} ISSUES`}
            </span>
          </div>

          {/* 工具栏 —— 轻量 inline，不再套 white card stamp */}
          <div className="mb-6 lg:mb-8">
            <div className="flex flex-wrap items-center gap-2.5 lg:gap-3">
              <SearchBar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
              />
              <TagFilter
                allTags={allTags}
                selectedTags={selectedTags}
                onTagToggle={toggleTag}
                onClearTags={clearTags}
              />
              <SortSelector value={sortOption} onChange={setSortOption} />
              <GroupSelector value={groupBy} onChange={setGroupBy} />
            </div>

            {hasActiveFilters && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/45 mr-1">
                  Active
                </span>
                {hasSearch && (
                  <ActiveChip
                    label={`搜索 ${searchTerm}`}
                    onClose={() => setSearchTerm("")}
                  />
                )}
                {selectedTags.map((tag) => (
                  <ActiveChip
                    key={tag}
                    label={tag}
                    onClose={() => toggleTag(tag)}
                  />
                ))}
                <button
                  onClick={clearAll}
                  className="font-sans text-[12px] font-semibold text-ink-tertiary hover:text-coral underline underline-offset-2 ml-1"
                >
                  清除全部
                </button>
              </div>
            )}
          </div>

          {/* archive 列表 */}
          <DailyList
            dailyList={sortedList}
            groups={grouped}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearAll}
            issueNumberMap={issueNumberMap}
            /* 不在 archive 重复展示今日头条 */
            skipDate={
              !archiveOnly && !hasActiveFilters && sortOption === "date-desc"
                ? todayIssue?.date
                : undefined
            }
          />
        </div>
      </section>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════════════
 * TodayHero · 今日刊头版头条
 * ──────────────────────────────────────────────────────────────────── */

interface TodayHeroProps {
  daily: DailyReport;
  issueNumber: number;
  onOpen: () => void;
}

const TodayHero: React.FC<TodayHeroProps> = ({
  daily,
  issueNumber,
  onOpen,
}) => {
  const dateObj = new Date(daily.date);
  const valid = !Number.isNaN(dateObj.getTime());
  const formattedDate = valid
    ? `${dateObj.getFullYear()}.${String(dateObj.getMonth() + 1).padStart(
        2,
        "0",
      )}.${String(dateObj.getDate()).padStart(2, "0")}`
    : daily.date;
  const weekday = valid ? `周${WEEKDAYS[dateObj.getDay()]}` : "—";

  return (
    <article
      className="group relative cursor-pointer overflow-hidden"
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      {/* 顶部"刊期条" —— mono 元信息 + coral LATEST 印戳 */}
      <div className="issue-bar flex items-center justify-between gap-4 px-5 lg:px-8 py-4 border-b border-dashed border-ink/15">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] lg:text-[12px] font-semibold uppercase tracking-[0.18em] text-ink/65 tabular-nums">
          <span>№ {String(issueNumber).padStart(3, "0")}</span>
          <span className="text-ink/25">·</span>
          <span>{formattedDate}</span>
          <span className="text-ink/25">·</span>
          <span>{weekday}</span>
        </div>
        <span className="latest-label inline-flex shrink-0 items-center px-3 py-1 rounded-full text-xs font-bold">
          最新一期
        </span>
      </div>

      {/* 头版大字标题 */}
      <div className="px-5 lg:px-8 py-6">
        <h2 className="font-display font-extrabold text-ink leading-[1.18] tracking-[-0.01em] text-[clamp(1.6rem,3.2vw,2.4rem)] mb-6 lg:mb-7 group-hover:text-coral transition-colors duration-300">
          {daily.title}
        </h2>

        {/* 标签链 —— dot 分隔，报纸栏目风 */}
        {daily.tags && daily.tags.length > 0 && (
          <div className="flex flex-wrap items-center font-mono text-[12px] text-ink/55 mb-7 lg:mb-8">
            {daily.tags.slice(0, 6).map((tag, i) => (
              <span key={tag} className="inline-flex items-center">
                {i > 0 && <span className="mx-2 text-ink/25">·</span>}
                <span className="font-semibold text-ink-secondary">{tag}</span>
              </span>
            ))}
            {daily.tags.length > 6 && (
              <span className="ml-2 text-ink/35">+{daily.tags.length - 6}</span>
            )}
          </div>
        )}

        {/* CTA + 提示 */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <span
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            className="field-action"
          >
            阅读最新刊
            <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
          </span>
        </div>
      </div>
    </article>
  );
};

/* ════════════════════════════════════════════════════════════════════
 * 已选条件 chip · 极轻量
 * ──────────────────────────────────────────────────────────────────── */

const ActiveChip: React.FC<{ label: string; onClose: () => void }> = ({
  label,
  onClose,
}) => (
  <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-0.5 bg-cream border border-ink/15 rounded-full font-sans font-semibold text-[12px] text-ink">
    <span className="max-w-[180px] truncate">{label}</span>
    <button
      onClick={onClose}
      aria-label={`移除 ${label}`}
      className="inline-flex items-center justify-center w-4 h-4 rounded-full text-ink/55 hover:bg-ink/10 hover:text-ink transition-colors"
    >
      <span className="text-[14px] leading-none -mt-px">×</span>
    </button>
  </span>
);

export default AIDaily;
