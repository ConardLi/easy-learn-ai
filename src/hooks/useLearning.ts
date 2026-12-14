import { useSyncExternalStore } from "react";

export type LearningItem = { path: string; title: string; kind: string };

type LearningState = {
  saved: LearningItem[];
  recent: LearningItem[];
  completed: string[];
};

const key = "easy-ai.learning.v1";
const recentLimit = 40;
const listeners = new Set<() => void>();
const empty: LearningState = { saved: [], recent: [], completed: [] };
let temporary = false;

function isPath(path: unknown): path is string {
  return typeof path === "string" && /^\/(?!\/)[^\\\s]*$/.test(path);
}

function isItem(item: LearningItem) {
  return isPath(item?.path) && typeof item.title === "string" && typeof item.kind === "string";
}

function read(): LearningState {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!data) return empty;
    return {
      saved: Array.isArray(data.saved) ? data.saved.filter(isItem) : [],
      recent: Array.isArray(data.recent) ? data.recent.filter(isItem).slice(0, recentLimit) : [],
      completed: Array.isArray(data.completed) ? data.completed.filter(isPath) : [],
    };
  } catch {
    temporary = true;
    return empty;
  }
}

// 同页组件共享一份快照。禁用本地存储或额度不足时，仍可在当前页面使用。
let state = read();
const snapshot = () => state;
function update(change: Partial<LearningState>) {
  state = { ...state, ...change };
  try {
    localStorage.setItem(key, JSON.stringify(state));
    temporary = false;
  } catch {
    // 保留内存中的操作，不因写入失败回滚。
    temporary = true;
  }
  listeners.forEach((notify) => notify());
}

function sync(event: StorageEvent) {
  if (event.key !== key && event.key !== null) return;
  state = read();
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  if (!listeners.size) window.addEventListener("storage", sync);
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
    if (!listeners.size) window.removeEventListener("storage", sync);
  };
}

function toggleSaved({ path, title, kind }: LearningItem) {
  const rest = state.saved.filter((item) => item.path !== path);
  update({ saved: rest.length === state.saved.length ? [{ path, title, kind }, ...rest] : rest });
}

function toggleCompleted(path: string) {
  update({
    completed: state.completed.includes(path)
      ? state.completed.filter((value) => value !== path)
      : [path, ...state.completed],
  });
}

function record({ path, title, kind }: LearningItem) {
  const first = state.recent[0];
  if (first?.path === path && first.title === title && first.kind === kind) return;
  const rest = state.recent.filter((item) => item.path !== path);
  update({ recent: [{ path, title, kind }, ...rest].slice(0, recentLimit) });
}

function removeRecent(path: string) {
  update({ recent: state.recent.filter((item) => item.path !== path) });
}

function clearRecent() {
  update({ recent: [] });
}

export function useLearning() {
  const data = useSyncExternalStore(subscribe, snapshot, () => empty);
  return { ...data, temporary, toggleSaved, toggleCompleted, record, removeRecent, clearRecent };
}
