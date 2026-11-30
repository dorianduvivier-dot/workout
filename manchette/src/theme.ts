import { useColorScheme } from '@/hooks/use-color-scheme';

export const palette = {
  light: {
    bg: '#F2F4F8',
    card: '#FFFFFF',
    cardAlt: '#F6F7FA',
    text: '#0F172A',
    textSecondary: '#566074',
    textTertiary: '#8B94A5',
    separator: '#E3E7EE',
    primary: '#1F4FD1',
    primarySoft: '#E8EEFD',
    accent: '#E9A100',
    accentSoft: '#FFF4D6',
    win: '#13895A',
    winSoft: '#E2F4EB',
    loss: '#CF3A3A',
    lossSoft: '#FBE8E8',
    draw: '#6B7280',
    drawSoft: '#EEF0F3',
    highlight: '#EAF0FF',
    onPrimary: '#FFFFFF',
    overlay: 'rgba(15,23,42,0.4)',
  },
  dark: {
    bg: '#0B0F17',
    card: '#151B26',
    cardAlt: '#1B2230',
    text: '#F2F4F8',
    textSecondary: '#A3ACBA',
    textTertiary: '#717B8C',
    separator: '#252E3E',
    primary: '#7FA3FF',
    primarySoft: '#1C2A4D',
    accent: '#FFC53D',
    accentSoft: '#3A2F12',
    win: '#3CCB8A',
    winSoft: '#12301F',
    loss: '#FF6B6B',
    lossSoft: '#3A1818',
    draw: '#9CA3AF',
    drawSoft: '#232A36',
    highlight: '#1A2742',
    onPrimary: '#0B0F17',
    overlay: 'rgba(0,0,0,0.6)',
  },
};

export type Palette = typeof palette.light;

export function useColors(): Palette {
  return useColorScheme() === 'dark' ? palette.dark : palette.light;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 22 } as const;
