import React from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, radius, spacing, shadow } from '../theme';

export function Button({ title, onPress, variant = 'primary', loading, disabled, style }) {
  const v = {
    primary: { bg: colors.primary, fg: '#fff' },
    ghost: { bg: colors.primarySoft, fg: colors.primaryDark },
    danger: { bg: '#FEE2E2', fg: colors.danger },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button" onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [s.btn, { backgroundColor: v.bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, style]}>
      {loading ? <ActivityIndicator color={v.fg} /> : <Text style={[s.btnText, { color: v.fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Input({ label, error, style, ...props }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      {label && <Text style={s.label}>{label}</Text>}
      <TextInput placeholderTextColor={colors.muted} {...props}
        style={[s.input, error && { borderColor: colors.danger }, style]} />
      {error && <Text style={s.error}>{error}</Text>}
    </View>
  );
}

export const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;

export const Empty = ({ emoji = '📦', title, hint }) => (
  <View style={{ alignItems: 'center', padding: spacing.xl }}>
    <Text style={{ fontSize: 48 }}>{emoji}</Text>
    <Text style={{ fontSize: 17, fontWeight: '700', color: colors.text, marginTop: spacing.sm }}>{title}</Text>
    {hint && <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 4 }}>{hint}</Text>}
  </View>
);

export const Chip = ({ label, active, onPress }) => (
  <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
    <Text style={{ color: active ? '#fff' : colors.text, fontWeight: '600' }}>{label}</Text>
  </Pressable>
);

const s = StyleSheet.create({
  btn: { minHeight: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: spacing.lg },
  btnText: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  input: { minHeight: 52, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    backgroundColor: '#fff', paddingHorizontal: spacing.md, fontSize: 16, color: colors.text },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, ...shadow },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1,
    borderColor: colors.border, backgroundColor: '#fff', marginRight: 8 },
});
