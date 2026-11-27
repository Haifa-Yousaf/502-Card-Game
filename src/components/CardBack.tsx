import React from 'react';
import { StyleSheet, View } from 'react-native';
import { cardColors } from '../theme/theme';
import { CARD_RATIO } from './PlayingCard';

/** Burgundy card back with a gold border and a nested-diamond emblem. */
export function CardBack({ width }: { width: number }) {
  const height = Math.round(width * CARD_RATIO);
  const d = width * 0.46;
  return (
    <View style={[styles.back, { width, height, borderRadius: width * 0.13 }]}>
      <View style={[styles.inner, { borderRadius: width * 0.09 }]}>
        <View style={[styles.diamond, { width: d, height: d }]}>
          <View style={[styles.diamondInner, { width: d * 0.55, height: d * 0.55 }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    backgroundColor: cardColors.backAccent,
    padding: 2.5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  inner: {
    flex: 1,
    backgroundColor: cardColors.back,
    borderWidth: 1.5,
    borderColor: cardColors.backDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamond: {
    borderWidth: 1.5,
    borderColor: cardColors.backAccent,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamondInner: { backgroundColor: cardColors.backAccent, opacity: 0.9 },
});
