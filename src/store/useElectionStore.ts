import { useCallback, useEffect, useState } from 'react';
import { SEED_CANDIDATES } from '../data/seedCandidates';
import type {
  Candidate,
  CandidateEditableFields,
  ElectionState,
  VoteReceipt,
  VoterMetadata,
} from '../types/election';

export const STORAGE_KEY = 'kuncup_melati_election_v1';
export const DEFAULT_ADMIN_PIN = '2027';
const CURRENT_VERSION = 1;

function cloneSeedCandidates(): Candidate[] {
  return SEED_CANDIDATES.map((candidate) => ({
    ...candidate,
    missions: [...candidate.missions],
    programs: [...candidate.programs],
  }));
}

export function createInitialState(): ElectionState {
  return {
    version: CURRENT_VERSION,
    candidates: cloneSeedCandidates(),
    receipt: null,
    showLiveResultsToPublic: true,
    adminPin: DEFAULT_ADMIN_PIN,
  };
}

export function loadElectionState(storage: Pick<Storage, 'getItem'> | null = typeof window !== 'undefined' ? window.localStorage : null): ElectionState {
  if (!storage) {
    return createInitialState();
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }

    const parsed = JSON.parse(raw) as Partial<ElectionState>;
    if (!parsed || !Array.isArray(parsed.candidates) || parsed.candidates.length !== SEED_CANDIDATES.length) {
      return createInitialState();
    }

    // Merge stored candidate fields onto seed structure so photoUrl/orderNumber stay authoritative
    const mergedCandidates = SEED_CANDIDATES.map((seed) => {
      const saved = parsed.candidates?.find((c) => c.id === seed.id);
      if (!saved) {
        return { ...seed, missions: [...seed.missions], programs: [...seed.programs] };
      }
      return {
        ...seed,
        tagline: typeof saved.tagline === 'string' && saved.tagline.trim() ? saved.tagline : seed.tagline,
        vision: typeof saved.vision === 'string' && saved.vision.trim() ? saved.vision : seed.vision,
        missions: Array.isArray(saved.missions) && saved.missions.length > 0 ? saved.missions : [...seed.missions],
        programs: Array.isArray(saved.programs) && saved.programs.length > 0 ? saved.programs : [...seed.programs],
        votes: typeof saved.votes === 'number' && Number.isFinite(saved.votes) && saved.votes >= 0 ? Math.floor(saved.votes) : 0,
      };
    });

    return {
      version: CURRENT_VERSION,
      candidates: mergedCandidates,
      receipt: parsed.receipt && typeof parsed.receipt.candidateId === 'number' ? parsed.receipt : null,
      showLiveResultsToPublic: typeof parsed.showLiveResultsToPublic === 'boolean' ? parsed.showLiveResultsToPublic : true,
      adminPin: typeof parsed.adminPin === 'string' && parsed.adminPin.trim().length >= 4 ? parsed.adminPin.trim() : DEFAULT_ADMIN_PIN,
    };
  } catch {
    return createInitialState();
  }
}

export function saveElectionState(
  state: ElectionState,
  storage: Pick<Storage, 'setItem'> | null = typeof window !== 'undefined' ? window.localStorage : null,
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode write failures cleanly
  }
}

export function generateReceiptCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KM27-${suffix}`;
}

export function applyCastVote(
  state: ElectionState,
  candidateId: number,
  meta?: VoterMetadata,
): { nextState: ElectionState; receipt: VoteReceipt | null; error?: string } {
  if (state.receipt) {
    return {
      nextState: state,
      receipt: state.receipt,
      error: 'Browser ini sudah menggunakan hak suaranya.',
    };
  }

  const target = state.candidates.find((c) => c.id === candidateId);
  if (!target) {
    return {
      nextState: state,
      receipt: null,
      error: 'Kandidat tidak ditemukan.',
    };
  }

  const receipt: VoteReceipt = {
    receiptCode: generateReceiptCode(),
    candidateId: target.id,
    candidateName: target.name,
    candidateOrderNumber: target.orderNumber,
    voterName: meta?.voterName?.trim() || undefined,
    voterRt: meta?.voterRt?.trim() || undefined,
    votedAt: new Date().toISOString(),
  };

  const nextState: ElectionState = {
    ...state,
    candidates: state.candidates.map((c) => (c.id === candidateId ? { ...c, votes: c.votes + 1 } : c)),
    receipt,
  };

  return { nextState, receipt };
}

export function applyCandidateUpdate(
  state: ElectionState,
  candidateId: number,
  updates: CandidateEditableFields,
): ElectionState {
  return {
    ...state,
    candidates: state.candidates.map((c) => {
      if (c.id !== candidateId) return c;
      return {
        ...c,
        tagline: updates.tagline.trim() || c.tagline,
        vision: updates.vision.trim() || c.vision,
        missions: updates.missions.map((m) => m.trim()).filter(Boolean),
        programs: updates.programs.map((p) => p.trim()).filter(Boolean),
      };
    }),
  };
}

export function formatResultsCsv(candidates: Candidate[]): string {
  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);
  const header = ['No Urut', 'Nama Kandidat', 'Jumlah Suara', 'Persentase (%)'];
  const rows = candidates.map((c) => {
    const pct = totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : '0.0';
    return [c.orderNumber, `"${c.name.replace(/"/g, '""')}"`, String(c.votes), pct].join(',');
  });
  return [header.join(','), ...rows].join('\n');
}

export function useElectionStore() {
  const [state, setState] = useState<ElectionState>(() => loadElectionState());

  useEffect(() => {
    saveElectionState(state);
  }, [state]);

  // Sync across tabs in the same browser
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setState(loadElectionState());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const castVote = useCallback((candidateId: number, meta?: VoterMetadata) => {
    let outcome: { receipt: VoteReceipt | null; error?: string } = { receipt: null };
    setState((prev) => {
      const result = applyCastVote(prev, candidateId, meta);
      outcome = { receipt: result.receipt, error: result.error };
      return result.nextState;
    });
    return outcome;
  }, []);

  const updateCandidate = useCallback((candidateId: number, updates: CandidateEditableFields) => {
    setState((prev) => applyCandidateUpdate(prev, candidateId, updates));
  }, []);

  const togglePublicResults = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showLiveResultsToPublic: !prev.showLiveResultsToPublic,
    }));
  }, []);

  const updateAdminPin = useCallback((newPin: string) => {
    const cleaned = newPin.trim();
    if (cleaned.length < 4) return false;
    setState((prev) => ({ ...prev, adminPin: cleaned }));
    return true;
  }, []);

  const resetVotesOnly = useCallback(() => {
    setState((prev) => ({
      ...prev,
      candidates: prev.candidates.map((c) => ({ ...c, votes: 0 })),
      receipt: null,
    }));
  }, []);

  const resetAllToSeed = useCallback(() => {
    setState(createInitialState());
  }, []);

  const totalVotes = state.candidates.reduce((sum, c) => sum + c.votes, 0);

  return {
    state,
    totalVotes,
    hasVoted: state.receipt !== null,
    castVote,
    updateCandidate,
    togglePublicResults,
    updateAdminPin,
    resetVotesOnly,
    resetAllToSeed,
  };
}
