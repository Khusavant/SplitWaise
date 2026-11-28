import { api } from '../apiClient';

export interface OfflineMutation {
  id: string;
  type: 'CREATE_EXPENSE' | 'SETTLE_UP';
  payload: any;
  timestamp: number;
  status: 'queued' | 'syncing' | 'failed';
  error?: string;
}

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  queuedCount: number;
  lastSyncedAt: Date | null;
}

type SyncListener = (status: SyncStatus) => void;

const STORAGE_KEY = 'splitwaise_offline_outbox';
const listeners: Set<SyncListener> = new Set();

let isSyncing = false;
let lastSyncedAt: Date | null = null;

export function getOfflineOutbox(): OfflineMutation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read offline outbox', err);
    return [];
  }
}

function saveOfflineOutbox(outbox: OfflineMutation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(outbox));
    emitStatus();
  } catch (err) {
    console.error('Failed to save offline outbox', err);
  }
}

export function queueOfflineMutation(type: 'CREATE_EXPENSE' | 'SETTLE_UP', payload: any): OfflineMutation {
  const mutation: OfflineMutation = {
    id: `mut-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    type,
    payload,
    timestamp: Date.now(),
    status: 'queued',
  };

  const outbox = getOfflineOutbox();
  outbox.push(mutation);
  saveOfflineOutbox(outbox);

  // If online, attempt background flush
  if (navigator.onLine) {
    flushOfflineOutbox();
  }

  return mutation;
}

export async function flushOfflineOutbox(): Promise<{ success: boolean; processed: number }> {
  if (isSyncing) return { success: false, processed: 0 };
  const outbox = getOfflineOutbox();
  if (outbox.length === 0) return { success: true, processed: 0 };

  isSyncing = true;
  emitStatus();

  try {
    const res = await api.syncOutbox(outbox);
    if (res.success && res.results) {
      // Filter out applied mutations
      const appliedIds = new Set(
        res.results.filter((r: any) => r.status === 'applied').map((r: any) => r.clientMutationId)
      );

      const remaining = outbox.filter((m) => !appliedIds.has(m.id));
      saveOfflineOutbox(remaining);

      lastSyncedAt = new Date();
      return { success: true, processed: appliedIds.size };
    }
    return { success: false, processed: 0 };
  } catch (err) {
    console.warn('Background sync failed; will retry when internet stabilizes', err);
    return { success: false, processed: 0 };
  } finally {
    isSyncing = false;
    emitStatus();
  }
}

export function getSyncStatus(): SyncStatus {
  return {
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSyncing,
    queuedCount: getOfflineOutbox().length,
    lastSyncedAt,
  };
}

export function subscribeSyncStatus(listener: SyncListener): () => void {
  listeners.add(listener);
  listener(getSyncStatus());
  return () => {
    listeners.delete(listener);
  };
}

function emitStatus(): void {
  const status = getSyncStatus();
  listeners.forEach((fn) => fn(status));
}

// Global browser listeners for online/offline transitions
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    emitStatus();
    flushOfflineOutbox();
  });

  window.addEventListener('offline', () => {
    emitStatus();
  });
}