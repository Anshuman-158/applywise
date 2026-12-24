const SELECTED_RESUME_KEY = 'applywise_selected_resume_id';

export async function getSelectedResumeId(): Promise<string | null> {
  const result = await chrome.storage.local.get(SELECTED_RESUME_KEY);
  return (result[SELECTED_RESUME_KEY] as string | undefined) ?? null;
}

export async function setSelectedResumeId(resumeId: string | null): Promise<void> {
  if (!resumeId) {
    await chrome.storage.local.remove(SELECTED_RESUME_KEY);
    return;
  }
  await chrome.storage.local.set({ [SELECTED_RESUME_KEY]: resumeId });
}
