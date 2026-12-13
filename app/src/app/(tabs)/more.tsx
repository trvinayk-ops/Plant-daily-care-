import { Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useGarden } from '../../store/store';
import { indianSeason, seasonLabel } from '../../core/season';
import { SEASON_TIPS } from '../../data/tips';
import { today } from '../../core/dates';
import { Card, H2, P, Screen } from '../../ui/components';
import { C } from '../../ui/theme';

const ITEMS = [
  { href: '/import', emoji: '✨', title: 'Import from Claude', body: 'Add or update plants from a Claude file' },
  { href: '/spots', emoji: '📍', title: 'Balcony spots', body: 'Name spots, set sun hours, get light warnings' },
  { href: '/supplies', emoji: '🛒', title: 'Supplies & shopping list', body: 'Cocopeat, vermicompost, neem oil…' },
  { href: '/vacation', emoji: '🧳', title: 'Vacation plan', body: 'Care checklist for a neighbour or help' },
  { href: '/settings', emoji: '⚙️', title: 'Settings & Google Drive backup', body: 'City, reminders, backup and restore' },
] as const;

export default function More() {
  const supplies = useGarden((s) => s.supplies);
  const low = supplies.filter((s) => s.qty <= s.lowAt);
  const season = indianSeason(today());
  return (
    <Screen>
      {ITEMS.map((i) => (
        <Link key={i.href} href={i.href} asChild>
          <Pressable>
            <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Text style={{ fontSize: 26 }}>{i.emoji}</Text>
              <View style={{ flex: 1 }}><H2>{i.title}</H2><P sub>{i.href === '/supplies' && low.length ? `Running low: ${low.map((x) => x.name).join(', ')}` : i.body}</P></View>
            </Card>
          </Pressable>
        </Link>
      ))}
      <Card tint={C.greenSoft}>
        <H2>{seasonLabel[season]} checklist</H2>
        {SEASON_TIPS[season].map((t) => <P key={t}>• {t}</P>)}
      </Card>
    </Screen>
  );
}
