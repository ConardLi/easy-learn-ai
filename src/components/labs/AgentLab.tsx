import React from "react";
import { ArrowRight, Check, FileCheck2, Map, Package, Plane, RotateCcw, Ship, X } from "lucide-react";
import { useListState } from "../../hooks/useListState";
import "./AgentLab.css";

const tools = [
  { id: "map", name: "查航线", Icon: Map },
  { id: "ship", name: "派船", Icon: Ship },
  { id: "plane", name: "派飞机", Icon: Plane },
  { id: "receipt", name: "查签收", Icon: FileCheck2 },
] as const;
type Tool = typeof tools[number];
type Game = {
  bySea: boolean;
  step: number;
  attempts: number;
  error?: [string, string];
};
const initial: Game = { bySea: false, step: 0, attempts: 0 };
const goals = ["找出哪条航线可用", "选一种方式送包裹", "确认灯塔收到包裹"];

// 工具返回的航线和运单号，分别作为后两步的输入。
function plan(bySea: boolean) {
  const route = bySea ? "B线" : "A线";
  const ticket = bySea ? "S28" : "P16";
  return [
    { tool: "map", call: "查航线(灯塔)", result: route + (bySea ? "仅限海运" : "仅限空运") },
    { tool: bySea ? "ship" : "plane", call: (bySea ? "派船" : "派飞机") + "(" + route + ")", result: "运单号 " + ticket },
    { tool: "receipt", call: "查签收(" + ticket + ")", result: "灯塔已签收" },
  ];
}

function invoke(game: Game, tool: Tool): Game {
  if (game.step >= goals.length) return game;
  const { step, bySea } = game;
  const actions = plan(bySea);
  const attempts = game.attempts + 1;
  if (tool.id === actions[step].tool) return { bySea, attempts, step: step + 1 };
  let error: Game["error"];
  if (tool.id === "receipt") error = ["查签收(?)", "还没有运单号"];
  else if (tool.id === "map") error = [actions[0].call, "已查过航线"];
  else if (step === 0) error = [tool.name + "(?)", "请先查航线"];
  else if (step === 2) error = [tool.name, "已发货，无需重发"];
  else error = [tool.name + (bySea ? "(B线)" : "(A线)"), bySea ? "飞机停飞，改派船" : "船停航，改派飞机"];
  return { ...game, attempts, error };
}

export default function AgentLab() {
  const [game, setGame] = useListState<Game>("agent-game", initial);
  const { bySea, step, attempts, error } = game;
  const actions = plan(bySea);
  const done = step === goals.length;
  const previous = actions[step - 1];
  const feedback = error || (previous && [previous.call, previous.result]);
  return (
    <div className="lab-bench agent-lab">
      <div className="agent-header">
        <Package size={21} aria-hidden />送包裹到灯塔
        <button type="button" onClick={() => setGame({ ...initial, bySea })}>
          <RotateCcw size={15} aria-hidden />重置
        </button>
      </div>
      <Harbor bySea={bySea} step={step} />
      <div className="agent-tools" role="group" aria-label="选择要调用的工具" data-done={done}>
        {done && <strong>送达！共调用 {attempts} 次</strong>}
        {tools.map(tool => {
          if (done && tool.id !== "receipt") return null;
          const Icon = done ? RotateCcw : tool.Icon;
          return (
            <button type="button" key={tool.id} onClick={() => done
              ? setGame({ ...initial, bySea: !bySea })
              : setGame(current => invoke(current, tool))}>
              <Icon size={21} aria-hidden />{done ? "换条航线" : tool.name}
            </button>
          );
        })}
      </div>
      <div className="agent-columns" aria-hidden><span>调用工具</span><span>返回结果</span></div>
      <ol className="agent-log" aria-label="任务步骤">
        {goals.map((goal, i) => {
          const success = i < step;
          const failed = i === step && error;
          const entry = success ? [actions[i].call, actions[i].result] : failed;
          return (
            <li key={i} aria-current={i === step ? "step" : undefined}
              data-state={success ? "ok" : failed ? "error" : i === step ? "active" : "pending"}>
              <span className="agent-number" aria-hidden>{success ? <Check /> : failed ? <X /> : i + 1}</span>
              {entry ? <>
                <span>{entry[0]}</span>
                <ArrowRight aria-label="返回" size={15} />
                <strong>{entry[1]}</strong>
              </> : <span className="agent-goal">{goal}</span>}
            </li>
          );
        })}
      </ol>
      <div role="status" aria-atomic="true" className="agent-hint">
        {feedback && <span className="sr-only">第 {attempts} 次调用，{feedback[0]}，返回{feedback[1]}。</span>}
        <span key={attempts}>{done ? "从航线到运单号，每一步都用上了上一步的结果。" :
          step === 0 ? "点选工具，帮机器人找到去灯塔的路。" :
          step === 1 ? "把查到的航线交给合适的运输工具。" :
          "有了运单号，就能查询包裹是否送达。"}</span>
      </div>
    </div>
  );
}

function Harbor({ bySea, step }: Pick<Game, "bySea" | "step">) {
  return (
    <div className="agent-scene" aria-hidden>
      <svg viewBox="0 0 480 124" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="280" cy="31" r="21" fill="#ffcf53" stroke="none" />
        <path fill="#fff" stroke="none" d="M248 49q1-9 13-8 9-23 30-6 19-2 21 14ZM21 33q2-10 14-8 9-18 25-4 13-1 16 12Z" />
        <path d="M169 21q6-2 9 4 4-7 11-5m9-11q4 0 6 3 2-4 7-4" />
        <path fill="#aad9c4" stroke="none" d="M0 58Q30 37 86 62l33-17 52 29h128l53-25 27 8 67-26 34 14v37H0Z" />
        <path fill="#a0e1e1" stroke="none" d="M0 76h480v48H0Z" />
        <path stroke="#fff" strokeWidth="3" d="M18 115h29m11-1h6m106 0h13m61-25h21m5 0h4m9 27h27m100-1h39" />
        <path fill="#47966b" d="M0 87V65q8-12 23-7 21-30 40 9 21-5 35 20ZM353 92q15-40 45-31 27-40 48 0 17-8 34 7v24Z" />
        <path fill="#ffda8b" d="M305 100q23-20 70-20h105v20Z" />
        <path fill="#208469" d="m418 84 12-21h-6l10-19h-4l9-19 12 19h-6l10 19h-5l12 21ZM401 88l9-19h-4l10-20 11 20h-5l9 19Z" />
        {/* 灯塔 */}
        {step === 3 && <path className="agent-beam" fill="#ffdc62" stroke="none" d="M376 29 229 3v61l147-28Z" />}
        <path fill="#fffaf0" d="m358 89 8-49h23l9 49Z" />
        <path fill="#ff835f" d="M364 54h28l2 13h-32Zm3-14V24h21v16Zm-6-16 16-14 17 14Zm-1 16h35v5h-35Z" />
        <path d="M377 9V5m0 46v5" />
        <path fill={step === 3 ? "#ffda55" : "#fffcf4"} d="M371 24h12v16h-12Z" />
        <path fill="#1f6f63" d="M372 89V78a6 6 0 0 1 12 0v11Z" />
        {/* 码头与小机器人 */}
        <path fill="#c79764" d="M32 96h11v9H32zm74 0h10v9h-10zm36 0h10v9h-10z" />
        <path fill="#f2bd82" d="M0 89h160v8H0" />
        <path d="M66 79q-13-1-15-12m53 11q12 3 15-11M75 81v6m19-6v6" strokeWidth="5" />
        <rect x="65" y="60" width="39" height="25" rx="9" fill="#ffce4f" />
        <path d="M85 39V26" />
        <circle cx="85" cy="26" r="4" fill="#ff835f" />
        <rect x="56" y="35" width="58" height="36" rx="14" fill="#fffdf4" />
        <rect x="64" y="42" width="43" height="22" rx="10" fill="#173e34" />
        <path stroke="#fffdf4" strokeWidth="3.5" d={step === 3 ? "M75 54q3-6 6 0m11 0q3-6 6 0" : "M78 50v5m17-5v5"} />
        <path className="agent-route" data-active={step > 0} strokeDasharray="4 7"
          d={bySea && step > 0 ? "M152 82Q238 103 324 82" : "M152 72Q238 -8 324 72"} />
        <g className="agent-parcel" data-mode={step < 2 ? "dock" : bySea ? "ship" : "plane"}>
          <path fill="#ffcb52" d="M129 67h25v22h-25Z" />
          <path fill="#fff3cd" d="M138 67h7v9h-7Z" />
          <path d="M133 84h6" />
          {step >= 2 && (bySea
            ? <path className="agent-transit" fill="#ff865e" d="M115 84h54l-9 12h-36Z" />
            : <path className="agent-transit" fill="#fffaf0" d="M117 90h49q12 0 0-8h-16l-13-10h-8l8 10h-15l-7-7h-6Z" />
          )}
        </g>
        {step === 3 && <g className="agent-stamp">
          <circle cx="337" cy="62" r="12" fill="#0c7661" />
          <path d="m332 62 4 4 7-8" stroke="#fff" strokeWidth="3" />
        </g>}
      </svg>
    </div>
  );
}
