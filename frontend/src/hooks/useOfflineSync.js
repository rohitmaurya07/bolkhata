import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setOnlineStatus, setSyncingState } from '../store/uiSlice.js';
import { fetchTransactions, fetchSummary } from '../store/transactionSlice.js';
import { getOfflineQueue, clearOfflineQueue } from '../utils/db.js';
import { api } from '../api/client.js';

export function useOfflineSync({ autoMonitor = false } = {}) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const lastSyncedAt = useSelector((state) => state.ui.lastSyncedAt);

  const refreshPendingCount = useCallback(async () => {
    try {
      const queue = await getOfflineQueue();
      dispatch(setSyncingState({ pendingCount: queue?.length || 0 }));
      return queue?.length || 0;
    } catch {
      return 0;
    }
  }, [dispatch]);

  const syncPendingQueue = useCallback(async ({ force = false } = {}) => {
    if (!navigator.onLine) {
      await refreshPendingCount();
      return { synced: false, reason: 'offline' };
    }

    if (!isAuthenticated) {
      await refreshPendingCount();
      if (force) {
        dispatch(setSyncingState({ syncError: 'Please log in to sync with cloud' }));
      }
      return { synced: false, reason: 'unauthenticated' };
    }

    try {
      const queue = await getOfflineQueue();
      const pendingCount = queue?.length || 0;

      if (pendingCount === 0 && !force && lastSyncedAt) {
        dispatch(setSyncingState({ pendingCount: 0, syncError: null }));
        return { synced: true, count: 0 };
      }

      dispatch(setSyncingState({ isSyncing: true, pendingCount, syncError: null }));

      let syncedCount = 0;
      if (pendingCount > 0) {
        const res = await api.syncOfflineTransactions(queue);
        if (!res?.success) {
          throw new Error(res?.message || 'Sync failed');
        }
        await clearOfflineQueue();
        syncedCount = res.count || pendingCount;
        console.log(`[BolKhata Sync] Successfully synced ${syncedCount} offline records.`);
      }

      await dispatch(fetchTransactions()).unwrap();
      await dispatch(fetchSummary({ period: 'today' })).unwrap();

      const now = new Date().toISOString();
      try {
        localStorage.setItem('bolkhata_last_synced_at', now);
      } catch {
        // Ignore storage errors
      }

      dispatch(setSyncingState({
        isSyncing: false,
        pendingCount: 0,
        lastSyncedAt: now,
        syncError: null,
      }));

      return { synced: true, count: syncedCount };
    } catch (err) {
      console.warn('[BolKhata Sync] Sync attempt deferred:', err.message);
      const remaining = await getOfflineQueue().catch(() => []);
      dispatch(setSyncingState({
        isSyncing: false,
        pendingCount: remaining.length,
        syncError: err.message || 'Sync failed',
      }));
      return { synced: false, error: err.message };
    }
  }, [dispatch, isAuthenticated, lastSyncedAt, refreshPendingCount]);

  const syncNow = useCallback(() => {
    return syncPendingQueue({ force: true });
  }, [syncPendingQueue]);

  useEffect(() => {
    if (!autoMonitor) return undefined;

    const handleOnline = () => {
      dispatch(setOnlineStatus(true));
      syncPendingQueue({ force: true });
    };

    const handleOffline = () => {
      dispatch(setOnlineStatus(false));
    };

    const handleOfflineQueued = () => {
      refreshPendingCount();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('bolkhata:offline-queued', handleOfflineQueued);

    // Initial sync check on mount / auth change
    syncPendingQueue();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('bolkhata:offline-queued', handleOfflineQueued);
    };
  }, [autoMonitor, dispatch, refreshPendingCount, syncPendingQueue]);

  return {
    syncPendingQueue,
    syncNow,
  };
}

