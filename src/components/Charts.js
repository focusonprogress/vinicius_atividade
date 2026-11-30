import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Rect, Circle, G, Text as SvgText } from 'react-native-svg';
import { colors, chartColors, brl } from '../theme';

// Barras: data = [{ label, value }]
export function BarChart({ data, width = 300, height = 150 }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const bw = width / data.length;
  const ch = height - 22;
  return (
    <Svg width={width} height={height}>
      {data.map((d, i) => {
        const h = Math.max((d.value / max) * (ch - 14), d.value > 0 ? 4 : 0);
        const x = i * bw + bw * 0.2;
        return (
          <G key={i}>
            <Rect x={x} y={ch - h} width={bw * 0.6} height={h} rx={6}
              fill={i === data.length - 1 ? colors.primary : '#86EFAC'} />
            <SvgText x={x + bw * 0.3} y={height - 6} fontSize={11} fill={colors.muted} textAnchor="middle">
              {d.label}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

// Rosca: data = [{ label, value }]
// O deslocamento c/4 - acumulado faz a rosca começar no topo (sem usar rotation/origin, que dá aviso na web).
export function Donut({ data, size = 130, stroke = 22 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Svg width={size} height={size}>
        <G>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.border} strokeWidth={stroke} fill="none" />
          {total > 0 && data.map((d, i) => {
            const len = (d.value / total) * c;
            const el = (
              <Circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke={chartColors[i % chartColors.length]} strokeWidth={stroke}
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={c / 4 - offset} />
            );
            offset += len;
            return el;
          })}
        </G>
      </Svg>
      <View style={{ flex: 1, marginLeft: 16 }}>
        {data.map((d, i) => (
          <View key={d.label} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5,
              backgroundColor: chartColors[i % chartColors.length], marginRight: 8 }} />
            <Text style={{ flex: 1, color: colors.text }} numberOfLines={1}>{d.label}</Text>
            <Text style={{ color: colors.muted, fontWeight: '600' }}>
              {total ? Math.round((d.value / total) * 100) : 0}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// Ranking horizontal: data = [{ label, value }]
export function RankBars({ data, money }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return data.map((d, i) => (
    <View key={d.label} style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
        <Text style={{ color: colors.text, fontWeight: '600' }} numberOfLines={1}>{i + 1}. {d.label}</Text>
        <Text style={{ color: colors.muted }}>{money ? brl(d.value) : `${d.value} un.`}</Text>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.border }}>
        <View style={{ height: 8, borderRadius: 4, width: `${(d.value / max) * 100}%`,
          backgroundColor: chartColors[i % chartColors.length] }} />
      </View>
    </View>
  ));
}

export function Kpi({ icon, label, value, tint = colors.primarySoft }) {
  return (
    <View style={{ flex: 1, backgroundColor: tint, borderRadius: 20, padding: 14 }}>
      <Text style={{ fontSize: 22 }}>{icon}</Text>
      <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 6 }}
        numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{label}</Text>
    </View>
  );
}
