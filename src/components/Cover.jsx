import bgImage from '../assets/wedding_bg.png';
import { getOrderedCouple } from '../utils/coupleOrder';
import { getNameFontPreset } from '../utils/themes';

const Cover = ({ config, isPlaying, togglePlay, showAutoPlayPrompt, customBgStyle, hasMusic, isLight = false }) => {
  const showCustomCssOnly = config?.customBgCss && !config?.bgImage;
  const heroImageUrl = config?.bgImage || (!showCustomCssOnly ? bgImage : '');
  const { first, second } = getOrderedCouple(config);
  const nameFont = getNameFontPreset(config?.nameFont);
  const nameFontStyle = {
    fontFamily: nameFont.fontFamily,
    fontStyle: nameFont.fontStyle,
    textTransform: nameFont.textTransform,
    letterSpacing: nameFont.letterSpacing,
  };

  return (
    <section className="relative z-10 w-full min-h-screen flex flex-col justify-between items-center py-14 sm:py-16 px-6 overflow-hidden">
      {/* Feathered Hero Spotlight Layer (melts smoothly into AmbientBackdrop at the bottom—no hard seam) */}
      {heroImageUrl ? (
        <div
          className={`absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 blur-[3px] pointer-events-none ${
            isLight ? 'opacity-20' : 'opacity-40'
          }`}
          style={{
            backgroundImage: `url(${heroImageUrl})`,
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 60%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 60%, transparent 100%)',
          }}
        />
      ) : (
        <div
          className={`absolute inset-0 pointer-events-none ${isLight ? 'opacity-85' : 'opacity-75'}`}
          style={{
            ...customBgStyle,
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 65%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 65%, transparent 100%)',
          }}
        />
      )}

      {/* Soft Radial Golden Spotlight Behind Couple Names */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: isLight
            ? 'radial-gradient(circle at 50% 48%, rgba(217, 168, 60, 0.16) 0%, rgba(252, 248, 239, 0.1) 45%, transparent 75%)'
            : 'radial-gradient(circle at 50% 48%, rgba(197, 168, 80, 0.14) 0%, rgba(18, 15, 12, 0.25) 45%, transparent 75%)',
        }}
      />

      {/* Decorative Rotating Sacred Mandap Geometry */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20 pointer-events-none">
        <svg
          className="w-[85%] h-[85%] max-w-xl text-gold-500/70 animate-spin-slow"
          style={{ animationDuration: '45s' }}
          viewBox="0 0 120 120"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="60" cy="60" r="52" strokeWidth="0.4" strokeDasharray="2 3" />
          <circle cx="60" cy="60" r="42" strokeWidth="0.6" />
          <circle cx="60" cy="60" r="30" strokeWidth="0.4" strokeDasharray="4 2" />
          {Array.from({ length: 16 }).map((_, i) => (
            <line
              key={i}
              x1="60"
              y1="60"
              x2={60 + 42 * Math.cos((i * Math.PI) / 8)}
              y2={60 + 42 * Math.sin((i * Math.PI) / 8)}
              strokeWidth="0.35"
            />
          ))}
        </svg>
      </div>

      {/* Header Salutation */}
      <div className="z-10 mt-4 sm:mt-6 text-center">
        <div className="inline-flex items-center space-x-3 px-5 py-2 rounded-full border border-gold-500/20 bg-stone-950/70 md:bg-stone-950/40 md:backdrop-blur-md">
          <div className="h-[0.5px] w-6 bg-gradient-to-r from-transparent to-gold-400" />
          <span className="font-sans text-[10px] md:text-xs tracking-[4px] text-gold-300 font-semibold uppercase">
            {config?.cover?.topInvocation || 'Shree Ganeshay Namah'}
          </span>
          <div className="h-[0.5px] w-6 bg-gradient-to-l from-transparent to-gold-400" />
        </div>
      </div>

      {/* Main Couple Names Section */}
      <div className="z-10 my-auto flex flex-col items-center max-w-2xl px-4 text-center">
        <p className="font-sans text-[10px] md:text-xs tracking-[5px] uppercase mb-4 text-gold-400/85 font-semibold">
          {config?.cover?.subtitle || 'THE WEDDING INVITATION'}
        </p>

        <h1
          className="text-5xl sm:text-7xl md:text-8xl py-2 leading-tight select-none gold-text-gradient drop-shadow-[0_6px_24px_rgba(197,168,80,0.28)] font-bold animate-scale-in"
          style={nameFontStyle}
        >
          {first?.firstName}
        </h1>

        <div className="flex items-center justify-center my-2 space-x-4 animate-sparkle">
          <div className="h-[1px] w-14 bg-gradient-to-r from-transparent via-gold-500/50 to-gold-400" />
          <div className="w-10 h-10 rounded-full border border-gold-500/35 bg-stone-950/50 backdrop-blur-md flex items-center justify-center shadow-[0_0_20px_rgba(197,168,80,0.18)]">
            <span className="font-serif italic text-xl text-gold-300 font-light">&amp;</span>
          </div>
          <div className="h-[1px] w-14 bg-gradient-to-l from-transparent via-gold-500/50 to-gold-400" />
        </div>

        <h1
          className="text-5xl sm:text-7xl md:text-8xl py-2 leading-tight select-none gold-text-gradient drop-shadow-[0_6px_24px_rgba(197,168,80,0.28)] font-bold animate-scale-in"
          style={nameFontStyle}
        >
          {second?.firstName}
        </h1>

        <p className="font-sans text-[11px] md:text-xs max-w-sm md:max-w-md mt-7 leading-relaxed tracking-[2px] uppercase text-stone-300/90 font-medium">
          {config?.cover?.inviteLine || 'Together with their families, invite you to share in the joy of their new beginning.'}
        </p>

        {config?.formattedDate && (
          <div className="mt-6 inline-flex items-center space-x-2.5 px-5 py-2 rounded-full border border-gold-500/30 bg-stone-950/75 md:bg-stone-950/55 md:backdrop-blur-lg shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
            <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
            <span className="font-serif text-xs sm:text-sm tracking-[2px] text-gold-200">
              {config.formattedDate}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
          </div>
        )}
      </div>

      {/* Scroll Down Indicator */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
        className="z-10 flex flex-col items-center group select-none cursor-pointer focus:outline-none"
      >
        <span className="font-sans text-[9px] tracking-[4px] uppercase mb-2.5 text-gold-400/80 group-hover:text-gold-200 transition-colors font-semibold">
          Scroll to Reveal
        </span>
        <div className="p-2 rounded-full border border-gold-500/30 bg-stone-950/40 backdrop-blur-md group-hover:border-gold-400 transition-all animate-bounce">
          <svg className="w-4 h-4 text-gold-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </button>

      {/* Floating Audio Controller */}
      {hasMusic && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
          {/* Play Suggestion Tooltip */}
          {showAutoPlayPrompt && (
            <div className="bg-stone-900/95 border border-gold-500/35 text-gold-200 font-sans text-[10px] px-3 py-1.5 rounded-lg shadow-xl mb-2 mr-1 animate-float tracking-[1px] uppercase pointer-events-none relative backdrop-blur-md">
              🎵 Play Music
              <div className="absolute bottom-[-5px] right-4 w-2.5 h-2.5 bg-stone-900 border-r border-b border-gold-500/35 rotate-45" />
            </div>
          )}

          <button
            onClick={togglePlay}
            className={`relative bg-stone-950/80 backdrop-blur-xl border text-gold-200 p-3.5 rounded-full shadow-[0_6px_25px_rgba(0,0,0,0.55)] hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer ${
              isPlaying ? 'border-gold-400/60 shadow-[0_0_24px_rgba(197,168,80,0.28)]' : 'border-gold-700/40'
            }`}
            aria-label="Toggle Background Music"
          >
            {isPlaying ? (
              <div className="flex items-end justify-center space-x-[2.5px] w-5 h-5 px-0.5">
                <style>{`
                  @keyframes musicWave {
                    0%, 100% { height: 4px; }
                    50% { height: 18px; }
                  }
                  .bar-active {
                    animation: musicWave 1.2s ease-in-out infinite;
                  }
                `}</style>
                <span className="w-[2px] bg-gold-300 rounded-full bar-active" style={{ animationDelay: '0.1s' }} />
                <span className="w-[2px] bg-gold-300 rounded-full bar-active" style={{ animationDelay: '0.4s' }} />
                <span className="w-[2px] bg-gold-300 rounded-full bar-active" style={{ animationDelay: '0.2s' }} />
                <span className="w-[2px] bg-gold-300 rounded-full bar-active" style={{ animationDelay: '0.6s' }} />
              </div>
            ) : (
              <svg className="w-5 h-5 text-gold-300 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            )}
          </button>
        </div>
      )}
    </section>
  );
};

export default Cover;
