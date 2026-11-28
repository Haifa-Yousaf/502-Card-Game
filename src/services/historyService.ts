import { Timestamp, collection, doc, getDocs, limit, orderBy, query, setDoc } from 'firebase/firestore';
import { getDb } from './firebase';

export type GameResult = 'Won' | 'Lost';

export interface GameRecord {
  id: string;
  username: string;
  playerScore: number;
  aiScore: number;
  result: GameResult;
  rounds: number;
  completedAt: Date;
}

export type NewGameRecord = Omit<GameRecord, 'completedAt'>;

const COLLECTION = 'games';
const TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out. Check your internet connection.`)), TIMEOUT_MS);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/** Allocates a unique Firestore document ID for a game before it is saved (makes retries idempotent). */
export function newGameId(): string {
  return doc(collection(getDb(), COLLECTION)).id;
}

/** Stores one completed game. Calling it again with the same id overwrites the same document (no duplicates). */
export async function saveGameResult(record: NewGameRecord): Promise<void> {
  const db = getDb();
  await withTimeout(
    setDoc(doc(db, COLLECTION, record.id), {
      username: record.username,
      playerScore: record.playerScore,
      aiScore: record.aiScore,
      result: record.result,
      rounds: record.rounds,
      completedAt: Timestamp.fromDate(new Date()),
    }),
    'Saving the game',
  );
}

/** Loads completed games, newest first. */
export async function fetchGameHistory(max = 200): Promise<GameRecord[]> {
  const db = getDb();
  const snap = await withTimeout(
    getDocs(query(collection(db, COLLECTION), orderBy('completedAt', 'desc'), limit(max))),
    'Loading history',
  );
  return snap.docs.map((d) => {
    const data = d.data();
    const ts = data.completedAt;
    return {
      id: d.id,
      username: String(data.username ?? 'Player'),
      playerScore: Number(data.playerScore ?? 0),
      aiScore: Number(data.aiScore ?? 0),
      result: data.result === 'Won' ? 'Won' : 'Lost',
      rounds: Number(data.rounds ?? 0),
      completedAt: ts instanceof Timestamp ? ts.toDate() : new Date(0),
    };
  });
}

export function friendlyError(e: unknown): string {
  if (e && typeof e === 'object' && 'code' in e) {
    const code = String((e as { code: unknown }).code);
    if (code.includes('permission-denied')) return 'Firestore denied access. Check your Firestore security rules (see README).';
    if (code.includes('unavailable')) return 'Could not reach Firebase. Check your internet connection.';
    if (code.includes('failed-precondition')) return 'Firestore is not ready (is the database created in the Firebase console?).';
  }
  return e instanceof Error ? e.message : 'Something went wrong.';
}
