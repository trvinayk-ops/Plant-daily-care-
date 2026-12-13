import { useEffect, useMemo, useState } from 'react';
import { Image, Platform, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useGarden } from '../../store/store';
import { getPhoto } from '../../services/camera';
import { sharePhoto } from '../../services/files';
import { SYMPTOMS } from '../../data/issues';
import { rankIssues } from '../../core/symptoms';
import { indianSeason } from '../../core/season';
import { addDays, today } from '../../core/dates';
import { Badge, Button, Card, Chip, Field, H2, P, Row, Screen } from '../../ui/components';
import { C } from '../../ui/theme';

const GROUPS = ['Leaves', 'Stems & roots', 'Pests seen', 'Growth & flowers'] as const;

export default function Diagnose() {
  const params = useLocalSearchParams<{ plantId?: string }>();
  const plants = useGarden((s) => s.plants);
  const { addDiagnosis, addTreatment } = useGarden.getState();
  const [plantId, setPlantId] = useState<string | undefined>(params.plantId);
  const [photo, setPhoto] = useState<string | null>(null);
  const [sym, setSym] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => { if (params.plantId) setPlantId(params.plantId); }, [params.plantId]);
  const d = today();
  const ranked = useMemo(() => rankIssues(sym, { season: indianSeason(d) }), [sym, d]);
  const toggle = (id: string) => { setSaved(null); setSym((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])); };

  async function save(withTreatment: boolean) {
    const top = ranked[0];
    if (!top) return;
    await addDiagnosis({
      plantId, date: d, note: note || undefined, symptoms: sym, photoResults: [], resolved: false, source: 'symptoms',
      followUpOn: addDays(d, top.issue.recheckDays),
      issues: ranked.map((r) => ({ issueId: r.issue.id, name: r.issue.name, score: r.score, actions: r.issue.actions, products: r.issue.products })),
    }, photo ?? undefined);
    if (withTreatment && plantId && top.issue.treatment) addTreatment(plantId, top.issue.treatment);
    setSaved(top.issue.name);
  }

  return (
    <Screen>
      <Card tint={C.greenSoft}>
        <H2>✨ Best results: ask Claude</H2>
        <P>Take a clear photo of the problem (close-up of leaves, stems and the underside), share it to your Claude project and ask “what’s wrong with this plant?”. Claude sends back an import file that adds the diagnosis, actions and follow-up to this plant.</P>
        <Row><Button small kind="secondary" title="Import from Claude" onPress={() => router.push('/import')} /></Row>
      </Card>

      <Card>
        <H2>Which plant?</H2>
        <Row>{plants.filter((p) => !p.archived).map((p) => <Chip key={p.id} label={p.nickname} selected={plantId === p.id} onPress={() => setPlantId(plantId === p.id ? undefined : p.id)} />)}</Row>
        {photo ? <Image source={{ uri: photo }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 12 }} /> : null}
        <Row>
          {Platform.OS !== 'web' ? <Button small title="📷 Photo of problem" onPress={async () => { const p = await getPhoto('camera'); if (p) setPhoto(p); }} /> : null}
          <Button small kind="secondary" title="🖼️ Choose photo" onPress={async () => { const p = await getPhoto('library'); if (p) setPhoto(p); }} />
          {photo ? <Button small kind="secondary" title="📤 Share to Claude" onPress={() => sharePhoto(`problem-${Date.now()}.jpg`, photo)} /> : null}
        </Row>
      </Card>

      <Card>
        <H2>Quick check: what do you see?</H2>
        {GROUPS.map((g) => (
          <View key={g} style={{ gap: 6 }}>
            <Text style={{ color: C.sub, fontWeight: '600' }}>{g}</Text>
            <Row>{SYMPTOMS.filter((s) => s.group === g).map((s) => <Chip key={s.id} label={s.label} selected={sym.includes(s.id)} onPress={() => toggle(s.id)} color={C.amber} />)}</Row>
          </View>
        ))}
        <Field label="Notes (optional)" value={note} onChangeText={setNote} placeholder="e.g. started after heavy rain" multiline />
      </Card>

      {ranked.map((r, i) => (
        <Card key={r.issue.id} tint={i === 0 ? C.amberSoft : undefined}>
          <Row style={{ justifyContent: 'space-between' }}><H2>{i === 0 ? 'Most likely: ' : ''}{r.issue.name}</H2><Badge text={`${Math.round(r.score * 100)}% match`} color={C.amber} soft="#fff" /></Row>
          <Text style={{ fontWeight: '700', color: C.text }}>Do now</Text>{r.issue.actions.now.map((a) => <P key={a}>• {a}</P>)}
          <Text style={{ fontWeight: '700', color: C.text }}>This week</Text>{r.issue.actions.week.map((a) => <P key={a}>• {a}</P>)}
          <Text style={{ fontWeight: '700', color: C.text }}>Prevent</Text>{r.issue.actions.prevent.map((a) => <P key={a} sub>• {a}</P>)}
          {r.issue.products.length ? <P sub>🛒 {r.issue.products.join(' · ')}</P> : null}
        </Card>
      ))}

      {ranked.length ? (
        saved ? <Card tint={C.greenSoft}><P>✅ Saved “{saved}”{plantId ? ' to the plant journal, with a re-check task' : ''}.</P></Card> : (
          <Row>
            <Button title="Save diagnosis" onPress={() => save(false)} />
            {plantId && ranked[0].issue.treatment ? <Button kind="secondary" title={`Save + schedule ${ranked[0].issue.treatment.label}`} onPress={() => save(true)} /> : null}
          </Row>
        )
      ) : <P sub>Tap the symptoms you see to get likely causes and what to do.</P>}
    </Screen>
  );
}
