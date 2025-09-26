'use client';

import { useState } from 'react';
import { Media } from '@/lib/products';

interface MediaSliderProps {
  media: Media;
  title: string;
}

export default function MediaSlider({ media, title }: MediaSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  
  const videos = media.videos || [];
  const images = media.images || [];
  const allMedia = [...videos, ...images];

  const goToNext = () => {
    setActiveIndex((current) => 
      current === allMedia.length - 1 ? 0 : current + 1
    );
  };

  const goToPrevious = () => {
    setActiveIndex((current) => 
      current === 0 ? allMedia.length - 1 : current - 1
    );
  };

  const isVideo = (url: string) => url.match(/\.(mp4|webm|ogg)$/i);

  return (
    <div className="relative">
      {title && <h2 className="text-xl font-semibold text-gray-800 mb-4">{title}</h2>}
      {media.description && (
        <p className="text-gray-600 mb-6">{media.description}</p>
      )}
      
      <div className="relative overflow-hidden rounded-xl bg-gray-50 border border-gray-200">
        <div className="aspect-[16/9] relative">
          {isVideo(allMedia[activeIndex]) ? (
            <video
              controls
              className="w-full h-full object-contain"
              autoPlay={false}
              playsInline
            >
              <source src={allMedia[activeIndex]} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ) : (
            <img
              src={allMedia[activeIndex]}
              alt={`${title} ${activeIndex + 1}`}
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {allMedia.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 text-gray-800 p-2 rounded-full shadow-md hover:bg-gray-100 transition-all"
              aria-label="Previous"
            >
              ←
            </button>
            <button
              onClick={goToNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 text-gray-800 p-2 rounded-full shadow-md hover:bg-gray-100 transition-all"
              aria-label="Next"
            >
              →
            </button>
          </>
        )}

        {allMedia.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
            {allMedia.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === activeIndex ? 'bg-blue-600' : 'bg-gray-300'
                } hover:bg-blue-500`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {allMedia.length > 1 && (
        <div className="mt-6 flex gap-4 overflow-x-auto px-2 pb-2 snap-x">
          {allMedia.map((url, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border-2 ${
                index === activeIndex ? 'border-blue-500' : 'border-gray-200'
              } hover:border-blue-300 transition-all`}
            >
              {isVideo(url) ? (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                  <span className="text-2xl text-gray-600">▶️</span>
                </div>
              ) : (
                <img
                  src={url}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}