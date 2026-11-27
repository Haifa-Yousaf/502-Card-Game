import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { makeCard } from '../engine';
import { cardColors, felt } from '../theme/theme';
import { CardBack } from './CardBack';
import { PlayingCard } from './PlayingCard';

/** Home-screen artwork: an oval card table with a gold rim, a fanned hand, a draw pile and chips. */
export function TableIllustration() {
  const w = 74;
  return (
    <View style={styles.wrap} accessibilityLabel="Illustration of playing cards on a green oval card table">
      <View style={styles.rim}>
        <LinearGradient colors={felt.gradientLight} style={styles.table}>
          <View style={styles.inlay} />
          <Text style={styles.badge}>502</Text>

          <View style={[styles.slot, { left: 22, top: 86 }]}>
            <CardBack width={w * 0.8} />
          </View>
          <View style={[styles.slot, { transform: [{ translateX: -52 }, { translateY: 12 }, { rotate: '-14deg' }] }]}>
            <PlayingCard card={makeCard('A', 'S')} width={w} />
          </View>
          <View style={[styles.slot, { transform: [{ translateY: -4 }] }]}>
            <PlayingCard card={makeCard('7', 'H')} width={w} />
          </View>
          <View style={[styles.slot, { transform: [{ translateX: 52 }, { translateY: 12 }, { rotate: '14deg' }] }]}>
            <PlayingCard card={makeCard('J', 'D')} width={w} />
          </View>

          <View style={[styles.chip, { right: 38, bottom: 22, backgroundColor: '#6D3FD1' }]} />
          <View style={[styles.chip, { right: 52, bottom: 14, backgroundColor: '#F2B01E' }]} />
          <View style={[styles.chip, { left: 40, bottom: 18, backgroundColor: '#C8283D' }]} />
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: 4 },
  rim: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 120,
    padding: 6,
    backgroundColor: felt.rim,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  table: { height: 210, borderRadius: 114, alignItems: 'center', overflow: 'hidden' },
  inlay: {
    ...StyleSheet.absoluteFill,
    margin: 12,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  badge: { marginTop: 14, color: 'rgba(255,255,255,0.92)', fontSize: 26, fontWeight: '900', letterSpacing: 6 },
  slot: { position: 'absolute', top: 62 },
  chip: { position: 'absolute', width: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: cardColors.face },
});
