import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { ProfileForm } from '../components/ProfileForm';
import { TableIllustration } from '../components/TableIllustration';
import { usePreferences } from '../context/PreferencesContext';
import { useProfile } from '../context/ProfileContext';

export default function LoginScreen() {
  const { colors } = usePreferences();
  const { login } = useProfile();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.text }]}>
          Welcome to <Text style={{ color: colors.primary }}>502</Text>
        </Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>Tell us who is playing to get started.</Text>
        <TableIllustration />
        <ProfileForm submitLabel="Log in" submitIcon="log-in" onSubmit={login} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 22, paddingTop: 56, paddingBottom: 40 },
  title: { fontSize: 30, fontWeight: '900', letterSpacing: -0.5 },
  sub: { fontSize: 15, marginTop: 4, marginBottom: 16 },
});
