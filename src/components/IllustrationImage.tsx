import React from "react";
import { useInView } from "../hooks/useInView";

interface Props {
  src: string;
  alt: string;
  animation?: "up" | "pop";
  className?: string;
}

// Keep the layout stable while the image decodes. The resting state is always visible.
export function IllustrationImage({ src, alt, animation = "up", className = "" }: Props) {
  const [ref, visible] = useInView<HTMLDivElement>({ threshold: 0 });
  return (
    <div ref={ref} className={`w-full ${className}`}>
      <img src={src} alt={alt} loading="lazy" decoding="async" width="400" height="400"
        className={`w-full aspect-square object-contain ${visible ? "illustration-" + animation : ""}`} />
    </div>
  );
}
