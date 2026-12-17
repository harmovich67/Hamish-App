// نفس ألوان وخطوط موقع هامش (resources/css/app.css)
export const light = {
  dark: false,
  paper: '#F7F1E3', paperDeep: '#EAE0C8', paperWhite: '#FFFDF6', desk: '#2B2622',
  rule: '#B9CFE8', margin: '#E05A5A', ink: '#1F2A44', inkBlue: '#233F8A', inkSoft: '#4B5670',
  pencil: '#6B6B6B', redPen: '#C8102E', greenPen: '#1E7A46',
  hlYellow: '#FFE66D', hlGreen: '#A8F0C6', hlPink: '#FFB3C7', hlBlue: '#A8DCFF',
  sticky: '#FFF3A3', stickyPink: '#FFD1DC', stickyBlue: '#CDEBFF', stickyGreen: '#D4F5DD',
  cover1: '#2F4858', cover2: '#8E3B46', cover3: '#3D6B4F', cover4: '#B88A1B', coffee: '#8B5E3C',
  tape: 'rgba(255,255,240,0.62)', shadow: 'rgba(40,25,10,0.45)',
  tabToday: '#FFE66D', tabBooks: '#6E8FA3', tabInterview: '#FFCF9E', tabGazette: '#FFB3C7', tabReview: '#A8F0C6', tabMe: '#A8DCFF', stickyOrange: '#FFD8A8',
  code: { keyword: '#8E3B46', string: '#2F7A4F', number: '#A3700B', comment: '#7A7568', title: '#233F8A', attr: '#2F4858', variable: '#6A3E7A', builtin: '#7A4B1E' },
};

export const dark = {
  ...light,
  dark: true,
  paper: '#1E1C1A', paperDeep: '#141210', paperWhite: '#26231F', desk: '#0E0D0C',
  rule: '#2F3B4D', margin: '#9E3D3D', ink: '#EDE6D6', inkBlue: '#9DB7FF', inkSoft: '#B8AF9C',
  pencil: '#8A8276', redPen: '#FF6B6B', greenPen: '#5FD38D',
  hlYellow: 'rgba(232,197,71,0.38)', hlGreen: 'rgba(95,211,141,0.3)', hlPink: 'rgba(255,120,160,0.3)', hlBlue: 'rgba(110,180,255,0.3)',
  sticky: '#4F4826', stickyPink: '#4C2F37', stickyBlue: '#24394B', stickyGreen: '#24402F',
  tape: 'rgba(255,255,230,0.14)', shadow: 'rgba(0,0,0,0.6)',
  tabToday: '#C9A93A', tabBooks: '#3F6274', tabInterview: '#B9824A', tabGazette: '#B86C83', tabReview: '#4F9A6C', tabMe: '#5C8DB8', stickyOrange: '#5A3F22',
  code: { keyword: '#FF9AA8', string: '#8FE0A8', number: '#F2C66D', comment: '#9C9585', title: '#9DB7FF', attr: '#A9D2E6', variable: '#D9B2F0', builtin: '#E9B98A' },
};

export const F = {
  ruqaa: 'ArefRuqaa_700Bold',
  hand: 'Marhey_400Regular',
  handBold: 'Marhey_600SemiBold',
  latin: 'Caveat_500Medium',
  sans: 'IBMPlexSansArabic_400Regular',
  sansMed: 'IBMPlexSansArabic_500Medium',
  sansBold: 'IBMPlexSansArabic_600SemiBold',
  mono: 'JetBrainsMono_400Regular',
  monoBold: 'JetBrainsMono_600SemiBold',
};

export const LINE = 32;
export const MARGIN_X = 46;
export const PAD_START = 60; // ناحية الهامش (يمين)
export const PAD_END = 18;
export const TAB_H = 64;
