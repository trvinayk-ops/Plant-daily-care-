import { useState } from 'react';
import { Alert, Linking, Platform, ScrollView, Switch, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useGarden } from '../../store/store';
import { nextDue, TASK_LABELS, TASK_ORDER } from '../../core/schedule';
import { careSeason, indianSeason, seasonLabel } from '../../core/season';
import { prettyDate, today } from '../../core/dates';
import type { CareProfile, TaskType } from '../../core/types';
import { getPhoto } from '../../services/camera';
import { LIGHT_LABEL } from '../../data/defaults';
import { Badge, Button, Card, Chip, Field, H1, H2, KV, NumberField, P, PlantPhoto, Row, Screen } from '../../ui/components';
import { C, TASK_STYLE } from '../../ui/theme';

const MATCH_NOTE: Record<CareProfile['matchLevel'], string> = {
  species: 'Care plan for this exact plant.',
  genus: 'Care plan based on a close relative; please review.',
  family: 'General care for its plant family; please review the schedule.',
  generic: 'General care only; adjust the schedule or import Claude’s care file.',
  manual: 'General care only; adjust the schedule or import Claude’s care file.',
};

function confirm(msg: string, ok: () => void) {
  if (Platform.OS === 'web') { if (globalThis.confirm?.(msg)) ok(); return; }
  Alert.alert('Please confirm', msg, [{ text: 'Cancel', style: 'cancel' }, { text: 'Yes', style: 'destructive', onPress: ok }]);
}

export default function PlantDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plant = useGarden((s) => s.plants.find((p) => p.id === id));
  const spots = useGarden((s) => s.spots);
  const logs = useGarden((s) => s.logs);
  const diagnoses = useGarden((s) => s.diagnoses);
  const { updatePlant, deletePlant, markDone, addNote, addPlantPhoto, resolveDiagnosis } = useGarden.getState();
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState('');
  const [photoIdx, setPhotoIdx] = useState(0);
  if (!plant) return <Screen><P>Plant not found.</P></Screen>;

  const d = today(); const season = careSeason(d);
  const c = plant.care;
  const spot = spots.find((s) => s.id === plant.spotId);
  const lightWarn = spot && plant.outdoor && (spot.sunHours < c.sunHours[0] ? `This spot gets about ${spot.sunHours} h of sun; it prefers ${c.sunHours[0]}+ h.` : spot.sunHours > c.sunHours[1] + 2 ? `This spot gets about ${spot.sunHours} h of sun; it prefers at most ${c.sunHours[1]} h of direct sun. Consider shade in summer.` : null);
  const setCare = (patch: Partial<CareProfile>) => updatePlant(plant.id, { care: { ...c, ...patch } });
  const myLogs = logs.filter((l) => l.plantId === plant.id).slice().reverse().slice(0, 30);
  const myDx = diagnoses.filter((x) => x.plantId === plant.id).slice().reverse();

  return (
    <Screen>
      <Stack.Screen options={{ title: plant.nickname }} />
      {plant.photoIds.length ? (
        <View style={{ gap: 6 }}>
          <PlantPhoto id={plant.photoIds[photoIdx] ?? plant.photoIds[0]} size={320} style={{ width: '100%', height: 260 }} />
          {plant.photoIds.length > 1 ? <ScrollView horizontal contentContainerStyle={{ gap: 6 }}>{plant.photoIds.map((p, i) => <Text key={p} onPress={() => setPhotoIdx(i)}><PlantPhoto id={p} size={52} /></Text>)}</ScrollView> : null}
        </View>
      ) : null}
      <View style={{ gap: 4 }}>
        <H1>{plant.nickname}</H1>
        <P sub>{c.commonName}{c.scientificName ? ` · ${c.scientificName}` : ''}{c.family ? ` · ${c.family}` : ''}</P>
        <Row>
          {spot ? <Badge text={`📍 ${spot.name}`} /> : null}
          <Badge text={plant.outdoor ? '🌤️ Outdoor' : '🏠 Indoor'} />
          {c.toxicToPets ? <Badge text="🐾 Toxic to pets" color={C.amber} soft={C.amberSoft} /> : c.toxicToPets === false ? <Badge text="🐾 Pet safe" /> : null}
        </Row>
      </View>
      {lightWarn ? <Card tint={C.amberSoft}><P>☀️ {lightWarn}</P></Card> : null}
      <Row>
        {Platform.OS !== 'web' ? <Button small title="📷 Add photo" onPress={async () => { const p = await getPhoto('camera'); if (p) await addPlantPhoto(plant.id, p); }} /> : null}
        <Button small kind="secondary" title="🖼️ Add from gallery" onPress={async () => { const p = await getPhoto('library'); if (p) await addPlantPhoto(plant.id, p); }} />
        <Button small kind="secondary" title="🩺 Diagnose" onPress={() => router.push({ pathname: '/diagnose', params: { plantId: plant.id } })} />
      </Row>

      <Card>
        <H2>Schedule ({seasonLabel[indianSeason(d)]})</H2>
        {TASK_ORDER.filter((t) => t !== 'check').map((t) => {
          const due = nextDue(plant, t, d);
          return (
            <Row key={t} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 6, flexWrap: 'nowrap' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '600', color: C.text }}>{TASK_STYLE[t].emoji} {TASK_LABELS[t]}</Text>
                <Text style={{ color: C.sub, fontSize: 13 }}>{due ? `Next: ${prettyDate(due, d)}` : 'Not scheduled'}{plant.lastDone[t] ? ` · last ${prettyDate(plant.lastDone[t]!, d)}` : ''}</Text>
              </View>
              <Button small kind="secondary" title="Done today" onPress={() => markDone(plant.id, t as TaskType)} />
            </Row>
          );
        })}
        {plant.extraTasks.map((x) => <P key={x.id} sub>➕ {x.label}: every {x.everyDays} days until {prettyDate(x.until, d)}</P>)}
        <Button small kind="ghost" title={editing ? 'Close schedule editor' : 'Edit schedule'} onPress={() => setEditing(!editing)} />
        {editing ? (
          <View style={{ gap: 8 }}>
            <NumberField label="Water in summer" value={c.water.summer} onChange={(n) => setCare({ water: { ...c.water, summer: Math.max(1, n) } })} />
            <NumberField label="Water in monsoon" value={c.water.monsoon} onChange={(n) => setCare({ water: { ...c.water, monsoon: Math.max(1, n) } })} />
            <NumberField label="Water in winter" value={c.water.winter} onChange={(n) => setCare({ water: { ...c.water, winter: Math.max(1, n) } })} />
            <NumberField label="Manure / feed" value={c.fertilize.everyDays} onChange={(n) => setCare({ fertilize: { ...c.fertilize, everyDays: n } })} />
            <NumberField label="Pest spray" value={c.pest.everyDays} onChange={(n) => setCare({ pest: { ...c.pest, everyDays: n } })} />
            <NumberField label="Leaf cleaning" value={c.clean?.everyDays ?? 0} onChange={(n) => setCare({ clean: n ? { everyDays: n, howTo: c.clean?.howTo ?? 'Wipe leaves with a damp cloth.' } : null })} />
            <NumberField label="Pruning" value={c.prune.everyDays} onChange={(n) => setCare({ prune: { ...c.prune, everyDays: n } })} />
            <NumberField label="Repotting" value={c.repot.everyDays} onChange={(n) => setCare({ repot: { ...c.repot, everyDays: n } })} />
            <Row style={{ justifyContent: 'space-between' }}><P>Pause feeding in winter</P><Switch value={c.fertilize.pauseInWinter} onValueChange={(v) => setCare({ fertilize: { ...c.fertilize, pauseInWinter: v } })} /></Row>
            <Row style={{ justifyContent: 'space-between' }}><P>Outdoors</P><Switch value={plant.outdoor} onValueChange={(v) => updatePlant(plant.id, { outdoor: v })} /></Row>
            <Field label="Nickname" value={plant.nickname} onChangeText={(t) => updatePlant(plant.id, { nickname: t })} />
            {spots.length ? <Row>{spots.map((s) => <Chip key={s.id} label={s.name} selected={plant.spotId === s.id} onPress={() => updatePlant(plant.id, { spotId: plant.spotId === s.id ? undefined : s.id })} />)}</Row> : null}
          </View>
        ) : null}
      </Card>

      {myDx.length ? (
        <Card tint={myDx.some((x) => !x.resolved) ? C.redSoft : undefined}>
          <H2>🩺 Health</H2>
          {myDx.map((x) => (
            <View key={x.id} style={{ gap: 4, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 6 }}>
              <Text style={{ fontWeight: '700', color: C.text }}>{x.issues[0]?.name ?? 'Diagnosis'} {x.resolved ? '✅' : ''}</Text>
              <P sub>{prettyDate(x.date, d)}{x.source === 'claude' ? ' · from Claude' : ''}{x.resolved ? '' : ` · re-check ${prettyDate(x.followUpOn, d)}`}</P>
              {x.note ? <P>{x.note}</P> : null}
              {x.issues[0] ? <>
                {x.issues[0].actions.now.map((a) => <P key={a}>• {a}</P>)}
                {x.issues[0].actions.week.map((a) => <P key={a} sub>• This week: {a}</P>)}
              </> : null}
              {!x.resolved ? <Button small kind="secondary" title="Mark as recovered" onPress={() => resolveDiagnosis(x.id)} /> : null}
            </View>
          ))}
        </Card>
      ) : null}

      <Card>
        <H2>Care sheet</H2>
        <P sub>{MATCH_NOTE[c.matchLevel]}</P>
        {c.summary ? <P>{c.summary}</P> : null}
        <KV k="Light" v={`${LIGHT_LABEL[c.light]} · ideal ${c.sunHours[0]} to ${c.sunHours[1]} h direct sun`} />
        <KV k="Environment" v={c.environment} />
        <KV k="Temperature / humidity" v={`${c.temperature} · ${c.humidity}`} />
        <KV k="Potting mix (soil / cocopeat)" v={c.pottingMix} />
        <KV k="Pot" v={c.potSize} />
        <KV k={`Watering (now every ${c.water[season]} days)`} v={`Summer ${c.water.summer} d · Monsoon ${c.water.monsoon} d · Winter ${c.water.winter} d. ${c.water.checkTip} ${c.water.howTo}`} />
        <KV k={`Manure / feed${c.fertilize.everyDays ? ` (every ${c.fertilize.everyDays} days)` : ''}`} v={`${c.fertilize.product}. ${c.fertilize.howTo}${c.fertilize.pauseInWinter ? ' Pause in winter.' : ''}`} />
        <KV k={`Pest control${c.pest.everyDays ? ` (every ${c.pest.everyDays} days)` : ''}`} v={`${c.pest.product}. Watch for: ${c.pest.commonPests.join(', ')}.`} />
        {c.clean ? <KV k={`Leaf cleaning / shampoo (every ${c.clean.everyDays} days)`} v={c.clean.howTo} /> : null}
        <KV k={`Pruning (every ${c.prune.everyDays} days)`} v={c.prune.howTo} />
        <KV k={`Repotting${c.repot.everyDays ? ` (about every ${Math.round(c.repot.everyDays / 30)} months)` : ' (seasonal plant, no repotting)'}`} v={c.repot.howTo} />
        {c.tips.length ? <KV k="Tips" v={c.tips.map((t) => '• ' + t).join('\n')} /> : null}
        {c.sources.filter((s) => s.url).map((s) => <Text key={s.url} style={{ color: C.blue }} onPress={() => Linking.openURL(s.url)}>🔗 {s.title}</Text>)}
      </Card>

      <Card>
        <H2>Journal</H2>
        <Row style={{ flexWrap: 'nowrap' }}><View style={{ flex: 1 }}><Field label="Add a note" value={note} onChangeText={setNote} placeholder="New leaf! Moved to the railing…" /></View></Row>
        <Button small kind="secondary" title="Save note" disabled={!note.trim()} onPress={() => { addNote(plant.id, note.trim()); setNote(''); }} />
        {myLogs.map((l) => (
          <Row key={l.id} style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            {l.photoId ? <PlantPhoto id={l.photoId} size={36} /> : null}
            <P><Text style={{ color: C.sub }}>{prettyDate(l.date, d)} · </Text>{l.type in TASK_LABELS ? `${TASK_STYLE[l.type]?.emoji ?? ''} ${TASK_LABELS[l.type as TaskType]} (${l.action})` : l.type === 'diagnosis' ? '🩺 Diagnosis' : l.type === 'photo' ? '📷 Photo' : '📝'} {l.note ?? ''}</P>
          </Row>
        ))}
      </Card>

      <Button kind="danger" title="Delete plant" onPress={() => confirm(`Delete ${plant.nickname} and its history?`, () => { deletePlant(plant.id); router.back(); })} />
    </Screen>
  );
}
