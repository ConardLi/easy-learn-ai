/**
 * 模型详情弹窗 · Mailchimp-Freddie 风
 *
 * 改造要点：
 *   - 删紫蓝粉数据格渐变 → cream + ink/12 边
 *   - 删 backdrop-blur-sm → ink/45 实色遮罩
 *   - 删 blue/purple 渐变标签 → cream + ink/15 边 chip
 *   - 删 shadow-2xl → shadow-stamp-lg（offset 阴影）
 *   - 顶 strip 用 ModelCard 同款公司哈希色
 *   - 关闭按钮、链接、章节标题统一字体与配色
 */

import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Check, Copy, Calendar, Lock, Unlock, Tag, ArrowUpRight } from "lucide-react";
import { AIModel } from "../../types/model";
import { companyAccent, countryFlag, formatModelDate, modelSpecs } from "../../utils/modelFormat";
import { CompanyLogo } from "./CompanyLogo";

interface ModelDetailModalProps {
  model: AIModel;
  onClose: () => void;
}

export const ModelDetailModal: React.FC<ModelDetailModalProps> = ({
  model,
  onClose,
}) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const panel = dialog.current!;
    const previous = document.activeElement;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    panel.showModal();
    return () => {
      root.style.overflow = overflow;
      panel.close();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, []);

  const accent = companyAccent(model.company);
  const specs = modelSpecs(model, true);

  return createPortal(
    <dialog
      ref={dialog}
      aria-label={`${model.modelName} 模型详情`}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-3xl max-h-none bg-transparent p-0 text-ink overflow-visible backdrop:bg-ink/45"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {/* Modal shell */}
      <div className="relative bg-white border-2 border-ink rounded-[20px] shadow-stamp w-full max-h-[88dvh] overflow-y-auto overscroll-contain flex flex-col motion-safe:animate-[enterFade_160ms_ease-out_both]">
        {/* 顶 strip —— 公司哈希色（与 ModelCard 一致） */}
        <div className={`shrink-0 h-2 ${accent} border-b-2 border-ink`} aria-hidden />

        {/* 头部 */}
        <div className="shrink-0 flex items-start justify-between px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b-2 border-ink/10">
          <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
            <CompanyLogo company={model.company} eager className="shrink-0 w-10 h-10 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-xl border-2 border-ink/15" />

            <div className="flex-1 min-w-0">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl lg:text-[28px] text-ink leading-tight mb-2 [overflow-wrap:anywhere]">
                {model.modelName}
              </h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-sans text-[13px] text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="font-semibold text-ink">
                    {model.company}
                  </span>
                  <span className="text-[16px] leading-none">
                    {countryFlag(model.country)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" strokeWidth={2.5} />
                  {formatModelDate(model.releaseDate)}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${model.openSourceStatus === "开源" ? "text-teal" : "text-ink-tertiary"}`}
                >
                  {model.openSourceStatus === "开源" ? (
                    <Unlock className="w-3.5 h-3.5" strokeWidth={2.5} />
                  ) : (
                    <Lock className="w-3.5 h-3.5" strokeWidth={2.5} />
                  )}
                  {model.openSourceStatus}
                </span>
              </div>
            </div>
          </div>

          {/* 关闭按钮 —— stamp mini */}
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="shrink-0 grid place-items-center w-11 h-11 ml-2 bg-white border-2 border-ink rounded-full shadow-stamp transition-colors hover:bg-butter"
          >
            <X className="w-4 h-4 text-ink" strokeWidth={2.5} />
          </button>
        </div>

        {/* 内容区域 */}
        <div tabIndex={0} role="region" aria-label="模型资料" className="min-h-24 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-7 bg-white">
          {(model.apiId || model.apiStatus || model.verifiedAt) && (
            <section className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                {model.apiStatus && (
                  <span className="font-semibold text-amber-900 bg-amber-50 rounded-lg px-3 py-1.5">
                    {model.apiStatus}
                  </span>
                )}
                {model.verifiedAt && (
                  <span className="text-xs font-semibold text-[#136958]">
                    资料核验于 <time dateTime={model.verifiedAt}>{formatModelDate(model.verifiedAt)}</time>
                  </span>
                )}
              </div>
              {model.apiId && <ApiIdentifier id={model.apiId} />}
            </section>
          )}
          {specs.length > 0 && (
            <section>
              <SectionTitle>核心参数</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                {specs.map(({ label, value }) => (
                  <ParamCell key={label} label={label} value={value} />
                ))}
              </div>
            </section>
          )}

          {/* 功能标签 */}
          {model.modelTags.length > 0 && (
            <section>
              <SectionTitle>功能标签</SectionTitle>
              <div className="flex flex-wrap gap-2">
                {model.modelTags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-cream border-2 border-ink/15 rounded-full font-sans font-semibold text-[12px] text-ink-secondary"
                  >
                    <Tag className="w-3 h-3" strokeWidth={2.5} />
                    {tag}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* 模型介绍 */}
          <section>
            <SectionTitle>模型介绍</SectionTitle>
            <p className="font-sans text-[14px] lg:text-[15px] text-ink-secondary [overflow-wrap:anywhere] leading-[1.75]">
              {model.description}
            </p>
          </section>

          {/* 相关资源 */}
          {model.relatedLinks.length > 0 && (
            <section>
              <SectionTitle>{model.verifiedAt ? "资料来源" : "相关资源"}</SectionTitle>
              <div className="space-y-2">
                {model.relatedLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 px-4 py-3 bg-cream border-2 border-ink/10 rounded-xl hover:border-ink hover:bg-butter-tint transition-colors"
                  >
                    <span className="font-sans text-[14px] font-semibold text-ink flex-1 [overflow-wrap:anywhere]">
                      {link.title}
                      <span className="block mt-0.5 text-xs font-normal text-ink-secondary">
                        {new URL(link.url).hostname}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 text-ink/55 group-hover:text-ink flex-shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={2.5}
                    />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  );
};

/** Section 标题：display 字体 + ink 横线 */
const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-baseline gap-3 mb-4">
    <h3 className="font-display font-extrabold text-[17px] lg:text-[19px] text-ink leading-none">
      {children}
    </h3>
    <span className="flex-1 h-px bg-ink/12" aria-hidden />
  </div>
);

/** 参数格：cream 底 + ink/12 边 + 标签上数字下 */
const ParamCell: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div className="bg-cream border-2 border-ink/12 rounded-xl px-4 py-3">
    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/55 mb-1.5">
      {label}
    </div>
    <div className={value.length > 9 ? "text-sm text-ink" : "font-display font-extrabold text-lg sm:text-[22px] text-ink leading-tight [overflow-wrap:anywhere]"}>
      {value}
    </div>
  </div>
);

function ApiIdentifier({ id }: { id: string }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(id);
      setFeedback("已复制");
    } catch {
      setFeedback("请手动复制");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-[#eff5ee] px-3 py-2">
      <span className="font-bold">API ID</span>
      <code className="select-all break-all">{id}</code>
      <button
        type="button"
        onClick={copy}
        onBlur={() => setFeedback("")}
        className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#136958] hover:bg-white"
        aria-label="复制 API ID"
      >
        {feedback === "已复制" ? <Check size={15} /> : <Copy size={15} />}
        <span aria-live="polite">{feedback || "复制"}</span>
      </button>
    </div>
  );
}
