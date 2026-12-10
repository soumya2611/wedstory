import { useState, useEffect, useRef } from 'react';
import { getOrderedCouple } from '../utils/coupleOrder';
import { getNameFontPreset, getThemePreset } from '../utils/themes';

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

// Ornate Traditional Corner Scroll Motif (reused across all 4 door corners)
const CornerFiligree = ({ className }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
    <path d="M 8,92 Q 18,45 55,34" />
    <path d="M 8,92 Q 48,18 66,8" />
    <path d="M 8,92 Q 75,78 92,52" />
    <path d="M 18,82 C 26,64 40,56 54,60 C 44,72 30,82 18,82 Z" fill="currentColor" fillOpacity="0.14" />
    <path d="M 24,62 C 30,44 42,34 52,36" strokeDasharray="2 2" />
    <circle cx="55" cy="34" r="2.2" fill="currentColor" />
    <circle cx="66" cy="8" r="2.2" fill="currentColor" />
    <circle cx="92" cy="52" r="2.2" fill="currentColor" />
  </svg>
);

// Shared Palace Door Renderer (Left & Right symmetrical gilded doors)
const PalaceDoor = ({ side, isOpened, isLight, doorBackground, envelopeBg }) => {
  const isLeft = side === 'left';
  return (
    <div
      className={`absolute ${isLeft ? 'left-0 border-r' : 'right-0 border-l'} top-0 w-1/2 h-full transition-transform duration-[1200ms] ease-in-out will-change-transform z-20 overflow-hidden ${
        isLight ? 'border-gold-600/40' : 'border-stone-800'
      } ${isOpened ? (isLeft ? '-translate-x-full' : 'translate-x-full') : 'translate-x-0'}`}
      style={{ background: doorBackground }}
    >
      {/* Blurred Custom Background Image Layer */}
      {envelopeBg && (
        <div
          className={`absolute inset-0 scale-110 blur-[6px] md:blur-[10px] pointer-events-none ${isLight ? 'opacity-40' : 'brightness-75'}`}
          style={{
            backgroundImage: `url(${envelopeBg})`,
            backgroundSize: '200% 100%',
            backgroundPosition: isLeft ? 'left center' : 'right center',
            backgroundRepeat: 'no-repeat',
          }}
        />
      )}

      {/* Frosted Tint Overlay */}
      <div
        className={`absolute inset-0 md:backdrop-blur-sm pointer-events-none ${
          isLight
            ? envelopeBg
              ? 'bg-[#fcf7ea]/60'
              : isLeft
                ? 'bg-gradient-to-r from-transparent to-amber-900/[0.04]'
                : 'bg-gradient-to-l from-transparent to-amber-900/[0.04]'
            : 'bg-stone-950/45'
        }`}
      />

      {/* Double Inset Gold Door Panel Frames */}
      <div className={`absolute inset-3 sm:inset-5 border rounded-xl pointer-events-none z-10 ${isLight ? 'border-gold-600/40' : 'border-gold-800/25'}`} />
      <div className={`absolute inset-[18px] sm:inset-[26px] border rounded-lg pointer-events-none z-10 ${isLight ? 'border-gold-500/30' : 'border-gold-900/15'}`} />

      {/* Outer Vertical Sacred Vine Pillar (visible on tablet/desktop) */}
      <div
        className={`hidden sm:block absolute ${isLeft ? 'left-7' : 'right-7'} top-24 bottom-10 w-8 pointer-events-none z-10 ${
          isLight ? 'text-gold-600/45' : 'text-gold-500/25'
        }`}
      >
        <svg viewBox="0 0 40 400" className="w-full h-full" preserveAspectRatio="none" fill="none" stroke="currentColor">
          <line x1="20" y1="0" x2="20" y2="400" strokeWidth="1" strokeDasharray="3 4" />
          {[40, 120, 200, 280, 360].map((y) => (
            <g key={y}>
              <path d={`M 20,${y - 18} Q 6,${y} 20,${y + 18} Q 34,${y} 20,${y - 18}`} strokeWidth="1" fill="currentColor" fillOpacity="0.12" />
              <circle cx="20" cy={y} r="2.2" fill="currentColor" />
            </g>
          ))}
        </svg>
      </div>

      {/* Horizontal Panel Dividers with Center Diamond Ornament */}
      {['top-1/4', 'top-3/4'].map((pos) => (
        <div key={pos} className={`absolute left-3 right-3 ${pos} flex items-center pointer-events-none z-10`}>
          <div className={`flex-1 h-[0.5px] ${isLight ? 'bg-gold-600/25' : 'bg-gold-800/20'}`} />
          <div className={`mx-2 w-2 h-2 rotate-45 border ${isLight ? 'border-gold-600/45 bg-gold-500/25' : 'border-gold-500/30 bg-gold-500/15'}`} />
          <div className={`flex-1 h-[0.5px] ${isLight ? 'bg-gold-600/25' : 'bg-gold-800/20'}`} />
        </div>
      ))}

      {/* Brass Ring Handle / Lion Knocker */}
      <div className={`absolute ${isLeft ? 'right-2 sm:right-3' : 'left-2 sm:left-3'} top-1/2 -translate-y-1/2 z-25 pointer-events-none`}>
        <svg
          className={`w-10 h-10 sm:w-14 sm:h-14 ${isLeft ? '' : 'transform scale-x-[-1]'} ${
            isLight ? 'text-gold-600/90 drop-shadow-[0_2px_6px_rgba(120,86,24,0.28)]' : 'text-gold-500/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'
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

      {/* Rotating Ornate Royal Lotus Mandala */}
      <div
        className={`absolute ${isLeft ? 'right-0 translate-x-1/2' : 'left-0 -translate-x-1/2'} top-1/2 -translate-y-1/2 w-80 h-80 sm:w-[28rem] sm:h-[28rem] pointer-events-none select-none ${
          isLight ? 'opacity-45 text-gold-600/75' : 'opacity-25 text-gold-500/80'
        }`}
      >
        <svg
          className="w-full h-full animate-spin-slow"
          viewBox="0 0 120 120"
          fill="none"
          stroke="currentColor"
          style={isLeft ? undefined : { animationDirection: 'reverse' }}
        >
          <circle cx="60" cy="60" r="55" strokeWidth="0.5" strokeDasharray="3 3" />
          <circle cx="60" cy="60" r="46" strokeWidth="0.7" />
          <circle cx="60" cy="60" r="34" strokeWidth="0.5" strokeDasharray="2 2" />
          <circle cx="60" cy="60" r="22" strokeWidth="0.6" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = i * 30;
            return (
              <path
                key={`petal-${i}`}
                d="M 60,14 C 65,24 65,32 60,38 C 55,32 55,24 60,14 Z"
                fill="currentColor"
                fillOpacity="0.12"
                strokeWidth="0.45"
                transform={`rotate(${angle} 60 60)`}
              />
            );
          })}
          {Array.from({ length: 24 }).map((_, i) => (
            <line
              key={i}
              x1="60"
              y1="60"
              x2={60 + 55 * Math.cos((i * Math.PI) / 12)}
              y2={60 + 55 * Math.sin((i * Math.PI) / 12)}
              strokeWidth="0.25"
            />
          ))}
        </svg>
      </div>

      {/* Top Outer Corner Scroll (Below Toran) */}
      <CornerFiligree
        className={`absolute ${isLeft ? 'left-5 sm:left-8' : 'right-5 sm:right-8'} top-20 sm:top-28 w-16 h-16 sm:w-24 sm:h-24 pointer-events-none select-none transform ${
          isLeft ? 'scale-y-[-1]' : 'scale-[-1]'
        } ${isLight ? 'opacity-45 text-gold-600/80' : 'opacity-30 text-gold-500/80'}`}
      />

      {/* Bottom Outer Corner Scroll */}
      <CornerFiligree
        className={`absolute ${isLeft ? 'left-5 sm:left-8' : 'right-5 sm:right-8'} bottom-5 sm:bottom-8 w-16 h-16 sm:w-24 sm:h-24 pointer-events-none select-none ${
          isLeft ? '' : 'transform scale-x-[-1]'
        } ${isLight ? 'opacity-45 text-gold-600/80' : 'opacity-30 text-gold-500/80'}`}
      />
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
  const unlockRafRef = useRef(null);
  const progressTextRef = useRef(null);
  const timersRef = useRef([]);

  // Disable body scrolling when envelope is mounted and cleanup timers
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const timers = timersRef.current;
    return () => {
      document.body.style.overflow = 'unset';
      if (unlockRafRef.current !== null) {
        cancelAnimationFrame(unlockRafRef.current);
      }
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  const triggerDoorOpen = () => {
    if (unlockRafRef.current !== null) {
      cancelAnimationFrame(unlockRafRef.current);
      unlockRafRef.current = null;
    }
    setIsOpening(true);
    setShowWhirlpool(true);

    if (onOpen) {
      onOpen();
    }

    timersRef.current.push(
      setTimeout(() => {
        setIsOpened(true);
      }, 250)
    );

    timersRef.current.push(
      setTimeout(() => {
        setIsUnmounted(true);
      }, 1650)
    );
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

    const durationMs = 2500;
    const startTime = performance.now();
    const tick = (now) => {
      const pct = Math.min(100, Math.round(((now - startTime) / durationMs) * 100));
      if (progressTextRef.current) {
        progressTextRef.current.textContent = `${pct}%`;
      }
      if (pct >= 100) {
        triggerDoorOpen();
        return;
      }
      unlockRafRef.current = requestAnimationFrame(tick);
    };
    unlockRafRef.current = requestAnimationFrame(tick);
  };

  if (isUnmounted) return null;

  const { first, second } = getOrderedCouple(config);
  const nameFont = getNameFontPreset(config?.nameFont);
  const activeTheme = getThemePreset(config?.themePreset);
  const doorBackground = isLight ? activeTheme.doorLightBg : activeTheme.doorDarkBg;

  return (
    <div
      className={`fixed inset-0 z-55 flex items-center justify-center overflow-hidden bg-stone-950 transition-opacity duration-[1100ms] ease-out will-change-[opacity] ${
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



      {/* LEFT & RIGHT SYMMETRICAL PALACE DOORS */}
      <PalaceDoor
        side="left"
        isOpened={isOpened}
        isLight={isLight}
        doorBackground={doorBackground}
        envelopeBg={config?.envelopeBg}
      />
      <PalaceDoor
        side="right"
        isOpened={isOpened}
        isLight={isLight}
        doorBackground={doorBackground}
        envelopeBg={config?.envelopeBg}
      />

      {/* CENTRAL CARD CONTENT (Frosted Glass Card - fades out when click starts) */}
      <div
        className={`relative mt-10 sm:mt-12 flex flex-col items-center justify-center z-30 transition-[opacity,transform] duration-400 ease-out will-change-[opacity,transform] w-[90%] max-w-sm px-7 py-8 sm:px-10 sm:py-10 text-center rounded-3xl royal-glass-card overflow-hidden ${
          isLight ? 'ring-1 ring-amber-900/15' : 'ring-1 ring-white/10'
        } ${
          isOpening ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        {/* Subtle Inner Gilded Frame & Corner Brackets */}
        <div className={`absolute inset-3 border rounded-2xl pointer-events-none ${isLight ? 'border-gold-600/25' : 'border-gold-500/15'}`} />
        <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 rounded-tl-lg border-gold-500/45 pointer-events-none" />
        <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 rounded-tr-lg border-gold-500/45 pointer-events-none" />
        <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 rounded-bl-lg border-gold-500/45 pointer-events-none" />
        <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 rounded-br-lg border-gold-500/45 pointer-events-none" />

        {/* Subtle Glass Sheen Highlight */}
        <div
          className={`absolute inset-0 pointer-events-none -z-10 ${
            isLight
              ? 'bg-gradient-to-b from-white/65 via-transparent to-amber-100/25'
              : 'bg-gradient-to-b from-white/[0.07] via-transparent to-black/25'
          }`}
        />

        {/* Sacred Lotus & Kalash Royal Crest */}
        <div className="flex items-center justify-center space-x-2.5 mb-3">
          <div className="h-[0.5px] w-8 bg-gradient-to-r from-transparent to-gold-500/60" />
          <svg
            className="w-11 h-11 text-gold-500 animate-sparkle"
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            {/* Outer Lotus Petals */}
            <path d="M50 16 C 58 28, 58 42, 50 52 C 42 42, 42 28, 50 16 Z" fill="currentColor" fillOpacity="0.16" />
            <path d="M50 52 C 36 46, 26 36, 28 24 C 38 28, 46 38, 50 52 Z" fill="currentColor" fillOpacity="0.1" />
            <path d="M50 52 C 64 46, 74 36, 72 24 C 62 28, 54 38, 50 52 Z" fill="currentColor" fillOpacity="0.1" />
            {/* Sacred Kalash Base */}
            <path d="M36 58 C 32 72, 40 82, 50 82 C 60 82, 68 72, 64 58 Z" fill="currentColor" fillOpacity="0.14" />
            <path d="M38 58 H 62" strokeWidth="1.8" />
            <path d="M40 85 H 60" strokeWidth="1.6" />
            <circle cx="50" cy="70" r="2.5" fill="currentColor" />
          </svg>
          <div className="h-[0.5px] w-8 bg-gradient-to-l from-transparent to-gold-500/60" />
        </div>

        {guestName && (
          <div className="mb-3 px-3.5 py-1 rounded-full border border-gold-400/35 bg-gold-500/10 text-[10px] font-sans tracking-[2px] uppercase text-gold-200 font-semibold">
            Specially Invited: {guestName}
          </div>
        )}

        <span className="font-sans text-[10px] sm:text-xs tracking-[5px] text-stone-400 uppercase mb-2">
          WEDDING INVITATION
        </span>
        
        <h2
          className={`text-5xl sm:text-6xl gold-text-gradient font-bold py-2 mb-3 animate-float ${
            isLight ? 'drop-shadow-[0_2px_10px_rgba(176,130,34,0.2)]' : 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'
          }`}
          style={{
            fontFamily: nameFont.fontFamily,
            fontStyle: nameFont.fontStyle,
            textTransform: nameFont.textTransform,
            letterSpacing: nameFont.letterSpacing,
          }}
        >
          {first?.firstName} &amp; {second?.firstName}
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
                className="animate-unlock-ring"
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
              <span
                ref={progressTextRef}
                className={`font-serif text-[10px] tracking-[2px] font-bold ${isLight ? 'text-white' : 'text-gold-400'}`}
              >
                0%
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
      {/* WHIRLPOOL PORTAL ANIMATION (GPU transform + opacity only) */}
      {showWhirlpool && (
        <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none overflow-hidden">
          <div
            className="w-44 h-44 rounded-full animate-whirlpool"
            style={{
              background:
                'radial-gradient(circle, rgba(239,68,68,0.95) 0%, rgba(185,28,28,0.85) 32%, rgba(127,29,29,0.65) 58%, rgba(69,10,10,0.3) 78%, transparent 100%)',
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Envelope;
