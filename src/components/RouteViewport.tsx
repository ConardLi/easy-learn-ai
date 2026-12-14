import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { ListStateContext } from "../hooks/useListState";
import { chapters } from "../data/chapters";

function PageLoading() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 150);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="grid min-h-[60vh] place-items-center">
      {visible && (
        <span className="flex items-center gap-3 font-semibold text-ink-secondary">
          <span aria-hidden className="h-5 w-5 rounded-full border-2 border-butter border-t-ink motion-safe:animate-spin" />
          正在加载页面…
        </span>
      )}
    </div>
  );
}

type PageProps = React.PropsWithChildren<{ pathname: string }>;

class PageBoundary extends React.Component<PageProps> {
  state = { pathname: this.props.pathname, failed: false };

  static getDerivedStateFromProps({ pathname }: PageProps, state: { pathname: string }) {
    return pathname !== state.pathname ? { pathname, failed: false } : null;
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    // 新版本发布后旧分包可能已过期，重新请求入口才能拿到最新文件名。
    return (
      <section role="alert" className="px-6 py-24 text-center">
        <h1 className="font-display text-display-lg mb-6">页面加载失败</h1>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <button type="button" className="btn-stamp bg-butter" onClick={() => window.location.reload()}>
            重新加载
          </button>
          <Link className="font-semibold underline" to="/">返回首页</Link>
        </div>
      </section>
    );
  }
}

type PageEntry = {
  key: string;
  pathname: string;
  search: string;
  top: number;
  fields: Map<string, unknown>;
  listKey?: string;
};

// 与页面同处 Suspense 内，分包就绪后再恢复，避免读到临时加载页的高度。
function PageScroll({ children }: React.PropsWithChildren) {
  const { key, pathname, hash, search, state } = useLocation();
  const navigation = useNavigationType();
  const history = useRef(new Map<string, PageEntry>());
  const target = useRef(0);

  const page = useMemo(() => {
    const entries = history.current;
    const previous = Array.from(entries.values()).pop();
    // 详情页只记住真正带它进来的列表，防止从全站搜索进入时拾取无关的旧筛选。
    const parent = previous?.listKey ? entries.get(previous.listKey) : undefined;
    const saved = navigation === "POP"
      ? entries.get(key)
      : parent?.pathname === pathname && parent.search === search ? parent : undefined;
    const list = previous && state?.from === previous.pathname + previous.search
      ? previous : parent ?? previous;
    const listKey = saved ? saved.listKey
      : list && (pathname.startsWith(list.pathname + "/") || state?.from === list.pathname + list.search)
        ? list.key : undefined;
    return {
      key, pathname, search, listKey,
      fields: new Map(saved?.fields),
      top: saved?.top ?? 0,
      restore: !!saved || (!!previous && !hash && (navigation === "PUSH" || pathname === "/" || previous.pathname !== pathname || previous.search !== search)),
    };
  }, [key, pathname, hash, search, state, navigation]);

  useLayoutEffect(() => {
    const entries = history.current;
    entries.delete(key);
    entries.set(key, page);
    if (entries.size > 40) entries.delete(entries.keys().next().value);

    target.current = page.top;
    if (page.restore) window.scrollTo(0, target.current);
    // 卸载时 DOM 可能已经收缩，使用最后一个滚动事件的位置。
    const onScroll = () => { page.top = window.scrollY; };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [key, page]);

  useEffect(() => {
    const top = target.current;
    if (!top || Math.abs(window.scrollY - top) < 1 || !window.ResizeObserver) return;
    // 正文初次挂载时内容还未展开。高度足够或用户主动操作即停止等待。
    const observer = new ResizeObserver(() => {
      if (document.documentElement.scrollHeight >= top + window.innerHeight) {
        window.scrollTo(0, top);
        stop();
      }
    });
    const events = ["wheel", "pointerdown", "keydown"];
    const timer = window.setTimeout(stop, 3000);
    function stop() {
      window.clearTimeout(timer);
      observer.disconnect();
      events.forEach((event) => window.removeEventListener(event, stop));
    }
    events.forEach((event) => window.addEventListener(event, stop, { passive: true }));
    observer.observe(document.body);
    return stop;
  }, [key]);

  return (
    <ListStateContext.Provider key={key} value={page.fields}>
      {children}
    </ListStateContext.Provider>
  );
}

export default function RouteViewport({ children }: React.PropsWithChildren) {
  const { pathname } = useLocation();
  useEffect(() => {
    const chapter = chapters.find(({ path }) => pathname === path || pathname.startsWith(path + "/"));
    document.title = chapter ? `${chapter.title} · Easy AI` : "Easy AI - code秘密花园";
  }, [pathname]);

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  return (
    <main id="main-content" tabIndex={-1}>
      <PageBoundary pathname={pathname}>
        <Suspense fallback={<PageLoading />}>
          <PageScroll>{children}</PageScroll>
        </Suspense>
      </PageBoundary>
    </main>
  );
}
