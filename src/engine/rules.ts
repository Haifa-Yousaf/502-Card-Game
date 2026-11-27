import { SUITS, SUIT_NAME, SUIT_SYMBOL, cardLabel, isAceSpades, isSevenHearts } from './cards';
import { Action, Card, GameState } from './types';

export const topCard = (s: GameState): Card => s.discard[s.discard.length - 1];

/** Is `card` a legal play for the player whose turn it is? Includes pending penalty / skip rules. */
export function canPlayCard(s: GameState, card: Card): boolean {
  const p = s.pending;
  if (p?.kind === 'draw') {
    return p.source === 'two' ? card.rank === '2' : card.rank === 'A' && !isAceSpades(card);
  }
  if (p?.kind === 'skip') return card.rank === '8';
  if (isSevenHearts(card) || card.rank === 'J') return true;
  return card.suit === s.activeSuit || card.rank === topCard(s).rank;
}

/** Explains why a card cannot be played right now (for status messages). */
export function explainIllegal(s: GameState, card: Card): string {
  const p = s.pending;
  if (p?.kind === 'draw') {
    return p.source === 'two'
      ? `Only a 2 can answer this penalty – or draw ${p.amount} cards.`
      : `Only another Ace (not A♠) can pass this on – or draw ${p.amount} cards.`;
  }
  if (p?.kind === 'skip') return 'Only an 8 can pass the skip – or accept it.';
  const top = topCard(s);
  return `${cardLabel(card)} doesn't match ${SUIT_SYMBOL[s.activeSuit]} ${SUIT_NAME[s.activeSuit]} or rank ${top.rank}.`;
}

/** Every legal action for a player (Jacks expand into one action per suit). */
export function legalActions(s: GameState, playerIndex: number): Action[] {
  if (s.phase !== 'playing' || s.current !== playerIndex) return [];
  const actions: Action[] = [];
  for (const card of s.players[playerIndex].hand) {
    if (!canPlayCard(s, card)) continue;
    if (card.rank === 'J' && !s.pending) {
      for (const suit of SUITS) actions.push({ type: 'play', cardId: card.id, suit });
    } else {
      actions.push({ type: 'play', cardId: card.id });
    }
  }
  actions.push({ type: 'draw' });
  return actions;
}

/** Short label for what the draw pile button does right now. */
export function drawActionLabel(s: GameState): string {
  if (s.pending?.kind === 'draw') return `Take ${s.pending.amount} cards`;
  if (s.pending?.kind === 'skip') return 'Accept skip';
  return 'Draw a card';
}
