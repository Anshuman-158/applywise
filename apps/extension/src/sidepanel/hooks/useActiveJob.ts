import type { ExtractedJob, TabJobState } from '@applywise/shared';
import { useCallback, useEffect, useState } from 'react';
import { sendRuntimeMessage } from '../../messaging/client';
import { registerMessageListener } from '../../messaging/handlers';

export function useActiveJob() {
  const [tabState, setTabState] = useState<TabJobState | null>(null);
  const [manualJob, setManualJob] = useState<ExtractedJob | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchActiveJob = useCallback(async () => {
    const res = await sendRuntimeMessage<TabJobState | null>({ type: 'GET_ACTIVE_JOB' });
    if (res.ok) {
      setTabState(res.data);
    }
  }, []);

  const refreshFromTab = useCallback(async () => {
    setExtracting(true);
    setError(null);
    const res = await sendRuntimeMessage<TabJobState | null>({ type: 'EXTRACT_ACTIVE_JOB' });
    setExtracting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setManualJob(null);
    setTabState(res.data);
  }, []);

  useEffect(() => {
    void fetchActiveJob();
    const unsubscribe = registerMessageListener(async (message) => {
      if (message.type === 'ACTIVE_JOB_UPDATED') {
        setTabState(message.payload);
        setManualJob(null);
        setError(null);
      }
      return undefined;
    });
    return unsubscribe;
  }, [fetchActiveJob]);

  const activeJob = manualJob ?? tabState?.job ?? null;

  return {
    tabState,
    activeJob,
    setManualJob,
    refreshFromTab,
    extracting,
    error,
  };
}
