import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { chooseAction } from '../ai/bot';
import {
  Action,
  Card,
  GameState,
  Rank,
  Suit,
  TARGET_SCORE,
  applyAction,
  canPlayCard,
  cardValue,
  createDeck,
  createGame,
  handValue,
  legalActions,
  makeCard,
  nextRound,
  seededRng,
} from './index';

const c = (rank: Rank, suit: Suit): Card => makeCard(rank, suit);

/** Builds a controlled state: player 0 = human, player 1 = bot. */
function setup(opts: {
  hands: [Card[], Card[]];
  top: Card;
  activeSuit?: Suit;
  current?: number;
  pending?: GameState['pending'];
  scores?: [number, number];
  stock?: Card[];
}): GameState {
  const base = createGame(['Hamna', 'Bot 1'], seededRng(1));
  const used = new Set([...opts.hands[0], ...opts.hands[1], opts.top].map((x) => x.id));
  const rest = createDeck().filter((x) => !used.has(x.id));
  return {
    ...base,
    players: [
      { name: 'Hamna', hand: opts.hands[0], score: opts.scores?.[0] ?? 0, eliminated: false },
      { name: 'Bot 1', hand: opts.hands[1], score: opts.scores?.[1] ?? 0, eliminated: false },
    ],
    stock: opts.stock ?? rest,
    discard: [opts.top],
    activeSuit: opts.activeSuit ?? opts.top.suit,
    current: opts.current ?? 0,
    pending: opts.pending ?? null,
    phase: 'playing',
    roundSummary: null,
    winner: null,
  };
}

const play = (s: GameState, id: string, suit?: Suit) => applyAction(s, { type: 'play', cardId: id, suit }, seededRng(9));
const draw = (s: GameState) => applyAction(s, { type: 'draw' }, seededRng(9));
const total = (s: GameState) => s.players[0].hand.length + s.players[1].hand.length + s.stock.length + s.discard.length;

describe('cards and scoring', () => {
  it('has a unique 52-card deck', () => {
    const deck = createDeck();
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map((x) => x.id)).size, 52);
  });
  it('uses the documented point values', () => {
    assert.equal(cardValue(c('7', 'H')), 100);
    assert.equal(cardValue(c('A', 'S')), 100);
    assert.equal(cardValue(c('2', 'D')), 30);
    assert.equal(cardValue(c('8', 'C')), 30);
    assert.equal(cardValue(c('J', 'H')), 30);
    assert.equal(cardValue(c('A', 'H')), 20);
    assert.equal(cardValue(c('K', 'S')), 10);
    assert.equal(cardValue(c('10', 'S')), 10);
    assert.equal(cardValue(c('9', 'S')), 5);
    assert.equal(cardValue(c('7', 'S')), 5);
    assert.equal(handValue([c('3', 'S'), c('4', 'S'), c('5', 'S'), c('6', 'S'), c('9', 'S')]), 25);
  });
});

describe('setup', () => {
  it('deals 7 cards each, a neutral opening card and conserves 52 cards', () => {
    for (let seed = 1; seed < 200; seed++) {
      const s = createGame(['Hamna', 'Bot 1'], seededRng(seed));
      assert.equal(s.players[0].hand.length, 7);
      assert.equal(s.players[1].hand.length, 7);
      assert.equal(total(s), 52);
      const top = s.discard[0];
      assert.ok(!['2', '8', 'J', 'A'].includes(top.rank) && top.id !== '7H');
      assert.equal(s.current, 0);
      assert.equal(s.activeSuit, top.suit);
    }
  });
});

describe('legal plays', () => {
  it('requires suit or rank match', () => {
    const s = setup({ hands: [[c('5', 'H'), c('9', 'S'), c('K', 'D')], [c('3', 'C')]], top: c('9', 'H') });
    assert.ok(canPlayCard(s, c('5', 'H'))); // suit
    assert.ok(canPlayCard(s, c('9', 'S'))); // rank
    assert.ok(!canPlayCard(s, c('K', 'D')));
    const r = play(s, 'KD');
    assert.ok(r.error);
    assert.equal(r.state, s);
  });
  it('Jacks and 7♥ are wild; a Jack needs a suit', () => {
    const s = setup({ hands: [[c('J', 'S'), c('7', 'H'), c('3', 'D')], [c('3', 'C')]], top: c('9', 'C') });
    assert.ok(canPlayCard(s, c('J', 'S')));
    assert.ok(canPlayCard(s, c('7', 'H')));
    assert.ok(play(s, 'JS').error);
    const r = play(s, 'JS', 'D');
    assert.equal(r.error, undefined);
    assert.equal(r.state.activeSuit, 'D');
    assert.equal(r.state.current, 1);
  });
  it('normal draw takes one card, ends the turn, and is allowed with a playable card', () => {
    const s = setup({ hands: [[c('9', 'S'), c('3', 'D')], [c('4', 'C'), c('5', 'D')]], top: c('9', 'H') });
    const r = draw(s);
    assert.equal(r.state.players[0].hand.length, 3);
    assert.equal(r.state.current, 1);
    assert.equal(total(r.state), 52);
  });
  it('does not mutate the previous state', () => {
    const s = setup({ hands: [[c('9', 'S'), c('3', 'D')], [c('4', 'C'), c('5', 'D')]], top: c('9', 'H') });
    const snapshot = JSON.stringify(s);
    play(s, '9S');
    draw(s);
    assert.equal(JSON.stringify(s), snapshot);
  });
});

describe('penalties', () => {
  it('2 makes the next player draw 2; stacking passes the total on', () => {
    let s = setup({ hands: [[c('2', 'H'), c('9', 'S')], [c('2', 'C'), c('4', 'D'), c('5', 'D')]], top: c('9', 'H') });
    s = play(s, '2H').state;
    assert.deepEqual(s.pending, { kind: 'draw', amount: 2, source: 'two' });
    assert.equal(s.current, 1);
    // only a 2 can be played
    assert.ok(play(s, '4D').error);
    assert.deepEqual(
      legalActions(s, 1).map((a) => (a.type === 'play' ? a.cardId : 'draw')),
      ['2C', 'draw'],
    );
    s = play(s, '2C').state;
    assert.deepEqual(s.pending, { kind: 'draw', amount: 4, source: 'two' });
    assert.equal(s.current, 0);
    const r = draw(s); // human has no 2 left -> takes 4
    assert.equal(r.state.players[0].hand.length, 1 + 4);
    assert.equal(r.state.pending, null);
    assert.equal(r.state.current, 1);
    assert.ok(r.events.includes('penalty'));
    assert.equal(total(r.state), 52);
  });
  it('A♠ forces 5; only another Ace passes it on (still 5); A♠ cannot answer', () => {
    let s = setup({
      hands: [[c('A', 'S'), c('9', 'S')], [c('A', 'H'), c('2', 'S'), c('3', 'D')]],
      top: c('4', 'S'),
    });
    s = play(s, 'AS').state;
    assert.deepEqual(s.pending, { kind: 'draw', amount: 5, source: 'ace' });
    assert.ok(play(s, '2S').error);
    s = play(s, 'AH').state;
    assert.deepEqual(s.pending, { kind: 'draw', amount: 5, source: 'ace' });
    assert.equal(s.current, 0);
    const r = draw(s);
    assert.equal(r.state.players[0].hand.length, 1 + 5);
    assert.equal(r.state.current, 1);
  });
  it('an ordinary Ace has no effect when nothing is pending', () => {
    const s = setup({ hands: [[c('A', 'H'), c('9', 'S')], [c('3', 'D')]], top: c('4', 'H') });
    const r = play(s, 'AH');
    assert.equal(r.state.pending, null);
    assert.equal(r.state.current, 1);
  });
  it('a 2 cannot answer an Ace penalty and an Ace cannot answer a 2 penalty', () => {
    const s1 = setup({ hands: [[c('2', 'H')], [c('3', 'D')]], top: c('4', 'H'), pending: { kind: 'draw', amount: 5, source: 'ace' } });
    assert.ok(!canPlayCard(s1, c('2', 'H')));
    const s2 = setup({ hands: [[c('A', 'H')], [c('3', 'D')]], top: c('4', 'H'), pending: { kind: 'draw', amount: 2, source: 'two' } });
    assert.ok(!canPlayCard(s2, c('A', 'H')));
  });
});

describe('8 skip', () => {
  it('skips the opponent (player plays again) when accepted', () => {
    let s = setup({ hands: [[c('8', 'H'), c('9', 'S')], [c('3', 'D'), c('4', 'D')]], top: c('9', 'H') });
    s = play(s, '8H').state;
    assert.deepEqual(s.pending, { kind: 'skip' });
    assert.equal(s.current, 1);
    const r = draw(s); // accept
    assert.equal(r.state.pending, null);
    assert.equal(r.state.current, 0);
    assert.equal(r.state.players[1].hand.length, 2); // no card drawn
    assert.ok(r.events.includes('skip'));
  });
  it('can be passed back with another 8', () => {
    let s = setup({ hands: [[c('8', 'H'), c('9', 'S')], [c('8', 'D'), c('4', 'D')]], top: c('9', 'H') });
    s = play(s, '8H').state;
    assert.ok(play(s, '4D').error);
    s = play(s, '8D').state;
    assert.deepEqual(s.pending, { kind: 'skip' });
    assert.equal(s.current, 0);
    assert.equal(s.activeSuit, 'D');
  });
});

describe('rounds, going out and scoring', () => {
  it('going out ends the round with the opponent scoring their hand', () => {
    const s = setup({ hands: [[c('9', 'S')], [c('K', 'D'), c('3', 'C'), c('2', 'D')]], top: c('9', 'H') });
    const r = play(s, '9S');
    assert.equal(r.state.phase, 'roundOver');
    assert.equal(r.state.roundSummary!.winner, 0);
    assert.deepEqual(r.state.roundSummary!.handPoints, [0, 45]);
    assert.deepEqual(r.state.players.map((p) => p.score), [0, 45]);
    assert.ok(r.events.includes('roundOver'));
    assert.ok(applyAction(r.state, { type: 'draw' }).error);
  });
  it('final 2 forces the next player to draw before scoring', () => {
    const s = setup({ hands: [[c('2', 'H')], [c('K', 'D'), c('3', 'C')]], top: c('9', 'H') });
    const r = play(s, '2H');
    assert.equal(r.state.roundSummary!.forcedDraw, 2);
    assert.equal(r.state.players[1].hand.length, 4);
    assert.equal(r.state.roundSummary!.handPoints[0], 0);
    assert.equal(r.state.roundSummary!.handPoints[1], handValue(r.state.players[1].hand));
  });
  it('final A♠ forces 5; a stacked final 2 forces the stacked amount', () => {
    const s1 = setup({ hands: [[c('A', 'S')], [c('K', 'D')]], top: c('9', 'S') });
    assert.equal(play(s1, 'AS').state.roundSummary!.forcedDraw, 5);
    const s2 = setup({ hands: [[c('2', 'H')], [c('K', 'D')]], top: c('9', 'H'), pending: { kind: 'draw', amount: 2, source: 'two' } });
    const r2 = play(s2, '2H');
    assert.equal(r2.state.roundSummary!.forcedDraw, 4);
  });
  it('7♥ ends the round at once; the winner still scores their remaining hand', () => {
    const s = setup({
      hands: [[c('7', 'H'), c('3', 'S'), c('4', 'S')], [c('K', 'D'), c('A', 'S')]],
      top: c('9', 'C'),
    });
    const r = play(s, '7H');
    assert.equal(r.state.phase, 'roundOver');
    assert.equal(r.state.roundSummary!.reason, 'sevenHearts');
    assert.equal(r.state.roundSummary!.winner, 0);
    assert.deepEqual(r.state.roundSummary!.handPoints, [10, 110]);
  });
  it('7♥ cannot be played while a penalty is pending', () => {
    const s = setup({ hands: [[c('7', 'H'), c('3', 'S')], [c('4', 'D')]], top: c('9', 'C'), pending: { kind: 'draw', amount: 2, source: 'two' } });
    assert.ok(play(s, '7H').error);
  });
  it('eliminates a player at 502 but never the round winner; ends the match in 2-player', () => {
    const s = setup({
      hands: [[c('9', 'S')], [c('K', 'D'), c('A', 'S')]],
      top: c('9', 'H'),
      scores: [100, 400],
    });
    const r = play(s, '9S');
    assert.equal(r.state.players[1].score, 400 + 110);
    assert.ok(r.state.players[1].eliminated);
    assert.equal(r.state.phase, 'gameOver');
    assert.equal(r.state.winner, 0);
  });
  it('round winner with 502+ survives (7♥ finish) and the match continues', () => {
    const s = setup({
      hands: [[c('7', 'H'), c('A', 'S')], [c('3', 'D')]],
      top: c('9', 'C'),
      scores: [450, 100],
    });
    const r = play(s, '7H');
    assert.equal(r.state.players[0].score, 550);
    assert.equal(r.state.players[0].eliminated, false);
    assert.equal(r.state.phase, 'roundOver');
  });
  it('nextRound deals a fresh hand and the previous winner starts', () => {
    const s = setup({ hands: [[c('9', 'S')], [c('K', 'D'), c('3', 'C')]], top: c('9', 'H'), current: 0 });
    const over = play(s, '9S').state;
    const n = nextRound(over, seededRng(5));
    assert.equal(n.phase, 'playing');
    assert.equal(n.round, 2);
    assert.equal(n.current, 0);
    assert.equal(n.players[0].hand.length, 7);
    assert.equal(n.players[1].score, 15);
    assert.equal(total(n), 52);
  });
  it('reshuffles the discard pile when the stock runs out', () => {
    const s = setup({
      hands: [[c('9', 'S')], [c('3', 'D')]],
      top: c('9', 'H'),
      stock: [],
    });
    s.discard = [c('4', 'S'), c('5', 'S'), c('6', 'S'), c('9', 'H')];
    const total0 = total(s);
    const r = draw(s);
    assert.equal(r.state.players[0].hand.length, 2);
    assert.equal(r.state.discard.length, 1);
    assert.equal(r.state.discard[0].id, '9H');
    assert.ok(r.events.includes('reshuffle'));
    assert.equal(total(r.state), total0);
  });
  it('drawing with nothing left to draw just passes the turn', () => {
    const s = setup({ hands: [[c('9', 'S')], [c('3', 'D')]], top: c('9', 'H'), stock: [] });
    const r = draw(s);
    assert.equal(r.state.players[0].hand.length, 1);
    assert.equal(r.state.current, 1);
  });
});

describe('Bot 1', () => {
  it('only returns legal actions', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const rng = seededRng(seed);
      let s = createGame(['Hamna', 'Bot 1'], rng);
      for (let t = 0; t < 400 && s.phase === 'playing'; t++) {
        const a = chooseAction(s, s.current);
        const legal = legalActions(s, s.current);
        const ok = legal.some((l) => l.type === a.type && (l.type === 'draw' || (a.type === 'play' && l.cardId === a.cardId && l.suit === a.suit)));
        assert.ok(ok, `illegal bot action ${JSON.stringify(a)} (seed ${seed})`);
        const r = applyAction(s, a, rng);
        assert.equal(r.error, undefined);
        s = r.state;
      }
    }
  });
  it('answers a 2 penalty with a 2 and a skip with an 8 when it can', () => {
    const s1 = setup({ hands: [[c('3', 'D')], [c('2', 'C'), c('9', 'D'), c('K', 'S')]], top: c('2', 'H'), current: 1, pending: { kind: 'draw', amount: 2, source: 'two' } });
    assert.deepEqual(chooseAction(s1, 1), { type: 'play', cardId: '2C' });
    const s2 = setup({ hands: [[c('3', 'D')], [c('8', 'C'), c('9', 'D'), c('K', 'S')]], top: c('8', 'H'), current: 1, pending: { kind: 'skip' } });
    assert.deepEqual(chooseAction(s2, 1), { type: 'play', cardId: '8C' });
  });
  it('takes the penalty when it has no answer', () => {
    const s = setup({ hands: [[c('3', 'D')], [c('9', 'D'), c('K', 'S')]], top: c('2', 'H'), current: 1, pending: { kind: 'draw', amount: 2, source: 'two' } });
    assert.deepEqual(chooseAction(s, 1), { type: 'draw' });
  });
  it('goes out when it can, and prefers high-value normal cards to shed', () => {
    const s = setup({ hands: [[c('3', 'D'), c('4', 'D')], [c('K', 'H')]], top: c('9', 'H'), current: 1 });
    assert.deepEqual(chooseAction(s, 1), { type: 'play', cardId: 'KH' });
    const s2 = setup({ hands: [[c('3', 'D')], [c('K', 'H'), c('4', 'H'), c('9', 'D')]], top: c('9', 'H'), current: 1 });
    assert.equal((chooseAction(s2, 1) as Extract<Action, { type: 'play' }>).cardId, 'KH');
  });
  it('plays the 7♥ when the rest of its hand is cheap, and holds it otherwise', () => {
    const cheap = setup({ hands: [[c('3', 'D'), c('4', 'D'), c('5', 'D')], [c('7', 'H'), c('3', 'S'), c('4', 'S')]], top: c('9', 'C'), current: 1 });
    assert.deepEqual(chooseAction(cheap, 1), { type: 'play', cardId: '7H' });
    const costly = setup({
      hands: [[c('3', 'D'), c('4', 'D'), c('5', 'D'), c('6', 'D'), c('9', 'D')], [c('7', 'H'), c('K', 'S'), c('Q', 'S'), c('2', 'S'), c('J', 'S')]],
      top: c('9', 'C'),
      current: 1,
    });
    const a = chooseAction(costly, 1);
    assert.ok(!(a.type === 'play' && a.cardId === '7H'));
  });
  it('names the suit it holds most with a Jack', () => {
    const s = setup({
      hands: [[c('3', 'D'), c('4', 'D'), c('5', 'D')], [c('J', 'S'), c('3', 'C'), c('5', 'C'), c('9', 'C'), c('K', 'H')]],
      top: c('9', 'D'),
      current: 1,
    });
    const a = chooseAction(s, 1);
    // whichever card it picks, if it is the Jack it must name clubs
    if (a.type === 'play' && a.cardId === 'JS') assert.equal(a.suit, 'C');
  });
});

describe('full simulated games', () => {
  it('always terminate with conserved cards, valid scores and a single winner', () => {
    let games = 0;
    let humanWins = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const rng = seededRng(seed * 7919);
      let s = createGame(['Hamna', 'Bot 1'], rng);
      let steps = 0;
      while (s.phase !== 'gameOver') {
        if (s.phase === 'roundOver') {
          s = nextRound(s, rng);
          continue;
        }
        assert.equal(total(s), 52, `card count (seed ${seed})`);
        // seat 0 plays a weaker policy (random legal move) so both seats get exercised
        let a: Action;
        if (s.current === 0) {
          const legal = legalActions(s, 0);
          a = legal[Math.floor(rng() * legal.length)];
        } else {
          a = chooseAction(s, 1);
        }
        const r = applyAction(s, a, rng);
        assert.equal(r.error, undefined);
        s = r.state;
        steps++;
        assert.ok(steps < 20000, `game did not finish (seed ${seed})`);
      }
      games++;
      assert.notEqual(s.winner, null);
      const loser = 1 - s.winner!;
      assert.ok(s.players[loser].eliminated);
      assert.ok(s.players[loser].score >= TARGET_SCORE);
      assert.ok(!s.players[s.winner!].eliminated);
      if (s.winner === 0) humanWins++;
    }
    assert.equal(games, 300);
    // the heuristic bot should clearly beat a random player
    assert.ok(humanWins < 120, `random player won ${humanWins}/300 – bot looks weak`);
  });
  it('bot vs bot games also finish', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const rng = seededRng(seed * 104729);
      let s = createGame(['A', 'B'], rng);
      let steps = 0;
      while (s.phase !== 'gameOver') {
        if (s.phase === 'roundOver') {
          s = nextRound(s, rng);
          continue;
        }
        const r = applyAction(s, chooseAction(s, s.current), rng);
        assert.equal(r.error, undefined);
        s = r.state;
        assert.ok(++steps < 20000, `bot game did not finish (seed ${seed})`);
      }
    }
  });
});
