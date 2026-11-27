import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, SUIT_NAME, SUIT_SYMBOL, isRedSuit } from '../engine';
import { cardColors } from '../theme/theme';

export const CARD_RATIO = 1.42;

interface Props {
  card: Card;
  width: number;
  selected?: boolean;
  dimmed?: boolean;
  onPress?: () => void;
}

/** Cream card face with mirrored corner indices and a large centre pip. */
export function PlayingCard({ card, width, selected, dimmed, onPress }: Props) {
  const height = Math.round(width * CARD_RATIO);
  const color = isRedSuit(card.suit) ? cardColors.red : cardColors.black;
  const symbol = SUIT_SYMBOL[card.suit];
  const rankSize = width * (card.rank === '10' ? 0.25 : 0.29);

  const corner = (
    <View style={styles.cornerInner}>
      <Text style={[styles.rank, { color, fontSize: rankSize }]}>{card.rank}</Text>
      <Text style={{ color, fontSize: width * 0.22, lineHeight: width * 0.24 }}>{symbol}</Text>
    </View>
  );

  const face = (
    <View style={[styles.card, { width, height, borderRadius: width * 0.13 }, selected && styles.selected]}>
      <View style={styles.cornerTL}>{corner}</View>
      <View style={styles.cornerBR}>{corner}</View>
      <View style={styles.center} pointerEvents="none">
        <Text style={{ color, fontSize: width * 0.52, opacity: 0.92 }}>{symbol}</Text>
      </View>
      {dimmed ? <View style={styles.dimOverlay} pointerEvents="none" /> : null}
    </View>
  );

  if (!onPress) return face;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${card.rank} of ${SUIT_NAME[card.suit]}`}
      accessibilityState={{ selected: !!selected }}
    >
      {face}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: cardColors.face,
    borderWidth: 1,
    borderColor: '#D9D2C2',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    overflow: 'hidden',
  },
  cornerTL: { position: 'absolute', left: 4, top: 3 },
  cornerBR: { position: 'absolute', right: 4, bottom: 3, transform: [{ rotate: '180deg' }] },
  cornerInner: { alignItems: 'center' },
  rank: { fontWeight: '800' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  selected: { borderColor: cardColors.selected, borderWidth: 3 },
  dimOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(48,36,78,0.4)' },
});
