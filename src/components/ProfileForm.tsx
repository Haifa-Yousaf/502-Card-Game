import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { usePreferences } from '../context/PreferencesContext';
import { GENDERS, MAX_NAME_LENGTH, Profile, validateProfile } from '../services/profile';
import { AppButton } from './AppButton';

interface Props {
  initial?: Profile | null;
  submitLabel: string;
  submitIcon?: React.ComponentProps<typeof AppButton>['icon'];
  onSubmit: (profile: Profile) => void | Promise<void>;
}

/** Name / age / gender fields shared by the login and profile screens. */
export function ProfileForm({ initial, submitLabel, submitIcon, onSubmit }: Props) {
  const { colors } = usePreferences();
  const [name, setName] = useState(initial?.name ?? '');
  const [age, setAge] = useState(initial?.age != null ? String(initial.age) : '');
  const [gender, setGender] = useState(initial?.gender ?? null);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const problem = validateProfile(name, age);
    setError(problem);
    if (problem) return;
    await onSubmit({ name: name.trim(), age: age.trim() ? Number(age) : null, gender });
  };

  const inputStyle = [styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }];

  return (
    <View>
      <Text style={[styles.label, { color: colors.textMuted }]}>Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        placeholderTextColor={colors.textMuted}
        maxLength={MAX_NAME_LENGTH}
        autoCapitalize="words"
        style={inputStyle}
      />

      <Text style={[styles.label, { color: colors.textMuted }]}>Age (optional)</Text>
      <TextInput
        value={age}
        onChangeText={setAge}
        placeholder="e.g. 21"
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
        maxLength={3}
        style={inputStyle}
      />

      <Text style={[styles.label, { color: colors.textMuted }]}>Gender (optional)</Text>
      <View style={styles.chips}>
        {GENDERS.map((g) => {
          const on = gender === g;
          return (
            <Pressable
              key={g}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => setGender(on ? null : g)}
              style={[styles.chip, { borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.primary : colors.surface }]}
            >
              <Text style={{ color: on ? colors.primaryText : colors.text, fontWeight: '700' }}>{g}</Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
      <AppButton title={submitLabel} icon={submitIcon} size="lg" onPress={submit} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  error: { marginTop: 12, fontSize: 14, fontWeight: '600' },
  submit: { marginTop: 22 },
});
