import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { usePreferences } from '../context/PreferencesContext';

const SPECIALS: { card: string; text: string }[] = [
  { card: 'Jack', text: 'Wild. Play it on anything and name the next suit.' },
  { card: '7♥', text: 'Wild. Play it on anything. Ends the round and you win it, but cards left in your hand still count.' },
  { card: '2', text: 'Next player draws 2, or stacks another 2 on top (+2 each).' },
  { card: 'A♠', text: 'Next player draws 5, or passes it on with any other Ace.' },
  { card: '8', text: 'Skips the next player (you play again). They can answer with another 8.' },
];

const VALUES: { cards: string; points: number }[] = [
  { cards: '7♥, A♠', points: 100 },
  { cards: '2, 8, Jack', points: 30 },
  { cards: 'Other Aces', points: 20 },
  { cards: '10, Queen, King', points: 10 },
  { cards: '3, 4, 5, 6, 7, 9', points: 5 },
];

function Heading({ children }: { children: string }) {
  const { colors } = usePreferences();
  return <Text style={[styles.heading, { color: colors.primary }]}>{children}</Text>;
}

/** Short rules reference, shown on the Rules screen and in the in-game help. */
export function RulesContent() {
  const { colors } = usePreferences();
  const body = [styles.body, { color: colors.text }];
  return (
    <View>
      <Heading>Goal</Heading>
      <Text style={body}>
        Points are bad. When a round ends, the cards left in your hand are added to your score. Reach 502 and you are out; the last
        player standing wins.
      </Text>

      <Heading>Your turn</Heading>
      <Text style={body}>
        Play one card that matches the top card by suit or by rank, or draw one card and end your turn. You can always draw, even if you
        have a playable card. A card you just drew can’t be played that turn.
      </Text>

      <Heading>Special cards</Heading>
      {SPECIALS.map((s) => (
        <View key={s.card} style={styles.row}>
          <Text style={[styles.card, { color: colors.text, backgroundColor: colors.surfaceAlt }]}>{s.card}</Text>
          <Text style={[styles.rowText, { color: colors.text }]}>{s.text}</Text>
        </View>
      ))}
      <Text style={[styles.note, { color: colors.textMuted }]}>
        While a penalty or skip is waiting, you can only answer it with its matching card, or accept it.
      </Text>

      <Heading>Going out</Heading>
      <Text style={body}>
        Play your last card to end the round. If it is a 2 or A♠, your opponent draws the penalty first and those cards count against
        them.
      </Text>

      <Heading>Card points (left in hand)</Heading>
      <View style={[styles.table, { borderColor: colors.border }]}>
        {VALUES.map((v, i) => (
          <View key={v.cards} style={[styles.valueRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={[styles.valueCards, { color: colors.text }]}>{v.cards}</Text>
            <Text style={[styles.valuePoints, { color: colors.text }]}>{v.points}</Text>
          </View>
        ))}
      </View>

      <Heading>Your scores</Heading>
      <Text style={body}>
        HAND is what your current cards would add if the round ended now. SCORE is your running total across rounds.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.7, marginTop: 18, marginBottom: 6 },
  body: { fontSize: 15, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 8 },
  card: { minWidth: 54, textAlign: 'center', fontWeight: '800', fontSize: 14, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden' },
  rowText: { flex: 1, fontSize: 14, lineHeight: 20, marginLeft: 10, paddingTop: 3 },
  note: { fontSize: 13, lineHeight: 19, marginTop: 10 },
  table: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  valueRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, paddingHorizontal: 14 },
  valueCards: { fontSize: 15 },
  valuePoints: { fontSize: 15, fontWeight: '800' },
});
