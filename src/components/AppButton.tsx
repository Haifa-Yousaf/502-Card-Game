import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { usePreferences } from '../context/PreferencesContext';

type Variant = 'primary' | 'secondary' | 'danger' | 'light';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  size?: 'md' | 'lg';
}

export function AppButton({ title, onPress, variant = 'primary', icon, disabled, loading, style, size = 'md' }: Props) {
  const { colors } = usePreferences();
  const palette = {
    primary: { bg: colors.primary, fg: colors.primaryText, border: colors.primary },
    secondary: { bg: 'transparent', fg: colors.text, border: colors.border },
    danger: { bg: colors.danger, fg: '#FFFFFF', border: colors.danger },
    light: { bg: 'rgba(255,255,255,0.16)', fg: '#FFFFFF', border: 'rgba(255,255,255,0.35)' },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading) }}
      style={({ pressed }) => [
        styles.base,
        size === 'lg' && styles.lg,
        { backgroundColor: palette.bg, borderColor: palette.border },
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={palette.fg} />
        ) : (
          <>
            {icon ? <Ionicons name={icon} size={size === 'lg' ? 24 : 18} color={palette.fg} style={styles.icon} /> : null}
            <Text style={[styles.text, size === 'lg' && styles.textLg, { color: palette.fg }]}>{title}</Text>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: 1.5, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center' },
  lg: { paddingVertical: 18, borderRadius: 999 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  icon: { marginRight: 8 },
  text: { fontSize: 16, fontWeight: '700' },
  textLg: { fontSize: 20, letterSpacing: 0.5 },
  disabled: { opacity: 0.45 },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
});
