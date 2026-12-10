import { useState } from 'react';
import { getThemePreset } from '../utils/themes';

/**
 * AmbientBackdrop Component
 * Renders a living, unified luxury background across the entire page:
 * - Soft candlelit aurora glows matching the selected themePreset
 * - Subtle rotating sacred mandala watermark
 * - Rising golden dust motes & optional floating rose/jasmine petals
 */
const AmbientBackdrop = ({ bgStyle, hasImageBg, themePreset = 'royal-gold', particleMode = 'both', isLight = false }) => {
  const theme = getThemePreset(themePreset);
  const [isCompact] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  const [embers] = useState(() =>
    Array.from({ length: isCompact ? 10 : 18 }).map((_, idx) => ({
      left: (idx * (isCompact ? 9.5 : 5.5) + Math.random() * 5) % 100,
      size: Math.random() * 3 + 1.5,
      delay: Math.random() * 14,
      duration: Math.random() * 10 + 12,
      opacity: Math.random() * 0.45 + 0.2,
    }))
  );

  const [petals] = useState(() =>
    Array.from({ length: isCompact ? 6 : 10 }).map((_, idx) => ({
      left: (idx * (isCompact ? 15.5 : 9.8) + Math.random() * 6) % 100,
      size: Math.random() * 8 + 9,
      delay: Math.random() * 16,
      duration: Math.random() * 9 + 13,
      isJasmine: idx % 3 === 0,
      opacity: Math.random() * 0.35 + 0.25,
    }))
  );

  const showEmbers = particleMode === 'embers' || particleMode === 'both';
  const showPetals = particleMode === 'petals' || particleMode === 'both';

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none transform-gpu">
      {/* User-configured image or custom CSS gradient layer */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          hasImageBg
            ? `bg-cover bg-center bg-no-repeat scale-105 blur-[6px] md:blur-[14px] ${isLight ? 'opacity-25' : 'opacity-45'}`
            : ''
        }`}
        style={bgStyle}
      />

      {/* Deep obsidian (dark) or soft tinted pearl (light) vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? hasImageBg
              ? 'radial-gradient(ellipse at 50% 25%, rgba(255, 255, 255, 0.35) 0%, rgba(255, 252, 246, 0.58) 70%, rgba(250, 245, 236, 0.72) 100%)'
              : 'radial-gradient(ellipse at 50% 25%, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.38) 75%, rgba(250, 246, 240, 0.52) 100%)'
            : hasImageBg
              ? 'radial-gradient(ellipse at 50% 25%, rgba(18, 15, 12, 0.45) 0%, rgba(12, 10, 9, 0.80) 70%, rgba(8, 7, 6, 0.92) 100%)'
              : 'radial-gradient(ellipse at 50% 25%, rgba(18, 15, 12, 0.15) 0%, rgba(12, 10, 9, 0.48) 75%, rgba(8, 7, 6, 0.72) 100%)',
        }}
      />

      {/* Breathing candlelit aurora orbs (smooth radial gradients without mobile blur bottlenecks) */}
      <div
        className="absolute -top-[18%] left-[12%] w-[420px] h-[420px] md:w-[520px] md:h-[520px] rounded-full md:blur-3xl animate-aurora"
        style={{
          background: `radial-gradient(circle, ${isLight ? theme.lightOrb1 : theme.orb1} 0%, transparent 70%)`,
        }}
      />
      <div
        className="absolute top-[38%] -right-[10%] w-[360px] h-[360px] md:w-[460px] md:h-[460px] rounded-full md:blur-3xl animate-aurora"
        style={{
          animationDelay: '4s',
          background: `radial-gradient(circle, ${isLight ? theme.lightOrb2 : theme.orb2} 0%, transparent 70%)`,
        }}
      />
      <div
        className="absolute -bottom-[15%] left-[20%] w-[420px] h-[420px] md:w-[540px] md:h-[540px] rounded-full md:blur-3xl animate-aurora"
        style={{
          animationDelay: '8s',
          background: `radial-gradient(circle, ${isLight ? theme.lightOrb3 : theme.orb3} 0%, transparent 70%)`,
        }}
      />

      {/* Subtle watermark rotating mandala */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.045]">
        <svg
          className="w-[95vmin] h-[95vmin] text-gold-400 animate-spin-slow"
          style={{ animationDuration: '90s' }}
          viewBox="0 0 200 200"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="100" cy="100" r="92" strokeWidth="0.4" strokeDasharray="3 4" />
          <circle cx="100" cy="100" r="76" strokeWidth="0.5" />
          <circle cx="100" cy="100" r="58" strokeWidth="0.4" strokeDasharray="2 3" />
          <circle cx="100" cy="100" r="38" strokeWidth="0.6" />
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i * Math.PI) / 8;
            return (
              <g key={i}>
                <line
                  x1="100"
                  y1="100"
                  x2={100 + 92 * Math.cos(angle)}
                  y2={100 + 92 * Math.sin(angle)}
                  strokeWidth="0.3"
                />
                <circle
                  cx={100 + 76 * Math.cos(angle)}
                  cy={100 + 76 * Math.sin(angle)}
                  r="2.2"
                  fill="currentColor"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Rising golden dust motes */}
      {showEmbers &&
        embers.map((p, idx) => (
          <span
            key={`ember-${idx}`}
            className="absolute -bottom-4 rounded-full bg-gradient-to-br from-gold-100 via-gold-400 to-amber-600"
            style={{
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              boxShadow: isCompact ? undefined : '0 0 8px rgba(220, 194, 108, 0.55)',
              animation: `emberRise ${p.duration}s linear infinite`,
              animationDelay: `-${p.delay}s`,
              willChange: 'transform, opacity',
            }}
          />
        ))}

      {/* Falling soft rose & jasmine petals */}
      {showPetals &&
        petals.map((p, idx) => (
          <span
            key={`petal-${idx}`}
            className="absolute -top-6 rounded-tl-full rounded-br-full"
            style={{
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size * 0.7}px`,
              opacity: p.opacity,
              background: p.isJasmine
                ? 'linear-gradient(135deg, rgba(254, 249, 231, 0.85), rgba(231, 218, 146, 0.55))'
                : 'linear-gradient(135deg, rgba(244, 114, 182, 0.65), rgba(190, 24, 93, 0.45))',
              boxShadow: isCompact
                ? undefined
                : p.isJasmine
                  ? '0 0 8px rgba(250, 247, 221, 0.25)'
                  : '0 0 8px rgba(244, 114, 182, 0.2)',
              animation: `petalFall ${p.duration}s linear infinite`,
              animationDelay: `-${p.delay}s`,
              willChange: 'transform, opacity',
            }}
          />
        ))}
    </div>
  );
};

export default AmbientBackdrop;
