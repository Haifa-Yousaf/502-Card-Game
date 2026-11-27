import {
  Action,
  Card,
  GameState,
  SUITS,
  Suit,
  TARGET_SCORE,
  cardValue,
  handValue,
  isAceSpades,
  isSevenHearts,
  legalActions,
} from '../engine';

/**
 * Bot 1 – a heuristic player. It only ever returns actions from `legalActions`, so it follows exactly the
 * same rules as the human. Strategy (from the 502 strategy guide):
 *  - shed expensive cards, especially when its score is high;
 *  - keep one 2 as a defence and an Ace as a defence against A♠, unless that defence can no longer be needed;
 *  - count the 2s – a 2 is a guaranteed hit once the others are gone;
 *  - save 8s for when the opponent is about to go out;
 *  - play A♠ early / when the opponent is low on cards;
 *  - fire the 7♥ when the rest of the hand is cheap, the opponent is nearly out, or its own score is dangerous;
 *  - name the suit it holds most (and the opponent has drawn on) with a Jack.
 */

const DRAW_BASELINE = 3;

function countRank(cards: readonly Card[], rank: string): number {
  return cards.filter((c) => c.rank === rank).length;
}

/** 2s not yet visible to the bot (not in its hand and not in the discard pile). */
function unseenTwos(state: GameState, hand: readonly Card[]): number {
  return 4 - countRank(state.discard, '2') - countRank(hand, '2');
}

function aceSpadesUnseen(state: GameState, hand: readonly Card[]): boolean {
  return !state.discard.some(isAceSpades) && !hand.some(isAceSpades);
}

function chooseJackSuit(state: GameState, me: number, remaining: readonly Card[]): Suit {
  const opp = (me + 1) % state.players.length;
  let best: Suit = state.activeSuit;
  let bestScore = -Infinity;
  for (const suit of SUITS) {
    const mine = remaining.filter((c) => c.suit === suit).reduce((n, c) => n + 3 + cardValue(c) / 20, 0);
    const oppShort = state.drawnOnSuit[opp][suit] * 2; // opponent drew on this suit -> probably lacks it
    const score = mine + oppShort;
    if (score > bestScore) {
      bestScore = score;
      best = suit;
    }
  }
  return best;
}

function scorePlay(state: GameState, me: number, card: Card): number {
  const player = state.players[me];
  const opp = state.players[(me + 1) % state.players.length];
  const remaining = player.hand.filter((c) => c.id !== card.id);
  const remainingValue = handValue(remaining);
  const danger = player.score >= 400 ? 1.6 : 1; // near 502: shed expensive cards more aggressively
  const responding = state.pending !== null;

  if (remaining.length === 0) return 100000; // going out

  if (isSevenHearts(card)) {
    const wantsIt =
      remainingValue <= 25 ||
      opp.hand.length <= 2 ||
      player.score >= 400 ||
      player.score + remainingValue + 100 >= TARGET_SCORE; // holding it could end the match
    return wantsIt ? 5000 - remainingValue : -40;
  }

  let score = cardValue(card) * danger;

  if (responding) {
    // answering a penalty / skip is nearly always right – it avoids drawing and hands the problem back
    score += 60;
  }

  switch (card.rank) {
    case '2': {
      const mine = countRank(player.hand, '2');
      if (!responding) {
        if (unseenTwos(state, player.hand) === 0) score += 30; // nobody can answer
        if (opp.hand.length <= 3) score += 20;
        if (mine === 1) score -= 55; // keep the only 2 as insurance
      }
      break;
    }
    case 'A': {
      if (isAceSpades(card)) {
        score += 15;
        if (opp.hand.length <= 4) score += 40;
      } else if (!responding && aceSpadesUnseen(state, player.hand) && countRank(player.hand, 'A') === 1) {
        score -= 35; // keep an Ace to pass on an A♠
      }
      break;
    }
    case '8': {
      if (!responding) score += opp.hand.length <= 2 ? 60 : -45; // save skips for the end
      break;
    }
    case 'J': {
      score -= 15; // wild cards are flexible – don't waste them early
      break;
    }
    default: {
      // prefer plays that keep follow-up options (same suit / same rank in the remaining hand)
      const synergy = remaining.filter((c) => c.suit === card.suit || c.rank === card.rank).length;
      score += synergy * 2;
    }
  }

  // Slight bonus for getting close to going out.
  if (remaining.length === 1) score += 8;
  return score;
}

/** Picks Bot 1's next action for the given game state. */
export function chooseAction(state: GameState, me: number): Action {
  const actions = legalActions(state, me);
  const plays = actions.filter((a): a is Extract<Action, { type: 'play' }> => a.type === 'play');
  if (plays.length === 0) return { type: 'draw' };

  const hand = state.players[me].hand;
  const baseline = DRAW_BASELINE - Math.max(0, hand.length - 8) * 10; // big hand -> stop dawdling
  let bestCardId: string | null = null;
  let bestScore = -Infinity;
  const seen = new Set<string>();
  for (const play of plays) {
    if (seen.has(play.cardId)) continue; // a Jack appears once per suit; score the card once
    seen.add(play.cardId);
    const card = hand.find((c) => c.id === play.cardId)!;
    const sc = scorePlay(state, me, card);
    if (sc > bestScore) {
      bestScore = sc;
      bestCardId = card.id;
    }
  }

  // If the only playable cards are ones worth holding back, drawing can be the better move.
  // Exception: when answering a penalty we always prefer to answer rather than take it (scores include +60).
  if (bestCardId === null || bestScore < baseline) return { type: 'draw' };

  const chosen = hand.find((c) => c.id === bestCardId)!;
  if (chosen.rank === 'J' && !state.pending) {
    const remaining = hand.filter((c) => c.id !== chosen.id);
    return { type: 'play', cardId: chosen.id, suit: chooseJackSuit(state, me, remaining) };
  }
  return { type: 'play', cardId: chosen.id };
}
