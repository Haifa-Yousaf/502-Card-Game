import { useCallback, useEffect, useRef, useState } from 'react';
import { chooseAction } from '../ai/bot';
import { saveGame, clearSavedGame } from '../services/savedGame';
import { Action, ActionResult, GameEvent, GameState, Suit, applyAction, createGame, nextRound } from '../engine';

export const HUMAN = 0;
export const BOT = 1;
export const BOT_NAME = 'Bot';

const BOT_THINK_MS = 1000;

/**
 * Owns the game state. The human and Bot both go through the same engine function (`applyAction`),
 * so the UI can never make a move the AI couldn't, and vice versa.
 */
export function useGame(humanName: string, onEvents: (events: GameEvent[], by: number) => void, resume?: GameState, paused = false) {
  const [state, setState] = useState<GameState>(() => {
    if (!resume) return createGame([humanName, BOT_NAME]);
    // A save may predate a rename (or the old "Bot" label), so refresh the names it displays.
    const players = resume.players.map((p, i) => ({ ...p, name: i === HUMAN ? humanName : BOT_NAME }));
    return { ...resume, players, message: resume.message.split('Bot').join(BOT_NAME) };
  });
  const stateRef = useRef(state);
  const onEventsRef = useRef(onEvents);
  onEventsRef.current = onEvents;

  const dispatch = useCallback((action: Action, by: number): ActionResult => {
    const current = stateRef.current;
    if (current.phase !== 'playing' || current.current !== by) {
      return { state: current, events: [], error: by === HUMAN ? "It's not your turn." : 'Not the bot’s turn.' };
    }
    const result = applyAction(current, action);
    if (result.error) return result;
    stateRef.current = result.state;
    setState(result.state);
    onEventsRef.current(result.events, by);
    return result;
  }, []);

  // Autosave after every move so the game can be resumed later; a finished game is cleared.
  useEffect(() => {
    if (state.phase === 'gameOver') void clearSavedGame();
    else void saveGame(state);
  }, [state]);

  // Bot plays automatically whenever it is its turn.
  useEffect(() => {
    if (paused || state.phase !== 'playing' || state.current !== BOT) return;
    const timer = setTimeout(() => {
      const s = stateRef.current;
      if (s.phase !== 'playing' || s.current !== BOT) return;
      dispatch(chooseAction(s, BOT), BOT);
    }, BOT_THINK_MS);
    return () => clearTimeout(timer);
  }, [state, dispatch, paused]);

  const play = useCallback((cardId: string, suit?: Suit) => dispatch({ type: 'play', cardId, suit }, HUMAN), [dispatch]);
  const draw = useCallback(() => dispatch({ type: 'draw' }, HUMAN), [dispatch]);

  const startNextRound = useCallback(() => {
    const next = nextRound(stateRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  return { state, play, draw, startNextRound };
}
