import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { usePreferences } from '../context/PreferencesContext';
import { usePlayerName } from '../context/ProfileContext';
import { GameRecord, fetchGameHistory, friendlyError } from '../services/historyService';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDateTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const hours = d.getHours();
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${h12}:${pad(d.getMinutes())} ${hours < 12 ? 'AM' : 'PM'}`;
}

type Status = 'loading' | 'ready' | 'error';

export default function HistoryScreen() {
  const { colors } = usePreferences();
  const playerName = usePlayerName();
  const [games, setGames] = useState<GameRecord[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (mode: 'initial' | 'refresh') => {
    if (mode === 'initial') setStatus('loading');
    else setRefreshing(true);
    try {
      // Only this player's games (matched by name, so no extra Firestore index is needed).
      setGames((await fetchGameHistory()).filter((g) => g.username === playerName));
      setError('');
      setStatus('ready');
    } catch (e) {
      setError(friendlyError(e));
      setStatus('error');
    } finally {
      setRefreshing(false);
    }
  }, [playerName]);

  // Reload every time the screen is shown, so a game that just finished appears straight away.
  useFocusEffect(
    useCallback(() => {
      void load('initial');
    }, [load]),
  );

  if (status === 'loading') {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.muted, { color: colors.textMuted }]}>Loading your games…</Text>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Ionicons name="cloud-offline" size={48} color={colors.danger} />
        <Text style={[styles.errorTitle, { color: colors.text }]}>Couldn’t load game history</Text>
        <Text style={[styles.muted, { color: colors.textMuted }]}>{error}</Text>
        <AppButton title="Try again" icon="refresh" onPress={() => load('initial')} style={styles.retry} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={games.length ? styles.list : styles.emptyList}
      data={games}
      keyExtractor={(g) => g.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load('refresh')} tintColor={colors.primary} />}
      ListEmptyComponent={
        <View style={styles.center}>
          <Ionicons name="albums-outline" size={48} color={colors.textMuted} />
          <Text style={[styles.errorTitle, { color: colors.text }]}>No games yet</Text>
          <Text style={[styles.muted, { color: colors.textMuted }]}>Finish a game and it will show up here.</Text>
        </View>
      }
      renderItem={({ item }) => {
        const won = item.result === 'Won';
        const tint = won ? colors.win : colors.loss;
        return (
          <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border, borderLeftColor: tint }]}>
            <View style={styles.rowTop}>
              <View style={[styles.badge, { backgroundColor: tint }]}>
                <Ionicons name={won ? 'trophy' : 'close-circle'} size={14} color="#FFFFFF" />
                <Text style={styles.badgeText}>{item.result.toUpperCase()}</Text>
              </View>
              <Text style={[styles.date, { color: colors.textMuted }]}>{formatDateTime(item.completedAt)}</Text>
            </View>
            <View style={styles.scores}>
              <View style={styles.scoreBox}>
                <Text style={[styles.scoreName, { color: colors.textMuted }]}>{item.username}</Text>
                <Text style={[styles.scoreValue, { color: colors.text }]}>{item.playerScore}</Text>
              </View>
              <Text style={[styles.vs, { color: colors.textMuted }]}>vs</Text>
              <View style={styles.scoreBox}>
                <Text style={[styles.scoreName, { color: colors.textMuted }]}>Bot</Text>
                <Text style={[styles.scoreValue, { color: colors.text }]}>{item.aiScore}</Text>
              </View>
            </View>
            <Text style={[styles.rounds, { color: colors.textMuted }]}>
              {item.rounds} round{item.rounds === 1 ? '' : 's'} played
            </Text>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  muted: { fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  errorTitle: { fontSize: 19, fontWeight: '800', marginTop: 14, textAlign: 'center' },
  retry: { marginTop: 20, minWidth: 160 },
  list: { padding: 14, gap: 12 },
  emptyList: { flexGrow: 1 },
  row: { borderWidth: 1, borderLeftWidth: 6, borderRadius: 14, padding: 14 },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3, gap: 5 },
  badgeText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12, letterSpacing: 0.5 },
  date: { fontSize: 12 },
  scores: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 10 },
  scoreBox: { alignItems: 'center', minWidth: 110 },
  scoreName: { fontSize: 13, fontWeight: '600' },
  scoreValue: { fontSize: 30, fontWeight: '900' },
  vs: { fontSize: 14, marginHorizontal: 8 },
  rounds: { fontSize: 12, textAlign: 'center' },
});
