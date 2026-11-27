import { Card, Rank, Rng, Suit } from './types';

export const SUITS: Suit[] = ['S', 'H', 'D', 'C'];
export const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const SUIT_SYMBOL: Record<Suit, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };
export const SUIT_NAME: Record<Suit, string> = { S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs' };

export const isRedSuit = (suit: Suit): boolean => suit === 'H' || suit === 'D';

export function makeCard(rank: Rank, suit: Suit): Card {
  return { id: `${rank}${suit}`, rank, suit };
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) for (const rank of RANKS) deck.push(makeCard(rank, suit));
  return deck;
}

/** Fisher–Yates shuffle; returns a new array. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const isSevenHearts = (c: Card): boolean => c.rank === '7' && c.suit === 'H';
export const isAceSpades = (c: Card): boolean => c.rank === 'A' && c.suit === 'S';

/** Points a card costs when it is still in a hand at the end of a round. */
export function cardValue(c: Card): number {
  if (isSevenHearts(c) || isAceSpades(c)) return 100;
  if (c.rank === '2' || c.rank === '8' || c.rank === 'J') return 30;
  if (c.rank === 'A') return 20;
  if (c.rank === '10' || c.rank === 'Q' || c.rank === 'K') return 10;
  return 5;
}

export const handValue = (hand: readonly Card[]): number => hand.reduce((sum, c) => sum + cardValue(c), 0);

export const cardLabel = (c: Card): string => `${c.rank}${SUIT_SYMBOL[c.suit]}`;

/** Cards that may not be turned up as the opening card of a round. */
export const isSpecialOpening = (c: Card): boolean =>
  c.rank === '2' || c.rank === '8' || c.rank === 'J' || c.rank === 'A' || isSevenHearts(c);

/** Small deterministic RNG for tests and simulations. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
