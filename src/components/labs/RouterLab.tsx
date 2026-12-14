import React from "react";
import { Network, RotateCcw } from "lucide-react";
import { useListState } from "../../hooks/useListState";
import "./RouterLab.css";

// 教学用单层 MoE。用标量代替专家输出向量，示例分数经 Top-K 筛选后再做 softmax。
const tokens = [
  { text: "小船", scores: [1.8, 0.3, 1.1, 0.6], outputs: [2, 6, 8, 3] },
  { text: "驶过", scores: [0.5, 1.4, 0.7, 1.9], outputs: [4, 3, 7, 9] },
  { text: "白色的", scores: [1.6, 1.8, 0.2, 0.8], outputs: [8, 3, 6, 2] },
  { text: "灯塔", scores: [0.2, 0.4, 2.1, 1.1], outputs: [3, 6, 4, 8] },
];
const experts = ["A", "B", "C", "D"];

function route(scores: number[], k: number) {
  const order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
  const weights = scores.map((score, i) => order.indexOf(i) < k ? Math.exp(score) : 0);
  const sum = weights.reduce((a, b) => a + b);
  return weights.map(w => w / sum);
}

export default function RouterLab() {
  const [token, setToken] = useListState("moe-token", 0);
  const [count, setCount] = useListState("moe-count", 2);
  const { text, scores, outputs } = tokens[token];
  const weights = route(scores, count);
  const value = outputs.reduce((sum, output, index) => sum + output * weights[index], 0);
  return (
    <div className="lab-bench moe-lab">
      <div className="moe-heading">
        <Network aria-hidden /><strong>专家路由器</strong>
        <button onClick={() => { setToken(0); setCount(2); }}><RotateCcw size={15} />重置</button>
      </div>
      <div className="moe-choices" role="group" aria-label="选择输入词">
        {tokens.map(({ text }, i) => (
          <button key={text} onClick={() => setToken(i)} aria-pressed={token === i}>{text}</button>
        ))}
      </div>
      <div className="moe-flow">
        <div className="moe-in"><small>输入</small>{text}</div>
        <svg aria-hidden viewBox="0 0 100 200" preserveAspectRatio="none">
          {weights.map((weight, i) => {
            const y = i * 50 + 25;
            return (
              <path key={i} d={`M0 100 C14 100 8 ${y} 24 ${y} H76 C92 ${y} 86 100 100 100`}
                data-active={weight > 0} strokeWidth={weight ? 1.5 + weight * 3 : 1} />
            );
          })}
        </svg>
        <ul aria-label="专家权重">
          {weights.map((weight, i) => (
            <li key={i} data-active={weight > 0}>
              <span>
                {weight ? <>
                  <span className="sr-only">专家</span>{experts[i]} <span aria-hidden>→</span>
                  <span className="sr-only">输出</span> {outputs[i]}
                </> : "专家 " + experts[i]}
              </span>
              <b>{weight > 0 ? (weight * 100).toFixed(1) + "%" : "休息"}</b>
            </li>
          ))}
        </ul>
        <div className="moe-out" role="status" aria-atomic="true">
          <small>输出</small>{value.toFixed(2)}
        </div>
      </div>
      <div className="moe-equation">
        {weights.map((w, i) => w ? outputs[i] + " × " + (w * 100).toFixed(1) + "%" : "")
          .filter(Boolean).join(" + ")} ≈ <b>{value.toFixed(2)}</b>
      </div>
      <div className="moe-limit" role="group" aria-label="激活专家数">
        <strong>激活专家数</strong>
        {experts.map((name, i) => (
          <button key={name} onClick={() => setCount(i + 1)} aria-pressed={count === i + 1}>{i + 1}</button>
        ))}
      </div>
      <p>按示例分数选出前 {count} 位专家，再将各自的输出加权求和。示例用数字代替向量。</p>
    </div>
  );
}
