import { useListState } from "../hooks/useListState";
import ChapterHeading from "../components/ChapterHeading";
import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  GraduationCap,
  Languages,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  aiPromptIndex,
  AIPromptIndexItem,
  AIPromptLearningModule,
} from "../data/aiPromptIndex";

import PromptViewSwitch from "../components/PromptViewSwitch";

const AIPrompts: React.FC = () => {
  const [searchQuery, setSearchQuery] = useListState("query", "");
  const [selectedCategory, setSelectedCategory] = useListState("category", "全部");
  const [selectedModule, setSelectedModule] = useListState("module", "全部");

  const categories = useMemo(
    () => ["全部", ...Array.from(new Set(aiPromptIndex.map((item) => item.category)))],
    [],
  );

  const modules = useMemo(
    () => [
      "全部",
      ...Array.from(new Set(aiPromptIndex.flatMap((item) => item.learningModules))),
    ],
    [],
  );

  const productCounts = useMemo(() => {
    return aiPromptIndex.reduce<Record<string, number>>((acc, item) => {
      acc[item.product] = (acc[item.product] || 0) + 1;
      return acc;
    }, {});
  }, []);

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return aiPromptIndex.filter((item) => {
      const inCategory =
        selectedCategory === "全部" || item.category === selectedCategory;
      const inModule =
        selectedModule === "全部" ||
        item.learningModules.includes(selectedModule as AIPromptLearningModule);
      const text = [
        item.product,
        item.title,
        item.vendor,
        item.category,
        item.summary,
        ...item.tags,
        ...item.learningModules,
      ]
        .join(" ")
        .toLowerCase();
      return inCategory && inModule && (!q || text.includes(q));
    });
  }, [searchQuery, selectedCategory, selectedModule]);

  const moduleCount = new Set(aiPromptIndex.flatMap((item) => item.learningModules)).size;

  return (
    <div className="field-guide field-guide--prompts relative">
      <section className="chapter-mast">
        <div className="site-width">
          <ChapterHeading art="prompts">
            {aiPromptIndex.length} 份提示词，覆盖 {categories.length - 1} 类场景和 {moduleCount} 个学习模块。对照原文、翻译与设计分析，学习如何编写提示词。
          </ChapterHeading>
          <div className="flex flex-wrap gap-4 items-center">
            <PromptViewSwitch active="catalog" />
            <details className="prompt-guide">
              <summary>三步读法</summary>
              <HeroGuide />
            </details>
          </div>
        </div>
      </section>

      <section className="chapter-tools relative">
        <div className="site-width py-5 md:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-2 items-center">
            <div className="relative max-w-[760px]">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="搜索提示词" placeholder="搜索产品、标签或模块"
                className="catalog-input"
              />
              <Search
                className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/55"
                strokeWidth={2.5}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  aria-label="清除搜索"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-ink/5"
                >
                  <X className="w-4 h-4 text-ink/60" strokeWidth={2.5} />
                </button>
              )}
            </div>
            <div className="font-mono text-[12px] text-ink/55 lg:text-right pt-1">
              当前显示 <span className="font-bold text-ink">{filteredPrompts.length}</span> 份
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <FilterLine
              label="场景"
              values={categories}
              active={selectedCategory}
              onChange={setSelectedCategory}
            />
            <FilterLine
              label="模块"
              values={modules}
              active={selectedModule}
              onChange={setSelectedModule}
            />
          </div>
        </div>
      </section>

      <section className="relative bg-white border-b-2 border-ink">
        <div className="site-width py-7 lg:py-9">
          {filteredPrompts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-6">
              {filteredPrompts.map((item) => (
                <PromptTile
                  key={item.id}
                  item={item}
                  productCount={productCounts[item.product] || 1}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              onClear={() => {
                setSearchQuery("");
                setSelectedCategory("全部");
                setSelectedModule("全部");
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
};

const HeroGuide: React.FC = () => {
  const steps = [
    {
      icon: <Languages className="w-5 h-5" strokeWidth={2.5} />,
      title: "先读翻译",
      body: "看懂每段规则在说什么",
    },
    {
      icon: <GraduationCap className="w-5 h-5" strokeWidth={2.5} />,
      title: "再看拆解",
      body: "理解为什么这样设计",
    },
    {
      icon: <Sparkles className="w-5 h-5" strokeWidth={2.5} />,
      title: "最后迁移",
      body: "改成自己的 Agent 模式",
    },
  ];

  return (
    <ol className="flex flex-wrap gap-4 pt-4">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-3 items-center">
          {step.icon}
          <div><strong>{i+1}. {step.title}</strong><p className="text-sm">{step.body}</p></div>
        </li>
      ))}
    </ol>
  );
};

const FilterLine: React.FC<{
  label: string;
  values: string[];
  active: string;
  onChange: (value: string) => void;
}> = ({ label, values, active, onChange }) => (
  <div className="flex items-start gap-3">
    <div className="md:w-10 shrink-0 font-sans font-bold text-sm text-ink pt-3.5">
      {label}
    </div>
    <div className="filter-chips min-w-0" role="group" aria-label={label}>
      {values.map((value) => {
        const isActive = active === value;
        return (
          <button
            key={value} aria-pressed={isActive} onClick={() => onChange(value)}>{value}
          </button>
        );
      })}
    </div>
  </div>
);

const getPromptVariantTitle = (item: AIPromptIndexItem) => {
  const escapedProduct = item.product.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const withoutProduct = item.title
    .replace(new RegExp(`^${escapedProduct}\\s*`, "i"), "")
    .replace(new RegExp(`^${escapedProduct.replace(/\\ /g, "\\s+")}\\s*`, "i"), "")
    .trim();
  return withoutProduct || item.title;
};

const PromptTile: React.FC<{
  item: AIPromptIndexItem;
  productCount: number;
}> = ({ item, productCount }) => {
  const variantTitle = getPromptVariantTitle(item);

  return (
  <Link
    to={`/ai-prompts/${item.id}`}
    className="prompt-tile group flex flex-col overflow-hidden"
  >
    <div className="relative border-b px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="font-mono text-[11px] tracking-[0.07em] text-ink/50 pt-1">
          {item.category} · {item.difficulty}
        </div>
        {productCount > 1 && (
          <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full bg-white border border-ink/15 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-ink/55">
            {productCount} 份
          </span>
        )}
      </div>
      <h3 className="font-display font-extrabold text-[28px] text-ink leading-tight mt-3">
        {item.product}
      </h3>
      <div className="variant">{variantTitle}</div>
    </div>
    <div className="p-5 flex flex-col flex-1">
      <p className="font-sans text-[14.5px] text-ink-secondary leading-[1.7] flex-1 [overflow-wrap:anywhere]">
        {item.summary}
      </p>
      <div className="flex flex-wrap gap-1.5 mt-5">
        {item.learningModules.slice(0, 4).map((module) => (
          <ModuleChip key={module} module={module} compact />
        ))}
      </div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-ink/10">
        <span className="font-sans font-bold text-[13px] text-ink">
          原文 / 翻译 / 分析
        </span>
        <ArrowRight
          className="w-5 h-5 text-ink transition-transform duration-250 group-hover:translate-x-1"
          strokeWidth={2.5}
        />
      </div>
    </div>
  </Link>
  );
};

const ModuleChip: React.FC<{
  module: AIPromptLearningModule;
  compact?: boolean;
}> = ({ module, compact }) => (
  <span
    className={`module-tag inline-flex items-center font-sans font-semibold text-ink ${
      compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-[12px]"
    }`}
  >
    {module}
  </span>
);

const EmptyState: React.FC<{ onClear: () => void }> = ({ onClear }) => (
  <div className="bg-cream border-2 border-ink rounded-3xl shadow-stamp-lg p-8 text-center max-w-xl mx-auto">
    <h3 className="font-display font-extrabold text-[28px] text-ink">
      没找到对应提示词
    </h3>
    <p className="font-sans text-[15px] text-ink-secondary mt-3">
      可以换个关键词，或者清空筛选回到完整目录。
    </p>
    <button
      onClick={onClear}
      className="mt-6 inline-flex items-center px-6 py-3 bg-butter border-2 border-ink rounded-full font-sans font-extrabold text-[14px] text-ink shadow-stamp"
    >
      清空筛选
    </button>
  </div>
);

export default AIPrompts;
