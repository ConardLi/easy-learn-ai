import React, { createContext, useContext, useLayoutEffect, useState } from "react";

// 每个历史记录由 RouteViewport 分配独立的字段表。不会写入 URL 或本地存储。
export const ListStateContext = createContext<Map<string, unknown> | null>(null);

export function useListState<T>(
  field: string,
  initial: T,
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const fields = useContext(ListStateContext);
  // 首次渲染即使用保存的值，让滚动恢复基于过滤后的列表高度。
  const [value, setValue] = useState<T>(() =>
    fields?.has(field) ? (fields.get(field) as T) : initial,
  );
  useLayoutEffect(() => {
    fields?.set(field, value);
  }, [fields, field, value]);
  return [value, setValue];
}
