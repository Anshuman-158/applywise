import type { ResumeRecord } from '@applywise/shared';
import { useCallback, useEffect, useState } from 'react';
import { resumeService } from '../../services/resume.service';
import { getSelectedResumeId, setSelectedResumeId } from '../../storage/local.storage';

export function useResumes(enabled: boolean) {
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [selectedResumeId, setSelectedIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectResume = useCallback(async (id: string | null) => {
    setSelectedIdState(id);
    await setSelectedResumeId(id);
  }, []);

  const reload = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const list = await resumeService.list();
      setResumes(list);
      const savedId = await getSelectedResumeId();
      const validSaved = list.find((r) => r.id === savedId);
      const fallback = validSaved ?? list.find((r) => r.isDefault) ?? list[0] ?? null;
      await selectResume(fallback?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load resumes');
    } finally {
      setLoading(false);
    }
  }, [enabled, selectResume]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const selectedResume = resumes.find((r) => r.id === selectedResumeId) ?? null;

  return {
    resumes,
    selectedResume,
    selectedResumeId,
    selectResume,
    reload,
    loading,
    error,
  };
}
