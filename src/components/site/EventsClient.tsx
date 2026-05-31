"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { formatDate, formatEventTimeRange } from "@/lib/format";
import { HoverLift } from "@/components/motion/Motion";

type EventImage = { id: string; imageUrl: string; displayOrder: number };
type EventItem = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  description: string | null;
  location: string | null;
  posterUrl: string | null;
  eventDate: string;
  startTime: string | null;
  endTime: string | null;
  createdAt: string;
  images: EventImage[];
};

function getHeroImage(event: EventItem) {
  return event.posterUrl ?? event.images[0]?.imageUrl ?? null;
}

export function EventsClient({ initialEvents, initialCursor }: { initialEvents: EventItem[]; initialCursor: string | null }) {
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [search, setSearch] = useState("");
  const [loading, startTransition] = useTransition();
  const [isFetching, setIsFetching] = useState(false);
  const observerRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchEvents = useCallback(async (query: string, cursorId?: string | null) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (cursorId) params.set("cursor", cursorId);
    const res = await fetch(`/api/events?${params.toString()}`);
    return res.json() as Promise<{ items: EventItem[]; nextCursor: string | null }>;
  }, []);

  // Search handler with debounce
  const handleSearch = (value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      startTransition(async () => {
        const data = await fetchEvents(value);
        setEvents(data.items);
        setCursor(data.nextCursor);
      });
    }, 350);
  };

  // Infinite scroll
  useEffect(() => {
    if (!cursor) return;
    const el = observerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && cursor && !isFetching) {
          setIsFetching(true);
          fetchEvents(search, cursor)
            .then((data) => {
              setEvents((prev) => [...prev, ...data.items]);
              setCursor(data.nextCursor);
            })
            .catch(() => {})
            .finally(() => setIsFetching(false));
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [cursor, search, isFetching, fetchEvents]);

  return (
    <section className="container-page pb-12">
      {/* Search */}
      <div className="mb-8 flex justify-center">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Cari acara..."
            className="h-10 w-full rounded-lg border border-[var(--line)] bg-[var(--input)] pl-10 pr-4 text-sm outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--accent)_15%,transparent)]"
          />
        </div>
      </div>

      {/* Events Grid */}
      {events.length ? (
        <div className="public-grid-three grid gap-4 sm:gap-5">
          {events.map((event) => {
            const hero = getHeroImage(event);
            const timeLabel = formatEventTimeRange(event.startTime, event.endTime);

            return (
              <HoverLift key={event.id}>
                <Link
                  className="card-premium group block h-full"
                  href={`/events/${event.slug}`}
                >
                  <div className="relative h-52 overflow-hidden sm:h-60">
                    {hero ? (
                      <Image
                        src={hero}
                        alt={event.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[var(--surface)] p-6 text-center text-sm font-bold">
                        Belum ada gambar
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  </div>
                  <div className="grid gap-3 p-5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,var(--card))] px-2.5 py-0.5 text-[var(--accent)]">
                        {formatDate(event.eventDate)}
                      </span>
                      {timeLabel ? (
                        <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5">
                          {timeLabel}
                        </span>
                      ) : null}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold leading-snug">{event.title}</h2>
                      {event.location && (
                        <p className="subtle mt-1 text-xs">{event.location}</p>
                      )}
                    </div>
                    {(event.excerpt || event.description) && (
                      <p className="subtle text-sm leading-relaxed line-clamp-2">
                        {event.excerpt || event.description}
                      </p>
                    )}
                    <p className="text-[10px] text-[var(--muted)]">
                      Dibuat {formatDate(event.createdAt)}
                    </p>
                  </div>
                </Link>
              </HoverLift>
            );
          })}
        </div>
      ) : (
        <div className="card-premium p-10 text-center">
          <p className="subtle">{search ? "Tidak ada acara yang cocok." : "Belum ada acara."}</p>
        </div>
      )}

      {/* Infinite scroll trigger */}
      {cursor && (
        <div ref={observerRef} className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--accent)]" />
        </div>
      )}

      {/* Loading overlay for search */}
      {loading && events.length > 0 && (
        <div className="flex justify-center py-4">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--accent)]" />
        </div>
      )}
    </section>
  );
}
