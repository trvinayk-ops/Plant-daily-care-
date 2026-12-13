import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { useGarden } from '../../store/store';
import { nextDue } from '../../core/schedule';
import { prettyDate, today } from '../../core/dates';
import { Badge, Button, Card, Chip, Empty, P, PlantPhoto, Row, Screen } from '../../ui/components';
import { C } from '../../ui/theme';

export default function Plants() {
  const plants = useGarden((s) => s.plants);
  const spots = useGarden((s) => s.spots);
  const diagnoses = useGarden((s) => s.diagnoses);
  const [spot, setSpot] = useState<string | 'all'>('all');
  const d = today();
  const list = plants.filter((p) => !p.archived && (spot === 'all' || p.spotId === spot)).sort((a, b) => a.nickname.localeCompare(b.nickname));
  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <P sub>{plants.length} plant{plants.length === 1 ? '' : 's'}</P>
        <Row><Button small kind="secondary" title="Import from Claude" onPress={() => router.push('/import')} /><Button small title="+ Add" onPress={() => router.push('/add')} /></Row>
      </Row>
      {spots.length ? <Row><Chip label="All" selected={spot === 'all'} onPress={() => setSpot('all')} />{spots.map((s) => <Chip key={s.id} label={s.name} selected={spot === s.id} onPress={() => setSpot(s.id)} />)}</Row> : null}
      {!list.length ? <Empty title="No plants yet" body="Add one with the + button or import a file from Claude." /> : null}
      {list.map((p) => {
        const water = nextDue(p, 'water', d);
        const sick = diagnoses.some((x) => x.plantId === p.id && !x.resolved);
        return (
          <Link key={p.id} href={`/plant/${p.id}`} asChild>
            <Pressable>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <PlantPhoto id={p.photoIds[0]} size={60} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: C.text }}>{p.nickname}</Text>
                  <Text style={{ color: C.sub, fontSize: 13 }}>{p.care.commonName}{p.care.scientificName ? ` · ${p.care.scientificName}` : ''}</Text>
                  <Row>
                    {water ? <Badge text={`💧 ${prettyDate(water, d)}`} color={C.blue} soft={C.blueSoft} /> : null}
                    {sick ? <Badge text="🩺 needs care" color={C.red} soft={C.redSoft} /> : null}
                    {p.care.toxicToPets ? <Badge text="🐾 toxic to pets" color={C.amber} soft={C.amberSoft} /> : null}
                  </Row>
                </View>
              </Card>
            </Pressable>
          </Link>
        );
      })}
    </Screen>
  );
}
