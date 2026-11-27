export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string; // e.g. "7H"
  suit: Suit;
  rank: Rank;
}

export type Rng = () => number;

export type Pending =
  | { kind: 'draw'; amount: number; source: 'two' | 'ace' }
  | { kind: 'skip' }
  | null;

export interface PlayerState {
  name: string;
  hand: Card[];
  score: number;
  eliminated: boolean;
}

export type RoundEndReason = 'out' | 'sevenHearts';

export interface RoundSummary {
  round: number;
  winner: number;
  reason: RoundEndReason;
  /** Points added to each player this round. */
  handPoints: number[];
  /** Each player's running total after this round. */
  totals: number[];
  /** Cards the loser was forced to draw because the winner went out on a 2 / A♠. */
  forcedDraw: number;
}

export type GamePhase = 'playing' | 'roundOver' | 'gameOver';

export interface GameState {
  players: PlayerState[];
  stock: Card[];
  discard: Card[];
  activeSuit: Suit;
  current: number;
  pending: Pending;
  round: number;
  phase: GamePhase;
  roundSummary: RoundSummary | null;
  /** Index of the match winner once phase === 'gameOver'. */
  winner: number | null;
  /** Human-readable description of the most recent event. */
  message: string;
  /** Per player: how often they drew while a given suit was active (used by the AI). */
  drawnOnSuit: Record<Suit, number>[];
  turnCount: number;
}

export type Action = { type: 'play'; cardId: string; suit?: Suit } | { type: 'draw' };

export type GameEvent = 'play' | 'draw' | 'penalty' | 'skip' | 'reshuffle' | 'roundOver' | 'gameOver';

export interface ActionResult {
  state: GameState;
  events: GameEvent[];
  /** Set when the action was rejected; `state` is then returned unchanged. */
  error?: string;
}
