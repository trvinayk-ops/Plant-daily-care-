import { useState } from 'react';
import { router } from 'expo-router';
import { useGarden } from '../store/store';
import { pickTextFile } from '../services/files';
import { parseBundle, type Bundle } from '../core/bundle';
import { parseBackup } from '../store/backup';
import { Button, Card, Field, H2, P, Screen } from '../ui/components';
import { C } from '../ui/theme';

export default function Import() {
  const importBundle = useGarden((s) => s.importBundle);
  const restore = useGarden((s) => s.restoreBackup);
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  function load(text: string) {
    setMsg(null);
    try { setBundle(parseBundle(text)); }
    catch (e) {
      // A full backup file also works here
      try { const b = parseBackup(text); setBundle(null); setMsg({ ok: true, text: `This is a full backup (${b.plants.length} plants). Restore it from Settings.` }); }
      catch { setBundle(null); setMsg({ ok: false, text: (e as Error).message }); }
    }
  }
  async function pick() { const f = await pickTextFile(); if (f) load(f.text); }
  async function doImport() {
    if (!bundle) return; setBusy(true);
    try { const r = await importBundle(bundle); setMsg({ ok: true, text: `Imported: ${r.added} new, ${r.updated} updated.` }); setBundle(null); setPaste(''); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); } finally { setBusy(false); }
  }

  return (
    <Screen>
      <Card tint={C.greenSoft}>
        <H2>How it works</H2>
        <P>1. Upload plant photos to your Claude project and ask Claude to make a Balcony Garden import file.</P>
        <P>2. Download the file Claude gives you (ends in .json).</P>
        <P>3. Pick it below. Plants are added with their photos, care plan and health check. Importing a file again updates the same plants.</P>
      </Card>
      <Button title="📂 Choose import file" onPress={pick} />
      <Card>
        <Field label="…or paste Claude's reply" value={paste} onChangeText={setPaste} multiline placeholder='{"format": "balcony-garden-import", ...}' />
        <Button small kind="secondary" title="Read pasted text" disabled={!paste.trim()} onPress={() => load(paste)} />
      </Card>
      {bundle ? (
        <Card>
          <H2>Ready to import {bundle.plants.length} plant{bundle.plants.length > 1 ? 's' : ''}</H2>
          {bundle.plants.map((p) => (
            <P key={p.ref}>• {p.nickname ?? p.identification.commonName} ({p.identification.scientificName ?? 'unknown species'}){p.photos.length ? ` · ${p.photos.length} photo${p.photos.length > 1 ? 's' : ''}` : ''}{p.health && p.health.status !== 'healthy' ? ` · 🩺 ${p.health.issues[0]?.name ?? p.health.status}` : ''}</P>
          ))}
          <Button title="Import" onPress={doImport} loading={busy} />
        </Card>
      ) : null}
      {msg ? <Card tint={msg.ok ? C.greenSoft : C.redSoft}><P>{msg.text}</P>{msg.ok ? <Button small kind="secondary" title="Go to Today" onPress={() => router.replace('/')} /> : null}</Card> : null}
    </Screen>
  );
}
