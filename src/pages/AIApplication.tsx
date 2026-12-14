import { useListState } from "../hooks/useListState";
import { scrollToContent } from "../utils/scrollToContent";
import ChapterHeading from "../components/ChapterHeading";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ExternalLink,
  Github,
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react";
import { aiApplicationData } from "../data/aiApplicationData";
import previewSources from "../../public/imgs/previews/index.json";
import { AIApplicationItem, WorkAction } from "../types";
import { WorkFilter } from "../components/application/WorkFilter";

/* ──────────────────────────────────────────────────────────────
 * 分类色循环
 * ────────────────────────────────────────────────────────────── */
const CATEGORY_PALETTE = [
  { bg: "bg-butter", text: "text-ink", border: "border-ink" },
  { bg: "bg-coral", text: "text-white", border: "border-ink" },
  { bg: "bg-teal", text: "text-white", border: "border-ink" },
  { bg: "bg-cream", text: "text-ink", border: "border-ink" },
] as const;

const ALL_LABEL = "全部";

/* ──────────────────────────────────────────────────────────────
 * actions 兼容层
 *
 * 1) 显式 actions: 直接用
 * 2) 仅有 demoUrl/githubUrl 老数据: 自动转换为
 *      [ {label:"在线体验", type:"embed", url:demoUrl},
 *        {label:"源码",     type:"external", url:githubUrl} ]
 * ────────────────────────────────────────────────────────────── */
const normalizeActions = (item: AIApplicationItem): WorkAction[] => {
  if (item.actions && item.actions.length > 0) return item.actions;
  const acts: WorkAction[] = [];
  if (item.demoUrl) {
    acts.push({
      label: "在线体验",
      type: "embed",
      url: item.demoUrl,
      variant: "primary",
    });
  }
  if (item.githubUrl) {
    acts.push({
      label: "源码",
      type: "external",
      url: item.githubUrl,
      variant: "secondary",
    });
  }
  return acts;
};

/* 按数组顺序自动决定主次：第 0 个 primary，其余 secondary */
const resolveVariant = (
  action: WorkAction,
  index: number,
): "primary" | "secondary" =>
  action.variant ?? (index === 0 ? "primary" : "secondary");

const AIApplication: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useListState<string>("category", ALL_LABEL);
  const [selectedDemo, setSelectedDemo] = useState<AIApplicationItem | null>(
    null,
  );
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  /* ── 数据派生 ───────────────────────────────────── */
  const orderedCategories = useMemo(() => {
    const unique: string[] = [];
    aiApplicationData.forEach((item) => {
      if (!unique.includes(item.category)) unique.push(item.category);
    });
    return [ALL_LABEL, ...unique];
  }, []);

  const countByCategory = useMemo(() => {
    const map = new Map<string, number>();
    aiApplicationData.forEach((item) => {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    });
    return map;
  }, []);

  const filteredData = useMemo(
    () =>
      selectedCategory === ALL_LABEL
        ? aiApplicationData
        : aiApplicationData.filter(
            (item) => item.category === selectedCategory,
          ),
    [selectedCategory],
  );

  const numberMap = useMemo<Map<string, number>>(() => {
    const m = new Map<string, number>();
    aiApplicationData.forEach((item, i) => m.set(item.id, i + 1));
    return m;
  }, []);

  const colorForCategory = (cat: string) => {
    const idx = orderedCategories.indexOf(cat) - 1;
    if (idx < 0) return null;
    return CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length];
  };

  /* ── 跳转到作品卡 + 闪烁高亮 ───────────────────── */
  const handleJumpTo = useCallback(
    (workId: string) => {
      const work = aiApplicationData.find((w) => w.id === workId);
      if (!work) return;
      /* 若该卡不在当前分类筛选下，先切回全部，让卡渲染出来 */
      if (
        selectedCategory !== ALL_LABEL &&
        work.category !== selectedCategory
      ) {
        setSelectedCategory(ALL_LABEL);
      }
      /* 等一帧让 DOM 更新到位再滚动 */
      requestAnimationFrame(() => {
        const el = document.getElementById(`work-${workId}`);
        if (!el) return;
        scrollToContent(el, true);
        setHighlightedId(workId);
        if (highlightTimerRef.current) {
          window.clearTimeout(highlightTimerRef.current);
        }
        highlightTimerRef.current = window.setTimeout(() => {
          setHighlightedId(null);
          highlightTimerRef.current = null;
        }, 1400);
      });
    },
    [selectedCategory],
  );

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  /* ── 路由：进入 / 退出 iframe demo ───────────────── */
  useEffect(() => {
    if (id) {
      const app = aiApplicationData.find((item) => item.id === id);
      if (!app) {
        navigate("/ai-application", { replace: true });
        return;
      }
      const allActions = normalizeActions(app);
      const firstEmbed = allActions.find((a) => a.type === "embed");
      if (!firstEmbed) {
        navigate("/ai-application", { replace: true });
        return;
      }
      setSelectedDemo(app);
      setEmbedUrl(firstEmbed.url);
      setIsLoading(true);
    } else {
      setSelectedDemo(null);
      setEmbedUrl(null);
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (!selectedDemo) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") navigate("/ai-application");
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedDemo, navigate]);

  /* ════════════════════════════════════════════════
   * IFRAME 预览模式 · 沉浸式 Floating Toolbar 方案
   *
   * 设计要点：
   *   ─ fixed inset-0 全屏覆盖（z-999 盖过全站 Header），demo 100% 占视野
   *   ─ 左上"复合品牌返回按钮"= butter E logo + ← 返回 + 项目名 三合一
   *     • E logo 提供 Easy AI 品牌识别（与 Header logo 完全一致）
   *     • 返回箭头 + 文案提供功能
   *     • 项目名 mono 副标提供"我在看什么"上下文
   *   ─ 右上外链按钮（仅 demo 有 external action 时显示）
   *   ─ 不再有任何 chrome 条带，demo 设计语言独占舞台
   * ════════════════════════════════════════════════ */
  if (selectedDemo && embedUrl) {
    /* 收集所有 external 类型 action —— 源码 / 下载 / 文档 等都可能并存 */
    const externalActs = normalizeActions(selectedDemo).filter(
      (a) => a.type === "external",
    );

    return (
      <div className="fixed inset-0 z-[999] bg-white overflow-hidden">
        {/* 左上 · 复合品牌返回按钮 */}
        <button
          onClick={() => navigate("/ai-application")}
          aria-label="返回作品集"
          className="group fixed top-4 left-4 z-[1001] flex items-stretch bg-white border-2 border-ink rounded-2xl shadow-stamp transition-all duration-250 ease-spring hover:-translate-x-[2px] hover:-translate-y-[2px] hover:[box-shadow:6px_6px_0_0_#241C15] max-w-[calc(100vw-32px)] sm:max-w-[360px]"
        >
          {/* 左半：butter E logo（与 Header logo 同款） */}
          <div className="flex-shrink-0 flex items-center justify-center w-11 bg-butter border-r-2 border-ink rounded-l-[14px]">
            <span className="font-sans font-extrabold text-[18px] text-ink leading-none">
              E
            </span>
          </div>

          {/* 右半：双行文字 */}
          <div className="flex flex-col items-start justify-center px-3.5 py-1.5 min-w-0">
            <span className="inline-flex items-center gap-1 font-sans font-bold text-[13px] text-ink leading-tight group-hover:text-coral transition-colors">
              <ArrowLeft className="w-3.5 h-3.5 -ml-0.5" strokeWidth={2.5} />
              返回 Easy AI - 作品集
            </span>
            <span className="font-mono text-[10px] text-ink/55 leading-tight mt-1 truncate max-w-full">
              {selectedDemo.title}
            </span>
          </div>
        </button>

        {/* 右上 · 外链按钮组（分段式 stamp 卡，支持 1~N 个）*/}
        {externalActs.length > 0 && (
          <div className="fixed top-4 right-4 z-[1001] flex items-stretch bg-white border-2 border-ink rounded-2xl shadow-stamp overflow-hidden divide-x-2 divide-ink max-w-[calc(100vw-32px)]">
            {externalActs.map((act, i) => (
              <a
                key={`${act.label}-${i}`}
                href={act.url}
                target="_blank"
                rel="noopener noreferrer"
                title={act.label}
                className="group/btn inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 font-sans font-bold text-[13px] text-ink hover:bg-butter transition-colors duration-200"
              >
                <ArrowUpRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-[1px] group-hover/btn:-translate-y-[1px]"
                  strokeWidth={2.5}
                />
                <span className="hidden sm:inline truncate max-w-[140px]">
                  {act.label}
                </span>
              </a>
            ))}
          </div>
        )}

        {/* Loading 态 */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-cream/95 backdrop-blur z-[1000]">
            <div className="bg-white border-2 border-ink rounded-2xl shadow-stamp px-8 py-6 text-center min-w-[260px]">
              <div className="inline-flex items-center justify-center w-10 h-10 mb-3 border-[3px] border-ink/15 border-t-ink rounded-full animate-spin" />
              <div className="font-display font-extrabold text-[16px] text-ink mb-1">
                正在打开 Demo
              </div>
              <div className="font-mono text-[11px] text-ink/55 truncate max-w-[240px] mx-auto">
                {selectedDemo.title}
              </div>
            </div>
          </div>
        )}

        {/* iframe 全屏 */}
        <iframe
          src={embedUrl}
          className="w-full h-full block border-0"
          title={selectedDemo.title}
          onLoad={() => setIsLoading(false)}
        />
      </div>
    );
  }

  /* ════════════════════════════════════════════════
   * 列表页
   * ════════════════════════════════════════════════ */
  const totalCount = aiApplicationData.length;

  return (
    <div className="field-guide field-guide--application relative">
      {/* ═════════ HERO · cream 工坊门厅 ═════════ */}
      <section className="chapter-mast">
        <div className="site-width">
          <ChapterHeading art="application">
            花园老师的 {totalCount} 个开源项目，涵盖 Agent、Skills 和开发工具。
            {selectedCategory !== ALL_LABEL && `当前显示 ${filteredData.length} 个。`}
          </ChapterHeading>
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="filter-chips min-w-0" role="group" aria-label="作品分类">
              {orderedCategories.map((cat) => {
                const active = selectedCategory === cat;
                const count =
                  cat === ALL_LABEL
                    ? totalCount
                    : countByCategory.get(cat) ?? 0;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={active}
                  >
                    {cat} <span>{count}</span>
                  </button>
                );
              })}

            </div>
            <WorkFilter works={aiApplicationData} numberMap={numberMap} onJump={handleJumpTo} />
          </div>
        </div>
      </section>

      {/* ═════════ WORKS · 2 列大卡 grid ═════════ */}
      <section className="bg-white">
        <div className="site-width py-8 lg:py-10">
          {filteredData.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {filteredData.map((item) => (
                <WorkCard
                  key={item.id}
                  item={item}
                  issueNumber={numberMap.get(item.id) ?? 0}
                  colorForCategory={colorForCategory}
                  isHighlighted={highlightedId === item.id}
                  onEmbed={() => navigate(`/ai-application/${item.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-ink/20 rounded-2xl px-10 py-16 text-center max-w-md mx-auto">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/55 mb-3">
                § Empty
              </div>
              <h3 className="font-display font-extrabold text-[20px] text-ink mb-1.5">
                这个分类下还没有作品
              </h3>
              <p className="font-sans text-[14px] text-ink-secondary mb-6">
                可以切换其他分类，或者看全部作品。
              </p>
              <button
                onClick={() => setSelectedCategory(ALL_LABEL)}
                className="inline-flex items-center gap-2 px-5 py-2 bg-ink text-cream border-2 border-ink rounded-full font-sans font-bold text-[13px] shadow-stamp transition-all duration-250 ease-spring hover:-translate-x-[2px] hover:-translate-y-[2px] hover:[box-shadow:6px_6px_0_0_#241C15]"
              >
                看全部作品
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ═════════ COLOPHON · 工坊版权页 ═════════ */}
      <section className="bg-cream border-t-2 border-ink">
        <div className="site-width pb-10">
          <div className="field-card px-6 py-8 text-center">
            <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink/55 mb-3">
              § Colophon · 工坊版权页
            </div>
            <h2 className="font-display font-extrabold text-[24px] lg:text-[30px] text-ink leading-[1.2] mb-3 tracking-[-0.005em]">
              以上作品{" "}
              <span className="relative inline-block">
                <span className="relative z-10">100% 开源</span>
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-0 right-0 h-2.5 lg:h-3 bg-coral/40 -z-0 rounded-sm"
                />
              </span>
              。
            </h2>
            <p className="font-sans text-[15px] lg:text-[16px] text-ink-secondary mb-7 leading-[1.65] max-w-md mx-auto">
              想合作、报 bug、给建议、或者只是想聊聊？
              <br className="hidden sm:inline" />
              欢迎来 GitHub Issues，或者在公众号留言。
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="https://github.com/ConardLi"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-ink text-cream border-2 border-ink rounded-full font-sans font-bold text-[13px] shadow-stamp transition-all duration-250 ease-spring hover:-translate-x-[2px] hover:-translate-y-[2px] hover:[box-shadow:6px_6px_0_0_#241C15]"
              >
                <Github className="w-4 h-4" strokeWidth={2.5} />
                GitHub Profile
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

/* ════════════════════════════════════════════════════════════════════
 * WorkCard · 作品大卡
 *
 * 关键变化：CTA 区不再硬编码两个按钮，而是渲染 actions 数组。
 *   - embed 按钮 onClick → 进入 iframe 路由（父层 onEmbed）
 *   - external 按钮直接 window.open
 *   - icon 按 type 自动选
 *   - variant 主次自动决定
 * ──────────────────────────────────────────────────────────────────── */

interface WorkCardProps {
  item: AIApplicationItem;
  issueNumber: number;
  colorForCategory: (cat: string) => {
    bg: string;
    text: string;
    border: string;
  } | null;
  isHighlighted: boolean;
  onEmbed: () => void;
}

const WorkCard: React.FC<WorkCardProps> = ({
  item,
  issueNumber,
  colorForCategory,
  isHighlighted,
  onEmbed,
}) => {
  const catColor = colorForCategory(item.category);
  const actions = normalizeActions(item);

  return (
    <article
      id={`work-${item.id}`}
      className={`group flex flex-col overflow-hidden scroll-mt-24 ${
        isHighlighted ? "work-flash" : ""
      }`}
    >
      <div className="relative aspect-[20/9] bg-cream overflow-hidden border-b border-ink">
        <img
          sizes="auto, (min-width: 1280px) 592px, (min-width: 1024px) calc(50vw - 48px), (min-width: 768px) calc(50vw - 36px), calc(100vw - 48px)"
          srcSet={previewSources[item.imageUrl]}
          src={item.imageUrl}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="block w-full h-full object-cover transition-transform duration-[600ms] ease-spring group-hover:scale-[1.04]"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />

        {catColor && (
          <div
            className={`absolute top-3 right-3 inline-flex items-center px-2.5 py-1 ${catColor.bg} ${catColor.text} border-2 ${catColor.border} rounded-full font-sans font-bold text-[11px]`}
          >
            {item.category}
          </div>
        )}

        <div className="absolute bottom-3 left-3 inline-flex items-center px-2.5 py-1 bg-ink/85 text-cream backdrop-blur rounded-full font-mono font-bold text-[10px] uppercase tracking-[0.18em] tabular-nums">
          № {String(issueNumber).padStart(2, "0")}
        </div>
      </div>

      <div className="flex-1 flex flex-col p-5 lg:p-6">
        <h3 className="font-display font-extrabold text-[20px] lg:text-[22px] text-ink leading-[1.25] mb-2.5 tracking-[-0.005em] group-hover:text-coral transition-colors">
          {item.title}
        </h3>

        <p className="font-sans text-[14.5px] lg:text-[15px] text-ink-secondary leading-[1.6] mb-4 line-clamp-2">
          {item.description}
        </p>

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 bg-cream border border-ink/15 rounded-md font-mono font-semibold text-[11px] text-ink-secondary"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* CTA · 自定义 actions */}
        <div className="flex items-stretch flex-wrap gap-2.5 mt-auto">
          {actions.length > 0 ? (
            actions.map((act, idx) => (
              <ActionButton
                key={`${act.type}-${idx}-${act.url}`}
                action={act}
                variant={resolveVariant(act, idx)}
                onEmbedClick={onEmbed}
              />
            ))
          ) : (
            <span className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-cream text-ink-tertiary border-2 border-dashed border-ink/25 rounded-full font-sans font-bold text-[13px]">
              暂无可访问的链接
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

/* ════════════════════════════════════════════════════════════════════
 * ActionButton · 单个 CTA 按钮
 *
 * variant 决定视觉权重；type 决定 icon 与点击行为。
 *   - primary   金黄色，填充可用宽度
 *   - secondary 白底细描边
 * ──────────────────────────────────────────────────────────────────── */

interface ActionButtonProps {
  action: WorkAction;
  variant: "primary" | "secondary";
  onEmbedClick: () => void;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  action,
  variant,
  onEmbedClick,
}) => {
  /* 根据 type 选 icon：embed 用 ExternalLink（打开 demo），
     external 用 ArrowUpRight（跳走）；github label 走 brand icon */
  const isGithubLabel = /github|源码|仓库|repo/i.test(action.label);
  const Icon = isGithubLabel
    ? Github
    : action.type === "embed"
    ? ExternalLink
    : ArrowUpRight;

  const className = variant === "primary"
    ? "field-action flex-1"
    : "field-action secondary";

  if (action.type === "embed") {
    return (
      <button onClick={onEmbedClick} className={className}>
        <Icon className="w-4 h-4" strokeWidth={2.5} />
        {action.label}
      </button>
    );
  }

  return (
    <a
      href={action.url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <Icon className="w-4 h-4" strokeWidth={2.5} />
      {action.label}
    </a>
  );
};

export default AIApplication;
