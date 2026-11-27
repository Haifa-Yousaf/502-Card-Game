import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameState } from '../engine';

const KEY = '@502/savedGame';

/** Basic shape check so a corrupt or outdated save can never crash the game screen. */
function isValidState(s: any): s is GameState {
  return (
    !!s &&
    Array.isArray(s.players) &&
    s.players.length === 2 &&
    s.players.every((p: any) => p && Array.isArray(p.hand) && typeof p.score === 'number') &&
    Array.isArray(s.stock) &&
    Array.isArray(s.discard) &&
    s.discard.length > 0 &&
    typeof s.current === 'number' &&
    typeof s.round === 'number' &&
    (s.phase === 'playing' || s.phase === 'roundOver')
  );
}

export async function saveGame(state: GameState): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* progress not persisted – non-fatal */
  }
}

export async function loadSavedGame(): Promise<GameState | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearSavedGame(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    /* non-fatal */
  }
}
