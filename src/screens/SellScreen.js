import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, Modal, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { subscribeProducts, createSale } from '../services/db';
import { Button, Card, Chip, Empty, Input } from '../components/ui';
import { colors, spacing, radius, brl } from '../theme';

export default function SellScreen() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [cat, setCat] = useState('Todos');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [payment, setPayment] = useState('dinheiro');
  const [busy, setBusy] = useState(false);

  useEffect(() => subscribeProducts(user.uid, setProducts), [user.uid]);

  const cats = ['Todos', ...new Set(products.map((p) => p.category))];
  const shown = products.filter((p) => (cat === 'Todos' || p.category === cat) &&
    p.name.toLowerCase().includes(search.toLowerCase()));
  const items = useMemo(() => products.filter((p) => cart[p.id]).map((p) => ({ ...p, qty: cart[p.id] })),
    [products, cart]);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  const add = (p, delta) => {
    const next = (cart[p.id] || 0) + delta;
    if (next > p.stock) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return Alert.alert('Estoque insuficiente', `Restam ${p.stock} de ${p.name}.`);
    }
    Haptics.selectionAsync();
    const c = { ...cart };
    if (next <= 0) delete c[p.id]; else c[p.id] = next;
    setCart(c);
  };

  const finish = async () => {
    setBusy(true);
    try {
      await createSale(user.uid, { items, payment });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCart({}); setOpen(false); Alert.alert('Venda registrada ✅', brl(total));
    } catch { Alert.alert('Erro ao registrar a venda'); }
    setBusy(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={{ padding: spacing.md, paddingBottom: 0 }}>
        <Text style={{ fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: spacing.md }}>Nova venda</Text>
        <Input value={search} onChangeText={setSearch} placeholder="🔍 Buscar produto" style={{ minHeight: 46 }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.sm }}>
          {cats.map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} />)}
        </ScrollView>
      </View>

      <FlatList
        data={shown} keyExtractor={(p) => p.id} numColumns={2}
        columnWrapperStyle={{ gap: 12 }} contentContainerStyle={{ padding: spacing.md, gap: 12, paddingBottom: 120 }}
        ListEmptyComponent={<Empty title="Nenhum produto" hint="Cadastre produtos na aba Produtos para começar a vender." />}
        renderItem={({ item: p }) => {
          const q = cart[p.id] || 0; const out = p.stock <= 0;
          return (
            <Pressable disabled={out} onPress={() => add(p, 1)} style={{ flex: 1, opacity: out ? 0.45 : 1 }}>
              <Card style={[{ minHeight: 110 }, q > 0 && { borderWidth: 2, borderColor: colors.primary }]}>
                <Text style={{ fontWeight: '700', color: colors.text, fontSize: 15 }} numberOfLines={2}>{p.name}</Text>
                <Text style={{ color: colors.primaryDark, fontWeight: '800', fontSize: 17, marginTop: 4 }}>{brl(p.price)}</Text>
                <Text style={{ color: p.stock <= 5 ? colors.danger : colors.muted, fontSize: 12, marginTop: 2 }}>
                  {out ? 'Sem estoque' : `${p.stock} em estoque`}
                </Text>
                {q > 0 && (
                  <View style={{ position: 'absolute', top: 10, right: 10, backgroundColor: colors.primary,
                    borderRadius: 12, minWidth: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#fff', fontWeight: '800' }}>{q}</Text>
                  </View>
                )}
              </Card>
            </Pressable>
          );
        }}
      />

      {count > 0 && (
        <View style={{ position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md }}>
          <Button title={`Ver carrinho · ${count} ${count === 1 ? 'item' : 'itens'} · ${brl(total)}`}
            onPress={() => setOpen(true)} />
        </View>
      )}

      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
          <ScrollView contentContainerStyle={{ padding: spacing.md }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: spacing.md }}>Carrinho</Text>
            {items.map((i) => (
              <Card key={i.id} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: colors.text }}>{i.name}</Text>
                  <Text style={{ color: colors.muted }}>{brl(i.price)} · {brl(i.price * i.qty)}</Text>
                </View>
                <Stepper onMinus={() => add(i, -1)} onPlus={() => add(i, 1)} qty={i.qty} />
              </Card>
            ))}
            <Text style={{ fontWeight: '700', color: colors.muted, marginVertical: spacing.sm }}>Pagamento</Text>
            <View style={{ flexDirection: 'row', marginBottom: spacing.md }}>
              {[['dinheiro', '💵 Dinheiro'], ['pix', '⚡ Pix'], ['cartao', '💳 Cartão']].map(([k, l]) => (
                <Chip key={k} label={l} active={payment === k} onPress={() => setPayment(k)} />
              ))}
            </View>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: spacing.md }}>
              Total {brl(total)}
            </Text>
            <Button title="Finalizar venda" onPress={finish} loading={busy} disabled={!count} />
            <Button title="Voltar" variant="ghost" onPress={() => setOpen(false)} style={{ marginTop: 10 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const Stepper = ({ onMinus, onPlus, qty }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    {[['-', onMinus], [qty, null], ['+', onPlus]].map(([t, fn], i) => fn
      ? (
        <Pressable key={i} onPress={fn} style={{ width: 40, height: 40, borderRadius: radius.sm,
          backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: colors.primaryDark }}>{t}</Text>
        </Pressable>
      )
      : <Text key={i} style={{ width: 32, textAlign: 'center', fontWeight: '700', fontSize: 16 }}>{t}</Text>)}
  </View>
);
