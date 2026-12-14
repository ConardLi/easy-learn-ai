import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ReadingTools } from "../components/LearningShelf";
import { findArticleById } from "../data/aiArticleData";

export default function AIArticleDetail() {
  const { id } = useParams();
  const item = id && findArticleById(id);
  const [loaded, setLoaded] = useState("");

  if (!item || !item.htmlUrl) {
    return (
      <section className="reading-missing">
        <h1>{item ? "文章正在准备中" : "找不到这篇文章"}</h1>
        <Link to="/ai-article">返回编辑专栏</Link>
      </section>
    );
  }

  return (
    <div className="reading-view">
      <ReadingTools
        item={{ path: `/ai-article/${id}`, title: item.title, kind: "文章" }}
        url={item.htmlUrl}
        subtitle={`编辑专栏 · ${item.readingMinutes} 分钟`}
      />
      <div className="reading-content">
        {loaded !== id && <span className="reading-loading" role="status">正在打开文章…</span>}
        <iframe key={id} src={item.htmlUrl} title={item.title} onLoad={() => setLoaded(id)} />
      </div>
    </div>
  );
}
