"use client";

import { useState } from "react";

interface ExpandCardItem {
  src: string;
  alt: string;
  name?: string;
  text?: string;
}

export function ExpandCards({ items }: { items: ExpandCardItem[] }) {
  const [expandedIndex, setExpandedIndex] = useState(0);

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-center gap-2 md:gap-3">
        {items.map((item, idx) => {
          const isExpanded = idx === expandedIndex;
          const width = isExpanded ? "32rem" : "6rem";

          return (
            <div
              key={idx}
              className="relative cursor-pointer overflow-hidden rounded-2xl md:rounded-3xl transition-all duration-500 ease-in-out group"
              style={{
                width,
                height: "26rem",
              }}
              onMouseEnter={() => setExpandedIndex(idx)}
            >
              <img
                className="absolute inset-0 w-full h-full object-cover"
                src={item.src}
                alt={item.alt}
              />

              {/* Gradient overlay for text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Quote overlay on expanded card */}
              {isExpanded && item.text && (
                <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
                  {item.name && (
                    <p className="text-white font-semibold text-lg drop-shadow-lg">
                      — {item.name}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
