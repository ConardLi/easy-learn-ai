export function scrollToContent(element: HTMLElement | null, center = false) {
  if (!element) return;
  const { top, height } = element.getBoundingClientRect();
  const header = document.querySelector("header")?.clientHeight ?? 0;
  const offset = center ? Math.max(12, (window.innerHeight - height - header) / 2) : 12;

  window.scrollTo({
    top: window.scrollY + top - header - offset,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
}
