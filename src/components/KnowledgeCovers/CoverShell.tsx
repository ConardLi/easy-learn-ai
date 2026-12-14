import React, { useLayoutEffect, useRef, useState } from "react";
import "./CoverShell.css";

type CoverShellProps = {
  bgClassName?: string;
  dotColor?: string;
  dotOpacity?: number;
  children: React.ReactNode;
};

// 全部卡片共享一个观察器。提前约一行绘制，滚回已读卡片时无需重新挂载。
const pending = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | undefined;

function observeCover(node: Element, show: () => void) {
  observer ??= new IntersectionObserver(
    (entries, shared) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        shared.unobserve(entry.target);
        pending.get(entry.target)?.();
        pending.delete(entry.target);
      }
    },
    { rootMargin: "480px 0px" },
  );
  pending.set(node, show);
  observer.observe(node);
  return () => {
    observer?.unobserve(node);
    pending.delete(node);
  };
}

// 封面是静态 SVG。部分旧图元同时用 transform 定位和 group-hover 改写 transform，
// 会导致悬停时图元跳到原点。只在挂载时移除冲突的工具类，保留原始坐标和颜色反馈。
function prepareCover(svg: SVGSVGElement | null) {
  if (!svg) return;
  svg.pauseAnimations?.(); // 停止图元自带的无限 SMIL 闪烁，交互反馈统一交给 CSS。
  svg.querySelectorAll('[transform][class*="group-hover:"]').forEach((element) => {
    const conflicts = Array.from(element.classList).filter((name) =>
      /^group-hover:-?(translate|rotate|scale|skew)-/.test(name),
    );
    if (conflicts.length) element.classList.remove(...conflicts);
  });
}

const CoverShell: React.FC<CoverShellProps> = ({
  bgClassName = "bg-cream",
  dotColor = "#241C15",
  dotOpacity = 0.08,
  children,
}) => {
  const shell = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(() => typeof IntersectionObserver === "undefined");

  useLayoutEffect(() => {
    if (!ready && shell.current) {
      return observeCover(shell.current, () => setReady(true));
    }
  }, [ready]);

  return (
    <div
      ref={shell}
      aria-hidden
      className={`knowledge-cover absolute inset-0 ${bgClassName}`}
      style={{ "--dot-color": dotColor, "--dot-opacity": dotOpacity } as React.CSSProperties}
    >
      {ready && (
        <svg
          ref={prepareCover}
          viewBox="0 0 320 200"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {children}
        </svg>
      )}
    </div>
  );
};

export default CoverShell;
