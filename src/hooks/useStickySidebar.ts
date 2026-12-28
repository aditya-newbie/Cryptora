import { useEffect, useState } from "react";

const STICKY_TOP_VAR = "--sidebar-sticky-top";
const SIDEBAR_TOP_VAR = "--sidebar-top";

export function useStickySidebar<T extends HTMLElement = HTMLDivElement>() {
  const [container, setContainer] = useState<T | null>(null);

  useEffect(() => {
    if (!container) return;

    const header = document.querySelector("header");
    const selectorBar = container.previousElementSibling;
    let rafId: number | null = null;
    let lastStickyTop = -1;
    let lastSidebarTop = -1;

    const update = () => {
      rafId = null;

      const stickyTop = Math.ceil(header?.getBoundingClientRect().height ?? 0);
      const containerTop = Math.ceil(container.getBoundingClientRect().top);
      const sidebarTop = Math.max(containerTop, stickyTop);

      if (stickyTop !== lastStickyTop) {
        lastStickyTop = stickyTop;
        container.style.setProperty(STICKY_TOP_VAR, `${stickyTop}px`);
      }

      if (sidebarTop !== lastSidebarTop) {
        lastSidebarTop = sidebarTop;
        container.style.setProperty(SIDEBAR_TOP_VAR, `${sidebarTop}px`);
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleUpdate)
        : null;
    if (resizeObserver) {
      if (header) resizeObserver.observe(header);
      if (selectorBar) resizeObserver.observe(selectorBar);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      resizeObserver?.disconnect();
      container.style.removeProperty(STICKY_TOP_VAR);
      container.style.removeProperty(SIDEBAR_TOP_VAR);
    };
  }, [container]);

  return setContainer;
}
