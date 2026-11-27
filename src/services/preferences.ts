import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

export interface Preferences {
  theme: ThemeMode;
  soundEnabled: boolean;
}

const THEME_KEY = '@502/theme';
const SOUND_KEY = '@502/soundEnabled';

export const DEFAULT_PREFERENCES: Preferences = { theme: 'light', soundEnabled: true };

export async function loadPreferences(): Promise<Preferences> {
  try {
    const [theme, sound] = await Promise.all([AsyncStorage.getItem(THEME_KEY), AsyncStorage.getItem(SOUND_KEY)]);
    return {
      theme: theme === 'dark' ? 'dark' : 'light',
      soundEnabled: sound === null ? DEFAULT_PREFERENCES.soundEnabled : sound === 'true',
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function saveTheme(theme: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_KEY, theme);
  } catch {
    /* preference not persisted – non-fatal */
  }
}

export async function saveSoundEnabled(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(SOUND_KEY, String(enabled));
  } catch {
    /* preference not persisted – non-fatal */
  }
}
