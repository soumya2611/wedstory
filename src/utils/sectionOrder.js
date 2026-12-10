export const SECTION_DEFINITIONS = [
  { id: 'couple', label: 'Bride & Groom Profiles', desc: 'Couple portraits and family locations' },
  { id: 'gallery', label: 'Pre-Wedding Photos', desc: 'Auto-looping photo carousel & lightbox' },
  { id: 'blessings', label: 'Shloka & Blessings', desc: 'Sacred Ganesh invocation & blessing' },
  { id: 'letter', label: 'Invitation Letter', desc: 'Formal wedding invitation & family details' },
  { id: 'dateReveal', label: 'Save The Date (Scratch Reveal)', desc: 'Interactive scratch cards & countdown' },
  { id: 'timeline', label: 'Wedding Schedule', desc: 'Ceremony dates, times & venues' },
  { id: 'guestGuide', label: 'Celebration Guest Guide', desc: 'Dress code, stay & host contacts' },
  { id: 'rsvp', label: 'RSVP & Wishes', desc: 'Guest attendance & blessing wall' },
  { id: 'printedCard', label: 'Printed Hardcopy Card', desc: 'Downloadable & shareable printed card' },
  { id: 'inviteActions', label: 'Calendar & Share Box', desc: 'Add to calendar & share invitation buttons' },
];

export const DEFAULT_SECTION_ORDER = SECTION_DEFINITIONS.map((s) => s.id);

export const resolveSectionOrder = (savedOrder) => {
  const validSet = new Set(DEFAULT_SECTION_ORDER);
  const seen = new Set();
  const ordered = [];

  if (Array.isArray(savedOrder)) {
    for (const id of savedOrder) {
      if (validSet.has(id) && !seen.has(id)) {
        seen.add(id);
        ordered.push(id);
      }
    }
  }

  for (const id of DEFAULT_SECTION_ORDER) {
    if (!seen.has(id)) {
      seen.add(id);
      ordered.push(id);
    }
  }

  return ordered;
};
