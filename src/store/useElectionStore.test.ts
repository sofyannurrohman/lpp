import { describe, expect, it } from 'vitest';
import { SEED_CANDIDATES } from '../data/seedCandidates';
import {
  STORAGE_KEY,
  applyCandidateUpdate,
  applyCastVote,
  createInitialState,
  formatResultsCsv,
  loadElectionState,
  saveElectionState,
} from './useElectionStore';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('useElectionStore helpers', () => {
  it('seeds all 6 candidates matching banner.pdf order', () => {
    const state = createInitialState();
    expect(state.candidates).toHaveLength(6);
    expect(state.candidates.map((c) => c.name)).toEqual([
      'Bp. Suranta',
      'Bp. Tri Yulianto',
      'Bp. Sugiyanto',
      'Bp. Waluyo',
      'Bp. Riyan Sabekti',
      'Bp. Tri Wiyatno',
    ]);
    expect(SEED_CANDIDATES.every((c) => c.photoUrl.startsWith('/assets/candidates/kandidat-'))).toBe(true);
  });

  it('allows 1 vote per browser and blocks duplicate votes', () => {
    const initial = createInitialState();
    const first = applyCastVote(initial, 3, { voterName: 'Ahmad', voterRt: 'RT 01' });

    expect(first.error).toBeUndefined();
    expect(first.receipt).not.toBeNull();
    expect(first.receipt?.candidateName).toBe('Bp. Sugiyanto');
    expect(first.receipt?.receiptCode).toMatch(/^KM27-[A-Z0-9]{6}$/);
    expect(first.nextState.candidates.find((c) => c.id === 3)?.votes).toBe(1);

    const second = applyCastVote(first.nextState, 1);
    expect(second.error).toBe('Browser ini sudah menggunakan hak suaranya.');
    expect(second.nextState.candidates.find((c) => c.id === 1)?.votes).toBe(0);
    expect(second.nextState.candidates.find((c) => c.id === 3)?.votes).toBe(1);
  });

  it('persists and restores state from storage cleanly', () => {
    const storage = createMemoryStorage();
    const initial = createInitialState();
    const voted = applyCastVote(initial, 5, { voterName: 'Budi' }).nextState;
    const edited = applyCandidateUpdate(voted, 5, {
      tagline: 'Tagline Baru',
      vision: 'Visi Baru',
      missions: ['Misi 1', 'Misi 2'],
      programs: ['Program A'],
    });

    saveElectionState(edited, storage);
    expect(storage.getItem(STORAGE_KEY)).toBeTruthy();

    const loaded = loadElectionState(storage);
    expect(loaded.receipt?.candidateId).toBe(5);
    expect(loaded.candidates.find((c) => c.id === 5)?.votes).toBe(1);
    expect(loaded.candidates.find((c) => c.id === 5)?.vision).toBe('Visi Baru');
    expect(loaded.candidates.find((c) => c.id === 5)?.missions).toEqual(['Misi 1', 'Misi 2']);
  });

  it('formats CSV export with accurate percentages', () => {
    let state = createInitialState();
    state = applyCastVote(state, 2).nextState;
    const csv = formatResultsCsv(state.candidates);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(7);
    expect(lines[0]).toBe('No Urut,Nama Kandidat,Jumlah Suara,Persentase (%)');
    expect(lines[2]).toBe('02,"Bp. Tri Yulianto",1,100.0');
  });
});
