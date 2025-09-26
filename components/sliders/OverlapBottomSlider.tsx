'use client';

import { useState } from 'react';
import { Media } from '@/lib/products';

interface SliderProps {
  media: Media;
  title?: string;
}

export default function OverlapBottomSlider({ media, title }: SliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const allMedia = [...media.videos || [], ...media.images || []];

  const isVideo = (url: string) => url.match(/\.(mp4|webm|ogg)$/i);

  return (
    <div className="relative py-4">
      {title && <h3 className="text-lg font-semibold px-4 mb-3">{title}</h3>}
      
      {/* Main media display */}
      <div className="relative aspect-[4/3] bg-gray-100">
        {isVideo(allMedia[activeIndex]) ? (
          <video
            controls
            className="w-full h-full object-contain"
            playsInline
          >
            <source src={allMedia[activeIndex]} type="video/mp4" />
          </video>
        ) : (
          <img
            src={allMedia[activeIndex]}
            alt={title || 'Media'}
            className="w-full h-full object-contain"
          />
        )}
      </div>

      {/* Thumbnails overlay on bottom */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[90%] p-2 bg-white/80 backdrop-blur-sm rounded-xl border shadow-lg z-10">
        <div className="flex gap-2 overflow-x-auto pb-2 snap-x scrollbar-hide">
          {allMedia.map((url, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all
                ${activeIndex === idx ? 'border-blue-500 scale-110' : 'border-transparent'}
              `}
            >
              {isVideo(url) ? (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <span className="text-2xl">▶️</span>
                </div>
              ) : (
                <img
                  src={url}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {media.description && (
        <p className="mt-6 px-4 text-gray-600 text-sm">{media.description}</p>
      )}
    </div>
  );
}