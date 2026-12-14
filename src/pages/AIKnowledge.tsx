import React, { useDeferredValue, useMemo, useRef } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Bookmark, BookOpen, Bot, CheckCircle2, ChevronDown,
  ChevronRight, Circle, Compass, Cpu, Flag, GraduationCap, Layers, LayoutGrid,
  Library, List, MessageSquare, Network, PlayCircle, Search, ShieldCheck,
  SlidersHorizontal, Sprout, X,
} from "lucide-react";
import { aiKnowledgeConceptData, LEARNING_LINES } from "../data/aiKnowledgeConceptData";
import { aiKnowledgeVideoData } from "../data/aiKnowledgeVideoData";
import { useLearning } from "../hooks/useLearning";
import { useListState } from "../hooks/useListState";
import { COVER_MAP } from "../components/KnowledgeCovers";
import ConceptMap from "../components/ConceptMap";
import previewSources from "../../public/imgs/previews/index.json";
import KnowledgeLandscape from "./KnowledgeLandscape";
import "./AIKnowledge.css";

const icons = [Sprout, MessageSquare, Layers, GraduationCap, SlidersHorizontal, Cpu, Bot, Search, ShieldCheck];

const concepts = aiKnowledgeConceptData.map((item) => ({
  ...item,
  title: item.title.replace(/^轻松理解\s*/, ""),
  path: `/ai-knowledge/${item.id}`,
}));
type Concept = typeof concepts[number];

const routes = LEARNING_LINES.map((line, index) => ({
  ...line,
  Icon: icons[index] ?? Flag,
  number: String(index + 1).padStart(2, "0"),
  books: concepts.filter((item) => item.line === line.id),
}));
const views = [
  { id: "catalog", label: "概念图解", icon: BookOpen },
  { id: "map", label: "全景图谱", icon: Network },
  { id: "video", label: "视频精讲", icon: PlayCircle },
] as const;
type View = typeof views[number]["id"];
type Filter = "all" | "saved" | "done" | "todo";

function nextConcept(books: Concept[], recent: { path: string }[], done: Set<string>) {
  const last = recent.find((entry) => books.some((item) => item.path === entry.path));
  const start = Math.max(0, books.findIndex((item) => item.path === last?.path));
  const next = [...books.slice(start), ...books.slice(0, start)].find((item) => !done.has(item.path));
  if (!next) return { next: books[0], label: "重温" };
  if (last?.path === next.path) return { next, label: "继续学习" };
  return { next, label: last || next !== books[0] ? "下一站" : "开始学习" };
}

export default function AIKnowledge() {
  const { pathname, search, hash, state } = useLocation();
  const from = pathname + search + hash;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const view = views.find(({ id }) => id === params.get("view"))?.id ?? "catalog";
  const route = routes.find(({ id }) => id === params.get("line"));
  const books = route?.books ?? concepts;
  const { saved, completed, recent, toggleCompleted, toggleSaved } = useLearning();

  // 页内切换路线时保留工具栏，浏览器后退时恢复该条历史记录中的筛选与滚动位置。
  const prefs = state?.knowledge;
  const [query, setQuery] = useListState<string>("query", prefs?.query ?? "");
  const [filter, setFilter] = useListState<Filter>("status", prefs?.filter ?? "all");
  const [compact, setCompact] = useListState<boolean>("compact", prefs?.compact ?? false);
  const searchInput = useRef<HTMLInputElement>(null);
  const term = useDeferredValue(query.trim().toLowerCase());
  const marked = useMemo(() => new Set(saved.map(item => item.path)), [saved]);
  const done = useMemo(() => new Set(completed), [completed]);
  const finished = (items: Concept[]) => items.filter(item => done.has(item.path)).length;
  const totalDone = finished(books);
  const { next, label } = nextConcept(books, recent, done);

  function changeView(mode: View, line = route?.id, reset = false) {
    const nextParams = new URLSearchParams();
    if (mode !== "catalog") nextParams.set("view", mode);
    if (line) nextParams.set("line", line);
    if (reset) {
      setQuery("");
      setFilter("all");
    }
    if (nextParams.toString() !== params.toString()) {
      setParams(nextParams, {
        replace: true,
        state: { knowledge: { compact, query: reset ? "" : query, filter: reset ? "all" : filter } },
      });
    }
    if (window.scrollY > 160) window.scrollTo(0, 0);
  }

  const matches = useMemo(() => {
    const words = term.split(/\s+/);
    return books.filter((book) => {
      const text = [book.id, book.title, book.short, book.description].join(" ").toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [term, books]);
  const completedMatches = finished(matches);
  const filters = [
    { id: "all", label: "全部", count: matches.length },
    { id: "todo", label: "未完成", count: matches.length - completedMatches },
    { id: "done", label: "已完成", count: completedMatches },
    { id: "saved", label: "收藏", count: matches.filter(item => marked.has(item.path)).length },
  ] as const;
  const results = matches.filter(({ path }) => filter === "all" ||
    (filter === "saved" ? marked.has(path) : done.has(path) === (filter === "done")));
  const byLine = new Map(routes.map(line => [line.id, results.filter(book => book.line === line.id)]));

  return (
    <div className="trail">
      <section className="trail-mast">
        <div className="site-width">
          <KnowledgeLandscape />
          <div className="trail-intro">
            <h1 className="font-display">AI 知视</h1>
            <p>{routes.length} 条学习路线，{concepts.length} 个概念，跟着图解学 AI。</p>
          </div>
        </div>
      </section>
      <div className="trail-nav">
        <div className="site-width">
          <div role="group" aria-label="内容视图">
            {views.map(({ id, label, icon: Icon }) => (
              <button key={id} aria-pressed={view === id} onClick={() => changeView(id)}>
                <Icon size={18} aria-hidden />{label}
              </button>
            ))}
          </div>
          {view === "catalog" && (
            <div className="trail-search">
              <Search size={18} aria-hidden />
              <input type="text" ref={searchInput} aria-label="搜索概念" value={query}
                placeholder={route ? `在「${route.tag}」中搜索` : "搜索概念，如 Token、Agent、微调"}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => { if (e.key === "Escape" && !e.nativeEvent.isComposing) setQuery(""); }}
              />
              {query && <button aria-label="清除搜索" onClick={() => {
                setQuery("");
                searchInput.current?.focus();
              }}><X size={18} /></button>}
            </div>
          )}
        </div>
      </div>

      <div className="site-width trail-body">
        {view === "map" ? (
          <ConceptMap onSelectConcept={id => navigate(`/ai-knowledge/${id}`, { state: { from } })} />
        ) : view === "video" ? (
          <Videos from={from} />
        ) : (
          <div className="trail-library">
            <aside className="trail-rail" aria-label="学习路线">
              <div className="trail-progress">
                <div><Flag size={16} aria-hidden />{route ? route.tag : "学习进度"}<strong>{totalDone} / {books.length}</strong></div>
                <progress aria-label="已完成概念" max={books.length} value={totalDone} />
                {next && (
                  <Link to={next.path} state={{ from }} title={next.title}>
                    <span>{label} · {next.short ?? next.title}</span><ArrowRight size={16} />
                  </Link>
                )}
              </div>
              <nav aria-label="选择学习路线">
                <h2>学习路线<span>完成 / 总数</span></h2>
                <button aria-pressed={!route} onClick={() => changeView("catalog", "")}>
                  <Library />全部概念<small>{finished(concepts)}/{concepts.length}</small>
                </button>
                {routes.map(({ id, books, tag, Icon }) => (
                  <button key={id} aria-pressed={route?.id === id} onClick={() => changeView("catalog", id)}>
                    <Icon />{tag}<small>{finished(books)}/{books.length}</small>
                  </button>
                ))}
              </nav>
              <label className="trail-select">
                <Compass size={17} aria-hidden />
                <select value={route?.id ?? ""} aria-label="选择学习路线" onChange={e => changeView("catalog", e.target.value)}>
                  <option value="">全部路线</option>
                  {routes.map(line => <option key={line.id} value={line.id}>{line.tag}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden />
              </label>
            </aside>
            <div className="trail-shelf">
              <div className="trail-tools">
                <div role="group" aria-label="筛选学习状态">
                  {filters.map(({ id, label, count }) => (
                    <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                      {label}<small>{count}</small>
                    </button>
                  ))}
                </div>
                <div role="group" aria-label="显示方式">
                  <button aria-label="图解视图" title="图解视图" aria-pressed={!compact} onClick={() => setCompact(false)}><LayoutGrid /></button>
                  <button aria-label="紧凑列表" title="紧凑列表" aria-pressed={compact} onClick={() => setCompact(true)}><List /></button>
                </div>
              </div>
              <span role="status" className="sr-only">共 {results.length} 个概念，已完成 {totalDone} / {books.length}</span>
              {!results.length && (
                <div className="trail-empty">
                  <Compass size={32} />
                  <h2>{!term && filter === "saved" ? "还没有收藏" : !term && filter === "todo" ? "这部分已经学完了" :
                    !term && filter === "done" ? "还没有已完成的概念" : "没有匹配的概念"}</h2>
                  <button onClick={() => changeView("catalog", "", true)}>查看全部概念 <ArrowRight size={16} /></button>
                </div>
              )}
              {routes.map((line) => {
                const entries = byLine.get(line.id);
                if (!entries?.length) return null;
                return (
                  <section className="trail-section" key={line.id}>
                    <div className="trail-heading">
                      <span>{line.number}</span>
                      <h2>{line.tag}</h2>
                      <small>{filter === "all" && !term && finished(entries)
                        ? `已完成 ${finished(entries)}/${entries.length}`
                        : `${entries.length} 个概念`}</small>
                      <button onClick={() => changeView("catalog", route ? "" : line.id)}>
                        {route ? "全部路线" : "只看这条路线"}<ChevronRight size={15} />
                      </button>
                    </div>
                    {route && <p className="trail-blurb">{line.blurb}</p>}
                    <div className={compact ? "trail-list" : "trail-cards"}>
                      {entries.map(book => (
                        <Book key={book.id} book={book} from={from} compact={compact}
                          read={done.has(book.path)} saved={marked.has(book.path)}
                          toggleSaved={toggleSaved} toggleCompleted={toggleCompleted} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <section className="trail-request">
        <div className="site-width">
          <img src="/imgs/guide/explore.svg" width="132" height="132" loading="lazy" decoding="async" alt="" />
          <div><h2 className="font-display">没找到想读的概念？</h2><p>把问题写在 GitHub 上，或在知识星球留言。</p></div>
          <a href="https://github.com/ConardLi/easy-learn-ai/issues/new" rel="noopener noreferrer" target="_blank">
            提个概念给我们 <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
    </div>
  );
}

const Cover = React.memo(function Cover({ book }: { book: Concept }) {
  const Drawing = COVER_MAP[book.id];
  return (
    <div className="trail-cover" aria-hidden>
      {Drawing ? <Drawing /> : <img loading="lazy" decoding="async" alt="" src={book.imageUrl} />}
    </div>
  );
});

type BookProps = Pick<ReturnType<typeof useLearning>, "toggleCompleted" | "toggleSaved"> & {
  book: Concept;
  read: boolean;
  saved: boolean;
  compact: boolean;
  from: string;
};

const Book = React.memo(function Book({ book, read, saved, compact, from, toggleSaved, toggleCompleted }: BookProps) {
  return (
    <article className="trail-book" data-read={read}>
      <Link className="group trail-open" to={book.path} state={{ from }} aria-label={`轻松理解 ${book.title}`}>
        {!compact && <Cover book={book} />}
        <div>
          <h3>{book.title}</h3>
          <p>{book.description}</p>
        </div>
      </Link>
      <div className="trail-actions">
        <button aria-pressed={read} aria-label={`${read ? "取消完成" : "标为完成"} ${book.title}`}
          title={read ? "取消完成" : "标为完成"} onClick={() => toggleCompleted(book.path)}>
          {read ? <CheckCircle2 /> : <Circle />}<span>{read ? "已完成" : "标为完成"}</span>
        </button>
        <button aria-pressed={saved} aria-label={`${saved ? "取消收藏" : "收藏"} ${book.title}`}
          title={saved ? "取消收藏" : "收藏"} onClick={() => toggleSaved({ path: book.path, title: book.title, kind: "概念" })}>
          <Bookmark fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
    </article>
  );
});

function Videos({ from }: { from: string }) {
  return (
    <div className="trail-videos">
      {aiKnowledgeVideoData.map(item => {
        const src = item.videoCoverUrl || item.imageUrl;
        return (
          <article key={item.id}>
            <a className="trail-preview" href={item.bilibiliUrl} target="_blank" rel="noopener noreferrer" aria-label={`在 B 站观看 ${item.title}`}>
              <img src={src} srcSet={previewSources[src]} sizes="(min-width: 800px) 280px, 90vw" loading="lazy" decoding="async" alt="" />
              <PlayCircle size={42} />
              <span>{item.duration}</span>
            </a>
            <div>
              <h2>{item.title.replace(/^轻松理解\s*/, "")}</h2>
              <p>{item.description}</p>
              <div>
                {item.bilibiliUrl && <a href={item.bilibiliUrl} target="_blank" rel="noopener noreferrer">B 站观看 <ArrowUpRight size={16} /></a>}
                <Link to={`/ai-knowledge/${item.id}`} state={{ from }}>打开配套 PPT <ArrowRight size={16} /></Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
