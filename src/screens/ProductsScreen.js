import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, Modal, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { subscribeProducts, saveProduct, removeProduct } from '../services/db';
import { Button, Card, Empty, Input } from '../components/ui';
import { colors, spacing, brl } from '../theme';

const blank = { name: '', price: '', stock: '', category: '' };
const num = (v) => parseFloat(String(v).replace(',', '.'));

export default function ProductsScreen() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => subscribeProducts(user.uid, setProducts), [user.uid]);

  const edit = (p) => setForm({
    id: p.id, name: p.name, price: String(p.price), stock: String(p.stock), category: p.category,
  });
  const save = async () => {
    const price = num(form.price), stock = parseInt(form.stock || '0', 10);
    if (!form.name.trim() || isNaN(price) || price < 0) return Alert.alert('Informe nome e preço válidos');
    setBusy(true);
    try {
      await saveProduct(user.uid, {
        ...form, name: form.name.trim(), category: form.category.trim(), price, stock: isNaN(stock) ? 0 : stock,
      });
      setForm(null);
    } catch { Alert.alert('Erro ao salvar'); }
    setBusy(false);
  };
  const del = () => Alert.alert('Excluir produto?', form.name, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir', style: 'destructive', onPress: async () => { await removeProduct(user.uid, form.id); setForm(null); } },
  ]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md }}>
        <Text style={{ fontSize: 26, fontWeight: '800', color: colors.text }}>Produtos</Text>
        <Button title="+ Novo" onPress={() => setForm(blank)} style={{ minHeight: 42 }} />
      </View>
      <FlatList
        data={products} keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: spacing.md, paddingTop: 0, gap: 10 }}
        ListEmptyComponent={<Empty emoji="📦" title="Nenhum produto ainda" hint={'Toque em "+ Novo" para cadastrar o primeiro.'} />}
        renderItem={({ item: p }) => (
          <Pressable onPress={() => edit(p)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', fontSize: 16, color: colors.text }}>{p.name}</Text>
                <Text style={{ color: colors.muted, marginTop: 2 }}>{p.category} · {p.stock} un.</Text>
              </View>
              <Text style={{ fontWeight: '800', color: colors.primaryDark, fontSize: 16 }}>{brl(p.price)}</Text>
            </Card>
          </Pressable>
        )}
      />
      <Modal visible={!!form} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setForm(null)}>
        {form && (
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
            <ScrollView contentContainerStyle={{ padding: spacing.md }} keyboardShouldPersistTaps="handled">
              <Text style={{ fontSize: 22, fontWeight: '800', marginBottom: spacing.md }}>
                {form.id ? 'Editar produto' : 'Novo produto'}
              </Text>
              <Input label="Nome" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} />
              <Input label="Preço (R$)" value={form.price} onChangeText={(v) => setForm({ ...form, price: v })}
                keyboardType="decimal-pad" />
              <Input label="Estoque" value={form.stock} onChangeText={(v) => setForm({ ...form, stock: v })}
                keyboardType="number-pad" />
              <Input label="Categoria" value={form.category} onChangeText={(v) => setForm({ ...form, category: v })}
                placeholder="Ex.: Bebidas" />
              <Button title="Salvar" onPress={save} loading={busy} />
              {form.id && <Button title="Excluir" variant="danger" onPress={del} style={{ marginTop: 10 }} />}
              <Button title="Cancelar" variant="ghost" onPress={() => setForm(null)} style={{ marginTop: 10 }} />
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
}
