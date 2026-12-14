import React, { useState } from "react";
import "../components/ChapterHeading.css";
import { ArrowUpRight } from "lucide-react";

const tutorialUrl = "https://rncg5jvpme.feishu.cn/wiki/U9rYwRHQoil6vBkitY8cbh5tnL9";

export default function AITutorial() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="field-guide field-guide--tutorial flex flex-col h-[calc(100dvh-var(--header-height))]">
      <section className="chapter-mast shrink-0">
        <div className="site-width flex items-center gap-2 sm:gap-3">
          <img src="/imgs/guide/tutorial.svg" width="44" height="44" alt="" />
          <h1 className="font-display">AI 教程</h1>
          <a href={tutorialUrl} target="_blank" rel="noopener noreferrer"
            className="view-archive ml-auto">在飞书打开 <ArrowUpRight size={16} /></a>
        </div>
      </section>
      <div className="flex-1 relative bg-white">
        {loading && (
          <div role="status" className="absolute inset-0 flex items-center justify-center gap-3 bg-white pointer-events-none">
            <span className="w-6 h-6 motion-safe:animate-spin rounded-full border-2 border-butter border-t-ink" />
            正在加载教程文档…
          </div>
        )}
        <iframe src={tutorialUrl} className="absolute inset-0 w-full h-full" title="AI 教程"
          onLoad={() => setLoading(false)} />
      </div>
    </div>
  );
}
