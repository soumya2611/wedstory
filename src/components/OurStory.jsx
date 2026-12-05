import { useState, useEffect } from 'react';

/**
 * OurStory Component (Couple Milestones & Romantic Timeline with Optional Photos)
 */
const OurStory = ({ config }) => {
  const milestones = config?.story;
  const [activeImage, setActiveImage] = useState(null);

  const hasMilestones =
    config?.storyEnabled !== false && Array.isArray(milestones) && milestones.length > 0;

  useEffect(() => {
    if (!activeImage) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeImage]);

  if (!hasMilestones) {
    return null;
  }

  return (
    <section className="relative w-full max-w-4xl mx-auto px-6 py-16 md:py-20 rounded-3xl royal-glass-card overflow-hidden">
      {/* Ornate Corner Accents */}
      <div className="absolute top-4 left-4 w-7 h-7 border-t border-l rounded-tl border-gold-400/35 pointer-events-none" />
      <div className="absolute top-4 right-4 w-7 h-7 border-t border-r rounded-tr border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-7 h-7 border-b border-l rounded-bl border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-7 h-7 border-b border-r rounded-br border-gold-400/35 pointer-events-none" />

      <div className="text-center mb-12 md:mb-14">
        <span className="font-sans text-[10px] tracking-[4px] uppercase text-gold-500/80 font-semibold block mb-2">
          Written In The Stars
        </span>
        <h2 className="text-3xl md:text-4xl font-serif tracking-[4px] gold-text-gradient mb-3">
          OUR STORY
        </h2>
        <div className="flex items-center justify-center space-x-2">
          <div className="h-[1px] w-14 bg-gradient-to-r from-transparent to-gold-500/60" />
          <div className="w-2 h-2 rotate-45 bg-gold-500/80" />
          <div className="h-[1px] w-14 bg-gradient-to-l from-transparent to-gold-500/60" />
        </div>
      </div>

      {/* Vertical Timeline */}
      <div className="relative max-w-3xl mx-auto">
        {/* Center spine on desktop, left spine on mobile */}
        <div className="absolute left-4 md:left-1/2 top-2 bottom-2 w-[1px] bg-gradient-to-b from-transparent via-gold-500/45 to-transparent md:-translate-x-1/2" />

        <div className="space-y-8 md:space-y-12">
          {milestones.map((item, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <div
                key={item.id || idx}
                className={`relative flex items-start md:items-center ${
                  isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Glowing Node */}
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-stone-950 border-2 border-gold-400 shadow-[0_0_14px_rgba(220,194,108,0.65)] z-10 mt-6 md:mt-0 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-gold-300 animate-pulse" />
                </div>

                {/* Milestone Card */}
                <div className={`relative ml-11 md:ml-0 md:w-[45%] ${isLeft ? 'md:pr-5' : 'md:pl-5'}`}>
                  {/* Desktop connector branch */}
                  <div
                    className={`hidden md:block absolute top-1/2 w-5 h-[1px] bg-gold-500/40 ${
                      isLeft ? 'right-0' : 'left-0'
                    }`}
                  />

                  <div className="group rounded-2xl p-4 sm:p-5 bg-stone-950/75 border border-gold-700/25 hover:border-gold-400/55 transition-all duration-500 shadow-[0_12px_34px_rgba(0,0,0,0.5)] hover:shadow-[0_14px_38px_rgba(197,168,80,0.18)] hover:-translate-y-0.5 text-left">
                    {/* Optional Milestone Image (fits above the story text like Moments cards) */}
                    {item.image && (
                      <button
                        type="button"
                        onClick={() => setActiveImage(item)}
                        className="relative w-full overflow-hidden rounded-xl aspect-[4/3] mb-4 bg-stone-900 border border-gold-500/20 block cursor-pointer focus:outline-none"
                      >
                        <img
                          src={item.image}
                          alt={item.title || 'Story moment'}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-stone-950/75 via-stone-950/20 to-transparent pointer-events-none" />
                      </button>
                    )}

                    {/* Story Text Below the Image */}
                    <div className="px-0.5">
                      {item.date && (
                        <span className="inline-block text-[10px] font-sans tracking-[2px] uppercase text-gold-400 font-semibold mb-1.5 px-2.5 py-0.5 rounded-full border border-gold-500/25 bg-gold-500/10">
                          {item.date}
                        </span>
                      )}
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-gold-100 tracking-[1px] mb-2">
                        {item.title}
                      </h3>
                      <p className="font-sans text-xs sm:text-sm text-stone-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox for Story Image */}
      {activeImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setActiveImage(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-stone-950/90 border border-gold-500/30 rounded-3xl p-4 sm:p-6 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveImage(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-stone-900/80 border border-gold-500/40 text-gold-200 hover:bg-gold-500 hover:text-stone-950 transition cursor-pointer flex items-center justify-center"
              aria-label="Close photo"
            >
              ✕
            </button>
            <img
              src={activeImage.image}
              alt={activeImage.title || 'Story moment'}
              className="max-h-[70vh] w-auto mx-auto rounded-2xl object-contain"
            />
            <div className="mt-4 space-y-1">
              {activeImage.title && (
                <h4 className="font-serif text-lg text-gold-100 font-bold">{activeImage.title}</h4>
              )}
              {activeImage.desc && (
                <p className="font-display italic text-xs sm:text-sm text-stone-300">{activeImage.desc}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default OurStory;
