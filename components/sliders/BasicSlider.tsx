'use client';

import { useState } from 'react';
import { Media } from '@/lib/products';

interface BasicSliderProps {
  media: Media;
}

export default function BasicSlider({ media }: BasicSliderProps) {
  const allMedia = [...(media.videos || []), ...(media.images || [])];
  const [activeIndex, setActiveIndex] = useState(0);

  // Check if URL is a video based on extension only (not Drive detection)
  const isVideo = (url: string) => url.match(/\.(mp4|webm|ogg)$/i);

  // Check if it's from videos array (more reliable than extension)
  const isFromVideoArray = (url: string) => media.videos?.includes(url) || false;

  const isGoogleDrive = (url: string) => url.includes('drive.google.com');

  const getGoogleDriveEmbedUrl = (url: string): string | null => {
    const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch) {
      return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
    }
    const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idMatch) {
      return `https://drive.google.com/file/d/${idMatch[1]}/preview`;
    }
    return null;
  };

  // Xử lý tự động chuyển slide khi video kết thúc
  const handleVideoEnded = () => {
    if (activeIndex < allMedia.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else {
      setActiveIndex(0);
    }
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % allMedia.length);
  };
  const prevSlide = () => {
    setActiveIndex((prev) => (prev === 0 ? allMedia.length - 1 : prev - 1));
  };

  if (allMedia.length === 0) return <div>No media</div>;

  return (
    <div className="relative w-full max-w-2xl mx-auto h-80 md:h-96 bg-gray-900 rounded-xl overflow-hidden flex items-center justify-center">
      {/* Slides */}
      {allMedia.map((url, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-500 ${
            activeIndex === idx ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {isFromVideoArray(url) ? (
            // It's a video (from videos array)
            isGoogleDrive(url) ? (
              <iframe
                src={getGoogleDriveEmbedUrl(url) || url}
                className="w-full h-full"
                allow="autoplay; encrypted-media"
                allowFullScreen
                style={{ border: 'none' }}
              />
            ) : (
              <video
                muted
                autoPlay
                controls={false}
                playsInline
                className="w-full h-full object-contain bg-black"
                onEnded={activeIndex === idx ? handleVideoEnded : undefined}
              >
                <source src={url} type="video/mp4" />
              </video>
            )
          ) : (
            // It's an image
            <img
              src={url}
              alt={`Slide ${idx + 1}`}
              className="w-full h-full object-contain bg-black"
            />
          )}
        </div>
      ))}
      {/* Prev/Next buttons */}
      <button
        onClick={prevSlide}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white z-20"
        aria-label="Previous"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white z-20"
        aria-label="Next"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {allMedia.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className={`w-3 h-3 rounded-full border border-white ${
              activeIndex === idx ? 'bg-green-400' : 'bg-white/30'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
