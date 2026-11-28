import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { usePreferences } from '../context/PreferencesContext';
import { usePlayerName } from '../context/ProfileContext';
import { BOT_NAME } from '../hooks/useGame';
import { ScreenProps } from '../navigation/types';
import { friendlyError, newGameId, saveGameResult } from '../services/historyService';
import { playSound } from '../services/sound';

type SaveStatus = 'saving' | 'saved' | 'error';

export default function ResultsScreen({ navigation, route }: ScreenProps<'Results'>) {
  const { colors } = usePreferences();
  const HUMAN_NAME = usePlayerName();
  const { playerScore, aiScore, won, rounds } = route.params;
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saving');
  const [saveError, setSaveError] = useState('');
  const gameId = useRef<string | null>(null); // fixed per game, so a retry can never create a duplicate record
  const started = useRef(false);

  const save = useCallback(async () => {
    setSaveStatus('saving');
    setSaveError('');
    try {
      gameId.current ??= newGameId();
      await saveGameResult({
        id: gameId.current,
        username: HUMAN_NAME,
        playerScore,
        aiScore,
        result: won ? 'Won' : 'Lost',
        rounds,
      });
      setSaveStatus('saved');
    } catch (e) {
      setSaveError(friendlyError(e));
      setSaveStatus('error');
    }
  }, [playerScore, aiScore, won, rounds]);

  useEffect(() => {
    if (started.current) return; // run once per finished game
    started.current = true;
    playSound(won ? 'win' : 'lose');
    void save();
  }, [save, won]);

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <View style={[styles.trophy, { backgroundColor: won ? colors.win : colors.loss }]}>
        <Ionicons name={won ? 'trophy' : 'sad'} size={54} color="#FFFFFF" />
      </View>
      <Text style={[styles.headline, { color: colors.text }]}>{won ? `${HUMAN_NAME} wins!` : `${BOT_NAME} wins`}</Text>
      <Text style={[styles.message, { color: colors.textMuted }]}>
        {won
          ? `Congratulations, ${HUMAN_NAME}! You outplayed ${BOT_NAME} and stayed under 502.`
          : `${BOT_NAME} takes this one. Keep going, ${HUMAN_NAME} – the next game is yours!`}
      </Text>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.scoreRow}>
          <View style={styles.scoreBox}>
            <Text style={[styles.name, { color: colors.textMuted }]}>{HUMAN_NAME}</Text>
            <Text style={[styles.score, { color: won ? colors.win : colors.text }]}>{playerScore}</Text>
            <Text style={[styles.tag, { color: won ? colors.win : colors.loss }]}>{won ? 'Winner' : 'Eliminated'}</Text>
          </View>
          <Text style={[styles.vs, { color: colors.textMuted }]}>vs</Text>
          <View style={styles.scoreBox}>
            <Text style={[styles.name, { color: colors.textMuted }]}>{BOT_NAME}</Text>
            <Text style={[styles.score, { color: !won ? colors.win : colors.text }]}>{aiScore}</Text>
            <Text style={[styles.tag, { color: !won ? colors.win : colors.loss }]}>{!won ? 'Winner' : 'Eliminated'}</Text>
          </View>
        </View>
        <Text style={[styles.footnote, { color: colors.textMuted }]}>
          {rounds} round{rounds === 1 ? '' : 's'} played · lower score is better, 502 means out
        </Text>
      </View>

      <View style={[styles.saveBox, { backgroundColor: colors.surfaceAlt }]}>
        {saveStatus === 'saving' ? (
          <Text style={[styles.saveText, { color: colors.textMuted }]}>Saving result to Firebase…</Text>
        ) : saveStatus === 'saved' ? (
          <View style={styles.savedRow}>
            <Ionicons name="checkmark-circle" size={18} color={colors.win} />
            <Text style={[styles.saveText, { color: colors.text }]}> Result saved to your game history.</Text>
          </View>
        ) : (
          <View>
            <Text style={[styles.saveText, { color: colors.danger }]}>Couldn’t save this result: {saveError}</Text>
            <AppButton title="Retry saving" icon="refresh" variant="secondary" onPress={() => void save()} style={styles.retry} />
          </View>
        )}
      </View>

      <AppButton title="Play Again" icon="refresh" size="lg" onPress={() => navigation.replace('Game')} style={styles.primary} />
      <AppButton title="Return to Home" icon="home" variant="secondary" onPress={() => navigation.popToTop()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 22, alignItems: 'stretch', paddingBottom: 40 },
  trophy: { alignSelf: 'center', width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  headline: { fontSize: 32, fontWeight: '900', textAlign: 'center', marginTop: 16 },
  message: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8, marginBottom: 20, paddingHorizontal: 10 },
  card: { borderWidth: 1, borderRadius: 18, padding: 18 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  scoreBox: { alignItems: 'center', minWidth: 120 },
  name: { fontSize: 14, fontWeight: '700' },
  score: { fontSize: 44, fontWeight: '900' },
  tag: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  vs: { fontSize: 15, marginHorizontal: 8 },
  footnote: { textAlign: 'center', fontSize: 12, marginTop: 14 },
  saveBox: { borderRadius: 12, padding: 12, marginTop: 16, marginBottom: 20 },
  savedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 14, textAlign: 'center' },
  retry: { marginTop: 10 },
  primary: { marginBottom: 12 },
});
