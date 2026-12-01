/**
 * GuestGuide Component (Dress Code, Travel/Stay & Host Contact)
 */
const GuestGuide = ({ config }) => {
  const info = config?.guestInfo;
  if (!info || info.enabled === false) return null;

  const hasContent = info.dressCode || info.accommodation || info.hostName || info.hostPhone || info.whatsappNumber;
  if (!hasContent) return null;

  const cleanWhatsapp = (info.whatsappNumber || info.hostPhone || '').replace(/[^0-9]/g, '');
  const cleanPhone = (info.hostPhone || '').replace(/[^0-9+]/g, '');

  return (
    <section className="relative w-full max-w-4xl mx-auto px-6 py-14 md:py-16 rounded-3xl royal-glass-card overflow-hidden">
      <div className="absolute top-4 left-4 w-7 h-7 border-t border-l rounded-tl border-gold-400/35 pointer-events-none" />
      <div className="absolute top-4 right-4 w-7 h-7 border-t border-r rounded-tr border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-7 h-7 border-b border-l rounded-bl border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-7 h-7 border-b border-r rounded-br border-gold-400/35 pointer-events-none" />

      <div className="text-center mb-10">
        <span className="font-sans text-[10px] tracking-[4px] uppercase text-gold-500/80 font-semibold block mb-2">
          Guest Hospitality
        </span>
        <h2 className="text-2xl md:text-3xl font-serif tracking-[3px] gold-text-gradient mb-2">
          CELEBRATION GUIDE
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {info.dressCode && (
          <div className="rounded-2xl p-5 bg-stone-950/65 border border-gold-700/25 text-center space-y-2">
            <span className="text-[10px] font-sans tracking-[2.5px] uppercase text-gold-400 font-semibold block">
              Dress Code
            </span>
            <p className="text-xs sm:text-sm font-sans text-stone-300 leading-relaxed">{info.dressCode}</p>
          </div>
        )}

        {info.accommodation && (
          <div className="rounded-2xl p-5 bg-stone-950/65 border border-gold-700/25 text-center space-y-2">
            <span className="text-[10px] font-sans tracking-[2.5px] uppercase text-gold-400 font-semibold block">
              Travel &amp; Stay
            </span>
            <p className="text-xs sm:text-sm font-sans text-stone-300 leading-relaxed">{info.accommodation}</p>
          </div>
        )}

        {(info.hostName || cleanPhone || cleanWhatsapp) && (
          <div className="rounded-2xl p-5 bg-stone-950/65 border border-gold-700/25 text-center space-y-3">
            <span className="text-[10px] font-sans tracking-[2.5px] uppercase text-gold-400 font-semibold block">
              Host Concierge
            </span>
            {info.hostName && (
              <p className="text-xs sm:text-sm font-serif text-gold-100 font-semibold">{info.hostName}</p>
            )}
            <div className="flex items-center justify-center gap-2 pt-1">
              {cleanWhatsapp && (
                <a
                  href={`https://wa.me/${cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500 hover:text-stone-950 text-emerald-300 text-[11px] font-sans font-semibold tracking-[1px] uppercase transition"
                >
                  WhatsApp
                </a>
              )}
              {cleanPhone && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="px-3.5 py-1.5 rounded-lg border border-gold-500/40 bg-stone-900 hover:bg-gold-500 hover:text-stone-950 text-gold-300 text-[11px] font-sans font-semibold tracking-[1px] uppercase transition"
                >
                  Call Host
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default GuestGuide;
