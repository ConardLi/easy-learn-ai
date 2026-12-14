import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ReadingTools } from "../components/LearningShelf";
import { aiKnowledgeConceptData, lineById } from "../data/aiKnowledgeConceptData";
import { findKnowledgeItemById, isConceptItem } from "../data/knowledgeLookup";

export default function AIKnowledgeDetail() {
  const { id } = useParams();
  const item = id && findKnowledgeItemById(id);
  const [loaded, setLoaded] = useState("");

  if (!item || !item.htmlUrl) {
    return (
      <section className="reading-missing">
        <h1>{item ? "内容正在准备中" : "找不到这个概念"}</h1>
        <Link to="/ai-knowledge">返回 AI 知视</Link>
      </section>
    );
  }

  const line = isConceptItem(item) ? item.line : null;
  const lessons = line ? aiKnowledgeConceptData.filter((entry) => entry.line === line && entry.htmlUrl) : [];
  const index = lessons.findIndex((entry) => entry.id === id);
  const next = index >= 0 ? lessons[index + 1] : undefined;
  const subtitle = line ? `${lineById[line].name} · ${index + 1} / ${lessons.length}` : "视频精讲";
  const entry = ({ id, title }: { id: string; title: string }) => ({
    path: `/ai-knowledge/${id}`, title: title.replace(/^轻松理解\s*/, ""), kind: line ? "概念" : "视频",
  });

  return (
    <div className="reading-view">
      <ReadingTools item={entry(item)} url={item.htmlUrl} subtitle={subtitle} next={next && entry(next)} />
      <div className="reading-content">
        {loaded !== id && <span className="reading-loading" role="status">正在打开内容…</span>}
        <iframe key={id} src={item.htmlUrl} title={item.title} onLoad={() => setLoaded(id)} />
      </div>
    </div>
  );
}
