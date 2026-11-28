import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ProfileForm } from '../components/ProfileForm';
import { usePreferences } from '../context/PreferencesContext';
import { useProfile } from '../context/ProfileContext';
import { ScreenProps } from '../navigation/types';
import { Profile } from '../services/profile';

export default function ProfileScreen({ navigation }: ScreenProps<'Profile'>) {
  const { colors } = usePreferences();
  const { profile, updateProfile, logout } = useProfile();
  const [saved, setSaved] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const onSave = async (p: Profile) => {
    await updateProfile(p);
    setSaved(true);
  };

  const shownName = profile?.name ?? '';
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.initial, { color: colors.primaryText }]}>{shownName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={[styles.name, { color: colors.text }]}>{shownName}</Text>
        <Text style={[styles.role, { color: colors.textMuted }]}>502 Card Game player</Text>

        {/* keyed on the name so the form refreshes with what was saved */}
        <ProfileForm key={shownName} initial={profile} submitLabel="Save changes" submitIcon="checkmark" onSubmit={onSave} />
        {saved ? <Text style={[styles.saved, { color: colors.win }]}>Profile saved.</Text> : null}

        <AppButton title="Previous Scores / Game History" variant="secondary" icon="time" onPress={() => navigation.navigate('History')} style={styles.button} />
        <AppButton title="Log out" variant="danger" icon="log-out" onPress={() => setLogoutOpen(true)} style={styles.button} />
      </ScrollView>

      <ConfirmDialog
        visible={logoutOpen}
        title="Log out?"
        message="Any game in progress will be discarded. Your past results stay in the game history."
        confirmLabel="Log out"
        destructive
        onConfirm={() => {
          setLogoutOpen(false);
          void logout();
        }}
        onCancel={() => setLogoutOpen(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 40 },
  avatar: { alignSelf: 'center', width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  initial: { fontSize: 48, fontWeight: '900' },
  name: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 16 },
  role: { fontSize: 15, textAlign: 'center', marginTop: 4, marginBottom: 8 },
  saved: { textAlign: 'center', fontWeight: '700', marginTop: 10 },
  button: { marginTop: 16 },
});
