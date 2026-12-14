/**
 * 模型卡片 · Mailchimp-Freddie 风
 *
 * 设计要点：
 * - stamp 风：白底 + ink 2px 边 + offset 阴影，hover 上左平移
 * - 顶 strip 用品牌色循环（不再彩虹渐变 typeColorMap）
 * - 数据块 (context / output / resolution) 改 cream 浅奶油 + ink 边，无渐变
 * - 标签 chips 单色 + ink 细边
 * - 信息层级：公司+国家 → 模型名 → 时间/开源 → 数据格 → 标签 → 描述
 */

import React, { useState } from "react";
import { Calendar, Lock, Unlock, Tag } from "lucide-react";
import { AIModel } from "../../types/model";
import { ModelDetailModal } from "./ModelDetailModal";
import { companyAccent, countryFlag, formatModelDate, modelSpecs } from "../../utils/modelFormat";
import { CompanyLogo } from "./CompanyLogo";

interface ModelCardProps {
  model: AIModel;
}

export const ModelCard = React.memo(function ModelCard({ model }: ModelCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const accent = companyAccent(model.company);
  const specs = modelSpecs(model);

  return (
    <>
      <article
        className="group relative flex flex-col [content-visibility:auto] [contain-intrinsic-size:auto_295px] bg-white border-2 border-ink rounded-2xl shadow-stamp transition-[transform,box-shadow] duration-200 ease-editorial hover:-translate-y-0.5 hover:shadow-stamp-lg overflow-hidden"
      >
        {/* 顶 strip —— 品牌色，标识公司归属 */}
        <div
          className={`h-2 ${accent} border-b-2 border-ink`}
          aria-hidden
        />

        <div className="p-5">
          {/* 头部：公司图标 + 模型名 + 元数据 */}
          <div className="flex items-start gap-3.5 mb-4">
            <CompanyLogo company={model.company} className="shrink-0 w-12 h-12 rounded-xl border-2 border-ink/15" />

            <div className="flex-1 min-w-0">
              <h3 className="font-display font-extrabold text-[17px] text-ink leading-snug mb-1.5">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  className="text-left max-w-full [overflow-wrap:anywhere] after:absolute after:inset-0"
                  onClick={(event) => {
                    event.currentTarget.focus({ preventScroll: true });
                    setIsModalOpen(true);
                  }}
                >
                  {model.modelName}
                </button>
              </h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[12px] text-ink-secondary">
                <span className="inline-flex items-center gap-1">
                  <span className="font-semibold text-ink">
                    {model.company}
                  </span>
                  <span className="text-[14px] leading-none">
                    {countryFlag(model.country)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" strokeWidth={2.5} />
                  {formatModelDate(model.releaseDate)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${model.openSourceStatus === "开源" ? "text-teal" : "text-ink-tertiary"}`}
                >
                  {model.openSourceStatus === "开源" ? (
                    <Unlock className="w-3 h-3" strokeWidth={2.5} />
                  ) : (
                    <Lock className="w-3 h-3" strokeWidth={2.5} />
                  )}
                  {model.openSourceStatus}
                </span>
              </div>
            </div>
          </div>

          {model.apiStatus && (
            <div className="mb-3 text-xs font-semibold text-amber-900 bg-amber-50 rounded-lg px-3 py-2">
              {model.apiStatus}
            </div>
          )}
          {specs.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mb-3">
              {specs.map(({ label, value }, index) => (
                <DataCell key={label} label={label} value={value} full={index === specs.length - 1 && specs.length % 2 === 1} />
              ))}
            </div>
          )}

          {/* 标签 chips —— 单色 stamp 风 */}
          {model.modelTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {model.modelTags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-cream border border-ink/15 rounded-md font-sans font-semibold text-[11px] text-ink-secondary"
                >
                  <Tag className="w-2.5 h-2.5" strokeWidth={2.5} />
                  {tag}
                </span>
              ))}
              {model.modelTags.length > 3 && (
                <span className="inline-flex items-center px-2 py-0.5 bg-white border border-ink/10 rounded-md font-mono text-[11px] text-ink-tertiary">
                  +{model.modelTags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* 描述 */}
          <p className="font-sans text-[13px] text-ink-secondary [overflow-wrap:anywhere] leading-[1.6] line-clamp-2">
            {model.description}
          </p>
        </div>
      </article>

      {isModalOpen && (
        <ModelDetailModal model={model} onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
});

/** 数据格小组件 —— cream 浅底 + ink 边 + 标签上 / 数字下 */
const DataCell: React.FC<{ label: string; value: string; full?: boolean }> = ({
  label,
  value,
  full,
}) => (
  <div
    className={`bg-cream border border-ink/12 rounded-lg px-3 py-2 ${full ? "col-span-2" : ""}`}
  >
    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50 mb-0.5">
      {label}
    </div>
    <div className="font-display font-extrabold text-[15px] text-ink leading-tight">
      {value}
    </div>
  </div>
);
