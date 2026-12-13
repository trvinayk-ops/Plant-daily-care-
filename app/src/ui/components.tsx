import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewStyle, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from './theme';
import { photoUri } from '../services/photos';

export function Screen({ children, scroll = true }: { children: React.ReactNode; scroll?: boolean }) {
  const insets = useSafeAreaInsets();
  const inner = <View style={{ padding: 16, paddingBottom: 32 + insets.bottom, gap: 12, maxWidth: 760, width: '100%', alignSelf: 'center' }}>{children}</View>;
  return <View style={{ flex: 1, backgroundColor: C.bg }}>{scroll ? <ScrollView keyboardShouldPersistTaps="handled">{inner}</ScrollView> : inner}</View>;
}

export function Card({ children, style, tint }: { children: React.ReactNode; style?: ViewStyle; tint?: string }) {
  return <View style={[s.card, tint ? { backgroundColor: tint } : null, style]}>{children}</View>;
}

export function H1({ children }: { children: React.ReactNode }) { return <Text style={s.h1}>{children}</Text>; }
export function H2({ children }: { children: React.ReactNode }) { return <Text style={s.h2}>{children}</Text>; }
export function P({ children, sub, style }: { children: React.ReactNode; sub?: boolean; style?: object }) { return <Text style={[s.p, sub && { color: C.sub }, style]}>{children}</Text>; }

export function Button({ title, onPress, kind = 'primary', small, disabled, loading }: { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger' | 'ghost'; small?: boolean; disabled?: boolean; loading?: boolean }) {
  const bg = kind === 'primary' ? C.green : kind === 'danger' ? C.red : kind === 'ghost' ? 'transparent' : C.greenSoft;
  const fg = kind === 'primary' || kind === 'danger' ? '#fff' : C.green;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }]}>
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, small && { fontSize: 13 }, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Row({ children, style }: { children: React.ReactNode; style?: ViewStyle }) { return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }, style]}>{children}</View>; }

export function Chip({ label, selected, onPress, color }: { label: string; selected?: boolean; onPress?: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, selected && { backgroundColor: color ?? C.green, borderColor: color ?? C.green }]}>
      <Text style={{ color: selected ? '#fff' : C.text, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor="#98A39A" {...props} style={[s.input, props.multiline && { minHeight: 70, textAlignVertical: 'top' }]} />
    </View>
  );
}

export function NumberField({ label, value, onChange, suffix = 'days' }: { label: string; value: number; onChange: (n: number) => void; suffix?: string }) {
  return (
    <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
      <Text style={[s.p, { flex: 1 }]}>{label}</Text>
      <Button small kind="secondary" title="−" onPress={() => onChange(Math.max(0, value - 1))} />
      <Text style={[s.p, { minWidth: 64, textAlign: 'center' }]}>{value === 0 ? 'off' : `${value} ${suffix}`}</Text>
      <Button small kind="secondary" title="+" onPress={() => onChange(value + 1)} />
    </Row>
  );
}

export function PlantPhoto({ id, size = 56, style }: { id?: string; size?: number; style?: object }) {
  const [uri, setUri] = useState<string | null>(null);
  useEffect(() => { let on = true; if (id) photoUri(id).then((u) => on && setUri(u)); else setUri(null); return () => { on = false; }; }, [id]);
  if (!uri) return <View style={[{ width: size, height: size, borderRadius: 12, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' }, style]}><Text style={{ fontSize: size / 2.4 }}>🪴</Text></View>;
  return <Image source={{ uri }} style={[{ width: size, height: size, borderRadius: 12 }, style]} />;
}

export function Badge({ text, color = C.green, soft = C.greenSoft }: { text: string; color?: string; soft?: string }) {
  return <View style={{ backgroundColor: soft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ color, fontSize: 12, fontWeight: '600' }}>{text}</Text></View>;
}

export function Empty({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}><Text style={{ fontSize: 36 }}>🌱</Text><H2>{title}</H2>{body ? <P sub style={{ textAlign: 'center' }}>{body}</P> : null}{children}</Card>;
}

export function KV({ k, v }: { k: string; v?: string | null }) {
  if (!v) return null;
  return <View style={{ gap: 2 }}><Text style={s.label}>{k}</Text><Text style={s.p}>{v}</Text></View>;
}

export const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 16, padding: 14, gap: 8, borderWidth: 1, borderColor: C.line },
  h1: { fontSize: 24, fontWeight: '700', color: C.text },
  h2: { fontSize: 17, fontWeight: '700', color: C.text },
  p: { fontSize: 15, color: C.text, lineHeight: 21 },
  label: { fontSize: 12, color: C.sub, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10 },
  btnText: { fontSize: 15, fontWeight: '600' },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, fontSize: 15, backgroundColor: '#fff', color: C.text },
});
