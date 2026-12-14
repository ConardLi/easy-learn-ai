import React, { useState } from "react";
import { Check, Copy, PenTool, RotateCcw } from "lucide-react";
import { useListState } from "../../hooks/useListState";
import "./PromptLab.css";

// 同一个知识点分别用生活语言和物理术语表达，格式单独控制。
const questions = [
  {
    title: "船为什么能浮起来？",
    short: "船的浮力",
    replies: [
      ["船放进水里，会把一些水挤到旁边", "水也会向上托住船", "当水向上托的力和船的重量一样大时，船就浮稳了"],
      ["船体浸入水中，排开一定体积的水", "根据阿基米德原理，浮力等于排开水的重力", "当浮力与船的总重力平衡，船就能漂浮"],
    ],
  },
  {
    title: "白天的天空为什么是蓝色的？",
    short: "天空的颜色",
    replies: [
      ["阳光里藏着很多种颜色", "空气里的小颗粒更容易把蓝光向四面八方散开", "从各个方向都有蓝光跑进眼睛，天空看起来就蓝了"],
      ["太阳光包含多种波长的可见光", "大气分子对短波蓝光的瑞利散射比对红光强", "结合太阳光谱和人眼的颜色敏感度，晴空主要呈蓝色"],
    ],
  },
];
const controls = [
  { label: "问题", choices: questions.map(q => q.short) },
  { label: "读者", choices: ["小学生", "物理系学生"] },
  { label: "格式", choices: ["一句话", "分成三步"] },
];
const initial = [0, 0, 0];

export default function PromptLab() {
  const [values, setValues] = useListState("prompt-options", initial);
  const [copied, setCopied] = useState("");
  const [topic, audience, steps] = values;
  const { title, replies } = questions[topic];
  const reader = controls[1].choices[audience];
  const format = steps ? "分三步" : "用一句话";
  const prompt = `请${format}向${reader}解释「${title}」`;
  const reply = replies[audience];

  function update(next: number[]) {
    setCopied("");
    setValues(next);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(prompt);
    } catch {
      setCopied("manual");
    }
  }

  return (
    <div className="lab-bench prompt-lab">
      <div className="prompt-heading">
        <PenTool aria-hidden /><strong>拼一条提示词</strong>
        <button onClick={() => update(initial)}><RotateCcw size={15} />重置</button>
      </div>
      <div className="prompt-options">
        {controls.map(({ label, choices }, row) => (
          <div role="group" aria-label={label} key={label}>
            <span>{label}</span>
            {choices.map((choice, i) => (
              <button key={choice} aria-pressed={values[row] === i}
                onClick={() => update(values.map((value, index) => index === row ? i : value))}>
                {choice}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="prompt-current">
        <p>请<mark>{format}</mark>向<mark>{reader}</mark>解释「{title}」</p>
        <button onClick={copy} aria-label="复制提示词" title="复制提示词">
          {copied === prompt ? <Check /> : <Copy />}
        </button>
      </div>
      <div role="status" className="prompt-feedback">
        {copied === "manual" ? "请选中上面的提示词，手动复制。" : copied === prompt ? "提示词已复制" : ""}
      </div>
      <div className="prompt-preview" aria-live="polite" aria-atomic="true">
        <div><img src="/imgs/guide/buddy.svg" alt="" width="32" height="28" />预设回答示例</div>
        {steps ? <ol>{reply.map(line => <li key={line}>{line}。</li>)}</ol> : <p>{reply.join("，")}。</p>}
      </div>
    </div>
  );
}
