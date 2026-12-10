export const THEME_PRESETS = {
  'royal-gold': {
    id: 'royal-gold',
    label: 'Royal Velvet & Gold',
    swatch: 'linear-gradient(135deg, #c5a850, #78350f, #0c0a09)',
    orb1: 'rgba(197, 168, 80, 0.16)',
    orb2: 'rgba(180, 83, 9, 0.14)',
    orb3: 'rgba(197, 168, 80, 0.11)',
    baseBg: '#0c0a09',
    cssPattern:
      'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(197, 168, 80, 0.16), transparent 70%), radial-gradient(circle at 80% 80%, rgba(146, 64, 14, 0.12), transparent 55%)'
  },
  'crimson-sindoor': {
    id: 'crimson-sindoor',
    label: 'Crimson Sindoor',
    swatch: 'linear-gradient(135deg, #dc2626, #7f1d1d, #140808)',
    orb1: 'rgba(220, 38, 38, 0.18)',
    orb2: 'rgba(245, 158, 11, 0.14)',
    orb3: 'rgba(153, 27, 27, 0.16)',
    baseBg: '#120808',
    cssPattern:
      'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(185, 28, 28, 0.22), transparent 70%), radial-gradient(circle at 20% 85%, rgba(217, 119, 6, 0.12), transparent 55%)'
  },
  'blush-floral': {
    id: 'blush-floral',
    label: 'Blush Rose & Champagne',
    swatch: 'linear-gradient(135deg, #f472b6, #831843, #140b12)',
    orb1: 'rgba(244, 114, 182, 0.16)',
    orb2: 'rgba(251, 191, 36, 0.12)',
    orb3: 'rgba(190, 24, 93, 0.15)',
    baseBg: '#120a10',
    cssPattern:
      'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(236, 72, 153, 0.18), transparent 70%), radial-gradient(circle at 85% 75%, rgba(217, 119, 6, 0.12), transparent 55%)'
  },
  'emerald-palace': {
    id: 'emerald-palace',
    label: 'Emerald Palace',
    swatch: 'linear-gradient(135deg, #10b981, #064e3b, #07120e)',
    orb1: 'rgba(16, 185, 129, 0.16)',
    orb2: 'rgba(197, 168, 80, 0.14)',
    orb3: 'rgba(4, 120, 87, 0.15)',
    baseBg: '#07110d',
    cssPattern:
      'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(16, 185, 129, 0.18), transparent 70%), radial-gradient(circle at 15% 80%, rgba(197, 168, 80, 0.12), transparent 55%)'
  },
  'midnight-sapphire': {
    id: 'midnight-sapphire',
    label: 'Midnight Sapphire',
    swatch: 'linear-gradient(135deg, #8b5cf6, #312e81, #090814)',
    orb1: 'rgba(139, 92, 246, 0.2)',
    orb2: 'rgba(197, 168, 80, 0.13)',
    orb3: 'rgba(59, 130, 246, 0.14)',
    baseBg: '#090812',
    cssPattern:
      'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(139, 92, 246, 0.22), transparent 70%), radial-gradient(circle at 80% 80%, rgba(59, 130, 246, 0.12), transparent 55%)'
  }
};

export const getThemePreset = (presetId) => THEME_PRESETS[presetId] || THEME_PRESETS['royal-gold'];

export const NAME_FONT_PRESETS = {
  'great-vibes': {
    id: 'great-vibes',
    label: 'Royal Script (Great Vibes)',
    description: 'Flowing classic wedding calligraphy',
    fontFamily: '"Great Vibes", cursive',
    fontStyle: 'normal',
    textTransform: 'none',
    letterSpacing: '0.02em',
  },
  'alex-brush': {
    id: 'alex-brush',
    label: 'Tall Calligraphy (Alex Brush)',
    description: 'Cursive script with crisp tall capital letters',
    fontFamily: '"Alex Brush", cursive',
    fontStyle: 'normal',
    textTransform: 'none',
    letterSpacing: '0.02em',
  },
  'cormorant': {
    id: 'cormorant',
    label: 'Regal Editorial (Cormorant)',
    description: 'Sharp, noble serif italic with strong capitals',
    fontFamily: '"Cormorant Garamond", Georgia, serif',
    fontStyle: 'italic',
    textTransform: 'none',
    letterSpacing: '0.03em',
  },
  'playfair': {
    id: 'playfair',
    label: 'Luxury Magazine (Playfair)',
    description: 'High-contrast modern editorial italic serif',
    fontFamily: '"Playfair Display", Georgia, serif',
    fontStyle: 'italic',
    textTransform: 'none',
    letterSpacing: '0.02em',
  },
  'cinzel': {
    id: 'cinzel',
    label: 'Imperial Engraved (Cinzel)',
    description: 'Bold royal capitals with timeless symmetry',
    fontFamily: '"Cinzel", Georgia, serif',
    fontStyle: 'normal',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
};

export const getNameFontPreset = (fontId) =>
  NAME_FONT_PRESETS[fontId] || NAME_FONT_PRESETS['great-vibes'];
