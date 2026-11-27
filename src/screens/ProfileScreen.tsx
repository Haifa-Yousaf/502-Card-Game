import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { usePreferences } from '../context/PreferencesContext';
import { HUMAN_NAME } from '../hooks/useGame';
import { ScreenProps } from '../navigation/types';

export default function ProfileScreen({ navigation }: ScreenProps<'Profile'>) {
  const { colors } = usePreferences();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        <Text style={[styles.initial, { color: colors.primaryText }]}>{HUMAN_NAME.charAt(0)}</Text>
      </View>
      <Text style={[styles.name, { color: colors.text }]}>{HUMAN_NAME}</Text>
      <Text style={[styles.role, { color: colors.textMuted }]}>502 Card Game player</Text>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Username</Text>
        <Text style={[styles.value, { color: colors.text }]}>{HUMAN_NAME}</Text>
      </View>

      <AppButton title="Previous Scores / Game History" icon="time" onPress={() => navigation.navigate('History')} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, alignItems: 'stretch' },
  avatar: { alignSelf: 'center', width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  initial: { fontSize: 48, fontWeight: '900' },
  name: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 16 },
  role: { fontSize: 15, textAlign: 'center', marginTop: 4, marginBottom: 28 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16 },
  label: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
  value: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  button: { marginTop: 24 },
});
