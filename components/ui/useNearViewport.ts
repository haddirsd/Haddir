"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mounts card content shortly before the card enters its visible scroll area.
 * The observer disconnects after the first intersection to avoid repeat work.
 */
export function useNearViewport<T extends HTMLElement>(
  rootMargin = "320px 0px",
  rootSelector?: string
) {
  const ref = useRef<T | null>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || isNearViewport) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsNearViewport(true);
      return;
    }

    const root = rootSelector ? element.closest(rootSelector) : null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNearViewport(true);
        observer.disconnect();
      },
      { root, rootMargin, threshold: 0 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [isNearViewport, rootMargin, rootSelector]);

  return { ref, isNearViewport };
}
