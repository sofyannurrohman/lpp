import { describe, expect, it } from 'vitest';
import { SEED_CANDIDATES } from '../data/seedCandidates';
import {
  STORAGE_KEY,
  applyCandidateUpdate,
  applyCastVote,
  createInitialState,
  formatResultsCsv,
  formatVoterRecordsCsv,
  getCanonicalEmailKey,
  loadElectionState,
  saveElectionState,
  validateEmailFormat,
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
    const state = createInitialState('KMDEV-TEST123456');
    expect(state.deviceToken).toBe('KMDEV-TEST123456');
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

  it('requires valid name and email before casting vote', () => {
    const initial = createInitialState('KMDEV-DEVICE0001');

    const badName = applyCastVote(initial, 1, {
      voterName: 'A',
      voterEmail: 'andi@gmail.com',
    });
    expect(badName.error).toContain('Nama lengkap wajib diisi');

    const badEmail = applyCastVote(initial, 1, {
      voterName: 'Andi Wijaya',
      voterEmail: 'bukan-email',
    });
    expect(badEmail.error).toContain('Format alamat email tidak valid');
    expect(validateEmailFormat('andi@kuncupmelati.id')).toBe(true);
  });

  it('blocks double vote on the same device token even with a different email', () => {
    const initial = createInitialState('KMDEV-DEVICE0001');
    const first = applyCastVote(initial, 3, {
      voterName: 'Ahmad',
      voterEmail: 'ahmad@gmail.com',
      voterRt: 'RT 01',
    });

    expect(first.error).toBeUndefined();
    expect(first.receipt?.candidateName).toBe('Bp. Sugiyanto');
    expect(first.receipt?.deviceToken).toBe('KMDEV-DEVICE0001');
    expect(first.nextState.voterRecords).toHaveLength(1);

    const second = applyCastVote(first.nextState, 1, {
      voterName: 'Budi',
      voterEmail: 'budi@gmail.com',
    });
    expect(second.error).toContain('sudah menggunakan hak suaranya');
    expect(second.nextState.candidates.find((c) => c.id === 1)?.votes).toBe(0);
    expect(second.nextState.candidates.find((c) => c.id === 3)?.votes).toBe(1);
  });

  it('blocks duplicate email including case and Gmail dot/alias variations', () => {
    expect(getCanonicalEmailKey('A.B+vote@gmail.com')).toBe('ab@gmail.com');

    const stateAfterFirst = applyCastVote(createInitialState('KMDEV-DEV1111111'), 2, {
      voterName: 'Siti Aminah',
      voterEmail: 'siti.aminah@gmail.com',
    }).nextState;

    // Simulate another device token in the same store trying the same canonical email
    const anotherDeviceState = {
      ...stateAfterFirst,
      deviceToken: 'KMDEV-DEV2222222',
      receipt: null,
    };

    const dupEmailAttempt = applyCastVote(anotherDeviceState, 4, {
      voterName: 'Siti',
      voterEmail: 'SITIAMINAH+2@gmail.com',
    });
    expect(dupEmailAttempt.error).toContain('Email ini sudah digunakan');
    expect(dupEmailAttempt.nextState.candidates.find((c) => c.id === 4)?.votes).toBe(0);
  });

  it('persists and restores voter records, edits, and CSV exports', () => {
    const storage = createMemoryStorage();
    const initial = createInitialState('KMDEV-PERSIST001');
    const voted = applyCastVote(initial, 5, {
      voterName: 'Budi Santoso',
      voterEmail: 'budi@example.com',
      voterRt: 'RT 03',
    }).nextState;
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
    expect(loaded.voterRecords).toHaveLength(1);
    expect(loaded.voterRecords[0]?.voterEmail).toBe('budi@example.com');
    expect(loaded.candidates.find((c) => c.id === 5)?.vision).toBe('Visi Baru');

    const resultsCsv = formatResultsCsv(loaded.candidates);
    expect(resultsCsv.split('\n')).toHaveLength(7);

    const logCsv = formatVoterRecordsCsv(loaded.voterRecords);
    expect(logCsv).toContain('Budi Santoso');
    expect(logCsv).toContain('KMDEV-PERSIST001');
  });
});
