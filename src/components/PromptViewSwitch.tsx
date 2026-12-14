import React from "react";
import { Link } from "react-router-dom";
import { Layers, Compass } from "lucide-react";

export type PromptView = "catalog" | "methodology";

export default function PromptViewSwitch({ active, className = "" }: { active: PromptView; className?: string }) {
  return (
    <nav className={`view-tabs ${className}`} aria-label="提示词视图">
      <Link to="/ai-prompts" aria-current={active === "catalog" ? "page" : undefined}>
        <Layers />样本拆解
      </Link>
      <Link to="/ai-prompts/methodology" aria-current={active === "methodology" ? "page" : undefined}>
        <Compass />设计方法
      </Link>
    </nav>
  );
}
