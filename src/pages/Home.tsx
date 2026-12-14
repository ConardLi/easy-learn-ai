import React, { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Bookmark, Check, ChevronRight,
  Compass, Dices, FlaskConical, Github, KeyRound, List, Map, Pause, Play, Route, X,
} from "lucide-react";
import { Brand } from "../components/Header";
import { OceanArt } from "../components/OceanArt";
import ExperimentLab, { experiments, useExperiment } from "../components/labs/ExperimentLab";
import { bilibili, chapters, github } from "../data/chapters";
import { Island, islands } from "../data/islands";
import { useLearning, type LearningItem } from "../hooks/useLearning";
import { useListState } from "../hooks/useListState";
import { useInView } from "../hooks/useInView";
import { scrollToContent } from "../utils/scrollToContent";
import "./Home.css";

const gateway = "https://token.mmh1.top/?utm_source=easy-ai&utm_medium=home_chapter_card&utm_campaign=api_gateway";
const allLessons = islands.flatMap(island => island.lessons);
const homeState = { from: "/" };

function jumpTo(id: string) {
  const element = document.getElementById(id);
  element?.focus({ preventScroll: true });
  scrollToContent(element);
}

function getProgress(island: Island, completed: string[], recent: LearningItem[]) {
  const count = island.lessons.filter(lesson => completed.includes(lesson.path)).length;
  const last = recent.find(item => island.lessons.some(lesson => item.path === lesson.path));
  const at = Math.max(0, island.lessons.findIndex(lesson => lesson.path === last?.path));
  const next = [...island.lessons.slice(at), ...island.lessons.slice(0, at)].find(item => !completed.includes(item.path));
  return {
    count, finished: count === island.lessons.length,
    next: next || island.lessons[0], started: !!last || count > 0,
  };
}

function IslandGuide({ island, close, openLab }: {island: Island; close: () => void; openLab: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { completed, saved, toggleSaved, recent } = useLearning();
  const { count, next, started, finished } = getProgress(island, completed, recent);
  const [offset, setOffset] = useListState("guide-scroll-" + island.id, 0);
  const scroll = useRef<HTMLDivElement>(null);
  const experiment = experiments[island.number - 1];

  useLayoutEffect(() => {
    const node = dialog.current!;
    const root = document.documentElement;
    const previous = root.style.overflow;
    const trigger = document.activeElement;
    node.showModal();
    root.style.overflow = "hidden";
    const body = scroll.current!;
    if (offset) body.scrollTop = offset;
    return () => {
      root.style.overflow = previous;
      node.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} className="island-guide" aria-labelledby="island-name"
      style={{ "--origin": `${island.x}% ${island.y}%`, "--origin-mobile": `${island.mx}% ${island.my}%` } as React.CSSProperties}
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.currentTarget === event.target) close(); }}>
      <div className="guide-layout">
        <button className="guide-close" aria-label="关闭路线" onClick={close}><X /></button>
        <div className="guide-intro">
          <img src={island.art} alt="" width="230" height="230" />
          <div>
            <span className="guide-count">第 {island.number} 站 · 已学 {count} / {island.lessons.length}</span>
            <h2 id="island-name" className="font-display">{island.name}</h2>
            <p>{island.intro}</p>
          </div>
          <Link className="sun-action" to={next.path} state={homeState} onClick={() => setOffset(scroll.current!.scrollTop)}>
            {finished ? "重新学习" : started ? "继续学习" : "开始学习"}<ArrowRight size={19} />
          </Link>
        </div>
        <div ref={scroll} className="guide-stops">
          <h3>{island.question}</h3>
          <button type="button" className="guide-lab" onClick={openLab}>
            <FlaskConical size={18} />动手实验 · {experiment.label}<ArrowRight size={17} />
          </button>
          {island.groups.map(group => (
            <section key={group.id}>
              <Link className="guide-group" to={`/ai-knowledge?line=${group.id}`}>
                {group.name}<span>查看图解 <ArrowUpRight size={15} /></span>
              </Link>
              <ol>
                {group.lessons.map((lesson, i) => {
                  const kept = saved.some(item => item.path === lesson.path);
                  const done = completed.includes(lesson.path);
                  return (
                    <li key={lesson.path}>
                      <Link to={lesson.path} state={homeState} onClick={() => setOffset(scroll.current!.scrollTop)}>
                        {done ? <span className="guide-done" aria-label="已完成"><Check size={15} /></span> :
                          <span>{String(i+1).padStart(2,"0")}</span>}
                        <strong>{lesson.title}</strong>
                        {lesson.path === next.path && !finished && <i>{started ? "下一节" : "起点"}</i>}
                      </Link>
                      <button aria-pressed={kept} aria-label={(kept ? "取消收藏 " : "收藏 ") + lesson.title}
                        onClick={() => toggleSaved(lesson)}><Bookmark size={19} fill={kept ? "#ffcd47" : "none"} /></button>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
          <Link className="guide-bonus" to={island.resource.path}>
            <img src={`/imgs/guide/${island.resource.art}.svg`} width="44" height="44" alt="" />
            <span>拓展阅读<strong>{island.resource.title}</strong></span><ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </dialog>
  );
}

export default function Home() {
  const { recent, completed } = useLearning();
  const [selected, select] = useListState<number | null>("island", null);
  const [list, setList] = useListState("routes", false);
  const [paused, pause] = useListState("still", false);
  // 排除吸顶导航和锚点留白，跳到实验区时即使还露出一线海面也能暂停。
  const [sea, visible] = useInView<HTMLDivElement>({ threshold: 0, rootMargin: "-90px 0px 0px", once: false });
  const last = recent.find(item => allLessons.some(lesson => lesson.path === item.path));
  const current = islands.findIndex(area => area.lessons.some(l => l.path === last?.path));
  const [activeLab, switchLab] = useExperiment(current);
  const { hash } = useLocation();
  const [jumped, setJumped] = useListState("lab-anchor", false);
  useLayoutEffect(() => {
    if (hash === "#experiment" && !jumped) {
      jumpTo("experiment");
      setJumped(true);
    }
  }, [hash, jumped, setJumped]);
  function openLab(index: number) {
    switchLab(index);
    select(null);
    // 先归还原生弹窗焦点并解锁滚动，再定位到实验区。
    requestAnimationFrame(() => jumpTo("experiment"));
  }
  const progress = islands.map(island => getProgress(island, completed, recent));
  const start = Math.max(0, current >= 0 && !progress[current].finished ? current : progress.findIndex(p => !p.finished));
  const visited = progress.reduce((sum,p) => sum + p.count, 0);
  const resume = progress[start].next;
  const sample = useRef(-1);
  function surprise() {
    const choices = islands.map((_,index) => index).filter(i => i !== sample.current);
    sample.current = choices[Math.floor(Math.random() * choices.length)];
    select(sample.current);
  }
  const view = (
    <div className="view-choice" role="group" aria-label="切换浏览方式">
      <button aria-pressed={!list} onClick={() => setList(false)}><Map />地图</button>
      <button aria-pressed={list} onClick={() => setList(true)}><List />清单</button>
    </div>
  );

  return (
    <div className="home">
      <div ref={sea}>
        {list ? (
          <section className="route-catalog">
            <div className="site-width">
              <div className="route-heading"><h1 className="font-display">学习路线</h1>{view}</div>
              <p>已学完 {visited} / {allLessons.length} 个概念</p>
              <div className="catalog-routes">
                {islands.map((island,i) => (
                  <button key={island.id} onClick={() => select(i)}>
                    <img width="94" height="94" src={island.art} alt="" />
                    <span><b>{island.name}</b><small>{island.question}</small></span>
                    <span className="list-count">{progress[i].count} / {island.lessons.length}</span>
                    <ChevronRight />
                  </button>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <section className="explorer" aria-label="交互学习地图" data-animate={visible && !paused && selected === null}>
            <div className="explorer-inner">
              <div className="sea-title">
                <h1 className="font-display">AI 探索岛<span aria-hidden>✦</span></h1>
                <p>点开一座岛，探索 {allLessons.length} 个 AI 概念</p>
              </div>
              {view}
              <div className="ocean">
                <OceanArt />
                {islands.map((island,i) => (
                  <button key={island.id} className="island" aria-label={`探索${island.name}，${island.lessons.length} 节`}
                    aria-haspopup="dialog" onClick={() => select(i)}
                    style={{"--x":island.x+"%","--y":island.y+"%","--mx":island.mx+"%","--my":island.my+"%","--w":island.width} as React.CSSProperties}>
                    <span className="shore" aria-hidden />
                    <img src={island.art} width="300" height="300" alt="" draggable={false} />
                    <span className="island-name" data-current={i === start && !progress[i].finished}>
                      <b>{progress[i].finished ? <Check size={14} /> : island.number}</b>{island.name}<ChevronRight />
                    </span>
                    <span className="island-hint">{island.question}</span>
                    {progress[i].count > 0 && !progress[i].finished &&
                      <span className="island-meter"><i style={{width:100 * progress[i].count / island.lessons.length + "%"}} /></span>}
                  </button>
                ))}
              </div>
              <div className="sea-dock">
                {current >= 0 || visited > 0 ? (
                  <Link className="go" to={resume.path} state={homeState} title={resume.title}>
                    <Compass /><span>{visited === allLessons.length ? "重新学习" : "继续学习"} · {resume.title}</span><ArrowRight />
                  </Link>
                ) : (
                  <button className="go" onClick={() => select(start)}>
                    <Compass />从零开始<ArrowRight />
                  </button>
                )}
                <button className="lucky" aria-label="随机探索" title="随机探索" onClick={surprise}>
                  <Dices /><span>随机探索</span>
                </button>
                <button className="lab-jump" onClick={() => jumpTo("experiment")}><FlaskConical />实验室</button>
              </div>
              <button className="next-zone" onClick={() => jumpTo("experiment")}><ArrowDown />动手实验</button>
              <button className="sea-motion" aria-label={paused ? "播放地图动画" : "暂停地图动画"}
                onClick={() => pause(!paused)}>{paused ? <Play /> : <Pause />}</button>
            </div>
          </section>
        )}
      </div>
      {selected !== null && <IslandGuide island={islands[selected]} close={() => select(null)} openLab={() => openLab(selected)} />}
      <ExperimentLab active={activeLab} onSwitch={switchLab} related={current} />
      <section className="directory">
        <div className="site-width">
          <div className="route-heading"><h2 className="font-display">逛逛其他栏目</h2>
            <Link to="/ai-knowledge?view=map"><Route />知识图谱<ArrowUpRight /></Link>
          </div>
          <div className="directory-grid">
            {chapters.map(c => (
              <Link to={c.path} key={c.path}>
                <img src={`/imgs/guide/${c.art}.svg`} width="72" height="72" alt="" loading="lazy" decoding="async" />
                <div><h3>{c.title}</h3><p>{c.description}</p></div><ArrowUpRight aria-hidden />
              </Link>
            ))}
          </div>
          <a className="gateway-link" href={gateway} target="_blank" rel="noopener noreferrer">
            <KeyRound size={19} />模型中转站<span>国内直连，兼容主流模型 API</span><ArrowUpRight size={16} />
          </a>
        </div>
      </section>
      <footer className="site-width home-footer">
        <Brand />
        <span>© {new Date().getFullYear()} ConardLi · code 秘密花园</span>
        <a href={bilibili} target="_blank" rel="noopener noreferrer">B 站</a>
        <a href={github} target="_blank" rel="noopener noreferrer"><Github size={17} /> GitHub</a>
        <button onClick={() => jumpTo("main-content")}>回到顶部 <ArrowUp size={16}/></button>
      </footer>
    </div>
  );
}
