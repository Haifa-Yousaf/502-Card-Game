import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setSoundEnabled } from '../services/sound';
import {
  DEFAULT_PREFERENCES,
  ThemeMode,
  loadPreferences,
  saveSoundEnabled,
  saveTheme,
} from '../services/preferences';
import { Colors, darkColors, lightColors } from '../theme/theme';

interface PreferencesValue {
  ready: boolean;
  theme: ThemeMode;
  isDark: boolean;
  colors: Colors;
  soundEnabled: boolean;
  toggleTheme: () => void;
  toggleSound: () => void;
}

const PreferencesContext = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(DEFAULT_PREFERENCES.theme);
  const [soundEnabled, setSound] = useState(DEFAULT_PREFERENCES.soundEnabled);

  useEffect(() => {
    let cancelled = false;
    loadPreferences().then((prefs) => {
      if (cancelled) return;
      setTheme(prefs.theme);
      setSound(prefs.soundEnabled);
      setSoundEnabled(prefs.soundEnabled);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
      void saveTheme(next);
      return next;
    });
  }, []);

  const toggleSound = useCallback(() => {
    setSound((current) => {
      const next = !current;
      setSoundEnabled(next);
      void saveSoundEnabled(next);
      return next;
    });
  }, []);

  const value = useMemo<PreferencesValue>(
    () => ({
      ready,
      theme,
      isDark: theme === 'dark',
      colors: theme === 'dark' ? darkColors : lightColors,
      soundEnabled,
      toggleTheme,
      toggleSound,
    }),
    [ready, theme, soundEnabled, toggleTheme, toggleSound],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider');
  return ctx;
}
