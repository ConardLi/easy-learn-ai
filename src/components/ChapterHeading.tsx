import React from "react";
import { chapters } from "../data/chapters";
import "./ChapterHeading.css";

type Chapter = (typeof chapters)[number];

// 等高线以栏目插画为中心，不占用正文的布局空间。
function ContourLines() {
  return (
    <svg aria-hidden className="field-contours" viewBox="0 0 500 228" fill="none" stroke="currentColor">
      <g opacity=".16" transform="translate(318 111)">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} vectorEffect="non-scaling-stroke" transform={`scale(${0.51 + i * 0.114})`}
            d="M-137 14C-163-24-98-86-47-86S52-141 96-68C128-15 200 4 147 64S65 73 11 102C-55 137-55 80-104 70Q-151 61-137 14Z" />
        ))}
      </g>
      <path d="M10 164C107 197 170 178 147 130C128 96 102 163 192 124L240 97"
        strokeDasharray="3 6" strokeWidth="1.7" strokeLinecap="round" opacity=".5" />
      <g fill="currentColor" stroke="none">
        <circle cx="10" cy="164" r="3.4" />
        <path d="M189 42q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12" />
        <path d="M427 126q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9" />
      </g>
    </svg>
  );
}

export default function ChapterHeading({ art, children, title }: {
  art: Chapter["art"];
  children: React.ReactNode;
  title?: string;
}) {
  const index = chapters.findIndex(item => item.art === art);
  const chapter = chapters[index];
  return (
    <div className="chapter-heading">
      {art !== "knowledge" && <ContourLines />}
      <div>
        <span className="chapter-no">0{index + 1} / {chapter.en}</span>
        <h1 className="font-display">{title || chapter.title}</h1>
      </div>
      <img src={`/imgs/guide/${art}.svg`} width="136" height="136" alt="" />
      <div className="chapter-lead">{children}</div>
    </div>
  );
}
