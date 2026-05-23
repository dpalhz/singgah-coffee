"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export function EventRichContent({ html }: { html: string }) {
  const [selectedImage, setSelectedImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedImage(null);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <article
        className="prose-event card public-responsive-card"
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target.tagName !== "IMG") return;

          const image = target as HTMLImageElement;
          setSelectedImage({
            src: image.currentSrc || image.src,
            alt: image.alt || "Event image",
          });
        }}
      />

      {selectedImage ? (
        <button
          aria-label="Close image preview"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedImage(null)}
          type="button"
        >
          <div
            className="relative h-[70vh] w-full max-w-5xl overflow-hidden rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={selectedImage.src}
              alt={selectedImage.alt}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
        </button>
      ) : null}
    </>
  );
}
