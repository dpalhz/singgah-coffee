"use client";

import { Children, useEffect, useMemo, useRef, useState } from "react";

const INITIAL_ITEMS = 20;
const LOAD_BATCH = 15;

export function InfiniteGalleryGrid({ children }: { children: React.ReactNode }) {
  const items = useMemo(() => Children.toArray(children), [children]);
  const [visibleCount, setVisibleCount] = useState(Math.min(INITIAL_ITEMS, items.length));
  const sentinelRef = useRef<HTMLDivElement>(null);
  const hasMore = visibleCount < items.length;

  useEffect(() => {
    setVisibleCount((current) => Math.min(Math.max(current, INITIAL_ITEMS), items.length));
  }, [items.length]);

  useEffect(() => {
    if (!hasMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setVisibleCount((current) => Math.min(current + LOAD_BATCH, items.length));
      },
      { rootMargin: "640px 0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, items.length]);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4 2xl:grid-cols-5">
        {items.slice(0, visibleCount)}
      </div>
      {hasMore ? (
        <div
          aria-hidden="true"
          className="grid grid-cols-2 gap-3 pt-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4 2xl:grid-cols-5"
          ref={sentinelRef}
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              className="aspect-[3/4] animate-pulse rounded-xl bg-[var(--line)]"
              key={index}
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
