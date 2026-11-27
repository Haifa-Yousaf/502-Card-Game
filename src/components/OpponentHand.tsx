import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CardBack } from './CardBack';

interface Props {
  count: number;
  availableWidth: number;
  cardWidth: number;
}

/** The AI's hand: face-down cards, overlapped so any number of them fits on one row. */
export function OpponentHand({ count, availableWidth, cardWidth }: Props) {
  if (count === 0) return <View style={{ height: Math.round(cardWidth * 1.42) }} />;
  const maxStep = cardWidth * 0.7;
  const step = count > 1 ? Math.min(maxStep, (availableWidth - cardWidth) / (count - 1)) : 0;
  const totalWidth = cardWidth + step * (count - 1);
  return (
    <View style={styles.row}>
      <View style={{ width: totalWidth, height: Math.round(cardWidth * 1.42) }}>
        {Array.from({ length: count }, (_, i) => (
          <View key={i} style={{ position: 'absolute', left: i * step }}>
            <CardBack width={cardWidth} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ row: { alignItems: 'center', justifyContent: 'center' } });
