'use client';

import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Media } from '@/lib/products';

interface SliderProps {
  media: Media;
  title?: string;
  price?: string;
  features?: string[];
}

export default function OverlapTopSlider({ media, title, price, features }: SliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  // Hiển thị hình ảnh trước, sau đó mới đến video
  const allMedia = [...(media.images || []), ...(media.videos || [])];

  const isVideo = (url: string) => url.match(/\.(mp4|webm|ogg)$/i);

  useEffect(() => {
    const timeline = gsap.timeline({ paused: true });
    timelineRef.current = timeline;

    // Early return if any ref is null
    if (!sliderRef.current || !detailsRef.current || !progressRef.current) return;

    // Initial setup for all cards
    const cards = sliderRef.current?.querySelectorAll('.card') || [];
    gsap.set(cards, {
      scale: 0.8,
      opacity: 0,
      x: '100%',
      zIndex: (i: number) => allMedia.length - i, // Higher zIndex for active
    });
    gsap.set(detailsRef.current, { opacity: 0, x: -50 });
    gsap.set(progressRef.current, { scaleX: 0 });

    // Animation sequence
    timeline
      .to(cards, {
        scale: 1,
        opacity: 1,
        x: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out',
      })
      .to(detailsRef.current, {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: 'power2.out',
      }, '-=0.5')
      .to(progressRef.current, {
        scaleX: 1,
        duration: 0.8,
        ease: 'none',
      }, '-=0.8');

    timeline.play();

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, []);

  useEffect(() => {
    if (timelineRef.current && sliderRef.current && detailsRef.current && progressRef.current) {
      timelineRef.current.kill(); // Clear previous animation
      const timeline = gsap.timeline();
      timelineRef.current = timeline;

      // Animate out current card
      gsap.to(sliderRef.current.querySelectorAll('.card'), {
        scale: 0.8,
        opacity: 0,
        x: '100%',
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.in',
      });

      // Animate in new card
      gsap.fromTo(
        sliderRef.current.querySelector(`.card:nth-child(${activeIndex + 1})`),
        { scale: 0.8, opacity: 0, x: '100%' },
        {
          scale: 1,
          opacity: 1,
          x: 0,
          duration: 1,
          ease: 'power3.out',
          onComplete: () => {
            if (sliderRef.current) {
              gsap.set(sliderRef.current.querySelectorAll('.card'), {
                zIndex: (i) => allMedia.length - Math.abs(i - activeIndex),
              });
            }
          },
        }
      );

      // Animate details and progress
      timeline
        .to(detailsRef.current, { opacity: 0, x: -50, duration: 0.3 })
        .to(detailsRef.current, { opacity: 1, x: 0, duration: 0.5 })
        .to(progressRef.current, { scaleX: 0, duration: 0.3 }, 0)
        .to(progressRef.current, { scaleX: 1, duration: 0.8 }, 0.3);
    }
  }, [activeIndex]);

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % allMedia.length);
  };

  const prevSlide = () => {
    setActiveIndex((current) => (current === 0 ? allMedia.length - 1 : current - 1));
  };

  if (allMedia.length === 0) return <div>No media available</div>;

  return (
    <div className="relative bg-gray-900 min-h-[400px] overflow-hidden" ref={sliderRef}>
      {/* Progress bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gray-800">
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 origin-left"
        />
      </div>

      <div className="relative container mx-auto px-4 py-8 flex flex-col items-center">
        {/* Media only, center, with navigation */}
        <div className="w-full max-w-xl relative mb-6">
          <div className="relative aspect-[4/3]">
            {allMedia.map((url, idx) => (
              <div
                key={idx}
                className={`card absolute inset-0 rounded-2xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 transition-all duration-500 ${activeIndex === idx ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
              >
                {isVideo(url) ? (
                  <video
                    autoPlay
                    muted
                    loop
                    controls={false}
                    className="w-full h-full object-cover"
                    playsInline
                  >
                    <source src={url} type="video/mp4" />
                  </video>
                ) : (
                  <img
                    src={url}
                    alt={title || `Media ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            ))}
          </div>
          {/* Navigation arrows */}
          <div className="absolute bottom-4 right-4 flex gap-3 z-20">
            <button
              onClick={prevSlide}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              aria-label="Previous"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextSlide}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              aria-label="Next"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          {/* Dots */}
          <div className="absolute bottom-4 left-4 flex gap-2 z-20">
            {allMedia.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`w-3 h-3 rounded-full border border-white ${activeIndex === idx ? 'bg-green-400' : 'bg-white/30'}`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
        {/* Fixed content below slider */}
        <div ref={detailsRef} className="w-full max-w-xl bg-transparent flex flex-col items-center">
          {price && (
            <div className="text-gray-400 mb-2 tracking-wider text-sm">
              Giá • {price}
            </div>
          )}
          {title && (
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 text-center">{title}</h2>
          )}
          {media.description && (
            <p className="text-gray-200 mb-6 leading-relaxed text-center">
              {media.description}
            </p>
          )}
          {/* Features grid */}
          {features && (
            <div className="flex flex-wrap justify-center gap-4 mb-4">
              {features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-1 text-green-300 text-base">
                  <span className="text-lg">+</span>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}