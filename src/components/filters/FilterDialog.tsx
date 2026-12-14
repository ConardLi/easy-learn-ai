import React, { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { SearchField, SearchFieldProps } from "./SearchField";

interface FilterDialogProps {
  label: string;
  icon: React.ReactNode;
  count: number;
  title: string;
  summary: string;
  search?: SearchFieldProps;
  onClear?: () => void;
  children: (close: () => void) => React.ReactNode;
}

/** 原生模态层约束键盘焦点，不依赖触发按钮坐标或滚动容器的层叠顺序。 */
export function FilterDialog({
  label, icon, count, title, summary, search, onClear, children,
}: FilterDialogProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const active = Boolean(onClear && count);

  const close = () => {
    setOpen(false);
    search?.onChange("");
  };

  const navigateResults = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (!search || event.nativeEvent.isComposing || !results.current) return;
    const target = event.target as HTMLElement;
    const fromInput = target.tagName === "INPUT";
    if (!fromInput && !results.current.contains(target)) return;
    const down = event.key === "ArrowDown" || (fromInput && event.key === "Enter");
    if (!down && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (fromInput) {
      results.current.querySelector<HTMLButtonElement>(down ? "button" : "button:last-child")?.focus();
    } else {
      const next = down ? target.nextElementSibling : target.previousElementSibling;
      if (next instanceof HTMLButtonElement) next.focus();
      else if (!down) dialog.current?.querySelector("input")?.focus();
    }
  };

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!open || !panel) return;
    const button = trigger.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";

    // 软键盘出现后，只在可见区域内布局。滚动列表不会触发 React 更新。
    const viewport = window.visualViewport;
    const fitViewport = () => {
      if (!viewport) return;
      panel.style.height = `${viewport.height}px`;
      panel.style.top = `${viewport.offsetTop}px`;
    };
    fitViewport();
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    panel.showModal();
    if (window.matchMedia("(pointer: fine)").matches) {
      panel.querySelector("input")?.focus({ preventScroll: true });
    }
    return () => {
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
      root.style.overflow = overflow;
      panel.close();
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        ref={trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-2 min-h-11 pl-4 pr-3 py-2 rounded-full border-2 border-ink shadow-stamp text-[13px] font-bold transition-colors ${
          active ? "bg-ink text-cream" : "bg-white text-ink hover:bg-butter-tint"
        }`}
      >
        {icon}
        {label}
        {count > 0 && (
          <span className="min-w-5 px-1.5 rounded-full bg-butter text-ink text-xs tabular-nums">
            {count}
          </span>
        )}
        <ChevronDown className="w-4 h-4" aria-hidden />
      </button>

      {open && (
        <dialog
          ref={dialog}
          aria-label={title}
          onKeyDown={navigateResults}
          onCancel={(event) => {
            event.preventDefault();
            close();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
          className="fixed inset-0 m-0 p-3 sm:p-6 w-full max-w-none h-screen max-h-none flex items-end sm:items-center justify-center bg-transparent text-ink backdrop:bg-ink/40"
        >
          <div className={`w-full max-h-full flex flex-col overflow-y-auto overscroll-contain rounded-[20px] border-2 border-ink bg-white shadow-stamp motion-safe:animate-[enterFade_160ms_ease-out_both] ${
            search ? "max-w-[460px] h-[540px]" : "max-w-[620px] h-[640px]"
          }`}>
            <div className="shrink-0 px-4 py-2.5 border-b border-ink/15 bg-cream">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-xl">{title}</h2>
                <button
                  type="button"
                  onClick={close}
                  aria-label="关闭"
                  className="w-11 h-11 -mr-2 grid place-items-center rounded-full hover:bg-ink/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {search && (
                <SearchField
                  {...search}
                  inDialog
                  onChange={(value) => {
                    if (results.current) results.current.scrollTop = 0;
                    search.onChange(value);
                  }}
                />
              )}
            </div>
            <div ref={results} className="min-h-24 flex-1 overflow-y-auto">
              {children(close)}
            </div>
            <div className="shrink-0 flex items-center gap-2 px-4 py-3 bg-cream border-t border-ink/15">
              <span role="status" className="mr-auto text-[13px] font-medium text-ink-secondary tabular-nums">
                {summary}
              </span>
              {onClear && (
                <>
                  <button
                    type="button"
                    aria-disabled={!active}
                    onClick={() => active && onClear()}
                    className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4 aria-disabled:no-underline aria-disabled:opacity-50 aria-disabled:cursor-default"
                  >
                    清空
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    className="min-h-11 px-5 rounded-full border-2 border-ink bg-ink text-white text-sm font-bold hover:bg-ink-secondary transition-colors"
                  >
                    完成
                  </button>
                </>
              )}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
