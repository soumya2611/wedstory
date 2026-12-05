import brideImg from '../assets/bride_portrait.png';
import groomImg from '../assets/groom_portrait.png';

/**
 * CoupleProfile Component (Meet the Bride & Groom)
 */
const CoupleProfile = ({ config }) => {
  return (
    <section className="relative w-full max-w-4xl mx-auto px-6 py-16 md:py-20 text-center rounded-3xl royal-glass-card overflow-hidden">
      {/* Decorative Corner Accents */}
      <div className="absolute top-4 left-4 w-7 h-7 border-t border-l rounded-tl border-gold-400/35 pointer-events-none" />
      <div className="absolute top-4 right-4 w-7 h-7 border-t border-r rounded-tr border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-7 h-7 border-b border-l rounded-bl border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-7 h-7 border-b border-r rounded-br border-gold-400/35 pointer-events-none" />

      {/* Ambient Top Halo */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(197,168,80,0.12) 0%, transparent 70%)' }}
      />

      {/* Content wrapper */}
      <div className="relative z-10">
        {/* Decorative Top Flourish */}
        <div className="flex justify-center items-center mb-3 space-x-2">
          <div className="h-[0.5px] w-10 bg-gradient-to-r from-transparent to-gold-500" />
          <svg className="w-5 h-5 text-gold-400 animate-sparkle" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <div className="h-[0.5px] w-10 bg-gradient-to-l from-transparent to-gold-500" />
        </div>

        <span className="font-sans text-[10px] tracking-[4px] uppercase text-gold-500/80 font-semibold block mb-2">
          Two Souls, One Journey
        </span>

        <h2 className="text-3xl md:text-4xl font-serif tracking-[4px] gold-text-gradient mb-12">
          THE HAPPY COUPLE
        </h2>

        {/* Profile Card Layout */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-10 lg:gap-14 max-w-3xl mx-auto">
          {/* BRIDE SIDE */}
          <div className="flex-1 w-full max-w-xs group">
            <div className="relative rounded-2xl p-3.5 bg-stone-950/80 border border-gold-700/25 shadow-2xl transition-all duration-500 hover:border-gold-400/55 hover:shadow-[0_14px_40px_rgba(197,168,80,0.2)] hover:-translate-y-1">
              {/* Corner decorative brackets */}
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-gold-500/35 group-hover:border-gold-400/80 transition duration-500" />
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-gold-500/35 group-hover:border-gold-400/80 transition duration-500" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-gold-500/35 group-hover:border-gold-400/80 transition duration-500" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-gold-500/35 group-hover:border-gold-400/80 transition duration-500" />

              {/* Portrait Image */}
              <div className="relative overflow-hidden rounded-xl aspect-[4/5] bg-stone-900">
                <img
                  src={config?.bride?.image || brideImg}
                  alt={`Bride ${config?.bride?.firstName || 'Bride'}`}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover brightness-95 group-hover:brightness-105 group-hover:scale-105 transition duration-700 ${
                    config?.coupleImageGrayscale !== false ? 'grayscale' : ''
                  }`}
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-stone-950/80 to-transparent pointer-events-none" />
              </div>

              {/* Details */}
              <div className="mt-5 mb-2 px-1">
                <h3 className="text-xl md:text-2xl font-serif tracking-[1px] text-gold-100">
                  {config?.bride?.fullName}
                </h3>
                <p className="text-[10px] font-sans tracking-[2.5px] uppercase text-gold-400/80 mt-1.5 font-semibold">
                  The Bride
                </p>
                {(config?.bride?.location || config?.bride?.grandparentNames) && (
                  <p className="text-[11px] font-sans italic text-stone-400 mt-1">
                    {config?.bride?.location || config?.bride?.grandparentNames}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* AESTHETIC HEART KNOT CONNECTOR */}
          <div className="relative flex flex-col items-center justify-center py-2 z-10">
            <div className="relative flex items-center justify-center w-24 h-24">
              {/* Rotating sacred outer ring */}
              <svg className="absolute inset-0 w-full h-full text-gold-500/30 animate-spin-slow" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                <circle cx="50" cy="50" r="44" strokeWidth="0.8" strokeDasharray="3 4" />
              </svg>
              <svg
                className="w-14 h-14 md:w-16 md:h-16 text-gold-400 animate-float drop-shadow-[0_0_12px_rgba(197,168,80,0.35)]"
                viewBox="0 0 100 100"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path
                  d="M50 35 C40 10, 10 20, 30 50 C50 70, 50 70, 50 70 C50 70, 50 70, 70 50 C90 20, 60 10, 50 35 Z"
                  fill="rgba(197, 168, 80, 0.12)"
                  strokeWidth="2"
                />
                <path
                  d="M50 20 C45 35, 30 45, 50 70 C70 45, 55 35, 50 20 Z"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <circle cx="50" cy="42" r="3" fill="currentColor" className="animate-pulse" />
              </svg>
            </div>
            <div className="h-6 w-[1px] bg-gradient-to-b from-gold-500/40 to-transparent md:hidden" />
          </div>

          {/* GROOM SIDE */}
          <div className="flex-1 w-full max-w-xs group">
            <div className="relative rounded-2xl p-3.5 bg-stone-950/80 border border-gold-700/25 shadow-2xl transition-all duration-500 hover:border-gold-400/55 hover:shadow-[0_14px_40px_rgba(197,168,80,0.2)] hover:-translate-y-1">
              {/* Corner decorative brackets */}
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-gold-500/35 group-hover:border-gold-400/80 transition duration-500" />
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-gold-500/35 group-hover:border-gold-400/80 transition duration-500" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-gold-500/35 group-hover:border-gold-400/80 transition duration-500" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-gold-500/35 group-hover:border-gold-400/80 transition duration-500" />

              {/* Portrait Image */}
              <div className="relative overflow-hidden rounded-xl aspect-[4/5] bg-stone-900">
                <img
                  src={config?.groom?.image || groomImg}
                  alt={`Groom ${config?.groom?.firstName || 'Groom'}`}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover brightness-95 group-hover:brightness-105 group-hover:scale-105 transition duration-700 ${
                    config?.coupleImageGrayscale !== false ? 'grayscale' : ''
                  }`}
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-stone-950/80 to-transparent pointer-events-none" />
              </div>

              {/* Details */}
              <div className="mt-5 mb-2 px-1">
                <h3 className="text-xl md:text-2xl font-serif tracking-[1px] text-gold-100">
                  {config?.groom?.fullName}
                </h3>
                <p className="text-[10px] font-sans tracking-[2.5px] uppercase text-gold-400/80 mt-1.5 font-semibold">
                  The Groom
                </p>
                {(config?.groom?.location || config?.groom?.grandparentNames) && (
                  <p className="text-[11px] font-sans italic text-stone-400 mt-1">
                    {config?.groom?.location || config?.groom?.grandparentNames}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Bottom Line */}
        <div className="mt-14 flex justify-center items-center">
          <div className="h-[0.5px] w-2/3 bg-gradient-to-r from-transparent via-gold-600/35 to-transparent" />
        </div>
      </div>
    </section>
  );
};

export default CoupleProfile;
