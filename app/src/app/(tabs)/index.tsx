import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { useGarden } from '../../store/store';
import { useToday } from '../../store/hooks';
import { groupByType, TASK_LABELS } from '../../core/schedule';
import { indianSeason, seasonLabel } from '../../core/season';
import { prettyDate } from '../../core/dates';
import { tipOfTheDay } from '../../data/tips';
import type { TodayTask } from '../../core/types';
import { Badge, Button, Card, Empty, H1, H2, P, PlantPhoto, Row, Screen } from '../../ui/components';
import { C, TASK_STYLE } from '../../ui/theme';

export default function Today() {
  const { date, adj, tasks, postponed, upcoming } = useToday();
  const plants = useGarden((s) => s.plants);
  const complete = useGarden((s) => s.completeTask);
  const hydrated = useGarden((s) => s.hydrated);
  const drive = useGarden((s) => s.settings.drive);
  const city = useGarden((s) => s.settings.city);
  const [showUpcoming, setShowUpcoming] = useState(false);
  const season = indianSeason(date);
  const groups = groupByType(tasks);
  const photoOf = (id: string) => plants.find((p) => p.id === id)?.photoIds[0];
  const dateLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  if (!hydrated) return <Screen><P sub>Loading…</P></Screen>;

  return (
    <Screen>
      <View>
        <P sub>{dateLabel} · {seasonLabel[season]}</P>
        <H1>{tasks.length ? `${tasks.length} thing${tasks.length > 1 ? 's' : ''} to do today` : plants.length ? 'All done for today 🎉' : 'Welcome to Balcony Garden'}</H1>
      </View>

      {adj?.reason || adj?.maxTemp != null ? (
        <Card tint={adj?.postponeOutdoorWater ? C.blueSoft : adj?.shortenWaterBy ? C.amberSoft : undefined}>
          <P>{adj?.postponeOutdoorWater ? '🌧️ ' : adj?.shortenWaterBy ? '🔥 ' : '⛅ '}
            {adj?.reason ?? `${city ?? 'Weather'}: up to ${adj?.maxTemp?.toFixed(0)}°C, ${adj?.rainToday.toFixed(0)} mm rain expected`}
            {adj?.postponeOutdoorWater ? '. Outdoor watering is postponed.' : adj?.shortenWaterBy ? '. Outdoor plants get water a day earlier.' : ''}</P>
        </Card>
      ) : null}

      {drive.lastError ? <Pressable onPress={() => router.push('/settings')}><Card tint={C.redSoft}><P>⚠️ Backup: {drive.lastError}</P></Card></Pressable> : null}

      {!plants.length ? (
        <Empty title="Add your first plant" body="Take a photo and add it by hand, or upload photos to Claude in your project and import the file it gives you.">
          <Row><Button title="Add a plant" onPress={() => router.push('/add')} /><Button kind="secondary" title="Import from Claude" onPress={() => router.push('/import')} /></Row>
        </Empty>
      ) : null}

      {groups.map((g) => (
        <Card key={g.type}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>{TASK_STYLE[g.type].emoji} {TASK_LABELS[g.type]} ({g.tasks.length})</H2>
            {g.tasks.length > 1 && g.type !== 'check' ? <Button small kind="secondary" title="All done" onPress={() => g.tasks.forEach((t) => complete(t, 'done'))} /> : null}
          </Row>
          {g.tasks.map((t) => <TaskRow key={t.key} t={t} photoId={photoOf(t.plantId)} onAction={(a) => complete(t, a)} />)}
        </Card>
      ))}

      {postponed.length ? (
        <Card tint={C.blueSoft}>
          <H2>🌧️ Watering skipped for rain ({postponed.length})</H2>
          <P sub>{postponed.map((t) => t.plantName).join(', ')}. Check pots under a roof anyway.</P>
        </Card>
      ) : null}

      {plants.length ? (
        <Card>
          <Pressable onPress={() => setShowUpcoming(!showUpcoming)}><H2>📅 Next 3 days ({upcoming.length}) {showUpcoming ? '▲' : '▼'}</H2></Pressable>
          {showUpcoming ? upcoming.map((t) => <P key={t.key}>{TASK_STYLE[t.type].emoji} {t.plantName}: {t.label} <Text style={{ color: C.sub }}>{prettyDate(t.dueOn, date)}</Text></P>) : null}
        </Card>
      ) : null}

      <Card tint={C.greenSoft}><P>💡 {tipOfTheDay(season, date)}</P></Card>
    </Screen>
  );
}

function TaskRow({ t, photoId, onAction }: { t: TodayTask; photoId?: string; onAction: (a: 'done' | 'skipped' | 'snoozed') => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6, borderTopWidth: 1, borderTopColor: C.line }}>
      <Link href={`/plant/${t.plantId}`} asChild><Pressable><PlantPhoto id={photoId} size={44} /></Pressable></Link>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: C.text }}>{t.plantName}</Text>
        <Row>
          {t.extraTaskId ? <Text style={{ color: C.sub, fontSize: 13 }}>{t.label}</Text> : null}
          {t.overdueDays > 0 ? <Badge text={`${t.overdueDays}d overdue`} color={C.red} soft={C.redSoft} /> : null}
          {t.note ? <Text style={{ color: C.sub, fontSize: 12 }}>{t.note}</Text> : null}
        </Row>
      </View>
      <Button small title="Done" onPress={() => onAction('done')} />
      <Button small kind="ghost" title="Later" onPress={() => onAction('snoozed')} />
    </View>
  );
}
