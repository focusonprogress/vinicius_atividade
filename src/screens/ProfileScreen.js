import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/db';
import { Button, Card, Input } from '../components/ui';
import { colors, spacing } from '../theme';

export default function ProfileScreen() {
  const { user, profile, logout } = useAuth();
  const [f, setF] = useState({ name: '', businessName: '', phone: '' });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (profile) setF({ name: profile.name || '', businessName: profile.businessName || '', phone: profile.phone || '' });
  }, [profile]);

  const save = async () => {
    if (!f.name.trim() || !f.businessName.trim()) return Alert.alert('Nome e negócio são obrigatórios');
    setBusy(true);
    try { await updateProfile(user.uid, f); Alert.alert('Perfil atualizado ✅'); }
    catch { Alert.alert('Erro ao salvar'); }
    setBusy(false);
  };
  const initial = (f.name || '?')[0].toUpperCase();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', marginVertical: spacing.lg }}>
          <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.primary,
            alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 36, fontWeight: '800' }}>{initial}</Text>
          </View>
          <Text style={{ fontSize: 20, fontWeight: '800', marginTop: 10, color: colors.text }}>{f.name}</Text>
          <Text style={{ color: colors.muted }}>{user.email}</Text>
        </View>
        <Card>
          <Input label="Seu nome" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
          <Input label="Nome do negócio" value={f.businessName} onChangeText={(v) => setF({ ...f, businessName: v })} />
          <Input label="Telefone / WhatsApp" value={f.phone} onChangeText={(v) => setF({ ...f, phone: v })}
            keyboardType="phone-pad" />
          <Button title="Salvar alterações" onPress={save} loading={busy} />
        </Card>
        <Button title="Sair da conta" variant="danger" style={{ marginTop: spacing.lg }}
          onPress={() => Alert.alert('Sair?', '', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Sair', onPress: logout },
          ])} />
      </ScrollView>
    </SafeAreaView>
  );
}
