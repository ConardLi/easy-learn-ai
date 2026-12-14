/**
 * ConceptMap — AI 知视「全景视图」（地铁线路图 + 关联高亮）
 *
 * 设计意图（对应用户诉求：从哪开始 / 怎么学 / 学到什么 / 关联是什么）：
 *   1. 顶部学习路线卡可定位到对应的第一站
 *   2. 中部「地铁线路图」—— 每条彩色线就是一条学习顺序，从左往右、到头折返往下
 *   3. 把鼠标放到任意概念上（或点一下）—— 高亮它和别的概念的关联，按 6 种关系上色
 *   4. 点「打开讲解」—— 进入该概念的交互式讲解站
 *
 * 布局：蛇形折弯（boustrophedon）—— 按容器宽度排站，超出就折到下一行
 * 并反向往回走（圆角拐弯），长线自动盘起来，整张图宽度受控、不会无限拉长。
 *
 * 纯 SVG + React，无第三方图形库。
 */

import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  X,
} from "lucide-react";
import {
  ADJACENCY,
  GRAPH_NODES,
  LEARNING_LINES,
  lineById,
  NODES_BY_LINE,
  RECOMMENDED_START,
  RELATION_META,
  type GraphNode,
  type RelationType,
} from "../data/conceptGraphData";

/* ── 布局常量 ── */
const PILL_H = 44;
const HUB_H = 48;

/** 估算 station 宽度（中文字宽 ~15，英文 ~8） */
const estWidth = (label: string): number => {
  let w = 0;
  for (const ch of label) w += /[\x00-\xff]/.test(ch) ? 8 : 15;
  return Math.max(80, w + 30);
};

interface Placed extends GraphNode {
  cx: number;
  cy: number;
  w: number;
  h: number;
  lineColor: string;
}

interface LineLayout {
  id: string;
  name: string;
  startHint: string;
  color: string;
  yTop: number;
  bandH: number;
  /** 该线节点中心点序列（用于画地铁折线） */
  path: { cx: number; cy: number }[];
}

const ConceptMap: React.FC<{
  /** 点击「打开讲解」时回调概念 id，由父组件负责跳转 */
  onSelectConcept: (id: string) => void;
}> = ({ onSelectConcept }) => {
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dockLeft, setDockLeft] = useState(false);
  const [width, setWidth] = useState(1160);
  const mapRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<SVGElement | HTMLButtonElement | null>(null);
  const hasSelection = selectedId !== null;
  const displayId = selectedId ?? hoverId;
  const compact = width < 900;

  useLayoutEffect(() => {
    const container = mapRef.current!;
    const measure = () => {
      if (container.clientWidth) setWidth(container.clientWidth);
    };
    measure();
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const panel = dialogRef.current;
    if (!panel || !hasSelection) return;
    const trigger = triggerRef.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    panel.showModal();
    return () => {
      root.style.overflow = overflow;
      panel.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [hasSelection]);

  useLayoutEffect(() => {
    if (!detailRef.current) return;
    detailRef.current.scrollTop = 0;
    dialogRef.current?.querySelector("h3")?.focus({ preventScroll: true });
  }, [selectedId]);

  const openConcept = (id: string, trigger: SVGElement | HTMLButtonElement) => {
    // 宽屏面板放到所选站点的另一侧，窄屏展示在屏幕下方。
    triggerRef.current = trigger;
    trigger.focus({ preventScroll: true });
    setDockLeft(trigger.getBoundingClientRect().left > window.innerWidth / 2);
    setSelectedId(id);
  };

  const jumpToLine = (line: string) => {
    const first = mapRef.current?.querySelector<SVGGElement>(`[data-line="${line}"]`);
    if (!first) return;
    first.focus({ preventScroll: true });
    const top = first.getBoundingClientRect().top + window.scrollY - 140;
    window.scrollTo({
      top,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  /* 蛇形折弯布局：算出每个节点坐标 + 每条线的条带与折线 */
  const { placed, byId, lineLayouts, height } = useMemo(() => {
    const map = new Map<string, Placed>();
    const list: Placed[] = [];
    const layouts: LineLayout[] = [];
    const labelWidth = compact ? 0 : 156;
    const available = width - labelWidth - 8;
    const cols = Math.min(6, Math.max(1, Math.floor(available / (width < 352 ? 124 : 172))));
    const pitch = available / cols;
    const rowGap = compact ? 68 : 82;
    const padTop = compact ? 46 : 24;

    let cursorY = 8;
    LEARNING_LINES.forEach((line) => {
      const lineNodes = NODES_BY_LINE[line.id] ?? [];
      const len = lineNodes.length;
      const rows = Math.max(1, Math.ceil(len / cols));
      const firstRowY = cursorY + padTop + HUB_H / 2;
      const path: { cx: number; cy: number }[] = [];

      lineNodes.forEach((node, i) => {
        const row = Math.floor(i / cols);
        const colInRow = i % cols;
        // 蛇形：偶数行从左到右，奇数行从右到左（折返处同列 → 竖直连接）
        const col = row % 2 === 0 ? colInRow : cols - 1 - colInRow;
        const cx = labelWidth + 4 + (col + 0.5) * pitch;
        const cy = firstRowY + row * rowGap;
        const w = Math.min(estWidth(node.label), pitch - 18);
        const p: Placed = {
          ...node,
          cx,
          cy,
          w,
          h: node.hub ? HUB_H : PILL_H,
          lineColor: line.color,
        };
        map.set(node.id, p);
        list.push(p);
        path.push({ cx, cy });
      });

      const bandH = padTop + (rows - 1) * rowGap + HUB_H + 22;
      layouts.push({
        id: line.id,
        name: line.name,
        startHint: line.startHint,
        color: line.color,
        yTop: cursorY,
        bandH,
        path,
      });
      cursorY += bandH;
    });

    return {
      placed: list,
      byId: map,
      lineLayouts: layouts,
      height: cursorY + 12,
    };
  }, [width, compact]);

  /* 当前高亮节点的邻居集合（含关系类型） */
  const neighbors = useMemo(() => {
    if (!displayId) return null;
    const m = new Map<string, RelationType>();
    (ADJACENCY[displayId] ?? []).forEach((n) => m.set(n.id, n.type));
    return m;
  }, [displayId]);

  const isDimmed = (id: string): boolean => {
    if (!displayId) return false;
    return id !== displayId && !neighbors?.has(id);
  };

  const selectedNode = selectedId ? byId.get(selectedId) : null;

  /* 选中节点的关联，按关系类型分组（用于侧面板） */
  const groupedRelations = useMemo(() => {
    if (!selectedId) return [];
    const groups = new Map<RelationType, { id: string; label: string }[]>();
    (ADJACENCY[selectedId] ?? []).forEach(({ id, type }) => {
      const n = byId.get(id);
      if (!n) return;
      if (!groups.has(type)) groups.set(type, []);
      groups.get(type)!.push({ id, label: n.label });
    });
    return Array.from(groups.entries());
  }, [selectedId, byId]);

  return (
    <div>
      {/* ───────── 引导文案 ───────── */}
      <div className="max-w-3xl mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white border-2 border-ink rounded-full shadow-stamp font-sans font-semibold text-[12px] text-ink mb-5">
          <Sparkles className="w-3.5 h-3.5 text-coral" strokeWidth={2.5} />
          全景视图 · 知视图谱
        </div>
        <h2 className="font-display font-extrabold text-[28px] md:text-[36px] leading-[1.15] text-ink">
          {placed.length} 个概念，{lineLayouts.length} 条学习路线
        </h2>
        <p className="font-sans text-[15px] md:text-[16px] leading-[1.7] text-ink/70 mt-4">
          选择一条路线，从第一站沿彩色连线往下读。点选概念可以查看关联，或打开讲解。
          初次接触大模型，建议从 <StartTag onSelect={openConcept} /> 开始。
        </p>
      </div>

      {/* ───────── 学习路线快捷入口 ───────── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-8">
        {LEARNING_LINES.map((line) => (
          <button
            type="button"
            key={line.id}
            aria-label={`定位到${line.name}第一站`}
            onClick={() => jumpToLine(line.id)}
            className="group text-left bg-white border-2 border-ink rounded-2xl p-3 sm:p-4 shadow-stamp hover:bg-butter-tint transition-colors"
          >
            <span className="font-display font-extrabold text-sm sm:text-base text-ink flex items-center gap-2">
              <span
                className="shrink-0 w-3 h-3 rounded-full border border-ink"
                style={{ backgroundColor: line.color }}
              />
              {line.name}
            </span>
            <span className="hidden sm:block text-[13px] leading-relaxed text-ink-secondary mt-1.5">
              {line.blurb}
            </span>
            <span className="text-xs font-semibold text-ink-secondary mt-2 flex items-center gap-2">
              {NODES_BY_LINE[line.id]?.length ?? 0} 站
              <span className="hidden sm:inline">{line.startHint}</span>
              <ArrowRight className="ml-auto w-4 h-4 motion-safe:group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>
        ))}
      </div>

      {/* ───────── 地铁线路图 ───────── */}
      <div className="relative">
        <div ref={mapRef} className="overflow-hidden rounded-3xl border-2 border-ink bg-cream shadow-stamp">
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="block w-full"
            role="group"
            aria-label="AI 概念关联图"
          >
            {/* 行背景条纹 + 行标题 */}
            {lineLayouts.map((ln, li) => (
              <g key={`band-${ln.id}`}>
                <rect
                  x={0}
                  y={ln.yTop}
                  width={width}
                  height={ln.bandH}
                  fill={li % 2 === 0 ? "#FFFFFF" : "#FBF7EE"}
                  opacity={0.55}
                />
                <rect
                  x={14}
                  y={ln.yTop + (compact ? 16 : ln.bandH / 2 - 7)}
                  width={14}
                  height={14}
                  rx={4}
                  fill={ln.color}
                  stroke="#241C15"
                  strokeWidth={1.5}
                />
                <text
                  x={36}
                  y={ln.yTop + (compact ? 28 : ln.bandH / 2 - 2)}
                  fontSize={13}
                  fontWeight={800}
                  fill="#241C15"
                >
                  {ln.name}
                </text>
                <text
                  x={compact ? width - 14 : 36}
                  y={ln.yTop + (compact ? 28 : ln.bandH / 2 + 15)}
                  textAnchor={compact ? "end" : "start"}
                  fontSize={11}
                  fill="#241C15"
                  opacity={0.7}
                >
                  {compact ? `${ln.path.length} 站` : ln.startHint}
                </text>
              </g>
            ))}

            {/* 地铁折线（蛇形拐弯）—— 圆角连接同线各站 */}
            {lineLayouts.map((ln) => {
              if (ln.path.length < 2) return null;
              const d =
                `M ${ln.path[0].cx} ${ln.path[0].cy} ` +
                ln.path
                  .slice(1)
                  .map((p) => `L ${p.cx} ${p.cy}`)
                  .join(" ");
              return (
                <path
                  key={`metro-${ln.id}`}
                  d={d}
                  fill="none"
                  stroke={ln.color}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={displayId ? 0.12 : 0.5}
                />
              );
            })}

            {/* 关联高亮曲线（仅 hover/选中时）—— 跨线关系 */}
            {displayId &&
              neighbors &&
              Array.from(neighbors.entries()).map(([nid, type]) => {
                const a = byId.get(displayId);
                const b = byId.get(nid);
                if (!a || !b) return null;
                const meta = RELATION_META[type];
                const midX = (a.cx + b.cx) / 2;
                const midY = (a.cy + b.cy) / 2;
                const dist = Math.hypot(a.cx - b.cx, a.cy - b.cy);
                const cpY = midY - Math.min(compact ? 50 : 90, dist * 0.28 + 24);
                return (
                  <path
                    key={`rel-${nid}`}
                    d={`M ${a.cx} ${a.cy} Q ${midX} ${cpY} ${b.cx} ${b.cy}`}
                    fill="none"
                    stroke={meta.color}
                    strokeWidth={2.5}
                    strokeDasharray={meta.dashed ? "6 5" : undefined}
                    opacity={0.85}
                  />
                );
              })}

            {/* 站点 */}
            {placed.map((p) => {
              const dimmed = isDimmed(p.id);
              const isActive = p.id === displayId;
              const relType = neighbors?.get(p.id);
              const ringColor = isActive
                ? p.lineColor
                : relType
                  ? RELATION_META[relType].color
                  : null;
              const isStart = p.id === RECOMMENDED_START;
              const lines = estWidth(p.label) > p.w + 6 ? p.label.split(" ") : [p.label];
              return (
                <g
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  aria-label={p.label}
                  aria-haspopup="dialog"
                  data-line={p.line}
                  transform={`translate(${p.cx} ${p.cy})`}
                  opacity={dimmed ? 0.35 : 1}
                  className="cursor-pointer motion-safe:transition-opacity scroll-mt-28"
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") setHoverId(p.id); }}
                  onPointerLeave={() => setHoverId(null)}
                  onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setHoverId(p.id); }}
                  onBlur={() => setHoverId(null)}
                  onClick={(e) => openConcept(p.id, e.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (!e.repeat) openConcept(p.id, e.currentTarget);
                    }
                  }}
                >
                  {isStart && !displayId && (
                    <rect
                      x={-p.w / 2 - 6}
                      y={-p.h / 2 - 6}
                      width={p.w + 12}
                      height={p.h + 12}
                      rx={(p.h + 12) / 2}
                      fill="none"
                      stroke={p.lineColor}
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      opacity={0.7}
                    />
                  )}
                  {ringColor && (
                    <rect
                      x={-p.w / 2 - 4}
                      y={-p.h / 2 - 4}
                      width={p.w + 8}
                      height={p.h + 8}
                      rx={(p.h + 8) / 2}
                      fill="none"
                      stroke={ringColor}
                      strokeWidth={3}
                    />
                  )}
                  <rect
                    x={-p.w / 2}
                    y={-p.h / 2}
                    width={p.w}
                    height={p.h}
                    rx={p.h / 2}
                    fill={p.hub ? "#241C15" : "#FFFFFF"}
                    stroke="#241C15"
                    strokeWidth={2}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={p.hub ? 14 : 12.5}
                    fontWeight={p.hub ? 800 : 600}
                    fill={p.hub ? "#FFFFFF" : "#241C15"}
                  >
                    {lines.map((line, index) => (
                      <tspan key={index} x={0} y={(index - (lines.length - 1) / 2) * 15}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 选中详情面板 */}
        {selectedNode && (
          <dialog
            ref={dialogRef}
            aria-label={`${selectedNode.label} · 概念关联`}
            onCancel={(event) => {
              event.preventDefault();
              setSelectedId(null);
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) setSelectedId(null);
            }}
            className={`fixed inset-0 w-full max-w-none h-[100dvh] max-h-none m-0 p-3 md:p-6 flex items-end md:items-center justify-center text-ink bg-transparent backdrop:bg-ink/25 ${
              dockLeft ? "md:justify-start" : "md:justify-end"
            }`}
          >
            <div className="relative flex flex-col w-full max-w-[380px] max-h-[min(640px,85dvh)] bg-white border-2 border-ink rounded-[20px] shadow-stamp overflow-hidden motion-safe:animate-[enterFade_160ms_ease-out_both]">
              <div className="shrink-0 pl-5 pt-4 pb-2 pr-14">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="关闭"
                  className="absolute z-10 top-2 right-2 w-11 h-11 grid place-items-center rounded-full bg-white hover:bg-cream transition-colors"
                >
                  <X className="w-5 h-5" strokeWidth={2.5} />
                </button>
                <div
                  className="inline-flex items-center gap-2 text-xs font-semibold text-ink-secondary mb-3"
                >
                  <span className="w-3 h-3 rounded-full border border-ink" style={{ backgroundColor: selectedNode.lineColor }} />
                  {lineById[selectedNode.line]?.tag ?? selectedNode.category}
                </div>
                <h3 tabIndex={-1} className="font-display font-extrabold text-2xl text-ink leading-tight focus:outline-none">
                  {selectedNode.label}
                </h3>
              </div>
              <div ref={detailRef} className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-5">
                {selectedNode.desc && (
                  <p className="text-sm leading-relaxed text-ink-secondary mt-2">
                    {selectedNode.desc}
                  </p>
                )}

                {groupedRelations.length > 0 ? (
                  <div className="mt-5 space-y-4">
                    {groupedRelations.map(([type, items]) => {
                      const meta = RELATION_META[type];
                      return (
                        <div key={type}>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: meta.color }}
                            />
                            <span className="font-semibold text-[13px] text-ink-secondary">
                              {meta.label}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {items.map((it) => (
                              <button
                                key={it.id}
                                type="button"
                                onClick={() => setSelectedId(it.id)}
                                className="inline-flex items-center min-h-11 md:min-h-9 px-3 py-1 bg-cream border border-ink rounded-full text-[13px] font-medium text-ink hover:bg-butter transition-colors"
                              >
                                {it.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="font-sans text-[13px] text-ink/55 mt-4">
                    这个概念暂时没标注关联。
                  </p>
                )}
              </div>
              <div className="shrink-0 p-4 border-t border-ink/15 bg-cream">
                <button
                  type="button"
                  onClick={() => onSelectConcept(selectedNode.id)}
                  className="group w-full min-h-11 inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-ink text-white border-2 border-ink rounded-full font-bold text-sm hover:bg-ink-secondary transition-colors"
                >
                  打开《{selectedNode.label}》讲解
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={2.5}
                  />
                </button>
              </div>
            </div>
          </dialog>
        )}
      </div>

      {/* ───────── 关系图例 ───────── */}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="font-sans font-semibold text-[12px] text-ink/55">
          关联线图例
        </span>
        {(Object.keys(RELATION_META) as RelationType[]).map((t) => {
          const meta = RELATION_META[t];
          return (
            <span
              key={t}
              className="inline-flex items-center gap-1.5 font-sans text-[12px] text-ink/70"
            >
              <svg width={22} height={8}>
                <line
                  x1={0}
                  y1={4}
                  x2={22}
                  y2={4}
                  stroke={meta.color}
                  strokeWidth={2.5}
                  strokeDasharray={meta.dashed ? "5 4" : undefined}
                />
              </svg>
              {meta.label}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** 推荐起点小药丸（与图上发光起点同色） */
const StartTag: React.FC<{
  onSelect: (id: string, trigger: HTMLButtonElement) => void;
}> = ({ onSelect }) => {
  const node = GRAPH_NODES.find((n) => n.id === RECOMMENDED_START);
  const line = LEARNING_LINES.find((l) => l.id === node?.line);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`从 ${node?.label ?? "LLM"} 开始`}
      onClick={(event) => onSelect(RECOMMENDED_START, event.currentTarget)}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-ink font-bold text-sm text-ink bg-white hover:bg-butter transition-colors align-middle"
    >
      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: line?.color }} />
      {node?.label ?? "LLM"}
    </button>
  );
};

export default ConceptMap;
