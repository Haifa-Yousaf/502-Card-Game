import {
  SUIT_NAME,
  cardLabel,
  createDeck,
  handValue,
  isAceSpades,
  isSevenHearts,
  isSpecialOpening,
  shuffle,
} from './cards';
import { canPlayCard, explainIllegal } from './rules';
import { Action, ActionResult, GameEvent, GameState, Rng, RoundEndReason, Suit } from './types';

export const TARGET_SCORE = 502;
export const HAND_SIZE = 7;

const emptySuitCounts = (): Record<Suit, number> => ({ S: 0, H: 0, D: 0, C: 0 });

function cloneState(s: GameState): GameState {
  return {
    ...s,
    players: s.players.map((p) => ({ ...p, hand: [...p.hand] })),
    stock: [...s.stock],
    discard: [...s.discard],
    pending: s.pending ? { ...s.pending } : null,
    roundSummary: s.roundSummary ? { ...s.roundSummary } : null,
    drawnOnSuit: s.drawnOnSuit.map((o) => ({ ...o })),
  };
}

const otherPlayer = (s: GameState, i: number): number => (i + 1) % s.players.length;

/** Draws up to n cards into a hand, reshuffling the discard pile if needed. Mutates `s`. */
function drawInto(s: GameState, playerIndex: number, n: number, rng: Rng, events: GameEvent[]): number {
  let drawn = 0;
  for (let i = 0; i < n; i++) {
    if (s.stock.length === 0) {
      if (s.discard.length <= 1) break;
      const top = s.discard.pop()!;
      s.stock = shuffle(s.discard, rng);
      s.discard = [top];
      events.push('reshuffle');
    }
    s.players[playerIndex].hand.push(s.stock.pop()!);
    drawn++;
  }
  return drawn;
}

function dealRound(base: GameState, starter: number, round: number, rng: Rng): GameState {
  const s = cloneState(base);
  const deck = shuffle(createDeck(), rng);
  s.players.forEach((p) => (p.hand = []));
  for (let i = 0; i < HAND_SIZE; i++) for (const p of s.players) p.hand.push(deck.pop()!);
  const openIdx = deck.findIndex((c) => !isSpecialOpening(c));
  const [opening] = deck.splice(openIdx, 1);
  s.stock = deck;
  s.discard = [opening];
  s.activeSuit = opening.suit;
  s.current = starter;
  s.pending = null;
  s.round = round;
  s.phase = 'playing';
  s.roundSummary = null;
  s.drawnOnSuit = s.players.map(emptySuitCounts);
  s.message = `Round ${round} – ${s.players[starter].name} starts.`;
  return s;
}

/** Creates a new match. Player 0 starts round 1. */
export function createGame(names: string[], rng: Rng = Math.random): GameState {
  const base: GameState = {
    players: names.map((name) => ({ name, hand: [], score: 0, eliminated: false })),
    stock: [],
    discard: [],
    activeSuit: 'S',
    current: 0,
    pending: null,
    round: 0,
    phase: 'playing',
    roundSummary: null,
    winner: null,
    message: '',
    drawnOnSuit: names.map(emptySuitCounts),
    turnCount: 0,
  };
  return dealRound(base, 0, 1, rng);
}

/** Starts the next round after a 'roundOver' phase; the previous winner starts. */
export function nextRound(state: GameState, rng: Rng = Math.random): GameState {
  if (state.phase !== 'roundOver' || !state.roundSummary) return state;
  return dealRound(state, state.roundSummary.winner, state.round + 1, rng);
}

function endRound(s: GameState, winner: number, reason: RoundEndReason, forcedDraw: number, events: GameEvent[]): void {
  const handPoints = s.players.map((p) => handValue(p.hand));
  s.players.forEach((p, i) => {
    p.score += handPoints[i];
  });
  s.players.forEach((p, i) => {
    p.eliminated = p.score >= TARGET_SCORE && i !== winner;
  });
  s.pending = null;
  s.roundSummary = {
    round: s.round,
    winner,
    reason,
    handPoints,
    totals: s.players.map((p) => p.score),
    forcedDraw,
  };
  const active = s.players.map((p, i) => ({ p, i })).filter(({ p }) => !p.eliminated);
  if (active.length <= 1) {
    s.phase = 'gameOver';
    s.winner = active.length === 1 ? active[0].i : winner;
    events.push('gameOver');
  } else {
    s.phase = 'roundOver';
    events.push('roundOver');
  }
}

/**
 * Applies one action for the current player. Pure: returns a new state (or the same state plus an `error`).
 * Both the UI and the AI go through this function.
 */
export function applyAction(state: GameState, action: Action, rng: Rng = Math.random): ActionResult {
  if (state.phase !== 'playing') return { state, events: [], error: 'The round is over.' };
  const s = cloneState(state);
  const events: GameEvent[] = [];
  const me = s.current;
  const next = otherPlayer(s, me);
  const meName = s.players[me].name;
  const nextName = s.players[next].name;
  s.turnCount += 1;

  if (action.type === 'draw') {
    const p = s.pending;
    if (p?.kind === 'draw') {
      const drawn = drawInto(s, me, p.amount, rng, events);
      s.pending = null;
      s.current = next;
      events.push('penalty');
      s.message = `${meName} drew ${drawn} penalty card${drawn === 1 ? '' : 's'}.`;
    } else if (p?.kind === 'skip') {
      s.pending = null;
      s.current = next;
      events.push('skip');
      s.message = `${meName} was skipped.`;
    } else {
      s.drawnOnSuit[me][s.activeSuit] += 1;
      const drawn = drawInto(s, me, 1, rng, events);
      s.current = next;
      events.push('draw');
      s.message = drawn ? `${meName} drew a card.` : `${meName} had nothing to draw.`;
    }
    return { state: s, events };
  }

  const idx = s.players[me].hand.findIndex((c) => c.id === action.cardId);
  if (idx < 0) return { state, events: [], error: 'That card is not in your hand.' };
  const card = s.players[me].hand[idx];
  if (!canPlayCard(s, card)) return { state, events: [], error: explainIllegal(s, card) };
  if (card.rank === 'J' && !action.suit) return { state, events: [], error: 'Choose a suit for the Jack.' };

  const prev = s.pending;
  s.players[me].hand.splice(idx, 1);
  s.discard.push(card);
  events.push('play');

  if (isSevenHearts(card)) {
    s.activeSuit = 'H';
    s.message = `${meName} played 7♥ and wins the round!`;
    endRound(s, me, 'sevenHearts', 0, events);
    return { state: s, events };
  }

  s.activeSuit = card.rank === 'J' ? (action.suit as Suit) : card.suit;

  let message = `${meName} played ${cardLabel(card)}`;
  if (card.rank === '2') {
    const carried = prev?.kind === 'draw' && prev.source === 'two' ? prev.amount : 0;
    s.pending = { kind: 'draw', amount: carried + 2, source: 'two' };
    message += ` – ${nextName} must draw ${carried + 2} or answer with a 2.`;
  } else if (isAceSpades(card)) {
    s.pending = { kind: 'draw', amount: 5, source: 'ace' };
    message += ` – ${nextName} must draw 5 or answer with another Ace.`;
  } else if (card.rank === 'A' && prev?.kind === 'draw' && prev.source === 'ace') {
    s.pending = { ...prev };
    message += ` – passing the 5-card penalty to ${nextName}.`;
  } else if (card.rank === '8') {
    s.pending = { kind: 'skip' };
    message += ` – ${nextName} is skipped unless they answer with an 8.`;
  } else {
    s.pending = null;
    if (card.rank === 'J') message += ` and chose ${SUIT_NAME[s.activeSuit]}`;
  }
  s.message = message + '.';

  if (s.players[me].hand.length === 0) {
    let forced = 0;
    if ((card.rank === '2' || isAceSpades(card)) && s.pending?.kind === 'draw') {
      forced = drawInto(s, next, s.pending.amount, rng, events);
      events.push('penalty');
    }
    s.message = `${meName} played their last card (${cardLabel(card)}) and wins the round!` + (forced ? ` ${nextName} draws ${forced}.` : '');
    endRound(s, me, 'out', forced, events);
    return { state: s, events };
  }

  s.current = next;
  return { state: s, events };
}
