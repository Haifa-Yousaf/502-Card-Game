import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePreferences } from '../context/PreferencesContext';
import { SUITS, SUIT_NAME, SUIT_SYMBOL, Suit, isRedSuit } from '../engine';
import { cardColors } from '../theme/theme';

interface Props {
  visible: boolean;
  onPick: (suit: Suit) => void;
  onCancel: () => void;
}

/** Shown after playing a Jack so the player can name the new suit. */
export function SuitPicker({ visible, onPick, onCancel }: Props) {
  const { colors } = usePreferences();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>Choose a suit</Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>The Jack is wild – name the suit that must be played next.</Text>
          <View style={styles.grid}>
            {SUITS.map((suit) => (
              <Pressable
                key={suit}
                onPress={() => onPick(suit)}
                accessibilityRole="button"
                accessibilityLabel={SUIT_NAME[suit]}
                style={({ pressed }) => [styles.suit, { backgroundColor: cardColors.face, opacity: pressed ? 0.7 : 1 }]}
              >
                <Text style={[styles.symbol, { color: isRedSuit(suit) ? cardColors.red : cardColors.black }]}>{SUIT_SYMBOL[suit]}</Text>
                <Text style={styles.suitName}>{SUIT_NAME[suit]}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={onCancel} accessibilityRole="button" style={styles.cancel}>
            <Text style={{ color: colors.textMuted, fontWeight: '700', fontSize: 15 }}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  box: { width: '100%', maxWidth: 380, borderRadius: 20, borderWidth: 1, padding: 22 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  sub: { fontSize: 14, marginBottom: 16, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  suit: { width: '47%', borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#C9CFCB' },
  symbol: { fontSize: 38, fontWeight: '700' },
  suitName: { fontSize: 13, color: '#334', fontWeight: '600' },
  cancel: { alignSelf: 'center', paddingVertical: 14 },
});
