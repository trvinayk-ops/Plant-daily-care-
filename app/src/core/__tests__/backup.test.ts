import { describe, expect, it } from 'vitest';
import { buildBackup, parseBackup } from '../../store/backup';
import { careFor } from '../match';

describe('backup', () => {
  it('round-trips data and photos, without Drive tokens', async () => {
    const plant = { id: 'p', nickname: 'Mint', photoIds: ['a'], outdoor: true, addedOn: '2026-12-01', archived: false, care: careFor({ scientific: 'Mentha spicata' }), lastDone: {}, snoozedUntil: {}, extraTasks: [] };
    const json = await buildBackup({ plants: [plant], spots: [], logs: [{ id: 'l', plantId: 'p', type: 'photo', date: '2026-12-01', action: 'note', photoId: 'b' }], diagnoses: [], supplies: [],
      settings: { weatherOn: true, reminderTime: '08:00', remindersOn: true, drive: { connected: true, autoBackup: true, accessToken: 'secret' } } },
      async (id) => (id === 'a' ? 'data:image/jpeg;base64,AAA' : null));
    expect(json).not.toContain('secret');
    const f = parseBackup(json);
    expect(f.plants[0].nickname).toBe('Mint');
    expect(Object.keys(f.photos)).toEqual(['a']);
    expect(() => parseBackup('{"x":1}')).toThrow();
  });
});
