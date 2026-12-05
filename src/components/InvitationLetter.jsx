/**
 * InvitationLetter Component (Formal Wedding Invitation Letter translated from Odia)
 */
const InvitationLetter = ({ config, guestName }) => {
  const salutationText = guestName
    ? `Dear ${guestName},`
    : config?.salutation || 'Respected Sir / Madam,';

  return (
    <section className="relative w-full max-w-4xl mx-auto px-6 py-16 md:py-20 text-center rounded-3xl royal-glass-card overflow-hidden">
      {/* Ornate Corner Filigree */}
      <div className="absolute top-4 left-4 w-7 h-7 border-t border-l rounded-tl border-gold-400/35 pointer-events-none" />
      <div className="absolute top-4 right-4 w-7 h-7 border-t border-r rounded-tr border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-7 h-7 border-b border-l rounded-bl border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-7 h-7 border-b border-r rounded-br border-gold-400/35 pointer-events-none" />

      {/* Inner gilded border frame */}
      <div className="absolute inset-3 sm:inset-5 border border-gold-500/10 rounded-2xl pointer-events-none" />

      {/* Content wrapper */}
      <div className="relative z-10 max-w-2xl mx-auto px-2 sm:px-6">
        {/* Sanskrit Invocation Header */}
        <div className="text-center mb-8">
          <span className="font-serif text-xs md:text-sm tracking-[2px] text-gold-400 font-bold block mb-1.5">
            {config?.letterInvocation || '卐 ॐ श्री श्री प्रजापतये नमः 卐'}
          </span>
          <span className="font-sans text-[9px] tracking-[2px] uppercase text-stone-400 block">
            &ldquo;{config?.letterInvocationSub || 'Salutations to the Lord of Creation and Union'}&rdquo;
          </span>
          <div className="flex justify-center items-center mt-3.5 space-x-2">
            <div className="h-[0.5px] w-14 bg-gradient-to-r from-transparent to-gold-500/60" />
            <svg className="w-4 h-4 text-gold-400/80" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" />
            </svg>
            <div className="h-[0.5px] w-14 bg-gradient-to-l from-transparent to-gold-500/60" />
          </div>
        </div>

        {/* Respected / Personalized Salutation */}
        <div className="text-left md:text-center mb-6">
          <p className="font-display italic text-base sm:text-lg text-gold-200/95">
            {salutationText}
          </p>
        </div>

        {/* Invitation Core Text */}
        <p className="font-sans text-xs md:text-sm text-stone-300 leading-relaxed tracking-wide text-justify md:text-center mb-10 max-w-xl mx-auto font-medium">
          {config?.invitationDesc}
        </p>

        {/* BRIDE FAMILY DETAILS */}
        <div className="border border-gold-700/25 py-7 mb-6 space-y-2.5 bg-stone-950/70 md:bg-stone-950/55 md:backdrop-blur-md rounded-2xl px-5 shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
          <span className="text-[10px] font-sans tracking-[3px] uppercase text-gold-400/85 font-bold block">
            THE BRIDE
          </span>
          <h3 className="text-2xl md:text-3xl font-serif text-gold-100 font-bold drop-shadow-[0_1px_4px_rgba(197,168,80,0.35)]">
            {config?.bride?.fullName}{' '}
            {config?.bride?.nickname && (
              <span className="text-sm font-normal text-stone-400 font-sans italic">({config.bride.nickname})</span>
            )}
          </h3>
          <p className="text-xs sm:text-sm font-sans text-stone-300 leading-relaxed">
            {config?.bride?.relation || 'Only daughter'} of{' '}
            <strong className="text-gold-300 font-semibold">{config?.bride?.parentNames}</strong>
          </p>
          {(config?.bride?.location || config?.bride?.grandparentNames) && (
            <p className="text-xs font-sans text-gold-400/90 italic font-semibold">
              {config?.bride?.location || config?.bride?.grandparentNames}
            </p>
          )}
        </div>

        {/* WITH */}
        <div className="flex flex-col items-center justify-center my-4 z-10 select-none">
          <div className="h-5 w-[0.5px] bg-gradient-to-b from-transparent to-gold-500/50" />
          <span className="font-script text-3xl sm:text-4xl gold-text-gradient my-1 font-light italic">
            with
          </span>
          <div className="h-5 w-[0.5px] bg-gradient-to-t from-transparent to-gold-500/50" />
        </div>

        {/* GROOM FAMILY DETAILS */}
        <div className="border border-gold-700/25 py-7 mb-10 space-y-2.5 bg-stone-950/70 md:bg-stone-950/55 md:backdrop-blur-md rounded-2xl px-5 shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
          <span className="text-[10px] font-sans tracking-[3px] uppercase text-gold-400/85 font-bold block">
            THE GROOM
          </span>
          <h3 className="text-2xl md:text-3xl font-serif text-gold-100 font-bold drop-shadow-[0_1px_4px_rgba(197,168,80,0.35)]">
            {config?.groom?.fullName}{' '}
            {config?.groom?.nickname && (
              <span className="text-sm font-normal text-stone-400 font-sans italic">({config.groom.nickname})</span>
            )}
          </h3>
          <p className="text-xs sm:text-sm font-sans text-stone-300 leading-relaxed">
            {config?.groom?.relation || 'Middle son'} of{' '}
            <strong className="text-gold-300 font-semibold">{config?.groom?.parentNames}</strong>
          </p>
          {(config?.groom?.location || config?.groom?.grandparentNames) && (
            <p className="text-xs font-sans text-gold-400/90 italic font-semibold">
              {config?.groom?.location || config?.groom?.grandparentNames}
            </p>
          )}
        </div>

        {/* WEDDING AUSPICIOUS TIME */}
        <div className="space-y-2.5 mb-10 bg-gradient-to-b from-stone-950/80 to-stone-900/70 border border-gold-500/30 py-6 px-5 rounded-2xl max-w-md mx-auto shadow-[0_8px_32px_rgba(197,168,80,0.1)]">
          <span className="text-[9px] font-sans tracking-[3px] uppercase text-gold-400/85 font-bold block">
            AUSPICIOUS WEDDING MUHURAT
          </span>
          <p className="font-serif text-lg sm:text-xl text-gold-100 font-bold tracking-wide">
            {config?.formattedDate}
          </p>
          {config?.tithi && (
            <p className="text-[11px] font-sans text-stone-400 font-medium tracking-wide">
              ({config.tithi})
            </p>
          )}
        </div>

        {/* SOLICITATION STATEMENT */}
        <div className="space-y-4 max-w-md mx-auto">
          <p className="font-sans text-xs sm:text-sm text-stone-300 leading-relaxed font-medium">
            {config?.solicitationText ||
              'We humbly request your esteemed presence with family to witness the wedding and bestow your heartfelt blessings on the newlyweds.'}
          </p>

          {/* Polite digital invite disclaimer */}
          <p className="font-sans text-[10px] text-stone-500 italic max-w-xs mx-auto leading-relaxed border-t border-gold-800/20 pt-4">
            &ldquo;{config?.disclaimerText || 'Kindly treat this digital card as a personal invitation and excuse any unintentional omission.'}&rdquo;
          </p>
        </div>

        {/* INVITATION FROM */}
        <div className="mt-10 space-y-2">
          <span className="text-[9px] font-sans tracking-[3px] uppercase text-gold-500/70 block">
            CORDIALLY INVITED BY
          </span>
          <p className="font-serif text-base sm:text-lg text-gold-200 font-bold tracking-wide">
            {config?.inviter}
          </p>
        </div>

        {/* Decorative Bottom Line */}
        <div className="mt-12 flex justify-center items-center">
          <div className="h-[0.5px] w-2/3 bg-gradient-to-r from-transparent via-gold-600/35 to-transparent" />
        </div>
      </div>
    </section>
  );
};

export default InvitationLetter;
