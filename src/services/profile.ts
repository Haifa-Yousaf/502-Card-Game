import AsyncStorage from '@react-native-async-storage/async-storage';

export type Gender = 'Male' | 'Female' | 'Other' | 'Prefer not to say';
export const GENDERS: Gender[] = ['Male', 'Female', 'Other', 'Prefer not to say'];

export interface Profile {
  name: string;
  /** Optional. */
  age: number | null;
  gender: Gender | null;
}

const KEY = '@502/profile';

export const MAX_NAME_LENGTH = 20;

/** Returns an error message, or null when the fields are valid. */
export function validateProfile(name: string, age: string): string | null {
  const n = name.trim();
  if (!n) return 'Please enter a name.';
  if (n.length > MAX_NAME_LENGTH) return `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  if (age.trim()) {
    if (!/^\d+$/.test(age.trim())) return 'Age must be a whole number.';
    const a = Number(age);
    if (a < 5 || a > 120) return 'Please enter an age between 5 and 120.';
  }
  return null;
}

export async function loadProfile(): Promise<Profile | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || typeof p.name !== 'string' || !p.name.trim()) return null;
    return {
      name: p.name,
      age: typeof p.age === 'number' ? p.age : null,
      gender: GENDERS.includes(p.gender) ? p.gender : null,
    };
  } catch {
    return null;
  }
}

export async function saveProfile(profile: Profile): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* not persisted – non-fatal */
  }
}

export async function clearProfile(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    /* non-fatal */
  }
}
