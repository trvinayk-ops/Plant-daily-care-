import { useMemo, useState } from 'react';
import { Image, Platform, Pressable, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useGarden } from '../../store/store';
import { getPhoto } from '../../services/camera';
import { sharePhoto } from '../../services/files';
import { searchLibrary, careFor } from '../../core/match';
import { today } from '../../core/dates';
import type { LibraryPlant } from '../../data/plants';
import { Button, Card, Chip, Field, H2, P, Row, Screen } from '../../ui/components';
import { C } from '../../ui/theme';

export default function Add() {
  const addPlant = useGarden((s) => s.addPlant);
  const spots = useGarden((s) => s.spots);
  const [photo, setPhoto] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<LibraryPlant | null>(null);
  const [nickname, setNickname] = useState('');
  const [outdoor, setOutdoor] = useState(true);
  const [spotId, setSpotId] = useState<string | undefined>();
  const [wateredToday, setWateredToday] = useState(true);
  const [err, setErr] = useState('');
  const results = useMemo(() => searchLibrary(q).slice(0, q ? 8 : 40), [q]);

  async function take(src: 'camera' | 'library') {
    setErr('');
    try { const p = await getPhoto(src); if (p) setPhoto(p); } catch (e) { setErr((e as Error).message); }
  }

  async function save() {
    const d = today();
    const care = picked ? structuredClone(picked.care) : { ...careFor({ commonName: q || 'New plant' }), matchLevel: 'manual' as const };
    const id = await addPlant({
      nickname: nickname.trim() || picked?.care.commonName || q || 'New plant', photoIds: [], spotId, outdoor, addedOn: d, archived: false,
      care, lastDone: wateredToday ? { water: d } : {}, snoozedUntil: {}, extraTasks: [],
    }, photo ?? undefined);
    setPhoto(null); setQ(''); setPicked(null); setNickname('');
    router.push(`/plant/${id}`);
  }

  return (
    <Screen>
      <Card tint={C.greenSoft}>
        <H2>✨ Want Claude to identify it?</H2>
        <P>Take a photo, tap <Text style={{ fontWeight: '700' }}>Share photo</Text>, and upload it to your Claude project. Claude sends back one import file with the name, care plan and health check. Then use <Text style={{ fontWeight: '700' }}>Import from Claude</Text>.</P>
        <Row><Button small kind="secondary" title="Import from Claude" onPress={() => router.push('/import')} /></Row>
      </Card>

      <Card>
        <H2>1. Photo</H2>
        {photo ? <Image source={{ uri: photo }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 12 }} resizeMode="cover" /> : null}
        <Row>
          {Platform.OS !== 'web' ? <Button title="📷 Take photo" onPress={() => take('camera')} /> : null}
          <Button kind="secondary" title="🖼️ Choose photo" onPress={() => take('library')} />
          {photo ? <Button kind="secondary" title="📤 Share photo" onPress={() => sharePhoto(`plant-${Date.now()}.jpg`, photo)} /> : null}
        </Row>
        {err ? <P style={{ color: C.red }}>{err}</P> : null}
      </Card>

      <Card>
        <H2>2. Which plant is it?</H2>
        <Field label="Search (English or Hindi name)" value={q} onChangeText={(t) => { setQ(t); setPicked(null); }} placeholder="e.g. tulsi, money plant, gudhal" />
        <Row>
          {results.map((r) => <Chip key={r.id} label={r.care.commonName} selected={picked?.id === r.id} onPress={() => { setPicked(r); setQ(r.care.commonName); }} />)}
        </Row>
        {!picked && q ? <P sub>Not in the list? Save it anyway with general care, then edit the schedule, or import Claude's care file later.</P> : null}
      </Card>

      <Card>
        <H2>3. Details</H2>
        <Field label="Nickname" value={nickname} onChangeText={setNickname} placeholder={picked?.care.commonName ?? 'e.g. Tulsi by the door'} />
        <Row style={{ justifyContent: 'space-between' }}><P>Outdoors (gets rain and sun)</P><Switch value={outdoor} onValueChange={setOutdoor} /></Row>
        <Row style={{ justifyContent: 'space-between' }}><P>Watered today</P><Switch value={wateredToday} onValueChange={setWateredToday} /></Row>
        {spots.length ? <View style={{ gap: 6 }}><P sub>Spot</P><Row>{spots.map((s) => <Chip key={s.id} label={s.name} selected={spotId === s.id} onPress={() => setSpotId(spotId === s.id ? undefined : s.id)} />)}</Row></View>
          : <Pressable onPress={() => router.push('/spots')}><P sub>Tip: set up balcony spots (sun hours) under More → Spots.</P></Pressable>}
      </Card>
      <Button title="Save plant" onPress={save} disabled={!picked && !q.trim() && !nickname.trim()} />
    </Screen>
  );
}
