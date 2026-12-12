import { useCallback, useEffect, useRef, useState } from 'react';
import { SEED_CANDIDATES } from '../data/seedCandidates';
import type {
  Candidate,
  CandidateEditableFields,
  ElectionState,
  VoteReceipt,
  VoterMetadata,
  VoterRecord,
} from '../types/election';
import {
  clearDeviceLock,
  generateDeviceToken,
  readAsyncDeviceLock,
  readSyncDeviceLock,
  writeDeviceLock,
} from './deviceLock';

export const STORAGE_KEY = 'kuncup_melati_election_v1';
export const DEFAULT_ADMIN_PIN =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_PIN?.trim()) || '2027';
const CURRENT_VERSION = 2;
const SYNC_CHANNEL_NAME = 'kuncup_melati_sync';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmailFormat(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function getCanonicalEmailKey(email: string): string {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex === -1) return normalized;

  let local = normalized.slice(0, atIndex);
  let domain = normalized.slice(atIndex + 1);

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    domain = 'gmail.com';
    const plusIndex = local.indexOf('+');
    if (plusIndex !== -1) {
      local = local.slice(0, plusIndex);
    }
    local = local.replace(/\./g, '');
  }

  return `${local}@${domain}`;
}

function cloneSeedCandidates(): Candidate[] {
  return SEED_CANDIDATES.map((candidate) => ({
    ...candidate,
    missions: [...candidate.missions],
    programs: [...candidate.programs],
  }));
}

export function createInitialState(deviceToken: string = generateDeviceToken()): ElectionState {
  return {
    version: CURRENT_VERSION,
    deviceToken,
    candidates: cloneSeedCandidates(),
    receipt: null,
    voterRecords: [],
    showLiveResultsToPublic: true,
    adminPin: DEFAULT_ADMIN_PIN,
  };
}

function recoverReceiptIntoState(state: ElectionState, recoveredReceipt: VoteReceipt | null): ElectionState {
  if (!recoveredReceipt || state.receipt) return state;

  const alreadyCounted = state.voterRecords.some((r) => r.receiptCode === recoveredReceipt.receiptCode);
  const nextRecords: VoterRecord[] = alreadyCounted
    ? state.voterRecords
    : [
        ...state.voterRecords,
        {
          receiptCode: recoveredReceipt.receiptCode,
          voterName: recoveredReceipt.voterName,
          voterEmail: recoveredReceipt.voterEmail,
          canonicalEmail: getCanonicalEmailKey(recoveredReceipt.voterEmail),
          voterRt: recoveredReceipt.voterRt,
          deviceToken: recoveredReceipt.deviceToken,
          candidateId: recoveredReceipt.candidateId,
          candidateName: recoveredReceipt.candidateName,
          candidateOrderNumber: recoveredReceipt.candidateOrderNumber,
          votedAt: recoveredReceipt.votedAt,
        },
      ];

  const nextCandidates = alreadyCounted
    ? state.candidates
    : state.candidates.map((c) =>
        c.id === recoveredReceipt.candidateId && c.votes === 0 ? { ...c, votes: 1 } : c,
      );

  return {
    ...state,
    deviceToken: recoveredReceipt.deviceToken || state.deviceToken,
    receipt: recoveredReceipt,
    voterRecords: nextRecords,
    candidates: nextCandidates,
  };
}

export function loadElectionState(
  storage: Pick<Storage, 'getItem'> | null = typeof window !== 'undefined' ? window.localStorage : null,
): ElectionState {
  const isBrowserStorage = typeof window !== 'undefined' && storage === window.localStorage;
  const syncLock = isBrowserStorage ? readSyncDeviceLock() : { deviceToken: generateDeviceToken(), receipt: null };

  if (!storage) {
    return createInitialState(syncLock.deviceToken);
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return recoverReceiptIntoState(createInitialState(syncLock.deviceToken), syncLock.receipt);
    }

    const parsed = JSON.parse(raw) as Partial<ElectionState>;
    if (!parsed || !Array.isArray(parsed.candidates) || parsed.candidates.length !== SEED_CANDIDATES.length) {
      return recoverReceiptIntoState(createInitialState(syncLock.deviceToken), syncLock.receipt);
    }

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

    const parsedReceipt =
      parsed.receipt && typeof parsed.receipt.candidateId === 'number' ? parsed.receipt : null;
    const parsedRecords = Array.isArray(parsed.voterRecords) ? parsed.voterRecords : [];
    const resolvedToken =
      typeof parsed.deviceToken === 'string' && parsed.deviceToken.startsWith('KMDEV-')
        ? parsed.deviceToken
        : syncLock.deviceToken;

    const baseState: ElectionState = {
      version: CURRENT_VERSION,
      deviceToken: resolvedToken,
      candidates: mergedCandidates,
      receipt: parsedReceipt,
      voterRecords: parsedRecords,
      showLiveResultsToPublic:
        typeof parsed.showLiveResultsToPublic === 'boolean' ? parsed.showLiveResultsToPublic : true,
      adminPin:
        typeof parsed.adminPin === 'string' && parsed.adminPin.trim().length >= 4
          ? parsed.adminPin.trim()
          : DEFAULT_ADMIN_PIN,
    };

    return recoverReceiptIntoState(baseState, syncLock.receipt);
  } catch {
    return recoverReceiptIntoState(createInitialState(syncLock.deviceToken), syncLock.receipt);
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

  if (typeof window !== 'undefined' && storage === window.localStorage) {
    writeDeviceLock({
      deviceToken: state.deviceToken,
      receipt: state.receipt,
    });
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
  meta: VoterMetadata,
): { nextState: ElectionState; receipt: VoteReceipt | null; error?: string } {
  const deviceAlreadyVoted =
    state.receipt !== null ||
    state.voterRecords.some((record) => record.deviceToken === state.deviceToken);

  if (deviceAlreadyVoted) {
    return {
      nextState: state,
      receipt: state.receipt,
      error: `Perangkat ini (${state.deviceToken}) sudah menggunakan hak suaranya.`,
    };
  }

  const trimmedName = meta.voterName.trim();
  if (trimmedName.length < 2) {
    return {
      nextState: state,
      receipt: null,
      error: 'Nama lengkap wajib diisi (minimal 2 karakter).',
    };
  }

  const trimmedEmail = meta.voterEmail.trim().toLowerCase();
  if (!validateEmailFormat(trimmedEmail)) {
    return {
      nextState: state,
      receipt: null,
      error: 'Format alamat email tidak valid.',
    };
  }

  const canonicalEmail = getCanonicalEmailKey(trimmedEmail);
  const emailAlreadyUsed = state.voterRecords.some(
    (record) => record.canonicalEmail === canonicalEmail,
  );
  if (emailAlreadyUsed) {
    return {
      nextState: state,
      receipt: null,
      error: 'Email ini sudah digunakan untuk memilih. Tidak diperbolehkan double vote.',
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

  const votedAt = new Date().toISOString();
  const receiptCode = generateReceiptCode();
  const voterRt = meta.voterRt?.trim() || undefined;

  const receipt: VoteReceipt = {
    receiptCode,
    candidateId: target.id,
    candidateName: target.name,
    candidateOrderNumber: target.orderNumber,
    voterName: trimmedName,
    voterEmail: trimmedEmail,
    voterRt,
    deviceToken: state.deviceToken,
    votedAt,
  };

  const record: VoterRecord = {
    receiptCode,
    voterName: trimmedName,
    voterEmail: trimmedEmail,
    canonicalEmail,
    voterRt,
    deviceToken: state.deviceToken,
    candidateId: target.id,
    candidateName: target.name,
    candidateOrderNumber: target.orderNumber,
    votedAt,
  };

  const nextState: ElectionState = {
    ...state,
    candidates: state.candidates.map((c) => (c.id === candidateId ? { ...c, votes: c.votes + 1 } : c)),
    receipt,
    voterRecords: [...state.voterRecords, record],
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

export function formatVoterRecordsCsv(records: VoterRecord[]): string {
  const header = ['Kode Bukti', 'Nama Pemilih', 'Email', 'RT/Wilayah', 'Token Perangkat', 'Pilihan', 'Waktu'];
  const rows = records.map((r) =>
    [
      r.receiptCode,
      `"${r.voterName.replace(/"/g, '""')}"`,
      `"${r.voterEmail.replace(/"/g, '""')}"`,
      `"${(r.voterRt ?? '-').replace(/"/g, '""')}"`,
      r.deviceToken,
      `"${r.candidateOrderNumber}. ${r.candidateName.replace(/"/g, '""')}"`,
      r.votedAt,
    ].join(','),
  );
  return [header.join(','), ...rows].join('\n');
}

export function useElectionStore() {
  const [state, setState] = useState<ElectionState>(() => loadElectionState());
  const stateRef = useRef(state);
  stateRef.current = state;
  const channelRef = useRef<BroadcastChannel | null>(null);
  const adminSessionPinRef = useRef('');

  const applyRemoteVotes = useCallback((votes: Array<{ id: number; votes: number }>) => {
    setState((prev) => ({
      ...prev,
      candidates: prev.candidates.map((candidate) => ({
        ...candidate,
        votes: votes.find((entry) => entry.id === candidate.id)?.votes ?? 0,
      })),
    }));
  }, []);

  const refreshVotes = useCallback(async () => {
    try {
      const response = await fetch('/api/votes');
      if (!response.ok) return;
      const data = (await response.json()) as { votes: Array<{ id: number; votes: number }> };
      applyRemoteVotes(data.votes);
    } catch {
      // Keep locally saved data visible if the API is temporarily unavailable.
    }
  }, [applyRemoteVotes]);

  const loadAdminData = useCallback(async (pin: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const localRecords = stateRef.current.voterRecords;
      if (localRecords.length > 0) {
        await fetch('/api/admin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-pin': pin,
          },
          body: JSON.stringify({ action: 'import_local_records', voterRecords: localRecords }),
        });
      }
      const response = await fetch('/api/admin', { headers: { 'x-admin-pin': pin } });
      const data = (await response.json()) as {
        error?: string;
        votes?: Array<{ id: number; votes: number }>;
        voterRecords?: VoterRecord[];
      };
      if (!response.ok || !data.votes || !data.voterRecords) {
        return { ok: false, error: data.error || 'Tidak dapat terhubung ke server panitia.' };
      }
      adminSessionPinRef.current = pin;
      setState((prev) => ({
        ...prev,
        adminPin: pin,
        voterRecords: data.voterRecords ?? [],
        candidates: prev.candidates.map((candidate) => ({
          ...candidate,
          votes: data.votes?.find((entry) => entry.id === candidate.id)?.votes ?? 0,
        })),
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Tidak dapat terhubung ke server. Periksa koneksi Neon di Vercel.' };
    }
  }, []);

  useEffect(() => {
    saveElectionState(state);
    try {
      channelRef.current?.postMessage({ type: 'SYNC_STATE', state });
    } catch {
      // Ignore broadcast channel errors
    }
  }, [state]);

  useEffect(() => {
    void refreshVotes();
    const interval = window.setInterval(() => void refreshVotes(), 20000);
    return () => window.clearInterval(interval);
  }, [refreshVotes]);

  // Recover device lock from IndexedDB if localStorage & cookies were cleared
  useEffect(() => {
    let active = true;
    void readAsyncDeviceLock().then((idbLock) => {
      if (!active || !idbLock) return;
      if (idbLock.receipt) {
        setState((prev) => recoverReceiptIntoState(prev, idbLock.receipt));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync across tabs in the same browser via storage events + BroadcastChannel
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setState(loadElectionState());
      }
    };
    window.addEventListener('storage', onStorage);

    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        if (event.data?.type === 'SYNC_STATE') {
          setState(loadElectionState());
        }
      };
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      channelRef.current?.close();
      channelRef.current = null;
    };
  }, []);

  const castVote = useCallback(async (candidateId: number, meta: VoterMetadata) => {
    const check = applyCastVote(stateRef.current, candidateId, meta);
    if (check.error) {
      return { receipt: check.receipt, error: check.error };
    }

    try {
      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId,
          ...meta,
          deviceToken: stateRef.current.deviceToken,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        receipt?: VoteReceipt;
        votes?: Array<{ id: number; votes: number }>;
      };
      if (!response.ok || !data.receipt || !data.votes) {
        return { receipt: null, error: data.error || 'Suara belum berhasil dikirim ke server.' };
      }

      const record: VoterRecord = {
        ...data.receipt,
        canonicalEmail: getCanonicalEmailKey(data.receipt.voterEmail),
      };
      const nextState: ElectionState = {
        ...check.nextState,
        receipt: data.receipt,
        voterRecords: [...stateRef.current.voterRecords, record],
        candidates: check.nextState.candidates.map((candidate) => ({
          ...candidate,
          votes: data.votes?.find((entry) => entry.id === candidate.id)?.votes ?? 0,
        })),
      };
      stateRef.current = nextState;
      setState(nextState);
      return { receipt: data.receipt };
    } catch {
      return {
        receipt: null,
        error: 'Suara belum terkirim. Pastikan koneksi internet dan database Neon tersedia, lalu coba lagi.',
      };
    }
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

  const updateAdminPin = useCallback(async (newPin: string) => {
    const cleaned = newPin.trim();
    if (cleaned.length < 4 || !adminSessionPinRef.current) return false;
    try {
      const response = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': adminSessionPinRef.current,
        },
        body: JSON.stringify({ action: 'change_pin', newPin: cleaned }),
      });
      if (!response.ok) return false;
    } catch {
      return false;
    }
    adminSessionPinRef.current = cleaned;
    setState((prev) => ({ ...prev, adminPin: cleaned }));
    return true;
  }, []);

  const resetRemoteVotes = useCallback(async () => {
    if (!adminSessionPinRef.current) return false;
    try {
      const response = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': adminSessionPinRef.current,
        },
        body: JSON.stringify({ action: 'reset_votes' }),
      });
      if (!response.ok) return false;
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetVotesOnly = useCallback(async () => {
    if (!(await resetRemoteVotes())) return false;
    setState((prev) => {
      const cleared = clearDeviceLock(prev.deviceToken);
      return {
        ...prev,
        deviceToken: cleared.deviceToken,
        candidates: prev.candidates.map((c) => ({ ...c, votes: 0 })),
        receipt: null,
        voterRecords: [],
      };
    });
    return true;
  }, [resetRemoteVotes]);

  const resetAllToSeed = useCallback(async () => {
    if (!(await resetRemoteVotes())) return false;
    const cleared = clearDeviceLock();
    setState(createInitialState(cleared.deviceToken));
    return true;
  }, [resetRemoteVotes]);

  const totalVotes = state.candidates.reduce((sum, c) => sum + c.votes, 0);

  return {
    state,
    totalVotes,
    hasVoted: state.receipt !== null,
    castVote,
    loadAdminData,
    updateCandidate,
    togglePublicResults,
    updateAdminPin,
    resetVotesOnly,
    resetAllToSeed,
  };
}
