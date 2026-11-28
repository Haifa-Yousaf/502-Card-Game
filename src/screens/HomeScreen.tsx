import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TableIllustration } from '../components/TableIllustration';
import { usePreferences } from '../context/PreferencesContext';
import { usePlayerName } from '../context/ProfileContext';
import type { GameState } from '../engine';
import { ScreenProps } from '../navigation/types';
import { clearSavedGame, loadSavedGame } from '../services/savedGame';

export default function HomeScreen({ navigation }: ScreenProps<'Home'>) {
  const { colors } = usePreferences();
  const HUMAN_NAME = usePlayerName();
  const [saved, setSaved] = useState<GameState | null>(null);
  const [confirmNew, setConfirmNew] = useState(false);

  // Re-check for a saved game every time the home screen comes back into view.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void loadSavedGame().then((g) => active && setSaved(g));
      return () => {
        active = false;
      };
    }, []),
  );

  const startNew = async () => {
    setConfirmNew(false);
    await clearSavedGame();
    setSaved(null);
    navigation.navigate('Game');
  };
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.hello, { color: colors.textMuted }]}>Welcome back, {HUMAN_NAME}</Text>
      <Text style={[styles.title, { color: colors.text }]}>
        Beat the bot at <Text style={{ color: colors.primary }}>502</Text>
      </Text>

      <TableIllustration />

      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Play a full match against an AI opponent. Shed your cards, dodge the penalties and keep your score under 502.
      </Text>

      {saved ? (
        <AppButton
          title={`Resume Game · Round ${saved.round}`}
          icon="play-forward"
          size="lg"
          onPress={() => navigation.navigate('Game', { resume: saved })}
          style={styles.start}
        />
      ) : null}
      <AppButton
        title="Start Game"
        icon="play"
        size="lg"
        variant={saved ? 'secondary' : 'primary'}
        onPress={() => (saved ? setConfirmNew(true) : navigation.navigate('Game'))}
        style={styles.start}
      />
      <AppButton title="How to Play" variant="secondary" icon="help-circle" onPress={() => navigation.navigate('Rules')} style={styles.start} />
      <AppButton title="Previous Scores / Game History" variant="secondary" icon="time" onPress={() => navigation.navigate('History')} />

      <ConfirmDialog
        visible={confirmNew}
        title="Start a new game?"
        message="You have a game in progress. Starting a new one will discard it."
        confirmLabel="Start new"
        cancelLabel="Keep saved game"
        destructive
        onConfirm={startNew}
        onCancel={() => setConfirmNew(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, alignItems: 'stretch' },
  hello: { fontSize: 14, fontWeight: '600' },
  title: { fontSize: 30, fontWeight: '900', marginTop: 2, marginBottom: 16, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, lineHeight: 21, marginTop: 16, marginBottom: 22 },
  start: { marginBottom: 12 },
});
