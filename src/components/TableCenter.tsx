import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, SUIT_NAME, SUIT_SYMBOL, Suit, isRedSuit } from '../engine';
import { cardColors, felt } from '../theme/theme';
import { CardBack } from './CardBack';
import { PlayingCard } from './PlayingCard';

interface Props {
  topCard: Card;
  activeSuit: Suit;
  stockCount: number;
  discardCount: number;
  drawLabel: string;
  canDraw: boolean;
  onDraw: () => void;
  cardWidth: number;
}

/** Draw pile (left) and middle/discard pile (right). */
export function TableCenter({ topCard, activeSuit, stockCount, discardCount, drawLabel, canDraw, onDraw, cardWidth }: Props) {
  const suitDiffers = topCard.suit !== activeSuit;
  return (
    <View style={styles.row}>
      <View style={styles.pileBox}>
        <Pressable
          onPress={onDraw}
          disabled={!canDraw}
          accessibilityRole="button"
          accessibilityLabel={`${drawLabel}. ${stockCount} cards in the draw pile`}
          accessibilityState={{ disabled: !canDraw }}
          style={({ pressed }) => [{ opacity: canDraw ? (pressed ? 0.8 : 1) : 0.7 }]}
        >
          <View>
            <View style={[styles.stackLayer, { left: 4, top: 4 }]}>
              <CardBack width={cardWidth} />
            </View>
            <View style={[styles.stackLayer, { left: 2, top: 2 }]}>
              <CardBack width={cardWidth} />
            </View>
            <CardBack width={cardWidth} />
            {canDraw ? <View style={[styles.glow, { borderRadius: cardWidth * 0.14 }]} pointerEvents="none" /> : null}
          </View>
        </Pressable>
        <Text style={styles.pileLabel}>Draw pile · {stockCount}</Text>
        <Text style={[styles.pileHint, canDraw && styles.pileHintActive]}>{canDraw ? drawLabel : ' '}</Text>
      </View>

      <View style={styles.pileBox}>
        <View>
          {discardCount > 2 ? (
            <View style={[styles.stackLayer, { left: -3, top: 3, transform: [{ rotate: '-4deg' }] }]}>
              <CardBack width={cardWidth} />
            </View>
          ) : null}
          <PlayingCard card={topCard} width={cardWidth} />
        </View>
        <Text style={styles.pileLabel}>Middle pile</Text>
        <View style={[styles.suitChip, suitDiffers && styles.suitChipChanged]}>
          <Text style={[styles.suitSymbol, { color: isRedSuit(activeSuit) ? cardColors.red : cardColors.black }]}>{SUIT_SYMBOL[activeSuit]}</Text>
          <Text style={styles.suitText}>{SUIT_NAME[activeSuit]} to play</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', gap: 36 },
  pileBox: { alignItems: 'center' },
  stackLayer: { position: 'absolute' },
  glow: { ...StyleSheet.absoluteFill, borderWidth: 3, borderColor: cardColors.selected },
  pileLabel: { color: felt.text, fontWeight: '700', fontSize: 13, marginTop: 8 },
  pileHint: { color: felt.textSoft, fontSize: 12, marginTop: 1 },
  pileHintActive: { color: cardColors.selected, fontWeight: '700' },
  suitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  suitChipChanged: { borderColor: cardColors.selected },
  suitSymbol: { fontSize: 16, fontWeight: '800', marginRight: 4 },
  suitText: { fontSize: 12, color: '#223', fontWeight: '700' },
});
