import { useMemo, useState } from 'react';
import { useGarden } from '../store/store';
import { vacationPlan } from '../core/vacation';
import { addDays, prettyDate, today } from '../core/dates';
import { shareText } from '../services/files';
import { Button, Card, H2, NumberField, P, Screen } from '../ui/components';
import { C } from '../ui/theme';

export default function Vacation() {
  const plants = useGarden((s) => s.plants);
  const [days, setDays] = useState(5);
  const start = addDays(today(), 1);
  const plan = useMemo(() => vacationPlan(plants.filter((p) => !p.archived), start, days), [plants, start, days]);
  const text = ['🌿 Plant care while I am away', '', ...plan.flatMap((d) => [`${new Date(d.date).toDateString()}`, ...(d.items.length ? d.items.map((i) => '  [ ] ' + i) : ['  Nothing to do']), '']),
    'Tips: water in the morning, slowly until it drains. Skip outdoor pots if it rained. Do not water succulents unless the soil is fully dry.'].join('\n');
  return (
    <Screen>
      <NumberField label="Days away (from tomorrow)" value={days} onChange={(n) => setDays(Math.max(1, Math.min(30, n)))} />
      <Card tint={C.greenSoft}>
        <H2>Before you leave</H2>
        <P>• Water everything deeply the evening before.</P>
        <P>• Group pots together in bright shade to cut water loss.</P>
        <P>• For 3+ days, use wick watering (cotton rope from a bucket) or upturned water bottles with small holes.</P>
        <P>• Mulch the soil surface with cocopeat or dry leaves.</P>
      </Card>
      {plan.map((d) => (
        <Card key={d.date}>
          <H2>{prettyDate(d.date)} · {new Date(d.date).toDateString()}</H2>
          {d.items.length ? d.items.map((i) => <P key={i}>☐ {i}</P>) : <P sub>Nothing to do</P>}
        </Card>
      ))}
      <Button title="Share checklist" onPress={() => shareText('plant-care-while-away.txt', text, 'text/plain')} />
    </Screen>
  );
}
