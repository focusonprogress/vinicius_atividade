import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { subscribeSales } from '../services/db';
import { Card, Chip, Empty } from '../components/ui';
import { BarChart, Donut, RankBars, Kpi } from '../components/Charts';
import { colors, spacing, brl } from '../theme';

const PAY = { dinheiro: 'Dinheiro', pix: 'Pix', cartao: 'Cartão' };
const DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const sameDay = (a, b) => a.toDateString() === b.toDateString();

export default function DashboardScreen() {
  const { user, profile } = useAuth();
  const { width } = useWindowDimensions();
  const [range, setRange] = useState(7);
  const [sales, setSales] = useState([]);

  useEffect(() => {
    const since = new Date(); since.setDate(since.getDate() - (range - 1)); since.setHours(0, 0, 0, 0);
    return subscribeSales(user.uid, since, setSales);
  }, [user.uid, range]);

  const d = useMemo(() => {
    const total = sales.reduce((s, x) => s + x.total, 0);
    const today = new Date();
    const todayTotal = sales.filter((x) => sameDay(x.date, today)).reduce((s, x) => s + x.total, 0);
    const byDay = Array.from({ length: Math.min(range, 7) }, (_, i) => {
      const day = new Date(); day.setDate(day.getDate() - (Math.min(range, 7) - 1 - i));
      return {
        label: DAYS[day.getDay()],
        value: sales.filter((x) => sameDay(x.date, day)).reduce((s, x) => s + x.total, 0),
      };
    });
    const pay = {}; const prod = {};
    sales.forEach((x) => {
      pay[x.payment] = (pay[x.payment] || 0) + x.total;
      x.items.forEach((i) => { prod[i.name] = (prod[i.name] || 0) + i.qty; });
    });
    return {
      total, todayTotal, byDay, count: sales.length, ticket: sales.length ? total / sales.length : 0,
      pay: Object.entries(pay).map(([k, v]) => ({ label: PAY[k] || k, value: v })),
      top: Object.entries(prod).map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value).slice(0, 5),
    };
  }, [sales, range]);

  // Na web a janela pode ser larga: limita a largura do gráfico.
  const cw = Math.min(width, 700) - spacing.md * 4;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: 40, width: '100%', maxWidth: 700, alignSelf: 'center' }}>
        <Text style={{ color: colors.muted }}>Olá, {profile?.name?.split(' ')[0] || ''} 👋</Text>
        <Text style={{ fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: spacing.md }}>
          {profile?.businessName || 'Seu negócio'}
        </Text>

        <View style={{ flexDirection: 'row', marginBottom: spacing.md }}>
          <Chip label="7 dias" active={range === 7} onPress={() => setRange(7)} />
          <Chip label="30 dias" active={range === 30} onPress={() => setRange(30)} />
        </View>

        {sales.length === 0 ? (
          <Card>
            <Empty emoji="📊" title="Nenhuma venda no período"
              hint="Faça sua primeira venda na aba Vender e acompanhe tudo aqui." />
          </Card>
        ) : (
          <>
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
              <Kpi icon="💰" label="Faturamento" value={brl(d.total)} />
              <Kpi icon="📅" label="Hoje" value={brl(d.todayTotal)} tint="#DBEAFE" />
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: spacing.md }}>
              <Kpi icon="🧾" label="Vendas" value={String(d.count)} tint="#FEF3C7" />
              <Kpi icon="🎯" label="Ticket médio" value={brl(d.ticket)} tint="#EDE9FE" />
            </View>

            <Card style={{ marginBottom: spacing.md }}>
              <Text style={h}>Vendas por dia</Text>
              <BarChart data={d.byDay} width={cw} />
            </Card>
            <Card style={{ marginBottom: spacing.md }}>
              <Text style={h}>Formas de pagamento</Text>
              <Donut data={d.pay} />
            </Card>
            <Card>
              <Text style={h}>Mais vendidos</Text>
              <RankBars data={d.top} />
            </Card>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const h = { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 };
