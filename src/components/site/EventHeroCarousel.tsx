"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

type CarouselImage = {
  id: string;
  imageUrl: string;
  altText: string | null;
};

export function EventHeroCarousel({
  images,
  fallbackAlt,
}: {
  images: CarouselImage[];
  fallbackAlt: string;
}) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const active = images[index];

  useEffect(() => {
    if (images.length <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current === images.length - 1 ? 0 : current + 1));
    }, 4500);

    return () => window.clearInterval(timer);
  }, [images.length, isPaused]);

  if (!active) return null;

  return (
    <div
      className="grid gap-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="card relative h-[320px] overflow-hidden sm:h-[420px] lg:h-[560px]">
        <Image
          src={active.imageUrl}
          alt={active.altText || fallbackAlt}
          fill
          className="object-cover"
          priority
        />
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/65 via-black/20 to-transparent p-4 text-white">
            <button
              aria-label="Previous image"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/25 transition hover:bg-black/40"
              onClick={() => setIndex((current) => (current === 0 ? images.length - 1 : current - 1))}
              type="button"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2">
              {images.map((image, imageIndex) => (
                <button
                  key={image.id}
                  aria-label={`Go to image ${imageIndex + 1}`}
                  className={`h-2.5 rounded-full transition ${
                    imageIndex === index ? "w-8 bg-white" : "w-2.5 bg-white/45 hover:bg-white/70"
                  }`}
                  onClick={() => setIndex(imageIndex)}
                  type="button"
                />
              ))}
            </div>
            <button
              aria-label="Next image"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/25 transition hover:bg-black/40"
              onClick={() => setIndex((current) => (current === images.length - 1 ? 0 : current + 1))}
              type="button"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((image, imageIndex) => (
            <button
              key={image.id}
              className={`card relative h-24 overflow-hidden border-2 ${
                imageIndex === index ? "border-[var(--accent)]" : "border-transparent"
              }`}
              onClick={() => setIndex(imageIndex)}
              type="button"
            >
              <Image src={image.imageUrl} alt={image.altText || fallbackAlt} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
