import React, { useState } from 'react';
import { WifiOff, RefreshCw, CheckCircle2, AlertTriangle, Cloud } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';

export const OfflineIndicator: React.FC = () => {
  const { isOnline, offlineQueueCount, syncOfflineQueue } = useBusiness();
  const [syncing, setSyncing] = useState(false);

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await syncOfflineQueue();
    } finally {
      setSyncing(false);
    }
  };

  // If online and no queued items, don't show the banner
  if (isOnline && offlineQueueCount === 0) {
    return null;
  }

  // If online but still has pending queue items
  if (isOnline && offlineQueueCount > 0) {
    return (
      <div className="bg-amber-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-md transition-all z-30">
        <div className="flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>
            Connection restored! You have <strong>{offlineQueueCount}</strong> offline sale(s) waiting to sync.
          </span>
        </div>
        <button
          onClick={handleManualSync}
          disabled={syncing}
          className="px-3 py-1 bg-white text-amber-900 rounded-lg text-xs font-bold hover:bg-amber-50 transition-colors shadow-2xs flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
        </button>
      </div>
    );
  }

  // If offline
  return (
    <div className="bg-gradient-to-r from-amber-600 to-orange-700 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-md transition-all z-30">
      <div className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
        <WifiOff className="w-4 h-4 shrink-0" />
        <span>
          <strong>Offline Mode Active (Hakuna Mtandao):</strong> POS checkout & Inventory catalog are fully operational from local cache.
        </span>
        {offlineQueueCount > 0 && (
          <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-900/60 border border-amber-300/40 text-amber-100 font-bold text-[11px]">
            {offlineQueueCount} Sale(s) Queued Locally
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleManualSync}
          disabled={syncing}
          className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 backdrop-blur-xs"
          title="Retry server connection"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          <span>Check Connection</span>
        </button>
      </div>
    </div>
  );
};
