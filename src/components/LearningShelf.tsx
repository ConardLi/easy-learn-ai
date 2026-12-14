import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, CheckCircle2,
  ChevronDown, ChevronUp, Circle, History, Trash2, X,
} from "lucide-react";
import { LearningItem, useLearning } from "../hooks/useLearning";
import "./LearningShelf.css";

type Tab = "saved" | "recent" | "completed";
const tabs = [
  { id: "saved", label: "收藏", empty: "收藏喜欢的内容，留着慢慢读。" },
  { id: "recent", label: "最近读过", empty: "读过的概念和文章会留在这里。" },
  { id: "completed", label: "已学完", empty: "读完后，点一下「标记学完」。" },
] as const;

// 清空历史后仍能独立查看已学完的条目。只在需要时才加载标题索引。
async function completedTitles(paths: string[]) {
  const [{ findKnowledgeItemById }, { findArticleById }] = await Promise.all([
    import("../data/knowledgeLookup"), import("../data/aiArticleData"),
  ]);
  return paths.map((path) => {
    const [, section, id] = path.split("/");
    const article = section === "ai-article";
    const item = article ? findArticleById(id) : findKnowledgeItemById(id);
    return { path, title: item?.title.replace(/^轻松理解\s*/, "") ?? id, kind: article ? "文章" : "概念" };
  });
}

export default function LearningShelf({ onClose }: { onClose: () => void }) {
  const { pathname, search, hash } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const { saved, recent, completed, temporary, toggleSaved, toggleCompleted, removeRecent, clearRecent } = useLearning();
  const [tab, setTab] = useState<Tab>(() => saved.length || !recent.length ? "saved" : "recent");
  const [confirm, setConfirm] = useState(false);
  const [titles, setTitles] = useState<LearningItem[]>([]);
  const active = tabs.find((entry) => entry.id === tab)!;
  const counts = { saved: saved.length, recent: recent.length, completed: completed.length };
  const items = tab === "saved" ? saved : tab === "recent" ? recent :
    completed.map((path) => recent.find((item) => item.path === path)
      ?? saved.find((item) => item.path === path)
      ?? titles.find((item) => item.path === path)
      ?? { path, title: path.split("/").pop() || path, kind: "已学完" });

  useEffect(() => {
    if (tab !== "completed" || !completed.length) return;
    let cancelled = false;
    completedTitles(completed).then((rows) => {
      if (!cancelled) setTitles(rows);
    }, () => { /* 离线时使用已缓存的标题或路径。 */ });
    return () => { cancelled = true; };
  }, [tab, completed]);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const trigger = document.activeElement;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    modal.showModal();
    return () => {
      modal.close();
      root.style.overflow = overflow;
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <dialog ref={dialog} className="learning-shelf" aria-labelledby="shelf-title"
      onKeyDown={(e) => {
        if (e.key === "Escape") e.stopPropagation();
      }}
      onCancel={(e) => { e.preventDefault(); confirm ? setConfirm(false) : onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="shelf-panel">
        <div className="shelf-heading">
          <span className="shelf-emblem"><BookOpen /></span>
          <h2 id="shelf-title">我的书架</h2>
          <button aria-label="关闭书架" onClick={onClose}><X /></button>
        </div>
        <div className="shelf-tabs" role="group" aria-label="书架分类">
          {tabs.map(({ id, label }) => (
            <button key={id} aria-pressed={tab === id} onClick={() => { setTab(id); setConfirm(false); }}>
              {label}<span>{counts[id]}</span>
            </button>
          ))}
        </div>
        <div className="shelf-body" key={tab}>
          {!items.length && (
            <div className="shelf-empty">
              <img src="/imgs/guide/study.svg" width="138" height="138" alt="" />
              <p>{active.empty}</p>
              <Link to="/ai-knowledge" onClick={onClose}>浏览知识目录 <ArrowRight /></Link>
            </div>
          )}
          {tab === "recent" && !!items.length && (
            <div className="shelf-clear">
              {confirm ? <>
                <span>清空阅读记录？</span>
                <button onClick={() => setConfirm(false)}>取消</button>
                <button onClick={() => { clearRecent(); setConfirm(false); }}>确认清空</button>
              </> : <button onClick={() => setConfirm(true)}><Trash2 />清空记录</button>}
            </div>
          )}
          <ul>
            {items.map((item) => {
              const { path, title, kind } = item;
              const done = completed.includes(path);
              const kept = saved.some((entry) => entry.path === path);
              return (
                <li className="shelf-row" key={path}>
                  <Link to={path} state={{ from: pathname + search + hash }} onClick={onClose}>
                    <span>{kind}</span>{title}
                  </Link>
                  <button aria-pressed={done} title={done ? "取消学完" : "标记学完"}
                    aria-label={`${done ? "取消学完" : "标记学完"} ${title}`} onClick={() => toggleCompleted(path)}>
                    {done ? <CheckCircle2 /> : <Circle />}
                  </button>
                  <button aria-pressed={kept} title={kept ? "取消收藏" : "收藏"}
                    aria-label={`${kept ? "取消收藏" : "收藏"} ${title}`} onClick={() => toggleSaved(item)}>
                    <Bookmark fill={kept ? "#ffcd47" : "none"} />
                  </button>
                  {tab === "recent" && <button aria-label={`删除阅读记录 ${title}`} title="删除阅读记录"
                    onClick={() => removeRecent(path)}><X /></button>}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="shelf-note"><History />{temporary ? "本地存储不可用，刷新后记录将丢失" : "仅在当前浏览器记录"}</div>
      </div>
    </dialog>,
    document.body,
  );
}

type ReaderProps = {
  item: LearningItem;
  url: string;
  subtitle: string;
  next?: LearningItem;
};

export function ReadingTools({ item, url, subtitle, next }: ReaderProps) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [compact, setCompact] = useState(false);
  const { saved, completed, record, toggleSaved, toggleCompleted } = useLearning();
  const { path, kind, title } = item;
  const done = completed.includes(path);
  const kept = saved.some((entry) => entry.path === path);
  const article = path.startsWith("/ai-article/");
  const from = typeof state?.from === "string" && /^\/(?!\/)/.test(state.from) && state.from !== path
    ? state.from : article ? "/ai-article" : "/ai-knowledge";
  const back = from === "/" ? "返回首页" : from === "/ai-knowledge" ? "返回 AI 知视"
    : from === "/ai-article" ? "返回编辑专栏" : "返回上页";

  useEffect(() => record({ path, title, kind }), [record, path, title, kind]);
  useLayoutEffect(() => {
    // 阅读页覆盖了全站导航。键盘焦点不应停在被遮挡的链接上。
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    const previous = header.inert;
    header.inert = true;
    return () => { header.inert = previous; };
  }, []);
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing
        && !document.querySelector("dialog[open]")) navigate(from);
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [navigate, from]);

  return (
    <div className={compact ? "reading-bar reading-compact" : "reading-bar"} role="group" aria-label="阅读工具">
      <button className="reading-collapse" title={compact ? "展开导航条" : "收起导航条"}
        aria-label={compact ? "展开导航条" : "收起导航条"} onClick={() => setCompact(!compact)}>
        {compact ? <ChevronDown /> : <ChevronUp />}
      </button>
      {!compact && <>
        <Link to={from} aria-label={back} title={back} className="reading-back">
          <ArrowLeft /><span>{back}</span>
        </Link>
        <div className="reading-title"><small>{subtitle}</small><strong title={title}>{title}</strong></div>
        <button aria-pressed={kept} aria-label={kept ? "取消收藏" : "收藏"} title={kept ? "取消收藏" : "收藏"}
          onClick={() => toggleSaved(item)}>
          <Bookmark fill={kept ? "#ffcd47" : "none"} /><span>{kept ? "已收藏" : "收藏"}</span>
        </button>
        <button aria-pressed={done} aria-label={done ? "取消学完" : "标记学完"} title={done ? "取消学完" : "标记学完"}
          onClick={() => toggleCompleted(path)}>
          {done ? <CheckCircle2 /> : <Circle />}<span>{done ? "已学完" : "标记学完"}</span>
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" title="在新窗打开" aria-label="在新窗打开"><ArrowUpRight /></a>
        {next && <Link to={next.path} state={{ from }} className="reading-next"
          title={next.title} aria-label={`下一节 ${next.title}`}>下一节 <ArrowRight /></Link>}
      </>}
    </div>
  );
}
