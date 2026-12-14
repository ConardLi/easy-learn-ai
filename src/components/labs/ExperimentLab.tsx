import React, { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Bot, BookOpen, ChevronLeft, ChevronRight, FlaskConical,
  Network, PenTool, Search, SlidersHorizontal, Thermometer,
} from "lucide-react";
import { islands } from "../../data/islands";
import { useInView } from "../../hooks/useInView";
import { useListState } from "../../hooks/useListState";
import { scrollToContent } from "../../utils/scrollToContent";
import "./ExperimentLab.css";

// 一座岛对应一个实验。只有当前面板挂载时才下载它的脚本和样式。
const catalog = {
  library: {
    label: "温度采样", Icon: Thermometer, lesson: "llm", read: "大模型怎么生成文字",
    title: ["调高温度，", "AI 会怎么接话？"],
    hint: "把滑杆拉到两端，各抽 100 次。对比两次结果，哪一种温度下更容易抽到「月球」？",
    Panel: lazy(() => import("./SamplingLab")),
  },
  studio: {
    label: "提示词", Icon: PenTool, lesson: "prompt", read: "怎么写好提示词",
    title: ["同一个问题，", "换个问法呢？"],
    hint: "给同一个问题换一位读者，或把一句话改成三个步骤。看看示例回答怎么变，再复制提示词自己试试。",
    Panel: lazy(() => import("./PromptLab")),
  },
  observatory: {
    label: "MoE 路由", Icon: Network, lesson: "moe", read: "混合专家模型如何分工",
    title: ["一个词，", "交给谁来处理？"],
    hint: "选一个词，再改变参与计算的专家数量。沿着高亮的连线，看看路由器选了谁，怎样分配权重。",
    Panel: lazy(() => import("./RouterLab")),
  },
  port: {
    label: "Agent 工具", Icon: Bot, lesson: "agent-loop", read: "Agent 如何循环调用工具",
    title: ["Agent 怎么选", "下一步行动？"],
    hint: "帮小机器人把包裹送到灯塔。先查航线，再安排运输，最后确认签收。顺序打乱会发生什么？",
    Panel: lazy(() => import("./AgentLab")),
  },
  base: {
    label: "模型量化", Icon: SlidersHorizontal, lesson: "quantization", read: "模型量化如何节省空间",
    title: ["模型变小了，", "精度差多少？"],
    hint: "在 2 位和 8 位之间切换，看看能省多少空间。点一下任意一组柱子，对比压缩前后的数值。",
    Panel: lazy(() => import("./QuantizationLab")),
  },
  lighthouse: {
    label: "RAG 检索", Icon: Search, lesson: "rag", read: "检索增强生成的原理",
    title: ["有了 RAG，", "AI 就能答对吗？"],
    hint: "把检索上限从 2 篇改成 1 篇，看看回答缺了哪条证据。再问问票价，找到相关资料就一定能答对吗？",
    Panel: lazy(() => import("./RetrievalLab")),
  },
};

export const experiments = islands.map(island => ({
  island, ...catalog[island.id],
}));

const storageKey = "easy-ai.experiment.v1";

// 新学习方向优先。相同方向再次访问则轮换，从图解返回使用该历史页的选择。
function recommend(related: number) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    const previous = experiments.findIndex(e => e.island.id === saved?.last);
    if (previous >= 0) {
      if (related >= 0 && saved.related !== islands[related].id && related !== previous) return related;
      return (previous + 1) % experiments.length;
    }
  } catch { /* 禁用浏览器存储时依然能直接切换。 */ }
  return related >= 0 ? related : Math.max(0, experiments.findIndex(e => e.island.id === "observatory"));
}

export function useExperiment(related: number) {
  const [initial] = useState(() => recommend(related));
  return useListState("experiment", initial);
}

class PanelBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? (
      <div role="alert" className="lab-bench lab-pending">
        这个实验暂时打不开。可以先试试其他实验，或重新加载页面。
        <button type="button" onClick={() => window.location.reload()}>重新加载</button>
      </div>
    ) : this.props.children;
  }
}

type Props = { active: number; onSwitch: (index: number) => void; related: number };

export default function ExperimentLab({ active, onSwitch, related }: Props) {
  const { title, hint, read, island, Panel, lesson, label } = experiments[active];
  const [section, visible] = useInView<HTMLElement>({ threshold: 0, rootMargin: "0px 0px -80px" });

  useEffect(() => {
    if (!visible) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ last: island.id, related: islands[related]?.id }));
    } catch { /* 仅保留当前页面的选择。 */ }
  }, [visible, island, related]);

  const step = (offset: number) => onSwitch((active + offset + experiments.length) % experiments.length);
  function nextFromBottom() {
    step(1);
    section.current?.focus({ preventScroll: true });
    scrollToContent(section.current);
  }

  return (
    <section ref={section} className="experiment-lab" id="experiment" tabIndex={-1} aria-labelledby="lab-title">
      <div className="site-width">
        <div className="lab-heading">
          <h2 id="lab-title" className="font-display"><FlaskConical aria-hidden />AI 互动实验室</h2>
          <div className="lab-step">
            <button type="button" aria-label="上一个实验" onClick={() => step(-1)}><ChevronLeft /></button>
            <span aria-hidden>{active + 1} / {experiments.length}</span>
            <button type="button" aria-label="下一个实验" onClick={() => step(1)}><ChevronRight /></button>
          </div>
        </div>
        <div className="lab-picker" role="group" aria-label="选择互动实验">
          {experiments.map(({ Icon, label, island }, i) => (
            <button type="button" key={island.id} aria-pressed={i === active} onClick={() => onSwitch(i)}>
              <Icon aria-hidden />{label}
            </button>
          ))}
        </div>
        <div className="lab-grid">
          <div className="lab-intro" key={island.id}>
            <div className="lab-source">
              <img src={island.art} alt="" width="80" height="80" loading="lazy" />
              <span>{island.name}</span>
            </div>
            <h3 aria-live="polite">{title[0]}<br />{title[1]}</h3>
            <p>{hint}</p>
          </div>
          <div className="lab-workspace" role="region" aria-label={label + "实验"}>
            <PanelBoundary key={island.id}>
              <Suspense fallback={<div className="lab-bench lab-pending" role="status">正在准备实验…</div>}>
                {visible ? <Panel /> : <div className="lab-bench lab-pending" aria-hidden />}
              </Suspense>
            </PanelBoundary>
          </div>
          <div className="lab-links">
            <Link to={"/ai-knowledge/" + lesson} state={{ from: "/" }}>
              <BookOpen aria-hidden />图解 · {read}<ArrowRight aria-hidden />
            </Link>
            <button type="button" onClick={nextFromBottom}>
              下一个实验 · {experiments[(active + 1) % experiments.length].label}<ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
