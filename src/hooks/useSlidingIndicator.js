import { useEffectEvent, useLayoutEffect } from 'react';

export function useSlidingIndicator(containerRef, indicatorRef, update, depA, depB) {
  const position = useEffectEvent(() => {
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    if (!container || !indicator) return false;
    return update(container, indicator) !== false;
  });

  useLayoutEffect(() => {
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    if (!container || !indicator) return;

    let rafId = 0;

    function sync() {
      if (!position()) return;
      if (!indicator.dataset.ready) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          indicator.dataset.ready = 'true';
        });
      }
    }

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(container);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [containerRef, indicatorRef, depA, depB]);
}
