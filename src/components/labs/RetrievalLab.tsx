import React from "react";
import { Bot, Check, MessageCircle, RotateCcw } from "lucide-react";
import { useListState } from "../../hooks/useListState";
import "./RetrievalLab.css";

const questions = [
  { id: "boat", label: "早船到达", text: "早船能赶上灯塔开门吗？" },
  { id: "hours", label: "开放时间", text: "灯塔几点开门？" },
  { id: "ticket", label: "门票价格", text: "灯塔门票多少钱？" },
] as const;
type Topic = (typeof questions)[number]["id"];

const opens = 9 * 60;
const arrives = 8 * 60 + 40;
const clock = (minutes: number) =>
  [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, "0")).join(":");

const documents = [
  { id: 1, title: "开放公告", text: `灯塔每天 ${clock(opens)} 开门。`, opens },
  { id: 2, title: "船班表", text: `早船 ${clock(arrives)} 抵达灯塔。`, arrives },
  { id: 3, title: "领票指南", text: "灯塔门票在码头领取。" },
];
type Source = (typeof documents)[number];

// 用小词表演示关键词召回。每个不同的匹配词记一分，同分按资料编号排序。
const dictionary = ["灯塔", "开门", "早船", "门票"];
const splitTerms = new RegExp(`(${dictionary.join("|")})`);

function retrieve(question: string, limit: number) {
  const terms = dictionary.filter((word) => question.includes(word));
  const ranked = documents.map((doc) => ({
    ...doc, matches: terms.filter((word) => doc.text.includes(word)),
  }));
  return ranked.filter((doc) => doc.matches.length > 0)
    .sort((a, b) => b.matches.length - a.matches.length || a.id - b.id)
    .slice(0, limit);
}

function Citation({ source }: { source: Source }) {
  return <sup aria-label={`出处：${source.title}`}>[{source.id}]</sup>;
}

// 回答只读取召回的记录。命中“门票”不等于找到了价格。
function answer(topic: Topic, hits: Source[]) {
  if (!hits.length) return "检索已关闭，无法用岛上的资料核实答案。";
  if (topic === "ticket") {
    return <>领票指南<Citation source={hits[0]} />只写了去哪领票，无法确定价格。</>;
  }
  const notice = hits.find((doc) => doc.opens != null);
  if (notice?.opens == null) return "资料不足，无法确定开门时间。";
  if (topic === "hours") return <>灯塔每天 {clock(notice.opens)} 开门<Citation source={notice} />。</>;
  const boat = hits.find((doc) => doc.arrives != null);
  if (boat?.arrives == null) {
    return <>只知道 {clock(notice.opens)} 开门<Citation source={notice} />，还缺早船到达时间。</>;
  }
  const difference = notice.opens - boat.arrives;
  return <>
    {difference >= 0 ? "能" : "不能"}。早船 {clock(boat.arrives)} 到达<Citation source={boat} />，
    比灯塔 {clock(notice.opens)} 开门<Citation source={notice} />{difference >= 0 ? "早" : "晚"} {Math.abs(difference)} 分钟。
  </>;
}

export default function RetrievalLab() {
  const [topic, setTopic] = useListState<Topic>("retrieval-topic", "boat");
  const [enabled, setEnabled] = useListState("retrieval-enabled", true);
  const [limit, setLimit] = useListState("retrieval-limit", 2);
  const question = questions.find((q) => q.id === topic)!;
  const hits = retrieve(question.text, enabled ? limit : 0);

  return (
    <div className="lab-bench retrieval-lab">
      <div className="retrieval-heading">
        <MessageCircle aria-hidden size={23} />
        <strong>{question.text}</strong>
        <button type="button" aria-label="重置检索实验" onClick={() => {
          setTopic("boat");
          setEnabled(true);
          setLimit(2);
        }}>
          <RotateCcw aria-hidden size={15} /><span>重置</span>
        </button>
      </div>

      <div className="retrieval-topics" role="group" aria-label="切换问题">
        {questions.map((q) => (
          <button type="button" key={q.id} aria-pressed={topic === q.id} onClick={() => setTopic(q.id)}>
            {q.label}
          </button>
        ))}
      </div>

      <div className="retrieval-options">
        <button type="button" role="switch" aria-checked={enabled} onClick={() => setEnabled(!enabled)}>
          <span aria-hidden />检索资料
        </button>
        <div role="group" aria-label="最多取几篇资料">
          最多取
          {[1, 2].map((n) => (
            <button type="button" key={n} disabled={!enabled} aria-pressed={limit === n} onClick={() => setLimit(n)}>
              {n} 篇
            </button>
          ))}
        </div>
      </div>

      <ol className="retrieval-sources" aria-label="岛上资料库">
        {documents.map((doc) => {
          const hit = hits.find((item) => item.id === doc.id);
          return (
            <li key={doc.id} data-hit={Boolean(hit)}>
              <b>[{doc.id}]</b>
              <strong>{doc.title}</strong>
              <span>{hit
                ? <><Check aria-hidden size={14} />取用 · 匹配 {hit.matches.length} 词</>
                : enabled ? "未取用" : "未检索"}</span>
              <p>{doc.text.split(splitTerms).map((part, i) => hit?.matches.includes(part)
                ? <mark key={i}>{part}</mark> : part)}</p>
            </li>
          );
        })}
      </ol>

      <div className="retrieval-answer" role="status" aria-atomic="true">
        <Bot aria-hidden size={22} />
        <p key={`${topic}-${hits.length}`}><span className="sr-only">回答：</span>{answer(topic, hits)}</p>
      </div>
      <p className="retrieval-note">本地示例 · 按匹配词数排序，用模板回答</p>
    </div>
  );
}
