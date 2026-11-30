import React, { useState } from 'react';
import { Text, ScrollView, KeyboardAvoidingView, Platform, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/ui';
import { colors, spacing } from '../theme';

const msg = (e) => ({
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
  'auth/weak-password': 'A senha precisa ter ao menos 6 caracteres.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
}[e.code] || 'Algo deu errado. Tente novamente.');

function Shell({ title, subtitle, children }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, flexGrow: 1, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled">
          <Text style={{ fontSize: 44 }}>🛒</Text>
          <Text style={{ fontSize: 30, fontWeight: '800', color: colors.text, marginTop: 8 }}>{title}</Text>
          <Text style={{ color: colors.muted, marginBottom: spacing.lg, marginTop: 4 }}>{subtitle}</Text>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function LoginScreen({ navigation }) {
  const { login, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (!email || !pass) return Alert.alert('Preencha e-mail e senha');
    setBusy(true);
    try { await login(email, pass); } catch (e) { Alert.alert('Não foi possível entrar', msg(e)); }
    setBusy(false);
  };
  const forgot = async () => {
    if (!email) return Alert.alert('Informe seu e-mail acima');
    try { await resetPassword(email); Alert.alert('Enviamos um link para redefinir a senha.'); }
    catch (e) { Alert.alert(msg(e)); }
  };
  return (
    <Shell title="Bem-vindo de volta" subtitle="Entre para gerenciar as vendas do seu negócio.">
      <Input label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none"
        keyboardType="email-address" placeholder="voce@email.com" />
      <Input label="Senha" value={pass} onChangeText={setPass} secureTextEntry placeholder="******" />
      <Button title="Entrar" onPress={go} loading={busy} />
      <Pressable onPress={forgot} style={{ padding: 14, alignItems: 'center' }}>
        <Text style={{ color: colors.muted }}>Esqueci minha senha</Text>
      </Pressable>
      <Button title="Criar conta" variant="ghost" onPress={() => navigation.navigate('Register')} />
    </Shell>
  );
}

export function RegisterScreen() {
  const { register } = useAuth();
  const [f, setF] = useState({ name: '', businessName: '', email: '', pass: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const go = async () => {
    if (!f.name || !f.businessName || !f.email || !f.pass) return Alert.alert('Preencha todos os campos');
    setBusy(true);
    try { await register(f); } catch (e) { Alert.alert('Não foi possível cadastrar', msg(e)); }
    setBusy(false);
  };
  return (
    <Shell title="Crie sua conta" subtitle="Leva menos de um minuto.">
      <Input label="Seu nome" value={f.name} onChangeText={set('name')} />
      <Input label="Nome do negócio" value={f.businessName} onChangeText={set('businessName')}
        placeholder="Ex.: Mercearia do Zé" />
      <Input label="E-mail" value={f.email} onChangeText={set('email')} autoCapitalize="none"
        keyboardType="email-address" />
      <Input label="Senha" value={f.pass} onChangeText={set('pass')} secureTextEntry
        placeholder="Mínimo 6 caracteres" />
      <Button title="Cadastrar" onPress={go} loading={busy} />
    </Shell>
  );
}
