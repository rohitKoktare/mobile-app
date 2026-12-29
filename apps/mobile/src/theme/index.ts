import { useColorScheme } from 'react-native';

/** Colours, spacing and type from MOBILE-DESIGN.md (direction B1). Screens use these, never raw values. */
const light = {
  background: '#ffffff',
  surface: '#e7f0fa',
  text: '#1a2738',
  textMuted: '#526072',
  line: '#dae3ed',
  fieldBorder: '#7f8fa3',
  primary: '#3a72ad',
  /** Orange: only for the one main action on a screen. */
  action: '#f7a14b',
  onAction: '#1a2738',
  /** Red: only for money owed, low stock and errors, always with words. */
  due: '#b3261e',
  barCash: '#3a72ad',
  barUpiCard: '#9fc3e8',
  barPending: '#b3261e',
};

export type Colors = typeof light;

const dark: Colors = {
  background: '#0f1722',
  surface: '#1a2636',
  text: '#eaf1f8',
  textMuted: '#a5b4c6',
  line: '#2b3b4f',
  fieldBorder: '#74869c',
  primary: '#8fbdec',
  action: '#f7a14b',
  onAction: '#1a2738',
  due: '#ff9d94',
  barCash: '#5f97d3',
  barUpiCard: '#bcd8f3',
  barPending: '#e5695f',
};

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 32 } as const;

export const radius = { bar: 4, field: 10, button: 14, mainButton: 18 } as const;

/** Mukta covers English and Marathi. Each weight is its own family because Android needs that. */
export const fonts = {
  regular: 'Mukta_400Regular',
  semiBold: 'Mukta_600SemiBold',
  bold: 'Mukta_700Bold',
} as const;

export const type = {
  hero: { fontFamily: fonts.bold, fontSize: 56, lineHeight: 68 },
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 34 },
  mainButton: { fontFamily: fonts.semiBold, fontSize: 24, lineHeight: 34 },
  button: { fontFamily: fonts.semiBold, fontSize: 17, lineHeight: 26 },
  row: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 27 },
  amount: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25 },
  label: { fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 25 },
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22 },
} as const;
