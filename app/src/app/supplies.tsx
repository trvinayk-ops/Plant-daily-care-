import { useState } from 'react';
import { useGarden } from '../store/store';
import { newId } from '../core/ids';
import { shareText } from '../services/files';
import { Button, Card, Field, H2, NumberField, P, Row, Screen } from '../ui/components';
import { C } from '../ui/theme';

export default function Supplies() {
  const supplies = useGarden((s) => s.supplies);
  const diagnoses = useGarden((s) => s.diagnoses);
  const { upsertSupply, deleteSupply } = useGarden.getState();
  const [name, setName] = useState('');
  const low = supplies.filter((s) => s.qty <= s.lowAt);
  const fromDx = [...new Set(diagnoses.filter((d) => !d.resolved).flatMap((d) => d.issues[0]?.products ?? []))];
  const list = [...low.map((s) => s.name), ...fromDx.filter((p) => !low.some((s) => s.name === p))];
  return (
    <Screen>
      <Card tint={list.length ? C.amberSoft : C.greenSoft}>
        <H2>🛒 Shopping list</H2>
        {list.length ? list.map((x) => <P key={x}>• {x}</P>) : <P sub>Nothing needed right now.</P>}
        {list.length ? <Button small kind="secondary" title="Share list" onPress={() => shareText('garden-shopping-list.txt', 'Garden shopping list\n' + list.map((x) => '- ' + x).join('\n'), 'text/plain')} /> : null}
      </Card>
      {supplies.map((s) => (
        <Card key={s.id}>
          <Row style={{ justifyContent: 'space-between' }}><H2>{s.name}</H2><Button small kind="ghost" title="Remove" onPress={() => deleteSupply(s.id)} /></Row>
          <NumberField label="In stock" suffix={s.unit} value={s.qty} onChange={(n) => upsertSupply({ ...s, qty: n })} />
          <NumberField label="Remind me at" suffix={s.unit} value={s.lowAt} onChange={(n) => upsertSupply({ ...s, lowAt: n })} />
        </Card>
      ))}
      <Card>
        <Field label="Add an item" value={name} onChangeText={setName} placeholder="e.g. Bone meal" />
        <Button small title="Add" disabled={!name.trim()} onPress={() => { upsertSupply({ id: newId('sup_'), name: name.trim(), qty: 0, unit: 'units', lowAt: 0 }); setName(''); }} />
      </Card>
    </Screen>
  );
}
