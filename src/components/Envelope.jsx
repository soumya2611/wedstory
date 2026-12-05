import { useState, useEffect, useRef } from 'react';

// Floating Golden Dust Particle Field
const GoldDust = () => {
  const [isCompact] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [particles] = useState(() =>
    Array.from({ length: isCompact ? 12 : 24 }).map(() => ({
      left: Math.random() * 100,
      bottom: Math.random() * 20,
      size: Math.random() * 3.5 + 1.5, // 1.5px to 5px
      delay: Math.random() * 6,
      duration: Math.random() * 8 + 6, // 6s to 14s
      opacity: Math.random() * 0.4 + 0.3,
    }))
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      <style>{`
        @keyframes floatDust {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 0.6; }
          90% { opacity: 0.6; }
          100% { transform: translateY(-90vh) translateX(30px); opacity: 0; }
        }
      `}</style>
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute bg-gradient-to-br from-gold-200 to-gold-500 rounded-full"
          style={{
            left: `${p.left}%`,
            bottom: `${p.bottom}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animation: `floatDust ${p.duration}s linear infinite`,
            animationDelay: `${p.delay}s`,
            boxShadow: isCompact ? undefined : '0 0 6px rgba(250, 247, 221, 0.5)',
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  );
};

/**
 * Envelope Component (Gatekeeper Opening Transition)
 * @param {Object} props
 * @param {function} props.onUnlock - Callback triggered immediately on click to play lockscreen music and unlock audio context
 * @param {function} props.onOpen - Callback triggered when the invitation opens
 */
const Envelope = ({ config, onUnlock, onOpen, hasEnvelopeMusic, guestName, isLight = false }) => {
  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);
  const [showWhirlpool, setShowWhirlpool] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [progress, setProgress] = useState(0);
  const unlockIntervalRef = useRef(null);

  // Disable body scrolling when envelope is mounted and cleanup timers
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
      if (unlockIntervalRef.current) {
        clearInterval(unlockIntervalRef.current);
      }
    };
  }, []);

  const triggerDoorOpen = () => {
    if (unlockIntervalRef.current) {
      clearInterval(unlockIntervalRef.current);
      unlockIntervalRef.current = null;
    }
    setIsOpening(true);
    setShowWhirlpool(true);

    if (onOpen) {
      onOpen();
    }

    setTimeout(() => {
      setIsOpened(true);
    }, 600);

    setTimeout(() => {
      setIsUnmounted(true);
    }, 2000);
  };

  const handleOpenClick = () => {
    if (isUnlocking || isOpening) return;

    if (!hasEnvelopeMusic) {
      triggerDoorOpen();
      return;
    }

    setIsUnlocking(true);

    // Play lockscreen audio immediately on click to guarantee context is unlocked by a user gesture
    if (onUnlock) {
      onUnlock();
    }

    let currentProgress = 0;
    unlockIntervalRef.current = setInterval(() => {
      currentProgress += 2;
      setProgress(Math.min(100, currentProgress));

      if (currentProgress >= 100) {
        triggerDoorOpen();
      }
    }, 50); // 50ms * 50 = 2500ms (2.5 seconds)
  };

  if (isUnmounted) return null;

  return (
    <div
      className={`fixed inset-0 z-55 flex items-center justify-center overflow-hidden bg-stone-950 transition-opacity duration-1000 ${
        isOpened ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Floating Golden Dust Particles (Palace courtyard atmosphere) */}
      <GoldDust />

      {/* Decorative Fixed Hanging Marigold Garland (Toran) */}
      {config?.showToran !== false && (
      <div className="fixed top-0 left-0 right-0 h-20 sm:h-28 z-30 pointer-events-none overflow-hidden animate-sway">
        <svg className="w-full h-full text-gold-500" viewBox="0 0 1200 120" preserveAspectRatio="none" fill="currentColor">
          {/* Main swag loops of alternating yellow and orange marigolds */}
          <path d="M 0,20 Q 75,55 150,20 Q 225,55 300,20 Q 375,55 450,20 Q 525,55 600,20 Q 675,55 750,20 Q 825,55 900,20 Q 975,55 1050,20 Q 1125,55 1200,20" fill="none" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 14" />
          <path d="M 0,20 Q 75,55 150,20 Q 225,55 300,20 Q 375,55 450,20 Q 525,55 600,20 Q 675,55 750,20 Q 825,55 900,20 Q 975,55 1050,20 Q 1125,55 1200,20" fill="none" stroke="#ea580c" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 14" strokeDashoffset="7" />
          
          {/* Secondary smaller inner swag loop */}
          <path d="M 0,20 Q 75,40 150,20 Q 225,40 300,20 Q 375,40 450,20 Q 525,40 600,20 Q 675,40 750,20 Q 825,40 900,20 Q 975,40 1050,20 Q 1125,40 1200,20" fill="none" stroke="#eab308" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 11" strokeDashoffset="3" />

          {/* Programmatic Mango Leaves and hanging drop strings */}
          {Array.from({ length: 9 }).map((_, i) => {
            const x = i * 150;
            return (
              <g key={i}>
                {/* Vertical hanging drop string */}
                <line x1={x} y1="20" x2={x} y2="85" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 10" />
                <line x1={x} y1="20" x2={x} y2="85" stroke="#ea580c" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 10" strokeDashoffset="5" />
                
                {/* Green Mango Leaf at the top node */}
                <path
                  d={`M ${x},20 C ${x - 7},32 ${x - 5},52 ${x},60 C ${x + 5},52 ${x + 7},32 ${x},20`}
                  fill="#15803d"
                />
                {/* Green Mango Leaf at the bottom drop node */}
                <path
                  d={`M ${x},85 C ${x - 5},95 ${x - 3},107 ${x},115 C ${x + 3},107 ${x + 5},95 ${x},85`}
                  fill="#166534"
                />
                
                {/* Red center flower buds */}
                <circle cx={x} cy="20" r="5" fill="#dc2626" />
                <circle cx={x} cy="20" r="2.5" fill="#f59e0b" />

                {/* Golden brass bell at the tip of the hanging drop */}
                <path
                  d={`M ${x - 4},115 L ${x + 4},115 L ${x + 2.5},110 L ${x - 2.5},110 Z`}
                  fill="#facc15"
                />
                <circle cx={x} cy="117" r="1.5" fill="#eab308" />
              </g>
            );
          })}
        </svg>
      </div>
      )}



      {/* LEFT PALACE DOOR */}
      <div
        className={`absolute left-0 top-0 w-1/2 h-full border-r transition-transform duration-[1200ms] ease-in-out will-change-transform z-20 overflow-hidden ${
          isLight
            ? 'border-gold-600/35 bg-gradient-to-br from-[#fffcf6] via-[#faf0dc] to-[#f1e1c3]'
            : 'border-stone-800 bg-stone-950'
        } ${isOpened ? '-translate-x-full' : 'translate-x-0'}`}
      >
        {/* Blurred Custom Background Image Layer */}
        {config?.envelopeBg && (
          <div
            className={`absolute inset-0 scale-110 blur-[6px] md:blur-[10px] pointer-events-none ${isLight ? 'opacity-40' : 'brightness-75'}`}
            style={{
              backgroundImage: `url(${config.envelopeBg})`,
              backgroundSize: '200% 100%',
              backgroundPosition: 'left center',
              backgroundRepeat: 'no-repeat',
            }}
          />
        )}
        {/* Frosted Tint Overlay */}
        <div
          className={`absolute inset-0 md:backdrop-blur-sm pointer-events-none ${
            isLight
              ? config?.envelopeBg
                ? 'bg-[#fcf7ea]/60'
                : 'bg-gradient-to-r from-transparent to-amber-900/[0.04]'
              : 'bg-stone-950/45'
          }`}
        />
        {/* Inset Gold Panel Frames */}
        <div className={`absolute inset-4 sm:inset-6 border rounded-xl pointer-events-none z-10 ${isLight ? 'border-gold-600/35' : 'border-gold-800/20'}`} />
        <div className={`absolute inset-[20px] sm:inset-[28px] border rounded-lg pointer-events-none z-10 ${isLight ? 'border-gold-500/25' : 'border-gold-900/10'}`} />

        {/* Panel Line Accents */}
        <div className={`absolute left-0 right-0 top-1/4 h-[0.5px] z-10 ${isLight ? 'bg-gold-600/20' : 'bg-gold-900/10'}`} />
        <div className={`absolute left-0 right-0 top-3/4 h-[0.5px] z-10 ${isLight ? 'bg-gold-600/20' : 'bg-gold-900/10'}`} />

        {/* Brass Ring Handle / Lion Knocker */}
        <div className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-25 pointer-events-none">
          <svg
            className={`w-10 h-10 sm:w-14 sm:h-14 ${
              isLight ? 'text-gold-600/85 drop-shadow-[0_2px_6px_rgba(120,86,24,0.28)]' : 'text-gold-500/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'
            }`}
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="20" cy="18" r="8" fill="currentColor" fillOpacity="0.15" strokeWidth="1" />
            <circle cx="20" cy="18" r="2.5" fill="currentColor" />
            <circle cx="20" cy="27" r="9" strokeWidth="2" />
            <rect x="19" y="18" width="2" height="6" fill="currentColor" />
          </svg>
        </div>

        {/* Rotating Gold Mandala - Left Half */}
        <div
          className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-72 h-72 sm:w-96 sm:h-96 pointer-events-none select-none ${
            isLight ? 'opacity-35 text-gold-600/70' : 'opacity-20 text-gold-500/80'
          }`}
        >
          <svg className="w-full h-full animate-spin-slow" viewBox="0 0 100 100" fill="none" stroke="currentColor">
            <circle cx="50" cy="50" r="45" strokeWidth="0.5" strokeDasharray="3 3" />
            <circle cx="50" cy="50" r="35" strokeWidth="0.75" />
            <circle cx="50" cy="50" r="25" strokeWidth="0.5" />
            {Array.from({ length: 24 }).map((_, i) => (
              <line
                key={i}
                x1="50"
                y1="50"
                x2={50 + 45 * Math.cos((i * Math.PI) / 12)}
                y2={50 + 45 * Math.sin((i * Math.PI) / 12)}
                strokeWidth="0.25"
              />
            ))}
          </svg>
        </div>

        {/* Elegant Traditional Corner Art Scroll (Bottom Left) */}
        <div className={`absolute left-6 bottom-6 w-16 h-16 pointer-events-none select-none ${isLight ? 'opacity-40 text-gold-600/75' : 'opacity-25 text-gold-500/80'}`}>
          <svg className="w-full h-full" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M 10,90 Q 20,50 50,40" />
            <path d="M 10,90 Q 50,20 60,10" />
            <path d="M 10,90 Q 80,80 90,60" />
            <circle cx="50" cy="40" r="2" fill="currentColor" />
            <circle cx="60" cy="10" r="2" fill="currentColor" />
            <circle cx="90" cy="60" r="2" fill="currentColor" />
          </svg>
        </div>
      </div>

      {/* RIGHT PALACE DOOR */}
      <div
        className={`absolute right-0 top-0 w-1/2 h-full border-l transition-transform duration-[1200ms] ease-in-out will-change-transform z-20 overflow-hidden ${
          isLight
            ? 'border-gold-600/35 bg-gradient-to-bl from-[#fffcf6] via-[#faf0dc] to-[#f1e1c3]'
            : 'border-stone-800 bg-stone-950'
        } ${isOpened ? 'translate-x-full' : 'translate-x-0'}`}
      >
        {/* Blurred Custom Background Image Layer */}
        {config?.envelopeBg && (
          <div
            className={`absolute inset-0 scale-110 blur-[6px] md:blur-[10px] pointer-events-none ${isLight ? 'opacity-40' : 'brightness-75'}`}
            style={{
              backgroundImage: `url(${config.envelopeBg})`,
              backgroundSize: '200% 100%',
              backgroundPosition: 'right center',
              backgroundRepeat: 'no-repeat',
            }}
          />
        )}
        {/* Frosted Tint Overlay */}
        <div
          className={`absolute inset-0 md:backdrop-blur-sm pointer-events-none ${
            isLight
              ? config?.envelopeBg
                ? 'bg-[#fcf7ea]/60'
                : 'bg-gradient-to-l from-transparent to-amber-900/[0.04]'
              : 'bg-stone-950/45'
          }`}
        />
        {/* Inset Gold Panel Frames */}
        <div className={`absolute inset-4 sm:inset-6 border rounded-xl pointer-events-none z-10 ${isLight ? 'border-gold-600/35' : 'border-gold-800/20'}`} />
        <div className={`absolute inset-[20px] sm:inset-[28px] border rounded-lg pointer-events-none z-10 ${isLight ? 'border-gold-500/25' : 'border-gold-900/10'}`} />

        {/* Panel Line Accents */}
        <div className={`absolute left-0 right-0 top-1/4 h-[0.5px] z-10 ${isLight ? 'bg-gold-600/20' : 'bg-gold-900/10'}`} />
        <div className={`absolute left-0 right-0 top-3/4 h-[0.5px] z-10 ${isLight ? 'bg-gold-600/20' : 'bg-gold-900/10'}`} />

        {/* Brass Ring Handle / Lion Knocker */}
        <div className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-25 pointer-events-none">
          <svg
            className={`w-10 h-10 sm:w-14 sm:h-14 transform scale-x-[-1] ${
              isLight ? 'text-gold-600/85 drop-shadow-[0_2px_6px_rgba(120,86,24,0.28)]' : 'text-gold-500/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'
            }`}
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="20" cy="18" r="8" fill="currentColor" fillOpacity="0.15" strokeWidth="1" />
            <circle cx="20" cy="18" r="2.5" fill="currentColor" />
            <circle cx="20" cy="27" r="9" strokeWidth="2" />
            <rect x="19" y="18" width="2" height="6" fill="currentColor" />
          </svg>
        </div>

        {/* Rotating Gold Mandala - Right Half (Reverse direction) */}
        <div
          className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-72 h-72 sm:w-96 sm:h-96 pointer-events-none select-none ${
            isLight ? 'opacity-35 text-gold-600/70' : 'opacity-20 text-gold-500/80'
          }`}
        >
          <svg className="w-full h-full animate-spin-slow" viewBox="0 0 100 100" fill="none" stroke="currentColor" style={{ animationDirection: 'reverse' }}>
            <circle cx="50" cy="50" r="45" strokeWidth="0.5" strokeDasharray="3 3" />
            <circle cx="50" cy="50" r="35" strokeWidth="0.75" />
            <circle cx="50" cy="50" r="25" strokeWidth="0.5" />
            {Array.from({ length: 24 }).map((_, i) => (
              <line
                key={i}
                x1="50"
                y1="50"
                x2={50 + 45 * Math.cos((i * Math.PI) / 12)}
                y2={50 + 45 * Math.sin((i * Math.PI) / 12)}
                strokeWidth="0.25"
              />
            ))}
          </svg>
        </div>

        {/* Elegant Traditional Corner Art Scroll (Bottom Right) */}
        <div className={`absolute right-6 bottom-6 w-16 h-16 pointer-events-none select-none transform scale-x-[-1] ${isLight ? 'opacity-40 text-gold-600/75' : 'opacity-25 text-gold-500/80'}`}>
          <svg className="w-full h-full" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M 10,90 Q 20,50 50,40" />
            <path d="M 10,90 Q 50,20 60,10" />
            <path d="M 10,90 Q 80,80 90,60" />
            <circle cx="50" cy="40" r="2" fill="currentColor" />
            <circle cx="60" cy="10" r="2" fill="currentColor" />
            <circle cx="90" cy="60" r="2" fill="currentColor" />
          </svg>
        </div>
      </div>

      {/* CENTRAL CARD CONTENT (Frosted Glass Card - fades out when click starts) */}
      <div
        className={`relative mt-10 sm:mt-12 flex flex-col items-center justify-center z-30 transition-all duration-500 w-[90%] max-w-sm px-7 py-9 sm:px-10 sm:py-11 text-center rounded-3xl royal-glass-card overflow-hidden ${
          isLight ? 'ring-1 ring-amber-900/10' : 'ring-1 ring-white/10'
        } ${
          isOpening ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        {/* Subtle Inner Gilded Frame */}
        <div className={`absolute inset-3 border rounded-2xl pointer-events-none ${isLight ? 'border-gold-600/20' : 'border-gold-500/15'}`} />
        {/* Subtle Glass Sheen Highlight */}
        <div
          className={`absolute inset-0 pointer-events-none -z-10 ${
            isLight
              ? 'bg-gradient-to-b from-white/60 via-transparent to-amber-100/20'
              : 'bg-gradient-to-b from-white/[0.07] via-transparent to-black/25'
          }`}
        />
        {/* Sanskrit Shloka Icon Header */}
        <svg
          className="w-12 h-12 text-gold-500 mb-4 animate-sparkle"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M50 15 C 50 15, 38 25, 38 45 C 38 55, 45 65, 50 70 C 55 65, 62 55, 62 45 C 62 25, 50 15, 50 15 Z" />
          <path d="M50 30 L50 60" />
          <circle cx="50" cy="45" r="5" fill="currentColor" />
        </svg>

        {guestName && (
          <div className="mb-3 px-3.5 py-1 rounded-full border border-gold-400/35 bg-gold-500/10 text-[10px] font-sans tracking-[2px] uppercase text-gold-200 font-semibold">
            Specially Invited: {guestName}
          </div>
        )}

        <span className="font-sans text-[10px] sm:text-xs tracking-[5px] text-stone-400 uppercase mb-2">
          WEDDING INVITATION
        </span>
        
        <h2
          className={`font-script text-5xl sm:text-6xl gold-text-gradient font-bold tracking-wide py-2 mb-3 animate-float ${
            isLight ? 'drop-shadow-[0_2px_10px_rgba(176,130,34,0.2)]' : 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'
          }`}
        >
          {config?.bride?.firstName} &amp; {config?.groom?.firstName}
        </h2>

        {/* Elegant Gold Divider */}
        <div className="flex items-center justify-center my-4 space-x-2">
          <div className="h-[0.5px] w-8 bg-gradient-to-r from-transparent to-gold-700/50" />
          <div className="w-1.5 h-1.5 rotate-45 border border-gold-600/50 fill-gold-500 bg-gold-500" />
          <div className="h-[0.5px] w-8 bg-gradient-to-l from-transparent to-gold-700/50" />
        </div>

        <p className="font-sans italic text-stone-300 text-xs tracking-wider leading-relaxed mb-8 max-w-xs select-none">
          &ldquo;{config?.envelopeQuote || 'We request the honor of your presence to witness and bless our sacred bond of marriage.'}&rdquo;
        </p>

        {/* Traditional Wax Seal Button */}
        <button
          onClick={handleOpenClick}
          disabled={isUnlocking || isOpening}
          className={`relative w-28 h-28 rounded-full border-2 flex flex-col items-center justify-center cursor-pointer select-none active:scale-95 transition-all duration-300 group ${
            isLight
              ? 'bg-gradient-to-br from-gold-500 via-gold-600 to-gold-700 border-gold-300/70 shadow-[0_6px_28px_rgba(178,130,34,0.35)]'
              : 'bg-gradient-to-br from-stone-900 via-stone-800 to-stone-950 border-white/40 shadow-[0_0_25px_rgba(255,255,255,0.15)]'
          } ${
            isUnlocking 
              ? 'shadow-[0_0_35px_rgba(191,149,63,0.45)] border-gold-400 scale-102' 
              : 'hover:shadow-[0_0_35px_rgba(197,168,80,0.35)]'
          }`}
          aria-label="Open Invitation"
        >
          {/* Circular Gold Progress Ring when unlocking */}
          {isUnlocking && (
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none scale-[1.04]" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="46"
                stroke="#bf953f"
                strokeWidth="2"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 46}
                strokeDashoffset={2 * Math.PI * 46 * (1 - progress / 100)}
                className="transition-all duration-100 ease-linear"
              />
            </svg>
          )}

          {/* Bouncing radar ring (only show when not unlocking) */}
          {!isUnlocking && (
            <div className={`absolute inset-[-8px] border rounded-full animate-ping pointer-events-none ${isLight ? 'border-gold-500/35' : 'border-white/20'}`} />
          )}
          
          {/* Inner details */}
          {isUnlocking ? (
            <svg className={`w-6 h-6 mb-1 animate-pulse ${isLight ? 'text-white' : 'text-gold-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white mb-1 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          )}

          {isUnlocking ? (
            <>
              <span className={`font-serif text-[10px] tracking-[2px] font-bold ${isLight ? 'text-white' : 'text-gold-400'}`}>
                {progress}%
              </span>
              <span className={`font-sans text-[7px] tracking-[1px] uppercase ${isLight ? 'text-amber-50' : 'text-stone-300'}`}>
                UNLOCKING
              </span>
            </>
          ) : (
            <>
              <span className="font-serif text-white text-[10px] tracking-[2px] font-bold">
                OPEN
              </span>
              <span className={`font-sans text-[7px] tracking-[1.5px] uppercase ${isLight ? 'text-amber-50/90' : 'text-stone-400'}`}>
                INVITATION
              </span>
            </>
          )}
        </button>

        {isUnlocking && !isOpening && (
          <button
            type="button"
            onClick={triggerDoorOpen}
            className="mt-4 text-[10px] font-sans tracking-[2px] uppercase text-gold-300/80 hover:text-gold-100 underline cursor-pointer transition-colors"
          >
            Open Now →
          </button>
        )}
      </div>
      {/* WHIRLPOOL PORTAL ANIMATION */}
      {showWhirlpool && (
        <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none overflow-hidden">
          <style>{`
            @keyframes whirlpool {
              0% {
                transform: scale(0) rotate(0deg);
                opacity: 0;
                border-radius: 50%;
              }
              30% {
                transform: scale(2.5) rotate(180deg);
                opacity: 0.95;
                border-radius: 45%;
              }
              60% {
                transform: scale(6) rotate(480deg);
                opacity: 1;
                border-radius: 20%;
              }
              80% {
                transform: scale(8.5) rotate(720deg);
                opacity: 0.95;
                border-radius: 0%;
              }
              100% {
                transform: scale(11) rotate(960deg);
                opacity: 0;
                border-radius: 0%;
              }
            }
            .animate-whirlpool {
              animation: whirlpool 1.8s cubic-bezier(0.15, 0.85, 0.35, 1) forwards;
            }
          `}</style>
          <div
            className="w-48 h-48 rounded-full animate-whirlpool"
            style={{
              background: 'radial-gradient(circle, #dc2626 10%, #991b1b 35%, #7f1d1d 60%, #450a0a 80%, transparent 100%)',
              boxShadow: '0 0 60px rgba(220, 38, 38, 0.6), inset 0 0 40px rgba(0, 0, 0, 0.8)'
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Envelope;
