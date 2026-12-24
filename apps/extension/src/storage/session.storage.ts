import type { TabJobState } from '@applywise/shared';

const TAB_KEY_PREFIX = 'applywise_tab_job_';

function keyForTab(tabId: number): string {
  return `${TAB_KEY_PREFIX}${tabId}`;
}

export async function getTabJobState(tabId: number): Promise<TabJobState | null> {
  const key = keyForTab(tabId);
  const result = await chrome.storage.session.get(key);
  return (result[key] as TabJobState | undefined) ?? null;
}

export async function setTabJobState(state: TabJobState): Promise<void> {
  const key = keyForTab(state.tabId);
  await chrome.storage.session.set({ [key]: state });
}

export async function removeTabJobState(tabId: number): Promise<void> {
  await chrome.storage.session.remove(keyForTab(tabId));
}
