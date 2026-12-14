import { useListState } from "../hooks/useListState";
import ChapterHeading from "../components/ChapterHeading";
import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Clock, ExternalLink } from "lucide-react";
import {
  aiArticleData,
  articleCategories,
  articleCategoryColor,
} from "../data/aiArticleData";
import { AIArticleItem } from "../types";
import {
  Sparkle4,
  Star,
  HandUnderline,
} from "../components/Decorations";
import { IllustrationImage } from "../components/IllustrationImage";

const AIArticles: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useListState("category", "全部");

  /* 数据：按 publishDate 倒序，按类型过滤 */
  const filteredArticles = useMemo(() => {
    const sorted = [...aiArticleData].sort((a, b) =>
      b.publishDate.localeCompare(a.publishDate),
    );
    return selectedCategory === "全部"
      ? sorted
      : sorted.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  /* 按年分组（保持时间线降序） */
  const groupedByYear = useMemo(() => {
    const map = new Map<string, AIArticleItem[]>();
    for (const item of filteredArticles) {
      const year = item.publishDate.slice(0, 4);
      if (!map.has(year)) map.set(year, []);
      map.get(year)!.push(item);
    }
    return Array.from(map.entries());
  }, [filteredArticles]);

  /* chip 计数（用全集统计，不随筛选变；这样选了某类型也能看到其它类型的数量） */
  const categoriesWithCount = useMemo(
    () =>
      articleCategories.map((c) => ({
        id: c,
        count:
          c === "全部"
            ? aiArticleData.length
            : aiArticleData.filter((a) => a.category === c).length,
      })),
    [],
  );

  const handleArticleClick = (item: AIArticleItem) => {
    navigate(`/ai-article/${item.id}`, { state: { item } });
  };

  return (
    <div className="field-guide field-guide--article relative overflow-hidden">
      <section className="chapter-mast">
        <div className="site-width">
          <ChapterHeading art="article">
            {aiArticleData.length} 篇精编长文，按时间倒序排列。使用{" "}
            <a className="underline whitespace-nowrap" href="https://github.com/ConardLi/web-design-skill/tree/main/skills/beautiful-article" target="_blank" rel="noopener noreferrer">beautiful-article</a>{" "}排版。
          </ChapterHeading>
          <div className="filter-chips" role="group" aria-label="文章分类">
            {categoriesWithCount.map(({ id, count }) => (
              <button key={id} aria-pressed={selectedCategory === id} onClick={() => setSelectedCategory(id)}>
                {id} <span>{count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ TIMELINE · 博客式时间线 ═══════════════════ */}
      <section className="relative bg-cream border-b-2 border-ink overflow-hidden">
        <div className="article-stream site-width py-7 lg:py-10">
          {filteredArticles.length === 0 ? (
            <EmptyState
              category={selectedCategory}
              onClear={() => setSelectedCategory("全部")}
            />
          ) : (
            <div className="space-y-10 lg:space-y-12">
              {groupedByYear.map(([year, items]) => (
                <YearSection
                  key={year}
                  year={year}
                  items={items}
                  onSelect={handleArticleClick}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════ CTA · 左文 + 右插画 ═══════════════════ */}
      <section className="relative bg-ink border-b-2 border-ink overflow-hidden">
        <Sparkle4
          className="absolute top-12 left-[8%] w-7 h-7 text-butter hidden md:block"
          color="#F4D35E"
        />
        <Star
          className="absolute bottom-14 right-[8%] w-9 h-9 -rotate-12 text-coral hidden md:block"
          color="#E07A5F"
          filled
        />

        <div className="site-width relative py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <h2 className="font-display font-extrabold text-display-lg text-white">
                <span className="whitespace-nowrap">想读什么？</span>{" "}
                <span className="whitespace-nowrap">
                  告诉我们，
                  <span className="text-butter">下一篇就写。</span>
                </span>
              </h2>
              <p className="font-serif italic text-[17px] text-white/65 mt-6 max-w-xl">
                这里的每篇文章都来自真实阅读 / 复盘 / 整理。提交 Issue
                或在知识星球留言，都会被认真读到。
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-10">
                <a
                  href="https://github.com/ConardLi/easy-learn-ai/issues/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group field-action"
                >
                  <span>提个选题给我们</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-250 group-hover:translate-x-1"
                    strokeWidth={2.5}
                  />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex items-center justify-center">
              <IllustrationImage
                src="/imgs/guide/write.svg"
                alt="小机器人拿着铅笔和信封"
                animation="up"
                className="max-w-[280px]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ────────────── 子组件 ────────────── */

/**
 * YearSection — 单一年份的时间线段
 *
 * items 已经按日期倒序传入，本组件不再排序。
 */
const YearSection: React.FC<{
  year: string;
  items: AIArticleItem[];
  onSelect: (item: AIArticleItem) => void;
}> = ({ year, items, onSelect }) => (
  <section>
    <h2 className="font-display font-bold text-3xl mb-6">{year}</h2>
    <ol className="space-y-6">
      {items.map((item) => (
        <TimelineEntry
          key={item.id}
          item={item}
          onSelect={onSelect}
        />
      ))}
    </ol>
  </section>
);

const TimelineEntry: React.FC<{
  item: AIArticleItem;
  onSelect: (item: AIArticleItem) => void;
}> = ({ item, onSelect }) => {
  const dotColor = articleCategoryColor[item.category] ?? "#F4D35E";
  /* publishDate "YYYY-MM-DD" → "MM.DD" 显示 */
  const md = `${item.publishDate.slice(5, 7)}.${item.publishDate.slice(8, 10)}`;

  return (
    <li className="group relative">
      <button
        onClick={() => onSelect(item)}
        className="block w-full text-left"
      >
        {/* 元信息行：MM.DD · 类型 · 时长 · 主题 */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-2 md:pr-10 font-mono text-[12px] text-ink/55">
          <span className="font-bold text-ink/80 tabular-nums">{md}</span>
          <span className="text-ink/25">·</span>
          <span
            className="inline-flex items-center px-2 py-0.5 rounded-md font-sans font-bold text-xs text-ink"
            style={{ backgroundColor: dotColor + "55" }}
          >
            {item.category}
          </span>
          {item.readingMinutes && (
            <>
              <span className="text-ink/25">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" strokeWidth={2.5} />
                {item.readingMinutes} min
              </span>
            </>
          )}
          {item.theme && (
            <>
              <span className="text-ink/25">·</span>
              <span className="uppercase tracking-[0.15em] text-ink/45">
                {item.theme}
              </span>
            </>
          )}
        </div>

        {/* 标题 —— hover 时下方手绘下划线 */}
        <h3 className="relative font-display font-extrabold text-[24px] md:text-[28px] text-ink leading-[1.2] mb-3 inline-block">
          <span className="relative z-10 group-hover:text-coral transition-colors duration-250">
            {item.title}
          </span>
          <HandUnderline
            className="absolute -bottom-1.5 left-0 right-0 w-full h-2 opacity-0 group-hover:opacity-100 transition-opacity duration-250"
            color="#ffcd47"
          />
        </h3>

        {/* Lead 摘要 —— serif 体现"长读"气质 */}
        <p className="font-serif text-[15.5px] md:text-[16.5px] text-ink-secondary leading-[1.7] max-w-[680px]">
          {item.lead}
        </p>

        {/* 标签行 + 行动按钮 */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mt-4">
          {item.tags && item.tags.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-ink/45">
              {item.tags.map((t) => (
                <span key={t} className="hover:text-ink/70 transition-colors">
                  #{t}
                </span>
              ))}
            </div>
          ) : (
            <span aria-hidden />
          )}

          <span className="inline-flex items-center gap-1.5 font-sans font-bold text-[13px] text-ink/65 group-hover:text-ink transition-colors">
            <span>打开阅读</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.5}
            />
          </span>
        </div>
      </button>

      {/* 右上角小"新窗打开"按钮 —— 不打扰主点击区 */}
      <a
        href={item.htmlUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        title="在新窗口打开"
        aria-label="在新窗口打开"
        className="absolute top-1 right-0 w-8 h-8 hidden md:flex items-center justify-center rounded-full text-ink/40 hover:text-ink hover:bg-white border-2 border-transparent hover:border-ink hover:shadow-stamp transition-all duration-200 ease-spring"
      >
        <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.5} />
      </a>
    </li>
  );
};

const EmptyState: React.FC<{ category: string; onClear: () => void }> = ({
  category,
  onClear,
}) => (
  <div className="bg-white border-2 border-dashed border-ink/30 rounded-3xl p-16 text-center">
    <Sparkle4
      className="w-10 h-10 mx-auto text-ink/40 mb-6"
      color="#241C15"
    />
    <h3 className="font-display font-extrabold text-[24px] text-ink mb-3">
      还没有「{category}」的文章
    </h3>
    <p className="font-sans text-[15px] text-ink-secondary mb-8 max-w-md mx-auto">
      可以先看其他类型，或者告诉我们你想读这一类。
    </p>
    <button
      onClick={onClear}
      className="inline-flex items-center gap-2 px-6 py-3 bg-white text-ink border-2 border-ink rounded-full font-sans font-semibold text-[14px] shadow-stamp transition-all duration-250 ease-spring hover:-translate-x-[2px] hover:-translate-y-[2px] hover:[box-shadow:6px_6px_0_0_#241C15]"
    >
      看全部文章
    </button>
  </div>
);

export default AIArticles;
