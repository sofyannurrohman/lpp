import type { VoteReceipt } from '../types/election';

export const DEVICE_LOCK_STORAGE_KEY = 'kuncup_melati_device_lock_v1';
const COOKIE_TOKEN_NAME = 'km_device_token';
const COOKIE_RECEIPT_NAME = 'km_voted_receipt';
const IDB_NAME = 'kuncup_melati_db';
const IDB_STORE = 'device_locks';
const IDB_KEY = 'primary';

export interface DeviceLockPayload {
  deviceToken: string;
  receipt: VoteReceipt | null;
}

export function generateDeviceToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `KMDEV-${crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
  }
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 10; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KMDEV-${suffix}`;
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length));
      } catch {
        return null;
      }
    }
  }
  return null;
}

function writeCookie(name: string, value: string, maxAgeSeconds = 31536000): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

function parseReceiptJson(raw: string | null): VoteReceipt | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<VoteReceipt>;
    if (
      parsed &&
      typeof parsed.receiptCode === 'string' &&
      typeof parsed.candidateId === 'number' &&
      typeof parsed.deviceToken === 'string'
    ) {
      return parsed as VoteReceipt;
    }
    return null;
  } catch {
    return null;
  }
}

export function readSyncDeviceLock(): DeviceLockPayload {
  let token: string | null = null;
  let receipt: VoteReceipt | null = null;

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(DEVICE_LOCK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DeviceLockPayload>;
        if (typeof parsed.deviceToken === 'string' && parsed.deviceToken.startsWith('KMDEV-')) {
          token = parsed.deviceToken;
        }
        if (parsed.receipt && typeof parsed.receipt.candidateId === 'number') {
          receipt = parsed.receipt;
        }
      }
    } catch {
      // Ignore storage read failure
    }
  }

  // Recover from cookies if localStorage was partially cleared
  if (!token) {
    const cookieToken = readCookie(COOKIE_TOKEN_NAME);
    if (cookieToken && cookieToken.startsWith('KMDEV-')) {
      token = cookieToken;
    }
  }
  if (!receipt) {
    receipt = parseReceiptJson(readCookie(COOKIE_RECEIPT_NAME));
  }

  const finalToken = token ?? receipt?.deviceToken ?? generateDeviceToken();
  return {
    deviceToken: finalToken,
    receipt,
  };
}

function openLockDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function readAsyncDeviceLock(): Promise<DeviceLockPayload | null> {
  const db = await openLockDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const val = req.result as Partial<DeviceLockPayload> | undefined;
        db.close();
        if (val && typeof val.deviceToken === 'string') {
          resolve({
            deviceToken: val.deviceToken,
            receipt: val.receipt ?? null,
          });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export function writeDeviceLock(payload: DeviceLockPayload): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(DEVICE_LOCK_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write failure
    }
  }

  writeCookie(COOKIE_TOKEN_NAME, payload.deviceToken);
  if (payload.receipt) {
    writeCookie(COOKIE_RECEIPT_NAME, JSON.stringify(payload.receipt));
  } else {
    writeCookie(COOKIE_RECEIPT_NAME, '', 0);
  }

  void openLockDb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(payload, IDB_KEY);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
    }
  });
}

export function clearDeviceLock(keepToken?: string): DeviceLockPayload {
  const nextPayload: DeviceLockPayload = {
    deviceToken: keepToken ?? generateDeviceToken(),
    receipt: null,
  };
  writeDeviceLock(nextPayload);
  return nextPayload;
}
