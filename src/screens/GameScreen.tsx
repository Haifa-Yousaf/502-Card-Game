import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationAction } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { IconButton } from '../components/IconButton';
import { OpponentHand } from '../components/OpponentHand';
import { RulesContent } from '../components/RulesContent';
import { PlayerBar } from '../components/PlayerBar';
import { PlayingCard } from '../components/PlayingCard';
import { SuitPicker } from '../components/SuitPicker';
import { TableCenter } from '../components/TableCenter';
import { usePreferences } from '../context/PreferencesContext';
import {
  Card,
  GameEvent,
  SUIT_NAME,
  SUIT_SYMBOL,
  TARGET_SCORE,
  Suit,
  canPlayCard,
  drawActionLabel,
  handValue,
  explainIllegal,
  topCard,
} from '../engine';
import { useProfile } from '../context/ProfileContext';
import { BOT, BOT_NAME, HUMAN, useGame } from '../hooks/useGame';
import { ScreenProps } from '../navigation/types';
import { playSound } from '../services/sound';
import { cardColors, felt } from '../theme/theme';

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export default function GameScreen({ navigation, route }: ScreenProps<'Game'>) {
  const { colors, isDark, soundEnabled, toggleSound } = usePreferences();
  const { width } = useWindowDimensions();
  const HUMAN_NAME = useProfile().profile?.name ?? 'Player';

  const handleEvents = useCallback((events: GameEvent[]) => {
    if (events.includes('penalty') || events.includes('draw')) playSound('draw');
    else if (events.includes('play')) playSound('place');
  }, []);
  const [rulesOpen, setRulesOpen] = useState(false);
  const game = useGame(HUMAN_NAME, handleEvents, route.params?.resume, rulesOpen);
  const { state } = game;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [suitPickerFor, setSuitPickerFor] = useState<string | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const allowLeave = useRef(false);
  const leaveAction = useRef<NavigationAction | null>(null);

  const human = state.players[HUMAN];
  const bot = state.players[BOT];
  const isHumanTurn = state.phase === 'playing' && state.current === HUMAN;
  const top = topCard(state);

  // A new turn / state clears the selection and any transient warning.
  useEffect(() => {
    setNotice(null);
    if (!isHumanTurn) setSelectedId(null);
  }, [state, isHumanTurn]);

  // Intercept back gestures / hardware back and ask first (progress is autosaved for Resume Game).
  useEffect(() => {
    return navigation.addListener('beforeRemove', (e) => {
      if (allowLeave.current) return;
      e.preventDefault();
      leaveAction.current = e.data.action;
      setExitOpen(true);
    });
  }, [navigation]);

  const confirmExit = () => {
    allowLeave.current = true;
    setExitOpen(false);
    if (leaveAction.current) navigation.dispatch(leaveAction.current);
    else navigation.popToTop();
  };

  const cancelExit = () => {
    leaveAction.current = null;
    setExitOpen(false);
  };

  const warn = (message: string) => {
    setNotice(message);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
  };

  const onCardPress = (card: Card) => {
    if (!isHumanTurn) {
      warn(`Wait for your turn – ${BOT_NAME} is playing.`);
      return;
    }
    if (!canPlayCard(state, card)) {
      warn(explainIllegal(state, card));
      return;
    }
    setNotice(null);
    if (card.rank === 'J' && !state.pending) {
      // A Jack needs a suit: keep it highlighted while the player chooses.
      playSound('select');
      setSelectedId(card.id);
      setSuitPickerFor(card.id);
      return;
    }
    playCard(card.id);
  };

  const playCard = (cardId: string, suit?: Suit) => {
    const result = game.play(cardId, suit);
    if (result.error) warn(result.error);
    else setSelectedId(null);
  };

  const onDraw = () => {
    const result = game.draw();
    if (result.error) warn(result.error);
    else setSelectedId(null);
  };

  const finishGame = () => {
    if (state.phase !== 'gameOver') return;
    allowLeave.current = true;
    navigation.replace('Results', {
      playerScore: human.score,
      aiScore: bot.score,
      won: state.winner === HUMAN,
      rounds: state.round,
    });
  };

  // ---- derived UI text ----
  const drawLabel = drawActionLabel(state);
  const drawHint = `Tap to ${drawLabel.charAt(0).toLowerCase()}${drawLabel.slice(1)}`;
  let instruction: string;
  if (state.phase !== 'playing') instruction = 'Round complete.';
  else if (!isHumanTurn) instruction = `${BOT_NAME} is thinking…`;
  else if (state.pending?.kind === 'draw')
    instruction =
      state.pending.source === 'two'
        ? `Tap a 2 to pass on ${state.pending.amount} cards, or tap the draw pile to take them.`
        : `Tap another Ace (not A♠) to pass on ${state.pending.amount} cards, or tap the draw pile to take them.`;
  else if (state.pending?.kind === 'skip') instruction = 'Tap an 8 to pass the skip back, or tap the draw pile to accept it.';
  else instruction = `Tap a card to play it – match ${SUIT_SYMBOL[state.activeSuit]} ${SUIT_NAME[state.activeSuit]} or rank ${top.rank}. Or tap the draw pile.`;

  const pendingBanner =
    state.pending?.kind === 'draw'
      ? `Penalty: ${state.players[state.current].name} must draw ${state.pending.amount}`
      : state.pending?.kind === 'skip'
        ? `${state.players[state.current].name} is being skipped`
        : null;

  // ---- layout numbers ----
  const handWidth = width - 64;
  const cardW = clamp(Math.floor(width * 0.19), 52, 76);
  const count = human.hand.length;
  const step = count > 1 ? Math.max(cardW * 0.45, Math.min(cardW + 6, (handWidth - cardW) / (count - 1))) : 0;
  const rowWidth = cardW + step * (count - 1) + 56;
  const gradient = isDark ? felt.gradientDark : felt.gradientLight;
  const fanAngle = count > 1 ? Math.min(4.5, 36 / count) : 0;
  const fanDrop = count > 9 ? 0.7 : 1.3;

  return (
    <LinearGradient colors={gradient} style={styles.screen}>
    <SafeAreaView style={styles.screen}>
      {/* top bar */}
      <View style={styles.topBar}>
        <AppButton title="Exit Game" icon="exit-outline" variant="light" onPress={() => setExitOpen(true)} style={styles.exit} />
        <View style={styles.roundBox}>
          <Text style={styles.roundText}>Round {state.round}</Text>
          <Text style={styles.roundSub}>Out at {TARGET_SCORE}</Text>
        </View>
        <View style={styles.topIcons}>
        <IconButton name="help-circle" label="Show rules" color="#FFFFFF" onPress={() => setRulesOpen(true)} />
        <IconButton
          name={soundEnabled ? 'volume-high' : 'volume-mute'}
          label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          color="#FFFFFF"
          onPress={toggleSound}
        />
        </View>
      </View>

      {/* opponent */}
      <PlayerBar name={BOT_NAME} score={bot.score} cardCount={bot.hand.length} isTurn={state.phase === 'playing' && state.current === BOT} isBot />
      <View style={styles.opponentHand}>
        <OpponentHand count={bot.hand.length} availableWidth={width - 40} cardWidth={34} />
      </View>

      {/* table */}
      <View style={styles.table}>
        <TableCenter
          topCard={top}
          activeSuit={state.activeSuit}
          stockCount={state.stock.length}
          discardCount={state.discard.length}
          drawLabel={drawHint}
          canDraw={isHumanTurn}
          onDraw={onDraw}
          cardWidth={cardW}
        />
        <View style={styles.statusBox} accessibilityLiveRegion="polite">
          {pendingBanner ? <Text style={styles.pending}>{pendingBanner}</Text> : null}
          <Text style={styles.message} numberOfLines={2}>
            {state.message}
          </Text>
          <Text style={[styles.instruction, notice ? styles.notice : null]} numberOfLines={3}>
            {notice ?? instruction}
          </Text>
        </View>
      </View>

      {/* human */}
      <PlayerBar name={HUMAN_NAME} score={human.score} cardCount={human.hand.length} handPoints={handValue(human.hand)} isTurn={isHumanTurn} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.handScroll}
        contentContainerStyle={styles.handContent}
      >
        <View style={{ width: rowWidth, height: Math.round(cardW * 1.42) + 34 }}>
          {human.hand.map((card, i) => {
            const selected = card.id === selectedId;
            const playable = isHumanTurn && canPlayCard(state, card);
            const offset = i - (count - 1) / 2;
            return (
              <View
                key={card.id}
                style={{
                  position: 'absolute',
                  left: 28 + i * step,
                  top: (selected ? 2 : 16) + offset * offset * fanDrop,
                  zIndex: selected ? 100 : i,
                  transform: [{ rotate: `${offset * fanAngle}deg` }],
                }}
              >
                <PlayingCard card={card} width={cardW} selected={selected} dimmed={isHumanTurn && !playable} onPress={() => onCardPress(card)} />
              </View>
            );
          })}
        </View>
      </ScrollView>

      <SuitPicker
        visible={suitPickerFor !== null}
        onCancel={() => {
          setSuitPickerFor(null);
          setSelectedId(null);
        }}
        onPick={(suit) => {
          const id = suitPickerFor;
          setSuitPickerFor(null);
          if (id) playCard(id, suit);
        }}
      />

      <Modal visible={rulesOpen} transparent animationType="fade" onRequestClose={() => setRulesOpen(false)}>
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <View style={[styles.rulesBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.summaryTitle, { color: colors.text }]}>How to Play</Text>
            <ScrollView style={styles.rulesScroll} contentContainerStyle={{ paddingBottom: 8 }}>
              <RulesContent />
            </ScrollView>
            <AppButton title="Back to game" icon="arrow-back" onPress={() => setRulesOpen(false)} style={styles.summaryBtn} />
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={exitOpen}
        title="Exit game?"
        message="Your progress is saved. You can pick this game up again with Resume Game on the home screen."
        confirmLabel="Exit game"
        cancelLabel="Keep playing"
        onConfirm={confirmExit}
        onCancel={cancelExit}
      />

      {/* round / game summary */}
      <Modal visible={state.phase !== 'playing'} transparent animationType="fade" onRequestClose={() => undefined}>
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          {state.roundSummary ? (
            <View style={[styles.summary, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.summaryTitle, { color: colors.text }]}>
                {state.phase === 'gameOver' ? 'Game over' : `Round ${state.roundSummary.round} complete`}
              </Text>
              <Text style={[styles.summarySub, { color: colors.textMuted }]}>
                {state.players[state.roundSummary.winner].name} won the round
                {state.roundSummary.reason === 'sevenHearts' ? ' with the 7♥' : ' by going out'}.
                {state.roundSummary.forcedDraw
                  ? ` ${state.players[(state.roundSummary.winner + 1) % 2].name} had to draw ${state.roundSummary.forcedDraw} first.`
                  : ''}
              </Text>
              {state.players.map((p, i) => (
                <View key={p.name} style={styles.summaryRow}>
                  <Text style={[styles.summaryName, { color: colors.text }]}>{p.name}</Text>
                  <Text style={[styles.summaryAdd, { color: state.roundSummary!.handPoints[i] ? colors.loss : colors.win }]}>
                    +{state.roundSummary!.handPoints[i]}
                  </Text>
                  <Text style={[styles.summaryTotal, { color: colors.text }]}>{state.roundSummary!.totals[i]}</Text>
                </View>
              ))}
              {state.phase === 'gameOver' ? (
                <>
                  <Text style={[styles.summarySub, { color: colors.text, marginTop: 10 }]}>
                    {state.winner === HUMAN ? `${BOT_NAME} reached ${TARGET_SCORE} – you win!` : `You reached ${TARGET_SCORE} – ${BOT_NAME} wins.`}
                  </Text>
                  <AppButton title="See Results" icon="trophy" onPress={finishGame} style={styles.summaryBtn} />
                </>
              ) : (
                <AppButton title="Next Round" icon="play" onPress={game.startNextRound} style={styles.summaryBtn} />
              )}
            </View>
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 6 },
  exit: { paddingVertical: 8, paddingHorizontal: 12 },
  topIcons: { flexDirection: 'row', alignItems: 'center' },
  rulesBox: { width: '100%', maxWidth: 420, maxHeight: '88%', borderRadius: 20, borderWidth: 1, padding: 20 },
  rulesScroll: { flexGrow: 0 },
  roundBox: { alignItems: 'center' },
  roundText: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
  roundSub: { color: felt.textSoft, fontSize: 11 },
  opponentHand: { marginTop: 6, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  table: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  statusBox: {
    marginTop: 12,
    alignSelf: 'stretch',
    backgroundColor: felt.panel,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  pending: { color: cardColors.selected, fontWeight: '800', fontSize: 14, marginBottom: 2 },
  message: { color: '#FFFFFF', fontWeight: '700', fontSize: 14, textAlign: 'center' },
  instruction: { color: felt.textSoft, fontSize: 13, textAlign: 'center', marginTop: 3 },
  notice: { color: '#FFD1CC', fontWeight: '700' },
  handScroll: { flexGrow: 0 },
  handContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'flex-end', paddingBottom: 14 },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  summary: { width: '100%', maxWidth: 380, borderRadius: 20, borderWidth: 1, padding: 22 },
  summaryTitle: { fontSize: 22, fontWeight: '900' },
  summarySub: { fontSize: 14, lineHeight: 20, marginTop: 6, marginBottom: 14 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  summaryName: { flex: 1, fontSize: 16, fontWeight: '700' },
  summaryAdd: { fontSize: 16, fontWeight: '800', width: 70, textAlign: 'right' },
  summaryTotal: { fontSize: 20, fontWeight: '900', width: 70, textAlign: 'right' },
  summaryBtn: { marginTop: 16 },
});
