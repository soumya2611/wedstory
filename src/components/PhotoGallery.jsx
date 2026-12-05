import { useState, useEffect } from 'react';

/**
 * PhotoGallery Component (Pre-Wedding Moments & Interactive Lightbox)
 */
const PhotoGallery = ({ config }) => {
  const photos = config?.gallery;
  const [selectedIndex, setSelectedIndex] = useState(null);

  const hasPhotos = config?.galleryEnabled !== false && Array.isArray(photos) && photos.length > 0;

  useEffect(() => {
    if (selectedIndex === null || !hasPhotos) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') setSelectedIndex((prev) => (prev + 1) % photos.length);
      if (e.key === 'ArrowLeft') setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, hasPhotos, photos]);

  if (!hasPhotos) return null;

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <section className="relative w-full max-w-4xl mx-auto px-6 py-16 md:py-20 rounded-3xl royal-glass-card overflow-hidden">
      {/* Ornate Corner Accents */}
      <div className="absolute top-4 left-4 w-7 h-7 border-t border-l rounded-tl border-gold-400/35 pointer-events-none" />
      <div className="absolute top-4 right-4 w-7 h-7 border-t border-r rounded-tr border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-7 h-7 border-b border-l rounded-bl border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-7 h-7 border-b border-r rounded-br border-gold-400/35 pointer-events-none" />

      <div className="text-center mb-12">
        <span className="font-sans text-[10px] tracking-[4px] uppercase text-gold-500/80 font-semibold block mb-2">
          Cherished Memories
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

      {/* Polaroid-style Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {photos.map((photo, idx) => (
          <button
            key={photo.id || idx}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            className={`group text-left rounded-2xl p-3 bg-stone-950/75 border border-gold-700/25 hover:border-gold-400/60 transition-all duration-500 shadow-[0_12px_32px_rgba(0,0,0,0.5)] hover:shadow-[0_16px_40px_rgba(197,168,80,0.2)] cursor-pointer ${
              idx % 2 === 0 ? 'sm:-rotate-1 hover:rotate-0' : 'sm:rotate-1 hover:rotate-0'
            } hover:-translate-y-1`}
          >
            <div className="relative overflow-hidden rounded-xl aspect-[4/5] bg-stone-900">
              <img
                src={photo.url}
                alt={photo.caption || `Wedding memory ${idx + 1}`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity" />
            </div>
            {photo.caption && (
              <p className="mt-3 px-1 text-center font-display italic text-xs sm:text-sm text-gold-200/90 truncate">
                {photo.caption}
              </p>
            )}
          </button>
        ))}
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
