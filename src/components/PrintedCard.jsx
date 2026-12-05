import { useState, useEffect } from 'react';

const triggerImageDownload = async (imageUrl, label) => {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error('Download failed');
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const rawExt = (blob.type.split('/')[1] || 'png').split('+')[0];
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
    const safeName = (label || 'wedding-invitation-card').replace(/[^a-zA-Z0-9_-]+/g, '_');

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `${safeName}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  } catch {
    window.open(imageUrl, '_blank', 'noopener,noreferrer');
  }
};

const buildWhatsAppShareUrl = (config, guestName) => {
  const couple = `${config?.bride?.firstName || 'Bride'} & ${config?.groom?.firstName || 'Groom'}`;
  const cardPageUrl = `${window.location.origin}${window.location.pathname}${window.location.search}#/printed-card`;
  const greeting = guestName ? `Dear ${guestName},\n\n` : '';
  const dateLine = config?.formattedDate ? `\nDate: ${config.formattedDate}` : '';
  const text = `${greeting}You are cordially invited to the wedding of ${couple}!${dateLine}\n\nView & download our wedding invitation card:\n${cardPageUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
};

/**
 * Shared Inner Viewer for the Printed Hardcopy Invitation Card
 */
const PrintedCardViewer = ({ config, guestName, isStandalone = false, onBack }) => {
  const cardConfig = config?.printedCard || {};
  const images = Array.isArray(cardConfig.images) ? cardConfig.images.filter((img) => img?.url) : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const activeImage = images[safeIndex];

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomed(false);
      if (e.key === 'ArrowRight' && images.length > 1) setActiveIndex((prev) => (prev + 1) % images.length);
      if (e.key === 'ArrowLeft' && images.length > 1) setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed, images.length]);

  const handleDownload = async () => {
    if (!activeImage?.url) return;
    setDownloading(true);
    await triggerImageDownload(activeImage.url, activeImage.label || `${config?.bride?.firstName || 'Wedding'}_Invitation_Card`);
    setDownloading(false);
  };

  const handleNativeShare = async () => {
    if (!activeImage?.url || !navigator.share) return;
    const couple = `${config?.bride?.firstName || 'Bride'} & ${config?.groom?.firstName || 'Groom'}`;
    const cardPageUrl = `${window.location.origin}${window.location.pathname}${window.location.search}#/printed-card`;

    try {
      const res = await fetch(activeImage.url);
      const blob = await res.blob();
      const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
      const file = new File([blob], `Wedding_Invitation_Card.${ext}`, { type: blob.type || 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${couple} Wedding Invitation Card`,
          text: `You are cordially invited to the wedding of ${couple}!`,
          files: [file],
        });
        return;
      }
    } catch {
      // Fallback to URL share
    }

    try {
      await navigator.share({
        title: `${couple} Wedding Invitation Card`,
        text: `View our official wedding invitation card:`,
        url: cardPageUrl,
      });
    } catch {
      // Ignore cancelled share
    }
  };

  if (images.length === 0) {
    if (!isStandalone) return null;
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-16">
        <div className="royal-glass-card rounded-3xl max-w-lg w-full p-8 text-center space-y-5">
          <h1 className="text-2xl sm:text-3xl font-serif tracking-[3px] gold-text-gradient uppercase">
            Printed Invitation Card
          </h1>
          <p className="text-xs sm:text-sm font-sans text-stone-300 leading-relaxed">
            No printed invitation hardcopy image has been uploaded yet. Upload it in the Admin Dashboard under the <strong>Printed Hardcopy Card</strong> tab.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-500 text-stone-950 font-sans text-xs font-bold uppercase tracking-[1.5px] cursor-pointer"
          >
            ← Back to Invitation
          </button>
        </div>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppShareUrl(config, guestName);

  return (
    <section
      className={`relative w-full max-w-4xl mx-auto px-5 sm:px-8 py-14 md:py-20 rounded-3xl royal-glass-card overflow-hidden ${
        isStandalone ? 'my-8' : ''
      }`}
    >
      {/* Ornate Corner Accents */}
      <div className="absolute top-4 left-4 w-7 h-7 border-t border-l rounded-tl border-gold-400/35 pointer-events-none" />
      <div className="absolute top-4 right-4 w-7 h-7 border-t border-r rounded-tr border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-7 h-7 border-b border-l rounded-bl border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-7 h-7 border-b border-r rounded-br border-gold-400/35 pointer-events-none" />

      {isStandalone && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl border border-gold-500/30 bg-stone-950/60 hover:border-gold-400 text-gold-200 font-sans text-xs uppercase tracking-[1.5px] transition cursor-pointer"
          >
            <span>← Full Digital Invite</span>
          </button>
          <span className="text-[10px] font-sans uppercase tracking-[2.5px] text-gold-400/80 font-semibold">
            {config?.bride?.firstName} &amp; {config?.groom?.firstName}
          </span>
        </div>
      )}

      {/* Header */}
      <div className="text-center mb-8 sm:mb-10">
        <span className="font-sans text-[10px] tracking-[4px] uppercase text-gold-500/80 font-semibold block mb-2">
          Official Printed Card
        </span>
        <h2 className="text-3xl md:text-4xl font-serif tracking-[3px] gold-text-gradient mb-3">
          {cardConfig.title || 'INVITATION HARDCOPY'}
        </h2>
        <p className="font-sans text-xs sm:text-sm text-stone-300 max-w-lg mx-auto leading-relaxed">
          {cardConfig.subtitle || 'View, download, or share our traditional printed wedding invitation card with family and friends.'}
        </p>
      </div>

      {/* Page Selector Pills (when multiple pages like Front / Inside / Back are uploaded) */}
      {images.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-6">
          {images.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`px-4 py-1.5 rounded-full text-xs font-sans tracking-[1.5px] uppercase transition cursor-pointer border ${
                safeIndex === idx
                  ? 'bg-gold-500 text-stone-950 border-gold-400 font-bold shadow-[0_0_16px_rgba(197,168,80,0.3)]'
                  : 'bg-stone-950/60 text-gold-200 border-gold-700/30 hover:border-gold-400/60'
              }`}
            >
              {img.label || `Page ${idx + 1}`}
            </button>
          ))}
        </div>
      )}

      {/* Printed Card Image Display */}
      <div className="max-w-2xl mx-auto">
        <div className="relative group rounded-2xl p-3 sm:p-4 bg-stone-950/80 border border-gold-600/30 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="relative w-full overflow-hidden rounded-xl bg-stone-900 block cursor-zoom-in focus:outline-none"
          >
            <img
              src={activeImage.url}
              alt={activeImage.label || 'Printed wedding invitation card'}
              loading="lazy"
              decoding="async"
              className="w-full max-h-[72vh] object-contain mx-auto group-hover:scale-[1.01] transition-transform duration-500"
            />
            <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-stone-950/80 border border-gold-500/30 text-[10px] font-sans uppercase tracking-[1.5px] text-gold-200 backdrop-blur-md">
              Click to Zoom
            </span>
          </button>
        </div>

        {/* Action Buttons: Download & WhatsApp Share */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 hover:from-gold-500 hover:to-gold-400 text-stone-950 font-sans text-xs font-bold tracking-[1.5px] uppercase shadow-[0_6px_24px_rgba(197,168,80,0.28)] transition-all duration-300 cursor-pointer active:scale-95 disabled:opacity-60"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>{downloading ? 'Preparing Download...' : 'Download Card'}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-xl border border-emerald-500/45 bg-emerald-950/40 hover:bg-emerald-500 hover:text-stone-950 text-emerald-300 font-sans text-xs font-bold tracking-[1.5px] uppercase transition-all duration-300 active:scale-95"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.344-5.141-4.547-.141-.203-1.234-1.641-1.234-3.125 0-1.484.781-2.219 1.063-2.516.281-.297.609-.375.813-.375.203 0 .406 0 .594.016.188.016.438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.422 1.484.297.141.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.391-.25.672-.141.281.109 1.766.828 2.063.984.297.156.5.219.578.344.078.125.078.734-.172 1.438z" />
            </svg>
            <span>Share on WhatsApp</span>
          </a>

          {typeof navigator !== 'undefined' && navigator.share && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl border border-gold-500/35 bg-stone-950/60 hover:border-gold-400 text-gold-200 font-sans text-xs font-semibold tracking-[1.5px] uppercase transition-all duration-300 cursor-pointer"
            >
              <span>Share File</span>
            </button>
          )}

          {!isStandalone && (
            <a
              href="#/printed-card"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl border border-gold-500/35 bg-stone-950/60 hover:border-gold-400 text-gold-300 font-sans text-xs font-semibold tracking-[1.5px] uppercase transition-all duration-300"
            >
              <span>Open Card Page ↗</span>
            </a>
          )}
        </div>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomed && activeImage && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-stone-950/90 border border-gold-500/30 rounded-3xl p-4 sm:p-6 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-stone-900/80 border border-gold-500/40 text-gold-200 hover:bg-gold-500 hover:text-stone-950 transition cursor-pointer flex items-center justify-center"
              aria-label="Close zoom"
            >
              ✕
            </button>
            <img
              src={activeImage.url}
              alt={activeImage.label || 'Printed card preview'}
              className="max-h-[82vh] w-auto mx-auto rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
};

export const PrintedCard = ({ config, guestName }) => {
  if (config?.printedCard?.enabled === false) return null;
  const images = config?.printedCard?.images;
  if (!Array.isArray(images) || images.filter((i) => i?.url).length === 0) return null;
  return <PrintedCardViewer config={config} guestName={guestName} isStandalone={false} />;
};

export const PrintedCardPage = ({ config, guestName, onBack }) => (
  <div className="relative z-10 min-h-screen py-10 px-4 sm:px-6 flex flex-col justify-center">
    <PrintedCardViewer config={config} guestName={guestName} isStandalone onBack={onBack} />
  </div>
);

export default PrintedCard;
