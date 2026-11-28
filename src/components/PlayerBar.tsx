import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cardColors, felt } from '../theme/theme';

interface Props {
  name: string;
  score: number;
  cardCount: number;
  /** When given, shown as a HAND chip (points the cards in hand would add) instead of the card count. */
  handPoints?: number;
  isTurn: boolean;
  isBot?: boolean;
}

/** Pill-shaped player badge: initial avatar, name, and score / card chips. */
export function PlayerBar({ name, score, cardCount, handPoints, isTurn, isBot }: Props) {
  return (
    <View
      style={[styles.bar, isTurn && styles.turn]}
      accessibilityLabel={`${name}, score ${score}, ${handPoints !== undefined ? `hand ${handPoints} points` : `${cardCount} cards`}${isTurn ? ', turn' : ''}`}
    >
      <View style={[styles.avatar, { backgroundColor: isBot ? '#C9B8FF' : cardColors.selected }]}>
        <Text style={styles.initial}>{isBot ? 'B' : name.charAt(0)}</Text>
      </View>
      <View style={styles.names}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.turnText}>{isTurn ? (isBot ? 'Thinking…' : 'Your turn') : ' '}</Text>
      </View>
      <View style={styles.chip}>
        <Text style={styles.chipLabel}>SCORE</Text>
        <Text style={styles.chipValue}>{score}</Text>
      </View>
      <View style={styles.chip}>
        <Text style={styles.chipLabel}>{handPoints !== undefined ? 'HAND' : 'CARDS'}</Text>
        <Text style={styles.chipValue}>{handPoints !== undefined ? `+${handPoints}` : cardCount}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: felt.panel,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  turn: { borderColor: cardColors.selected, backgroundColor: felt.panelStrong },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 18, fontWeight: '900', color: '#2A1650' },
  names: { flex: 1, marginLeft: 10 },
  name: { color: felt.text, fontSize: 16, fontWeight: '800' },
  turnText: { color: cardColors.selected, fontSize: 12, fontWeight: '700' },
  chip: {
    alignItems: 'center',
    marginLeft: 6,
    minWidth: 54,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  chipLabel: { color: felt.textSoft, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  chipValue: { color: felt.text, fontSize: 17, fontWeight: '900' },
});
