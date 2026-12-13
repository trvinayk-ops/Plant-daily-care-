import { useState } from 'react';
import { Switch, View } from 'react-native';
import { useGarden } from '../store/store';
import type { Direction } from '../core/types';
import { newId } from '../core/ids';
import { Button, Card, Chip, Field, H2, NumberField, P, Row, Screen } from '../ui/components';

const DIRS: Direction[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'indoor'];
const HINT: Partial<Record<Direction, string>> = { E: 'gentle morning sun', W: 'hot afternoon sun', S: 'sun most of the day (winter)', N: 'bright shade', SW: 'hot afternoon sun', NE: 'soft morning sun' };

export default function Spots() {
  const spots = useGarden((s) => s.spots);
  const plants = useGarden((s) => s.plants);
  const { upsertSpot, deleteSpot } = useGarden.getState();
  const [name, setName] = useState('');
  return (
    <Screen>
      <P sub>Spots help the app warn you when a plant gets too much or too little sun. Count the hours of direct sun the spot gets on a clear day.</P>
      {spots.map((s) => (
        <Card key={s.id}>
          <Field label="Name" value={s.name} onChangeText={(t) => upsertSpot({ ...s, name: t })} />
          <Row>{DIRS.map((d) => <Chip key={d} label={d} selected={s.direction === d} onPress={() => upsertSpot({ ...s, direction: d, outdoor: d !== 'indoor', sunHours: d === 'indoor' ? 0 : s.sunHours })} />)}</Row>
          {HINT[s.direction] ? <P sub>Facing {s.direction}: {HINT[s.direction]}</P> : null}
          <NumberField label="Direct sun" suffix="hours" value={s.sunHours} onChange={(n) => upsertSpot({ ...s, sunHours: Math.min(12, n) })} />
          <Row style={{ justifyContent: 'space-between' }}><P>Open to rain</P><Switch value={s.outdoor} onValueChange={(v) => upsertSpot({ ...s, outdoor: v })} /></Row>
          <P sub>{plants.filter((p) => p.spotId === s.id).map((p) => p.nickname).join(', ') || 'No plants here yet'}</P>
          <Button small kind="ghost" title="Remove spot" onPress={() => deleteSpot(s.id)} />
        </Card>
      ))}
      <Card>
        <H2>Add a spot</H2>
        <View style={{ gap: 8 }}>
          <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. West balcony railing" />
          <Button title="Add spot" disabled={!name.trim()} onPress={() => { upsertSpot({ id: newId('s_'), name: name.trim(), direction: 'E', sunHours: 4, outdoor: true }); setName(''); }} />
        </View>
      </Card>
    </Screen>
  );
}
