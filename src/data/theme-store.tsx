import { createContext, use, useMemo, useState, type ReactNode } from 'react';

import { colors as darkColors } from '@/theme';

export type ThemeMode = 'dark' | 'light';

export type AppPalette = {
  bg: string;
  surface: string;
  surfaceRaised: string;
  line: string;
  lineStrong: string;
  ink: string;
  ink2: string;
  ink3: string;
  lavender: string;
  onAccent: string;
  glassBorder: string;
  glassTint: string;
  glassStrongTint: string;
  blurTint: 'dark' | 'light';
  headerFade: readonly [string, string, string];
  tabActivePill: string;
  isDark: boolean;
};

const DARK_PALETTE: AppPalette = {
  bg: darkColors.bg,
  surface: darkColors.surface,
  surfaceRaised: darkColors.surfaceRaised,
  line: darkColors.line,
  lineStrong: darkColors.lineStrong,
  ink: darkColors.ink,
  ink2: darkColors.ink2,
  ink3: darkColors.ink3,
  lavender: darkColors.lavender,
  onAccent: darkColors.onAccent,
  glassBorder: 'rgba(255,255,255,0.16)',
  glassTint: 'rgba(255,255,255,0.07)',
  glassStrongTint: 'rgba(30,26,46,0.52)',
  blurTint: 'dark',
  headerFade: ['rgba(8,7,13,0.68)', 'rgba(8,7,13,0.22)', 'rgba(8,7,13,0)'],
  tabActivePill: 'rgba(255,255,255,0.1)',
  isDark: true,
};

const LIGHT_PALETTE: AppPalette = {
  bg: '#F8F7FC',
  surface: '#FFFFFF',
  surfaceRaised: '#EFEDF7',
  line: 'rgba(24,20,44,0.1)',
  lineStrong: 'rgba(24,20,44,0.16)',
  ink: '#171429',
  ink2: '#4E4968',
  ink3: '#746F8F',
  lavender: '#6D4AFF',
  onAccent: '#FFFFFF',
  glassBorder: 'rgba(24,20,44,0.12)',
  glassTint: 'rgba(255,255,255,0.68)',
  glassStrongTint: 'rgba(255,255,255,0.82)',
  blurTint: 'light',
  headerFade: ['rgba(248,247,252,0.88)', 'rgba(248,247,252,0.32)', 'rgba(248,247,252,0)'],
  tabActivePill: 'rgba(109,74,255,0.12)',
  isDark: false,
};

type ThemeState = {
  mode: ThemeMode;
  palette: AppPalette;
  toggleMode: () => void;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeState>({
  mode: 'dark',
  palette: DARK_PALETTE,
  toggleMode: () => {},
  setMode: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('dark');

  const value = useMemo<ThemeState>(
    () => ({
      mode,
      palette: mode === 'dark' ? DARK_PALETTE : LIGHT_PALETTE,
      toggleMode: () => setMode((m) => (m === 'dark' ? 'light' : 'dark')),
      setMode,
    }),
    [mode],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useAppTheme() {
  return use(ThemeContext);
}
