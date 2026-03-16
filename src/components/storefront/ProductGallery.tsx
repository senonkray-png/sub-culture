'use client';

import { useState } from 'react';
import Image from 'next/image';

export default function ProductGallery({ images }: { images: { image_url: string; sort_order: number }[] }) {
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  const [activeIndex, setActiveIndex] = useState(0);

  if (sorted.length === 0) {
    return (
      <div className="aspect-[3/4] bg-gray-100 rounded-xl flex items-center justify-center text-gray-300 text-6xl">
        📦
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Главное фото */}
      <div className="aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden relative">
        <Image
          src={sorted[activeIndex].image_url}
          alt="Product image"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Миниатюры */}
      {sorted.length > 1 && (
        <div className="flex gap-2">
          {sorted.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                i === activeIndex ? 'border-black' : 'border-transparent hover:border-gray-300'
              }`}
            >
              <Image
                src={img.image_url}
                alt={`Thumbnail ${i + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
