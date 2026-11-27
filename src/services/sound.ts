import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const sources = {
  select: require('../../assets/sounds/select.wav'),
  place: require('../../assets/sounds/place.wav'),
  draw: require('../../assets/sounds/draw.wav'),
  win: require('../../assets/sounds/win.wav'),
  lose: require('../../assets/sounds/lose.wav'),
} as const;

export type SoundName = keyof typeof sources;

const players: Partial<Record<SoundName, AudioPlayer>> = {};
let enabled = true;
let initialised = false;

/** Mirrors the user's mute setting (set from PreferencesContext so every screen shares it). */
export function setSoundEnabled(value: boolean): void {
  enabled = value;
  if (!value) {
    for (const p of Object.values(players)) {
      try {
        p?.pause();
      } catch {
        /* ignore */
      }
    }
  }
}

async function init(): Promise<void> {
  if (initialised) return;
  initialised = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true });
  } catch {
    /* non-fatal */
  }
}

export function playSound(name: SoundName): void {
  if (!enabled) return;
  void init();
  try {
    const player = (players[name] ??= createAudioPlayer(sources[name]));
    player
      .seekTo(0)
      .catch(() => undefined)
      .then(() => player.play());
  } catch {
    /* sound is a nicety – never crash the game over it */
  }
}
