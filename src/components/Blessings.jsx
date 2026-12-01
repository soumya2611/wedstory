const GaneshaIcon = () => (
  <div className="relative w-32 h-32 mx-auto mb-8 flex items-center justify-center">
    {/* Warm diya halo glow */}
    <div
      className="absolute inset-0 rounded-full blur-2xl animate-pulse-slow"
      style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.28) 0%, transparent 70%)' }}
    />
    {/* Rotating sacred ring */}
    <svg className="absolute inset-0 w-full h-full text-gold-500/30 animate-spin-slow" viewBox="0 0 100 100" fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="46" strokeWidth="0.6" strokeDasharray="3 4" />
      <circle cx="50" cy="50" r="39" strokeWidth="0.4" />
    </svg>
    <svg
      className="relative w-24 h-24 text-gold-400 animate-glow-diya"
      viewBox="0 0 100 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Head Tilak */}
      <path d="M47 32 C 47 32, 50 18, 50 18 C 50 18, 53 32, 53 32 Z" fill="currentColor" />
      <path d="M44 28 Q 50 30 56 28" />
      <path d="M45 25 Q 50 27 55 25" />

      {/* Left Ear */}
      <path d="M38 35 C24 32 18 45 23 55 C26 62 38 62 38 62" />
      {/* Right Ear */}
      <path d="M62 35 C76 32 82 45 77 55 C74 62 62 62 62 62" />

      {/* Head Outline / Crown */}
      <path d="M38 35 C42 22 45 15 50 10 C55 15 58 22 62 35" />

      {/* Face & Trunk */}
      <path d="M38 35 C42 35 48 37 48 45 C48 55 42 62 42 75 C42 86 52 91 55 91 C58 91 62 83 58 79 Q 54 75 52 77" />

      {/* Tusks */}
      <path d="M34 52 L39 51" strokeWidth="2.5" />
      <path d="M59 52 L62 51" strokeWidth="1.5" />

      {/* Eyes */}
      <path d="M41 42 Q 44 40 45 43" strokeWidth="2" />
      <path d="M59 42 Q 56 40 55 43" strokeWidth="2" />
    </svg>
  </div>
);

const Blessings = ({ config }) => {
  if (config?.blessings?.enabled === false) return null;

  const salutation = config?.blessings?.salutation || '॥ श्री गणेशाय नमः ॥';
  const shlokaLine1 = config?.blessings?.shlokaLine1 || 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।';
  const shlokaLine2 = config?.blessings?.shlokaLine2 || 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥';
  const translation =
    config?.blessings?.translation ||
    'O Lord of the curved trunk and massive body, whose splendor is equal to a million suns, please make all my undertakings free of obstacles, always.';

  return (
    <section className="relative w-full max-w-4xl mx-auto px-6 py-16 md:py-24 text-center rounded-3xl royal-glass-card animate-border-glow overflow-hidden">
      {/* Top and Bottom Corner Accents */}
      <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 rounded-tl border-gold-400/40 pointer-events-none" />
      <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 rounded-tr border-gold-400/40 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 rounded-bl border-gold-400/40 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 rounded-br border-gold-400/40 pointer-events-none" />

      {/* Content wrapper */}
      <div className="relative z-10">
        {/* Ganesha Silhouette SVG */}
        <GaneshaIcon />

        {/* Traditional Salutation */}
        <h3 className="font-serif text-gold-400 text-lg md:text-xl tracking-[6px] uppercase mb-8 font-semibold">
          {salutation}
        </h3>

        {/* Shloka Text */}
        <div className="my-8 px-4">
          <p className="text-xl md:text-3xl font-serif font-bold leading-loose tracking-wide md:tracking-[2px] text-center max-w-2xl mx-auto gold-text-gradient select-none">
            {shlokaLine1}
          </p>
          {shlokaLine2 && (
            <p className="text-xl md:text-3xl font-serif font-bold leading-loose tracking-wide md:tracking-[2px] text-center max-w-2xl mx-auto gold-text-gradient select-none mt-2">
              {shlokaLine2}
            </p>
          )}
        </div>

        {/* Separator Accent */}
        <div className="flex items-center justify-center my-8 space-x-2.5">
          <div className="w-1.5 h-1.5 rounded-full bg-gold-500/50" />
          <div className="w-3 h-3 rotate-45 border border-gold-400/70 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-gold-400" />
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-gold-500/50" />
        </div>

        {/* English Translation */}
        <div className="max-w-xl mx-auto px-4">
          <p className="font-display italic text-sm md:text-base leading-relaxed text-stone-300 font-medium">
            &ldquo;{translation}&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
};

export default Blessings;
