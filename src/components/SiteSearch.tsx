import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { CornerDownLeft, Search, X } from "lucide-react";

const normalize = (text: string) => text.normalize("NFKC").toLowerCase().trim();

function entry(
  kind: string,
  path: string,
  title: string,
  description: string,
  aliases: string[],
  tags: string[] = [],
) {
  const names = [title, ...aliases].map(normalize);
  const text = normalize([...names, kind, description, ...tags].join(" "));
  return { kind, path, title, description, names, text };
}

type Result = ReturnType<typeof entry>;

// 打开搜索时才建立索引。首页和栏目已加载的列表数据会在此复用。
async function loadIndex() {
  const [{ chapters }, { aiKnowledgeConceptData, lineById }, { aiArticleData }, { aiPromptIndex }] =
    await Promise.all([
      import("../data/chapters"),
      import("../data/aiKnowledgeConceptData"),
      import("../data/aiArticleData"),
      import("../data/aiPromptIndex"),
    ]);

  return [
    ...chapters.map((c) => entry("栏目", c.path, c.title, c.description, [c.name, c.en])),
    ...aiKnowledgeConceptData.map((c) => entry(
      "概念", `/ai-knowledge/${c.id}`, c.title.replace(/^轻松理解\s*/, ""), c.description,
      [c.id, c.short || c.title], [c.title, lineById[c.line]?.tag, "知视"],
    )),
    ...aiArticleData.map((a) => entry(
      "文章", `/ai-article/${a.id}`, a.title, a.lead, [a.id], [a.category, ...(a.tags ?? [])],
    )),
    ...aiPromptIndex.map((p) => entry(
      "提示词", `/ai-prompts/${p.id}`, p.title, p.summary, [p.product, p.id],
      [p.vendor, p.category, ...p.tags, ...p.learningModules],
    )),
  ];
}

const suggestions = new Set(
  ["token", "transformer", "prompt", "agent", "rag"].map((id) => `/ai-knowledge/${id}`),
);

function findResults(index: Result[], query: string) {
  if (!query) {
    return index.filter((item) => suggestions.has(item.path));
  }
  const words = query.split(/\s+/);
  const score = ({ names }: Result) => {
    if (names.includes(query)) return 3;
    if (names.some((name) => name.startsWith(query))) return 2;
    if (names.some((name) => name.includes(query))) return 1;
    return 0;
  };
  return index
    .filter((item) => words.every((word) => item.text.includes(word)))
    .sort((a, b) => score(b) - score(a));
}

export default function SiteSearch({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  const [value, setValue] = useState("");
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<Result[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const query = normalize(value);
  const results = useMemo(() => findResults(index ?? [], query), [index, query]);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const previous = document.activeElement;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    modal.showModal();
    input.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = overflow;
      modal.close();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadIndex().then(
      (items) => { if (!cancelled) setIndex(items); },
      () => { if (!cancelled) setFailed(true); },
    );
    return () => { cancelled = true; };
  }, [attempt]);

  function open(result: Result) {
    onClose();
    navigate(result.path, { state: { from: pathname + search + hash } });
  }

  function updateQuery(value: string) {
    setValue(value);
    setActive(0);
    if (list.current) list.current.scrollTop = 0;
  }

  function handleKey(event: React.KeyboardEvent<HTMLInputElement>) {
    // 中文输入法会用方向键选择候选词，并用回车确认。部分浏览器此时只报告 229。
    if (composing.current || event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (!results.length) return;
    if (event.key === "Enter") {
      event.preventDefault();
      open(results[active]);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const next = (active + delta + results.length) % results.length;
      setActive(next);
      const box = list.current!;
      const row = box.children[next] as HTMLElement;
      const bottom = row.offsetTop + row.offsetHeight;
      if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop;
      if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight;
    }
  }

  return createPortal(
    <dialog
      ref={dialog}
      aria-label="全站搜索"
      onKeyDown={(event) => {
        // 详情页也绑定了 Escape，搜索框只关闭自己。
        if (event.key === "Escape") event.stopPropagation();
      }}
      className="fixed inset-x-0 bottom-auto top-[4vh] mx-auto my-0 w-[calc(100%-2rem)] max-w-[640px] overflow-hidden rounded-[20px] border-2 border-ink bg-white p-0 font-sans text-ink shadow-stamp backdrop:bg-ink/50 sm:top-[12vh]"
      onCancel={(event) => {
        event.preventDefault();
        if (!composing.current) onClose();
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="flex max-h-[54vh] flex-col sm:max-h-[min(74vh,580px)]">
        <div className="flex shrink-0 items-center gap-3 border-b-2 border-ink px-3 py-2 sm:px-5 sm:py-3">
          <Search aria-hidden size={22} className="shrink-0" />
          <input
            ref={input}
            role="combobox"
            aria-label="搜索概念、文章、提示词和栏目"
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            aria-controls="site-search-results"
            aria-activedescendant={results.length ? `site-result-${active}` : undefined}
            placeholder="搜索概念、文章、提示词…"
            className="h-11 min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-ink/60 sm:text-lg"
            value={value}
            autoComplete="off"
            enterKeyHint="go"
            onCompositionStart={() => { composing.current = true; }}
            onCompositionEnd={() => { composing.current = false; }}
            onChange={(event) => updateQuery(event.target.value)}
            onKeyDown={handleKey}
          />
          {value && (
            <button
              type="button"
              className="h-11 w-11 shrink-0 text-sm font-semibold text-ink-secondary hover:text-ink"
              onClick={() => { updateQuery(""); input.current?.focus(); }}
            >
              清空
            </button>
          )}
          <button
            type="button" aria-label="关闭搜索" onClick={onClose}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream transition-colors hover:bg-butter"
          >
            <X size={19} aria-hidden />
          </button>
        </div>
        <div role="status" className="shrink-0 px-5 pb-2 pt-4 text-[13px] font-bold text-ink-secondary">
          {failed ? "暂时无法加载搜索内容" : !index ? "正在加载…" : !query ? "推荐概念" :
            results.length ? `找到 ${results.length} 条结果` : "没有匹配的内容，试试更短的关键词"}
        </div>
        {failed && (
          <button
            type="button"
            className="mx-5 mb-5 self-start rounded-full border-2 border-ink bg-butter px-5 py-2 text-sm font-bold"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
              input.current?.focus();
            }}
          >
            重新加载
          </button>
        )}
        <div
          ref={list} id="site-search-results" role="listbox" aria-label="搜索结果"
          className="relative mx-2 mb-2 min-h-0 overflow-y-auto overscroll-contain"
        >
          {results.map((result, i) => (
            <button
              key={result.path} id={`site-result-${i}`} role="option" aria-selected={i === active}
              type="button" tabIndex={-1}
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActive(i)}
              onClick={() => open(result)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left sm:gap-4 ${i === active ? "bg-butter" : "bg-white"}`}
            >
              <span className="w-10 shrink-0 text-center text-xs font-bold text-ink-secondary">{result.kind}</span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 break-words text-[15px] font-bold">{result.title}</span>
                <span className="mt-0.5 block truncate text-[13px] text-ink-secondary">{result.description}</span>
              </span>
              <span className="hidden w-5 shrink-0 sm:block">
                {i === active && <CornerDownLeft aria-hidden size={17} />}
              </span>
            </button>
          ))}
        </div>
        <div aria-hidden className="hidden shrink-0 gap-5 border-t border-ink/15 bg-cream px-5 py-3 text-xs font-semibold text-ink-secondary sm:flex">
          <span>↑ ↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
