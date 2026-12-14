import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Bookmark, ChevronDown, Github, Menu, MessageCircle, Search, X, Youtube } from "lucide-react";
import { bilibili, chapters, github } from "../data/chapters";
import { useLearning } from "../hooks/useLearning";
import SiteSearch from "./SiteSearch";
import LearningShelf from "./LearningShelf";
import "./Header.css";

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Easy AI 首页">
      <img src="/imgs/guide/buddy.svg" width="46" height="41" alt="" />Easy AI
    </Link>
  );
}

type Panel = "wechat" | "menu" | "search" | "shelf" | null;

export default function Header() {
  const { key, pathname } = useLocation();
  const { saved } = useLearning();
  const [panel, setPanel] = useState<Panel>(null);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const wechat = useRef<HTMLButtonElement>(null);
  const close = () => setPanel(null);

  useEffect(close, [key]);
  useEffect(() => {
    const closeOutside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) {
        setPanel(current => current === "menu" || current === "wechat" ? null : current);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !e.isComposing) {
        if (document.querySelector("dialog[open]") && panel !== "search") return;
        e.preventDefault();
        setPanel(panel === "search" ? null : "search");
      }
      if (e.key === "Escape" && (panel === "menu" || panel === "wechat")) {
        close();
        (panel === "menu" ? menu : wechat).current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [panel]);

  const current = chapters.find(c => c.path === pathname);
  const expanded = panel === "menu" || panel === "wechat";
  return (
    <header className="site-header" ref={header}>
      <button className="skip-link" onClick={() => document.getElementById("main-content")?.focus()}>跳至正文</button>
      <div className="nav-shell">
        <Brand />
        <nav aria-label="主导航" className="atlas-nav">
          <NavLink to="/" end>探索地图</NavLink>
          <NavLink to="/ai-knowledge">AI 知视</NavLink>
          <NavLink to="/ai-article">文章</NavLink>
          <NavLink to="/ai-prompts">提示词</NavLink>
        </nav>
        <button ref={menu} className="atlas-menu" aria-expanded={expanded} aria-controls={expanded ? "chapter-navigation" : undefined}
          aria-label={expanded ? "关闭导航" : "全部栏目"} onClick={() => setPanel(expanded ? null : "menu")}>
          <span>{current && !["knowledge","article","prompts"].includes(current.art) ? current.title : "全部栏目"}</span>
          <ChevronDown />{expanded ? <X /> : <Menu />}
        </button>
        <div className="atlas-actions">
          <button aria-label="搜索站内内容" className="nav-search" aria-haspopup="dialog" onClick={() => setPanel("search")}>
            <Search /><span>搜索内容</span><kbd>⌘ K</kbd>
          </button>
          <a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github /></a>
          <button className="nav-shelf" aria-label="我的书架" title="我的书架" aria-haspopup="dialog" onClick={() => setPanel("shelf")}>
            <Bookmark /><span>我的书架</span>{saved.length > 0 && <i aria-hidden />}
          </button>
        </div>
      </div>
      {expanded && (
        <div id="chapter-navigation" className="chapter-navigation">
          <nav aria-label="栏目导航">
            {chapters.map(({ title, path, art, description }) => (
              <NavLink key={path} to={path} onClick={close} aria-label={title}>
                <img src={`/imgs/guide/${art}.svg`} width="48" height="48" alt="" />
                <span><strong>{title}</strong><small>{description}</small></span>
              </NavLink>
            ))}
          </nav>
          <div className="chapter-social">
            <Link to="/" onClick={close}>探索地图</Link>
            <a href={github} target="_blank" rel="noopener noreferrer"><Github />GitHub</a>
            <a href={bilibili} target="_blank" rel="noopener noreferrer"><Youtube />B 站</a>
            <button ref={wechat} aria-expanded={panel === "wechat"} onClick={() => setPanel(panel === "wechat" ? "menu" : "wechat")}>
              <MessageCircle />微信
            </button>
            {panel === "wechat" && <div className="nav-qr"><img src="/imgs/gzh.jpg" alt="微信公众号二维码" width="160" height="160" />扫码关注公众号</div>}
          </div>
        </div>
      )}
      {panel === "search" && <SiteSearch onClose={close} />}
      {panel === "shelf" && <LearningShelf onClose={close} />}
    </header>
  );
}
