import { useState, useEffect } from 'react';

/**
 * PhotoGallery Component (Pre-Wedding Moments Auto-Looping Left-to-Right Carousel & Lightbox)
 */
const PhotoGallery = ({ config }) => {
  const rawPhotos = config?.gallery;
  const photos = Array.isArray(rawPhotos) ? rawPhotos.filter((p) => p && p.url) : [];
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  const hasPhotos = config?.galleryEnabled !== false && photos.length > 0;

  useEffect(() => {
    if (selectedIndex === null || !hasPhotos) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') setSelectedIndex((prev) => (prev + 1) % photos.length);
      if (e.key === 'ArrowLeft') setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, hasPhotos, photos.length]);

  if (!hasPhotos) return null;

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;
  const shouldLoop = photos.length > 1;
  const loopDurationSec = Math.max(14, photos.length * 5.5);

  const renderSlideCard = (photo, realIndex, keyPrefix) => (
    <button
      key={`${keyPrefix}-${photo.id || realIndex}`}
      type="button"
      onClick={() => setSelectedIndex(realIndex)}
      className="group shrink-0 w-[230px] sm:w-[250px] md:w-[270px] text-left rounded-2xl p-2.5 sm:p-3 bg-stone-950/75 border border-gold-700/25 hover:border-gold-400/60 transition-[border-color,transform] duration-300 shadow-[0_12px_30px_rgba(0,0,0,0.45)] cursor-pointer hover:-translate-y-1 focus:outline-none"
    >
      <div className="relative overflow-hidden rounded-xl aspect-[4/5] bg-stone-900">
        <img
          src={photo.url}
          alt={photo.caption || `Pre-wedding memory ${realIndex + 1}`}
          loading="eager"
          decoding="async"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/65 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity pointer-events-none" />
      </div>
      {photo.caption && (
        <p className="mt-2.5 px-1 text-center font-display italic text-xs sm:text-sm text-gold-200/90 truncate">
          {photo.caption}
        </p>
      )}
    </button>
  );

  return (
    <section className="relative w-full max-w-4xl mx-auto px-4 sm:px-6 py-14 md:py-20 rounded-3xl royal-glass-card overflow-hidden">
      {/* Ornate Corner Accents */}
      <div className="absolute top-4 left-4 w-7 h-7 border-t border-l rounded-tl border-gold-400/35 pointer-events-none" />
      <div className="absolute top-4 right-4 w-7 h-7 border-t border-r rounded-tr border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-7 h-7 border-b border-l rounded-bl border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-7 h-7 border-b border-r rounded-br border-gold-400/35 pointer-events-none" />

      <div className="text-center mb-10 sm:mb-12">
        <span className="font-sans text-[10px] tracking-[4px] uppercase text-gold-500/80 font-semibold block mb-2">
          Pre-Wedding Moments
        </span>
        <h2 className="text-3xl md:text-4xl font-serif tracking-[4px] gold-text-gradient mb-3">
          OUR MOMENTS
        </h2>
        <div className="flex items-center justify-center space-x-2">
          <div className="h-[1px] w-14 bg-gradient-to-r from-transparent to-gold-500/60" />
          <div className="w-2 h-2 rotate-45 bg-gold-500/80" />
          <div className="h-[1px] w-14 bg-gradient-to-l from-transparent to-gold-500/60" />
        </div>
      </div>

      {/* Auto-Looping Left-to-Right Carousel */}
      {shouldLoop ? (
        <div
          className="relative overflow-hidden py-2"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
          }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          onTouchCancel={() => setIsPaused(false)}
        >
          <div
            className="flex w-max animate-gallery-ltr"
            style={{
              animationDuration: `${loopDurationSec}s`,
              animationPlayState: isPaused || selectedIndex !== null ? 'paused' : 'running',
            }}
          >
            <div className="flex items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5">
              {photos.map((photo, idx) => renderSlideCard(photo, idx, 'set1'))}
            </div>
            <div className="flex items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5" aria-hidden="true">
              {photos.map((photo, idx) => renderSlideCard(photo, idx, 'set2'))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex justify-center py-2">
          {renderSlideCard(photos[0], 0, 'single')}
        </div>
      )}

      {/* Carousel Controls & Lightbox Trigger */}
      <div className="mt-6 flex items-center justify-center gap-3 text-[10px] font-sans uppercase tracking-[2px] text-stone-400">
        {shouldLoop && (
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="px-3 py-1 rounded-full border border-gold-500/30 bg-stone-950/60 hover:border-gold-400 text-gold-300 transition cursor-pointer"
          >
            {isPaused ? '▶ Resume' : '⏸ Pause'}
          </button>
        )}
        <button
          type="button"
          onClick={() => setSelectedIndex(0)}
          className="px-3 py-1 rounded-full border border-gold-500/30 bg-stone-950/60 hover:border-gold-400 text-gold-300 transition cursor-pointer"
        >
          View Fullscreen ({photos.length})
        </button>
      </div>

      {/* Interactive Lightbox */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-stone-950/90 border border-gold-500/30 rounded-3xl p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-stone-900/80 border border-gold-500/40 text-gold-200 hover:bg-gold-500 hover:text-stone-950 transition cursor-pointer flex items-center justify-center"
              aria-label="Close lightbox"
            >
              ✕
            </button>

            <div className="relative flex items-center justify-center">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length)}
                  className="absolute left-2 sm:left-4 z-10 w-10 h-10 rounded-full bg-stone-950/75 border border-gold-500/35 text-gold-200 hover:bg-gold-500 hover:text-stone-950 transition cursor-pointer"
                  aria-label="Previous photo"
                >
                  ‹
                </button>
              )}

              <img
                src={activePhoto.url}
                alt={activePhoto.caption || 'Selected wedding photo'}
                className="max-h-[75vh] w-auto mx-auto rounded-2xl object-contain"
              />

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSelectedIndex((selectedIndex + 1) % photos.length)}
                  className="absolute right-2 sm:right-4 z-10 w-10 h-10 rounded-full bg-stone-950/75 border border-gold-500/35 text-gold-200 hover:bg-gold-500 hover:text-stone-950 transition cursor-pointer"
                  aria-label="Next photo"
                >
                  ›
                </button>
              )}
            </div>

            {activePhoto.caption && (
              <p className="mt-4 text-center font-display italic text-sm sm:text-base text-gold-200">
                {activePhoto.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default PhotoGallery;
